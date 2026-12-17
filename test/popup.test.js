// Test del collegamento alle API Chrome, senza dipendenze DOM esterne.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const connectionStatus = require('../src/diagnostics/status.js');
const recordsReport = require('../src/storage/report.js');
const manifest = require('../manifest.json');
const source = fs.readFileSync(path.join(__dirname, '../popup/popup.js'), 'utf8');
const ready = () => ({
  ready: true, modules: { estimator: true, adapter: true, widget: true },
  scan: { responses: 2, generating: false },
  modelSelection: { slug: 'gpt-6.1-sol', label: 'GPT-6.1 Sol', effort: 'Massimo' },
  page: { widgets: 2, actionBars: 2, widgetsRendered: 2, widgetsInViewport: 2, widgetsEmpty: 0 },
});
const tick = () => new Promise((resolve) => setImmediate(resolve));

function setup(options = {}) {
  let { url = 'https://chatgpt.com/c/test', connected = false, injectionError = false } = options;
  const elements = new Map();
  const calls = { query: 0, send: 0, inject: [] };
  const intervals = [];
  function element(id) {
    if (!elements.has(id)) elements.set(id, {
      value: id === 'period' ? '7' : '', textContent: '', dataset: {}, disabled: false, attributes: {},
      setAttribute(name, value) { this.attributes[name] = value; },
      listeners: {}, addEventListener(type, callback) { this.listeners[type] = callback; },
      querySelector() { return { replaceChildren() {} }; }, replaceChildren(...items) { this.children = items; },
    });
    return elements.get(id);
  }
  const root = {
    console: { warn() {} }, Date, URL, Blob,
    confirm: () => true,
    document: { getElementById: element },
    setInterval: (callback) => intervals.push(callback),
    PromptFit: {
      connectionStatus,
      recordsReport,
      format: { num: String, energyEquivalent: String },
      i18n: require('../src/ui/i18n.js'),
      storage: { loadAll: async () => [] },
    },
    chrome: {
      runtime: { getManifest: () => manifest },
      tabs: {
        query: async () => { calls.query++; return [{ id: 42, url }]; },
        sendMessage: async (id, message, messageOptions) => {
          calls.send++;
          assert.equal(id, 42); assert.equal(message.type, `promptfit:rescan:${manifest.version}`); assert.equal(messageOptions.frameId, 0);
          if (options.messageError) throw new Error(options.messageError);
          if (!connected) throw new Error('Receiving end does not exist');
          return options.report || ready();
        },
      },
      ...(options.storage ? { storage: { local: options.storage } } : {}),
      scripting: { executeScript: async (injection) => {
        calls.inject.push(injection);
        if (injectionError) throw new Error(injectionError === true ? 'Cannot access this page' : injectionError);
        if (!options.keepDisconnected) connected = true;
      } },
    },
  };
  vm.createContext(root);
  vm.runInContext(source, root);
  return { root, element, calls, intervals };
}

test('aprire il popup non reinserisce automaticamente gli script', async () => {
  const { element, calls } = setup();
  await tick();
  assert.equal(calls.inject.length, 0);
  assert.equal(element('connectionStatus').dataset.kind, 'disconnected');
  assert.equal(JSON.parse(element('diagnostics').textContent).receiver, false);
  assert.equal(element('version').textContent, `v${manifest.version}`);
});

test('il popup mostra la selezione corrente separata dai totali storici', async () => {
  const { element } = setup({ connected: true });
  await tick();
  assert.equal(element('activeModel').textContent, 'Selezione attuale: GPT-6.1 Sol · Massimo');
});

test('Ricollega inserisce i file del manifest nella scheda selezionata e verifica la risposta', async () => {
  const { element, calls } = setup();
  await tick();
  await element('reconnect').listeners.click();
  assert.equal(calls.inject.length, 1);
  assert.equal(calls.inject[0].target.tabId, 42);
  assert.equal(calls.inject[0].world, 'ISOLATED');
  assert.deepEqual(Array.from(calls.inject[0].files), manifest.content_scripts[0].js);
  assert.equal(element('connectionStatus').dataset.kind, 'ok');
  assert.equal(element('reconnect').disabled, false);
});

test('le pagine estranee non ricevono messaggi o script', async () => {
  const { element, calls } = setup({ url: 'https://example.org/' });
  await tick();
  await element('reconnect').listeners.click();
  assert.equal(calls.send, 0);
  assert.equal(calls.inject.length, 0);
  assert.match(element('connectionStatus').textContent, /Apri una conversazione/);
});

test('un errore di autorizzazione produce istruzioni e riabilita il pulsante', async () => {
  const { element } = setup({ injectionError: true });
  await tick();
  await element('reconnect').listeners.click();
  assert.equal(element('connectionStatus').dataset.kind, 'error');
  assert.match(element('connectionStatus').textContent, /accedere/);
  assert.equal(element('reconnect').disabled, false);
  assert.match(element('diagnostics').textContent, /Cannot access this page/);
});

test('Ricollega aggiorna gli script anche quando esiste già un collegamento', async () => {
  const { element, calls } = setup({ connected: true });
  await tick();
  await element('reconnect').listeners.click();
  assert.equal(calls.inject.length, 1);
  assert.equal(element('connectionStatus').dataset.kind, 'ok');
});

test('il controllo periodico aggiorna lo stato senza reinserire gli script', async () => {
  const { calls, intervals } = setup({ connected: true });
  await tick();
  const before = calls.send;
  await intervals[0]();
  assert.ok(calls.send > before);
  assert.equal(calls.inject.length, 0);
});

test('un contesto invalidato propone la ricarica e non tenta un altro reinserimento', async () => {
  const options = { connected: true, messageError: 'Extension context invalidated.' };
  const { element, calls, intervals } = setup(options);
  await tick();
  assert.match(element('connectionStatus').textContent, /Ricarica la pagina/);
  assert.equal(element('reconnect').disabled, true);
  await element('reconnect').listeners.click();
  assert.equal(calls.inject.length, 0);
  options.messageError = null;
  await intervals[0]();
  assert.equal(element('connectionStatus').dataset.kind, 'ok');
  assert.equal(element('reconnect').disabled, false);
});

test('un report di invalidazione ha precedenza sul reinserimento manuale', async () => {
  const { element, calls } = setup({ connected: true, report: { needsReload: true } });
  await tick();
  await element('reconnect').listeners.click();
  assert.equal(calls.inject.length, 0);
  assert.equal(element('reconnect').disabled, true);
});

test('se il ricevitore manca anche dopo Ricollega il popup richiede di ricaricare ChatGPT', async () => {
  const { element, calls } = setup({ keepDisconnected: true });
  await tick();
  await element('reconnect').listeners.click();
  assert.equal(calls.inject.length, 1);
  assert.match(element('connectionStatus').textContent, /Ricarica la pagina/);
  assert.equal(element('reconnect').disabled, true);
});

test('l’invalidazione durante executeScript non viene mostrata come errore di autorizzazione', async () => {
  const { element } = setup({ injectionError: 'Extension context invalidated.' });
  await tick();
  await element('reconnect').listeners.click();
  assert.equal(element('connectionStatus').dataset.kind, 'waiting');
  assert.equal(element('reconnect').disabled, true);
});

test('lettura, esportazione e cancellazione gestiscono le promesse di storage invalidate', async () => {
  for (const [id, event] of [['period', 'change'], ['export', 'click'], ['clear', 'click']]) {
    const { root, element } = setup({ connected: true });
    await tick();
    const reject = async () => { throw new Error('Extension context invalidated.'); };
    root.PromptFit.storage.loadAll = reject;
    root.PromptFit.storage.clearAll = reject;
    await assert.doesNotReject(element(id).listeners[event]());
    assert.match(element('connectionStatus').textContent, /Ricarica la pagina/);
    assert.match(element('summary').textContent, /Riapri il popup/);
  }
});

test('l’interruttore Allenamento parte dalla scelta salvata, la inverte e la salva', async () => {
  const data = { pf_training_enabled: true };
  const storage = { get: async (key) => ({ [key]: data[key] }), set: async (value) => Object.assign(data, value) };
  const { element } = setup({ storage });
  await tick(); await tick();
  assert.equal(element('training').attributes['aria-checked'], 'true');
  assert.equal(element('trainingSection').hidden, false);
  await element('training').listeners.click();
  assert.equal(element('training').attributes['aria-checked'], 'false');
  assert.equal(element('trainingSection').hidden, true);
  assert.equal(data.pf_training_enabled, false);
});

test('i controlli periodici non fanno lampeggiare il pulsante Ricollega pagina', async () => {
  const { element, intervals } = setup({ connected: true });
  await tick(); await tick();
  const states = [];
  const button = element('reconnect');
  let value = button.disabled;
  Object.defineProperty(button, 'disabled', { get: () => value, set: (v) => { value = v; states.push(v); } });
  for (const run of intervals) run();
  await tick(); await tick();
  assert.equal(states.includes(true), false, 'mai disattivato durante un controllo periodico');
  assert.equal(button.disabled, false);
});

test('il collegamento "Informazioni tecniche" apre e chiude il riquadro tecnico', async () => {
  const { element } = setup();
  await tick();
  element('tech').hidden = true;
  let revealed = 0;
  element('tech').scrollIntoView = () => { revealed++; }; // il popup è alto al massimo 600 px
  element('techToggle').listeners.click();
  assert.equal(element('tech').hidden, false);
  assert.equal(revealed, 1, 'il riquadro aperto viene portato in vista');
  assert.equal(element('techToggle').attributes['aria-expanded'], 'true');
  element('techToggle').listeners.click();
  assert.equal(element('tech').hidden, true);
  assert.equal(element('techToggle').attributes['aria-expanded'], 'false');
});
