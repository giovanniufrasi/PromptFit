// Contratti delle API Chrome: simula il contesto invalidato senza avviare Chrome.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const manifest = require('../manifest.json');
const { statusOf } = require('../src/diagnostics/status.js');
const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const bootstrap = read('src/diagnostics/bootstrap.js');
const storageSource = read('src/storage/records.js');
const storeSource = read('src/storage/store.js');
const invalid = () => new Error('Extension context invalidated.');

function environment(configure = () => {}) {
  const calls = { stop: 0, pause: 0, notice: 0, url: 0, removed: 0 };
  const listeners = [], events = {};
  const root = {
    console, Date, location: { hostname: 'chatgpt.com' },
    document: { body: {}, querySelectorAll: () => [] },
    addEventListener: (type, fn) => { events[type] = fn; },
    removeEventListener: (type) => { delete events[type]; },
    PromptFit: {
      __content: { stop() { calls.stop++; } },
      storage: { pause() { calls.pause++; } },
      widget: { showReloadNotice() { calls.notice++; } },
    },
    chrome: { runtime: {
      id: 'test-extension', getManifest: () => manifest,
      getURL: () => { calls.url++; return 'chrome-extension://test-extension/'; },
      onMessage: { addListener: (fn) => listeners.push(fn), removeListener() { calls.removed++; } },
    } },
  };
  configure(root, calls);
  vm.createContext(root);
  assert.doesNotThrow(() => vm.runInContext(bootstrap, root));
  return { root, calls, events, listeners, diagnostics: root.PromptFit.diagnostics };
}

test('addListener con contesto invalidato non produce un errore non gestito', () => {
  const env = environment((root) => { root.chrome.runtime.onMessage.addListener = () => { throw invalid(); }; });
  const report = env.diagnostics.snapshot();
  assert.equal(report.phase, 'needs-reload');
  assert.equal(report.needsReload, true);
  assert.equal(report.ready, false);
  assert.equal(report.error.code, 'EXTENSION_CONTEXT_INVALIDATED');
  assert.match(report.error.message, /Ricarica/);
});

test('getManifest invalidato durante l’avvio viene gestito', () => {
  const env = environment((root) => { root.chrome.runtime.getManifest = () => { throw invalid(); }; });
  assert.equal(env.diagnostics.needsReload, true);
  assert.equal(env.listeners.length, 0);
});

test('un contesto diventato invalido ferma attività e salvataggi una sola volta', () => {
  const env = environment();
  env.root.chrome.runtime.getManifest = () => { throw invalid(); };
  env.diagnostics.snapshot(); env.diagnostics.snapshot();
  assert.equal(env.calls.stop, 1);
  assert.equal(env.calls.pause, 1);
  assert.equal(env.calls.notice, 1);
  env.diagnostics.recordScan({ responses: 7 });
  env.diagnostics.phase('running');
  assert.equal(env.diagnostics.snapshot().phase, 'needs-reload');
});

test('runtime.id assente richiede la ricarica della pagina', () => {
  const env = environment();
  delete env.root.chrome.runtime.id;
  assert.equal(env.diagnostics.ensureContext(), false);
  assert.equal(env.diagnostics.needsReload, true);
});

test('reinserire il bootstrap esistente ricontrolla il contesto senza duplicare listener', () => {
  const env = environment();
  env.root.chrome.runtime.getManifest = () => { throw invalid(); };
  assert.doesNotThrow(() => vm.runInContext(bootstrap, env.root));
  assert.equal(env.listeners.length, 1);
  assert.equal(env.diagnostics.needsReload, true);
});

test('il gestore errori riusa l’URL memorizzato senza richiamare API invalidate', () => {
  const env = environment();
  env.root.chrome.runtime.getURL = () => { throw invalid(); };
  const handle = env.events.error;
  assert.doesNotThrow(() => handle({ filename: 'chrome-extension://test-extension/src/content.js', error: invalid() }));
  assert.equal(env.calls.url, 1);
  assert.equal(env.diagnostics.needsReload, true);
  assert.equal(env.events.error, undefined);
});

test('dispose può rimuovere listener da un contesto già invalidato', () => {
  const env = environment();
  env.root.chrome.runtime.onMessage.removeListener = () => { throw invalid(); };
  assert.doesNotThrow(() => env.diagnostics.invalidate());
  assert.equal(env.diagnostics.needsReload, true);
});

test('la sostituzione della diagnostica tollera soltanto l’invalidazione attesa', () => {
  const env = environment((root) => {
    root.PromptFit.diagnostics = { build: '0.1.8', dispose() { throw invalid(); } };
  });
  assert.equal(env.diagnostics.build, manifest.version);
  assert.equal(env.listeners.length, 1);
  assert.equal(env.diagnostics.needsReload, false);
});

test('un errore diverso in addListener rimane visibile nella diagnostica', () => {
  const env = environment((root) => {
    root.chrome.runtime.onMessage.addListener = () => { throw new Error('errore di configurazione'); };
  });
  const report = env.diagnostics.snapshot();
  assert.equal(report.phase, 'error');
  assert.equal(report.needsReload, false);
  assert.equal(report.error.stage, 'listener');
  assert.match(report.error.message, /configurazione/);
});

test('il controller non avvia observer o scansioni con un contesto invalido', () => {
  const env = environment((root) => { root.chrome.runtime.getManifest = () => { throw invalid(); }; });
  delete env.root.PromptFit.__content;
  let observers = 0;
  env.root.MutationObserver = class { constructor() { observers++; } };
  assert.doesNotThrow(() => vm.runInContext(read('src/content.js'), env.root));
  assert.equal(observers, 0);
  assert.equal(env.root.PromptFit.__content, undefined);
});

test('il popup richiede la ricarica anche se nella pagina rimangono vecchi widget', () => {
  for (const reason of [{ needsReload: true }, { phase: 'needs-reload' },
    { error: { code: 'EXTENSION_CONTEXT_INVALIDATED' } }]) {
    const status = statusOf({ ready: true, page: { widgets: 3, widgetsInViewport: 3 }, ...reason });
    assert.equal(status.needsReload, true);
    assert.match(status.text, /Ricarica la pagina/);
  }
});

function storageEnvironment(local) {
  const calls = { invalidated: 0, failed: 0, warnings: 0 };
  const root = {
    setTimeout: () => 1, clearTimeout() {},
    console: { warn() { calls.warnings++; } },
    chrome: { storage: { local } },
    PromptFit: { diagnostics: {
      invalidate() { calls.invalidated++; }, fail() { calls.failed++; },
    } },
  };
  vm.createContext(root); vm.runInContext(storeSource, root); vm.runInContext(storageSource, root);
  return { storage: root.PromptFit.storage, calls };
}

test('lo storage gestisce gli errori sincroni di get e sospende i successivi salvataggi', async () => {
  let reads = 0;
  const env = storageEnvironment({ get() { reads++; throw invalid(); } });
  env.storage.save({ id: 'first', ts: 1 });
  await assert.doesNotReject(env.storage.flush());
  env.storage.save({ id: 'second', ts: 2 });
  await env.storage.flush();
  assert.equal(reads, 1);
  assert.equal(env.calls.invalidated, 1);
  assert.equal(env.calls.warnings, 0);
});

test('lo storage gestisce un rifiuto asincrono di set senza promessa non gestita', async () => {
  const env = storageEnvironment({ get: async () => ({}), set: async () => { throw invalid(); } });
  env.storage.save({ id: 'test', ts: 1 });
  await assert.doesNotReject(env.storage.flush());
  assert.equal(env.calls.invalidated, 1);
});

test('gli errori di lettura e cancellazione avvisano il chiamante e segnalano l’invalidazione', async () => {
  for (const operation of ['loadAll', 'clearAll']) {
    const env = storageEnvironment({ get() { throw invalid(); }, remove() { throw invalid(); } });
    await assert.rejects(env.storage[operation](), /Extension context invalidated/);
    assert.equal(env.calls.invalidated, 1);
  }
});

test('un errore estraneo viene segnalato e un nuovo tentativo può usare il writer', async () => {
  let broken = false, saved;
  const env = storageEnvironment({
    get() { if (broken) throw new Error('errore temporaneo'); return {}; },
    set: async (value) => { saved = value; },
  });
  await env.storage.loadAll();
  broken = true;
  await env.storage.save({ id: 'test', ts: 1 });
  assert.equal(env.calls.invalidated, 0);
  assert.equal(env.calls.failed, 1);
  assert.equal(env.calls.warnings, 1);
  broken = false;
  await env.storage.save({ id: 'test', ts: 1 });
  assert.equal(Object.values(saved.pf_records_v1)[0].id, 'test');
});
