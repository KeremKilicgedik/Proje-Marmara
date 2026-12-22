/* AI Compass local translation worker. Vendor code and model licences are in this directory. */
'use strict';
let backend = null;
let tasks = Promise.resolve();

async function bytes(resource) {
  let data;
  if (typeof resource?.base64 === 'string') {
    const raw = atob(resource.base64);
    data = new Uint8Array(raw.length);
    for (let i=0; i<raw.length; i++) data[i]=raw.charCodeAt(i);
  } else if (typeof resource?.url === 'string') {
    // Small, retryable ranges for mobile connections. Static hosts can return the full file.
    const chunkSize = 131072;
    async function readRange(offset) {
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const response = await fetch(resource.url, {
            credentials: 'same-origin', headers: { Range: 'bytes=' + offset + '-' + (offset + chunkSize - 1) }
          });
          if (offset === 0 && response.status === 200) {
            data = new Uint8Array(await response.arrayBuffer());
            return data.length;
          }
          const range = /^bytes (\d+)-(\d+)\/(\d+)$/.exec(response.headers.get('Content-Range') || '');
          if (response.status !== 206 || !range || +range[1] !== offset) throw Error('Invalid model range');
          const part = new Uint8Array(await response.arrayBuffer());
          if (part.length !== Math.min(chunkSize, +range[3] - offset)) throw Error('Incomplete model range');
          if (!data) data = new Uint8Array(+range[3]);
          data.set(part, offset);
          return part.length;
        } catch (error) {
          if (attempt === 2) throw error;
        }
      }
    }
    let next = await readRange(0);
    async function fill() {
      while (next < data.length) {
        const offset = next;
        next += chunkSize;
        await readRange(offset);
      }
    }
    await Promise.all([fill(), fill(), fill(), fill()]);
  } else throw new Error('Missing translation asset');
  if (!resource.gzip) return data.buffer;
  if (data[0] !== 31 || data[1] !== 139) return data.buffer;
  if (typeof DecompressionStream !== 'function') {
    if (!self.pako) importScripts('pako_inflate.min.js');
    return self.pako.ungzip(data).buffer;
  }
  return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

async function initialize(config) {
  if (!self.AICBergamotWorker) {
    importScripts(config.wrapperURL);
    const detector = await bytes({url: config.detectorURL});
    const script = URL.createObjectURL(new Blob([detector], {type:'text/javascript'}));
    try { importScripts(script); } finally { URL.revokeObjectURL(script); }
  }
  backend = new self.AICBergamotWorker();
  const wasm = await bytes(config.wasm);
  // The matched WASM and Emscripten glue are bundled. No native browser AI API,
  // CDN, external model download, user activation or API key is involved.
  backend.loadModule = function () {
    return new Promise((resolve, reject) => {
      Object.assign(Module, {
        print: () => {}, printErr: () => {},
        onAbort: reason => reject(new Error(String(reason))),
        instantiateWasm: (info, accept) => {
          WebAssembly.instantiate(wasm, { ...info, wasm_gemm: this.linkFallbackIntGemm(info) })
            .then(({ instance }) => accept(instance)).catch(reject);
          return {};
        },
        onRuntimeInitialized: () => resolve(Module)
      });
      self.Module = Module;
      try {
        if (self.AICCreateBergamotModule) self.AICCreateBergamotModule(Module);
        else importScripts(config.glueURL);
      } catch (error) { reject(error); }
    });
  };
  await backend.initialize({ cacheSize: 0, useNativeIntGemm: false });
  return true;
}

function sourceLanguage(text) {
  const cleaned = text.replace(/https?:\/\/\S+|\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/gi, ' ');
  const folded = cleaned.toLocaleLowerCase('tr').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
  const words = folded.match(/[a-z]+/g) || [];
  // Short comments need lexical evidence as well as character n-grams. These
  // cues identify the source language; all translation is neural inference.
  const tr = new Set('bu bir ve icin ama cok guzel harika iyi kotu hizli yavas kolay zor kullanisli basarili mukemmel tesekkurler merhaba begendim begendik sevdim begenmedim faydali ucretsiz ucretli arayuz arac uygulama yazilim kullaniyorum ediyor oneririm calisiyor olmuyor bence gayet oldukca gercekten ozellikle'.split(' '));
  const en = new Set('the this that these those is are was were and but for with very good bad great excellent amazing awesome useful helpful fast slow easy difficult free paid interface tool app software love like works working thanks thank hello recommend really quite especially does'.split(' '));
  let ts = 0, es = 0;
  for (const word of words) { if (tr.has(word)) ts++; if (en.has(word)) es++; }
  if (/\bnot\s+(?:al|alma|almak|aliyor|aliyorum|alabiliyor|tut|tutma|tutmak|tutuyor|tutuyorum|cikarmak)\b/.test(folded)) return 'tr';
  if (/[ğışİ]/.test(cleaned) && es <= 1) return 'tr';
  if (ts > es && (ts >= 2 || es === 0)) return 'tr';
  if (es > ts && (es >= 2 || ts === 0)) return 'en';
  if (/[ğışİ]/.test(cleaned) && es <= ts) return 'tr';
  const found = self.AICLanguageDetector.detectAll(cleaned, { only: ['tr', 'en'] });
  if (!found.length) return /[çöü]/i.test(cleaned) ? 'tr' : '';
  const first = found[0], second = found[1];
  return !second || first.accuracy > second.accuracy * 1.5 ? first.lang : '';
}

async function loadPack(value) {
  if (!backend || !['tr', 'en'].includes(value.source)) throw new Error('Invalid language pack');
  const from = value.source, to = from === 'tr' ? 'en' : 'tr';
  if (backend.hasTranslationModel({ from, to })) return true;
  const model = await bytes(value.model);
  const shortlist = await bytes(value.shortlist);
  const vocab = await bytes(value.vocab);
  backend.loadTranslationModel({ from, to }, { model, shortlist, vocabs: [vocab], config: { 'gemm-precision': 'int8shiftAlphaAll' } });
  return true;
}

function translate(value) {
  const { text, source } = value;
  if (!backend || typeof text !== 'string' || text.length > 500 || !['tr', 'en'].includes(source)) throw new Error('Invalid translation request');
  const target = source === 'tr' ? 'en' : 'tr';
  // Translate every nonempty line, retaining line breaks, blank lines and
  // leading/trailing spaces. No paragraph or category comment is truncated.
  const lines = text.split('\n');
  const inputs = lines.filter(line => line.trim()).map(line => ({ text: line.trim(), html: false, qualityScores: false }));
  const translated = backend.translate({ models: [{ from: source, to: target }], texts: inputs });
  if (translated.length !== inputs.length) throw new Error('Incomplete translation');
  let index = 0;
  const result = lines.map(line => {
    if (!line.trim()) return line;
    const output = translated[index++]?.target?.text;
    if (typeof output !== 'string' || !output.trim()) throw new Error('Empty translation');
    return (line.match(/^\s*/)?.[0] || '') + output.trim() + (line.match(/\s*$/)?.[0] || '');
  }).join('\n');
  return { translatedText: result, sourceLanguage: source, targetLanguage: target, provider: 'Bergamot local' };
}

self.onmessage = ({ data }) => {
  const { id, method, value } = data || {};
  if (!Number.isInteger(id)) return;
  const task = async () => {
    try {
      let result;
      if (method === 'initialize') result = await initialize(value);
      else if (method === 'detect') result = sourceLanguage(String(value || ''));
      else if (method === 'load') result = await loadPack(value);
      else if (method === 'translate') result = translate(value);
      else throw new Error('Unknown translation operation');
      self.postMessage({ id, result });
    } catch (error) { self.postMessage({ id, error: { message: error.message, code: error.code || '' } }); }
  };
  tasks = tasks.then(task, task);
};
