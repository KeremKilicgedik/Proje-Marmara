/*
 * Targeted regression checks for source detection and page lifecycle.
 * Run: node tests/translation_runtime_regression.cjs
 * Detection uses the bundled, real TinyLD implementation. The controlled
 * Worker below checks queue disposal only: it never creates a translation
 * result and makes no claim about neural translation quality.
 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const assets = path.resolve(__dirname, '../assets/translation');
const read = name => fs.readFileSync(path.join(assets, name), 'utf8');

function checkSourceDetection() {
  const context = vm.createContext({ self: {}, console });
  vm.runInContext(read('language-detector.js'), context);
  vm.runInContext(read('worker.js'), context);
  const cases = [
    ['not al', 'tr'], ['not tutma', 'tr'], ['not alıyor', 'tr'],
    ['Bununla not alıyorum', 'tr'], ['Bununla not tutabiliyorum.', 'tr'],
    ['Not almak için kullanıyorum.', 'tr'], ['Notları dışa aktarıyorum.', 'tr'],
    ['Bu araç çok güzel ve hızlı.', 'tr'], ['bu arac cok guzel ve hizli', 'tr'],
    ['Harika', 'tr'], ['İnanılmaz', 'tr'],
    ['not bad', 'en'], ['Not a fan', 'en'], ['I do not like this tool.', 'en'],
    ['This tool is useful and fast.', 'en'], ['Great', 'en'],
    ['Super', ''], ['12345', ''], ['😀😀', '']
  ];
  for (const [text, expected] of cases) {
    context.input = text;
    assert.equal(vm.runInContext('sourceLanguage(input)', context), expected, text);
  }
  return cases.length;
}

async function checkPageLifecycle() {
  const callbacks = {}, timers = new Set();
  const counts = { created: 0, terminated: 0, translationRequests: 0 };
  class ControlledWorker {
    constructor() { counts.created++; this.stopped = false; }
    terminate() {
      if (!this.stopped) counts.terminated++;
      this.stopped = true;
    }
    postMessage({ id, method }) {
      if (this.stopped) return;
      // Keep a translation in flight. No fixture translation text is returned.
      if (method === 'translate') { counts.translationRequests++; return; }
      const result = method === 'detect' ? 'tr' : true;
      queueMicrotask(() => {
        if (!this.stopped) this.onmessage?.({ data: { id, result } });
      });
    }
  }
  const context = vm.createContext({
    document: {
      currentScript: { src: 'http://localhost/assets/translation/client.js' },
      baseURI: 'http://localhost/', getElementById: () => null
    },
    window: { addEventListener: (name, callback) => { callbacks[name] = callback; } },
    Worker: ControlledWorker, WebAssembly, URL, Blob, DOMException,
    setTimeout: (callback, delay) => {
      const timer = setTimeout(callback, delay); timer.unref(); timers.add(timer); return timer;
    },
    clearTimeout: timer => { clearTimeout(timer); timers.delete(timer); }
  });
  vm.runInContext(read('client.js'), context);
  const api = context.window.AICompassTranslation;
  const waitForRequests = async expected => {
    for (let i = 0; i < 10 && counts.translationRequests !== expected; i++) {
      await new Promise(resolve => setImmediate(resolve));
    }
    assert.equal(counts.translationRequests, expected, 'Worker request did not start');
  };
  try {
    const first = api.translate('Bu iyi');
    const second = api.translate('Bu güzel');
    const finished = Promise.allSettled([first, second]);
    await waitForRequests(1);
    callbacks.pagehide();
    const outcomes = await finished;
    assert.deepEqual(outcomes.map(item => item.status), ['rejected', 'rejected']);
    assert.equal(outcomes[1].reason.name, 'AbortError', 'Queued job must be cancelled');
    assert.deepEqual(counts, { created: 1, terminated: 1, translationRequests: 1 },
      'A queued job must not recreate the worker after pagehide');

    // Returning from the back/forward cache must allow a fresh explicit request.
    const controller = new AbortController();
    const resumed = api.translate('Bu hızlı', { signal: controller.signal });
    const resumedResult = Promise.allSettled([resumed]);
    await waitForRequests(2);
    assert.equal(counts.created, 2);
    controller.abort();
    const [outcome] = await resumedResult;
    assert.equal(outcome.status, 'rejected');
    assert.equal(outcome.reason.name, 'AbortError');
    assert.equal(counts.terminated, 2);
    return counts;
  } finally {
    callbacks.pagehide();
    for (const timer of timers) clearTimeout(timer);
  }
}

(async () => {
  const detectionCases = checkSourceDetection();
  const lifecycle = await checkPageLifecycle();
  console.log(JSON.stringify({ status: 'passed', detectionCases, lifecycle,
    scope: 'Real TinyLD detection and controlled lifecycle only; no translation quality fixture.' }, null, 2));
})().catch(error => { console.error(error); process.exitCode = 1; });
