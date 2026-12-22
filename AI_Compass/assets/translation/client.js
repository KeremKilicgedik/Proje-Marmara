/* AI Compass: local TR ↔ EN translation. Models run only in a dedicated worker. */
(() => {
  'use strict';
  const script = document.currentScript;
  const base = new URL('.', script?.src || document.baseURI);
  const packs = {
    tr: { model: 'tr-en/model.tren.intgemm.alphas.bin.gz', shortlist: 'tr-en/lex.50.50.tren.s2t.bin.gz', vocab: 'tr-en/vocab.tren.spm.gz' },
    en: { model: 'en-tr/model.entr.intgemm.alphas.bin.gz', shortlist: 'en-tr/lex.50.50.entr.s2t.bin.gz', vocab: 'en-tr/vocab.entr.spm.gz' }
  };
  let current = null, serial = 0, queue = Promise.resolve(), jobs = 0, idleTimer, generation = 0;

  const embedded = name => document.getElementById('aic-translation-' + name.replace(/[^a-z0-9]/gi, '-'));
  const resource = name => {
    const node = embedded(name);
    return node ? { base64: node.textContent.trim(), gzip: true } : { url: new URL(name, base).href, gzip: true };
  };
  function scriptURL(name, urls) {
    const node = embedded(name);
    if (!node) return new URL(name, base).href;
    const url = URL.createObjectURL(new Blob([node.textContent], { type: 'text/javascript' }));
    urls.push(url);
    return url;
  }
  function workerURL(urls) {
    const worker = embedded('worker.js');
    if (!worker) return new URL('worker.js', base).href;
    // file:// documents have an opaque origin. A worker cannot reliably
    // import another blob created by that document. Bundle its code into one
    // worker blob and initialize the unmodified glue inside a local factory.
    const parts = ['bergamot-wrapper.js', 'language-detector.js', 'bergamot-glue.js'].map(name => {
      const node = embedded(name);
      if (!node) throw new Error('Missing embedded translation script');
      return node.textContent;
    });
    const url = URL.createObjectURL(new Blob([
      embedded('pako_inflate.min.js').textContent, '\n', parts[0], '\n', parts[1], '\nself.AICCreateBergamotModule = function(Module) {\n',
      parts[2], '\n};\n', worker.textContent
    ], { type: 'text/javascript' }));
    urls.push(url);
    return url;
  }
  const cancelled = () => new DOMException('Translation cancelled', 'AbortError');
  function dispose(state = current, error = new Error('Translation worker stopped')) {
    if (!state) return;
    if (current === state) current = null;
    state.worker?.terminate();
    for (const pending of state.pending.values()) pending.reject(error);
    state.pending.clear();
    for (const url of state.urls) URL.revokeObjectURL(url);
    state.urls.length = 0;
  }
  function rpc(state, method, value) {
    return new Promise((resolve, reject) => {
      const id = ++serial;
      const timer = setTimeout(() => dispose(state, new Error('Translation timeout')), 90000);
      state.pending.set(id, {
        resolve(value) { clearTimeout(timer); resolve(value); },
        reject(error) { clearTimeout(timer); reject(error); }
      });
      try { state.worker.postMessage({ id, method, value }); }
      catch (error) { clearTimeout(timer); state.pending.delete(id); reject(error); }
    });
  }
  async function engine() {
    if (current) return current.ready;
    if (typeof Worker !== 'function' || typeof WebAssembly !== 'object') throw new Error('Local translation is not supported');
    const state = { worker: null, pending: new Map(), urls: [], loaded: new Set(), ready: null };
    current = state;
    state.ready = (async () => {
      try {
        state.worker = new Worker(workerURL(state.urls));
        state.worker.onmessage = ({ data }) => {
          const pending = state.pending.get(data?.id);
          if (!pending) return;
          state.pending.delete(data.id);
          if (data.error) pending.reject(Object.assign(new Error(data.error.message || 'Translation failed'), { code: data.error.code }));
          else pending.resolve(data.result);
        };
        state.worker.onerror = event => { event.preventDefault(); dispose(state, new Error('Translation worker failed')); };
        state.worker.onmessageerror = () => dispose(state, new Error('Invalid worker message'));
        await rpc(state, 'initialize', {
          wrapperURL: embedded('worker.js') ? '' : scriptURL('bergamot-wrapper.js', state.urls),
          glueURL: embedded('worker.js') ? '' : scriptURL('bergamot-glue.js', state.urls),
          detectorURL: embedded('worker.js') ? '' : scriptURL('language-detector.js', state.urls),
          wasm: resource('engine.wasm.gz')
        });
        return state;
      } catch (error) { dispose(state, error); throw error; }
    })();
    return state.ready;
  }
  async function run(text, source, signal) {
    if (signal?.aborted) throw cancelled();
    const abort = () => dispose(current, cancelled());
    signal?.addEventListener('abort', abort, { once: true });
    try {
      let state = await engine();
      if (signal?.aborted) throw cancelled();
      source = source || await rpc(state, 'detect', text);
      if (!['tr', 'en'].includes(source)) throw Object.assign(new Error('Source language is ambiguous'), { code: 'translation_needs_language' });
      // Release the previous model before changing direction on small devices.
      if (state.loaded.size && !state.loaded.has(source) &&
          (window.matchMedia?.('(pointer: coarse)').matches || navigator.deviceMemory <= 4)) {
        dispose(state);
        state = await engine();
      }
      if (!state.loaded.has(source)) {
        const files = packs[source];
        await rpc(state, 'load', { source, model: resource(files.model), shortlist: resource(files.shortlist), vocab: resource(files.vocab) });
        state.loaded.add(source);
      }
      if (signal?.aborted) throw cancelled();
      return await rpc(state, 'translate', { text, source });
    } finally { signal?.removeEventListener('abort', abort); }
  }
  function translate(text, { source = '', signal } = {}) {
    text = String(text || '').replace(/\r\n?/g, '\n');
    if (!text.trim() || text.length > 500 || !['', 'tr', 'en'].includes(source)) return Promise.reject(new Error('Invalid comment'));
    clearTimeout(idleTimer);
    jobs++;
    const epoch = generation;
    const task = () => {
      if (epoch !== generation) throw cancelled();
      return run(text, source, signal);
    };
    const result = queue.then(task, task);
    queue = result.catch(() => {});
    return result.finally(() => {
      jobs--;
      if (!jobs) idleTimer = setTimeout(() => dispose(), 120000);
    });
  }
  window.addEventListener('pagehide', () => { generation++; clearTimeout(idleTimer); dispose(); });
  window.AICompassTranslation = Object.freeze({ translate });
})();
