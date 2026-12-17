// Test degli eventi di invio e della registrazione; il DOM è un confine API simulato.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const manifest = require('../manifest.json');
const source = fs.readFileSync(path.join(__dirname, '../src/content.js'), 'utf8');
const storeSource = fs.readFileSync(path.join(__dirname, '../src/storage/store.js'), 'utf8');
const storageSource = fs.readFileSync(path.join(__dirname, '../src/storage/records.js'), 'utf8');

test('il record conserva nome, origine e data senza salvare il testo della conversazione', () => {
  const storage = require('../src/storage/records.js');
  const tri = { p5: 1, p50: 2, p95: 3 };
  const est = { model: { key: 'tier:frontier', matchedBy: 'tier' }, version: '0.1.0',
    energyWh: tri, co2g: tri, waterMlOnsite: tri, waterMlTotal: tri,
    breakdown: { visibleOutputTokens: 4, inputTokensVisible: 3, hiddenReasoningTokens: tri, observedTps: null } };
  const record = storage.toRecord({ id: 'test', site: 'chatgpt', est, ts: 123,
    modelSlug: 'gpt-6.1-sol', modelLabel: 'GPT-6.1 Sol', modelSource: 'selection-at-submit',
    modelEffort: 'Massimo', conversationKey: '/c/example', text: 'TESTO_PRIVATO_DI_PROVA' });
  assert.equal(record.ts, 123);
  assert.equal(record.modelSource, 'selection-at-submit');
  assert.equal(record.modelLabel, 'GPT-6.1 Sol');
  assert.equal(record.modelEffort, 'Massimo');
  assert.doesNotMatch(JSON.stringify(record), /TESTO_PRIVATO/);
});

function setup() {
  const saved = [], events = {};
  let resetListener = null;
  let turns = [];
  const adapter = {
    name: 'chatgpt', build: manifest.version, matches: () => true, isGenerating: () => false,
    listTurns: () => turns, getText: (el) => el.text, getMessageId: (el) => el.id,
    getModelSlug: () => null, getThinking: () => ({ seconds: null, detected: false }),
    getActionBar: () => ({}),
  };
  const root = {
    console, Date, setTimeout, clearTimeout,
    location: { hostname: 'chatgpt.com', pathname: '/c/recording-test' },
    document: { body: {}, querySelectorAll: () => [],
      addEventListener: (type, fn) => { events[type] = fn; },
      removeEventListener: (type) => { delete events[type]; },
    },
    requestAnimationFrame() {}, MutationObserver: class { observe() {} disconnect() {} },
    PromptFitConfig: { STABLE_MS: 0 },
    PromptFit: {
      adapters: [adapter], chatgptAdapter: adapter,
      tokenizer: { countTokens: (text) => text.length, isExact: () => false },
      estimator: { estimate: () => ({ assumptions: [] }) },
      widget: { ensureWidget() {}, hideFallbackBadge() {} },
      storage: { toRecord: (data) => data, save: (data) => saved.push(data),
        onReset(fn) { resetListener = fn; return () => { resetListener = null; }; } },
    },
  };
  vm.createContext(root); vm.runInContext(source, root);
  function exchange(id, prompt, response) {
    return [
      { el: { id: id + ':user', text: prompt }, role: 'user', exchangeId: id },
      { el: { id: id + ':assistant', text: response }, role: 'assistant', exchangeId: id },
    ];
  }
  return { root, saved, events, exchange,
    reset() { if (resetListener) resetListener(); },
    setTurns(value) { turns = value; },
    scan() { root.PromptFit.__content.scan(); },
    submit(text) { root.PromptFit.__content.noteSubmission(text); },
  };
}

test('aprire una conversazione non importa le risposte storiche nei totali', () => {
  const env = setup();
  env.setTurns(env.exchange('old', 'Prima domanda', 'Prima risposta'));
  env.scan();
  env.setTurns([...env.exchange('older', 'Contesto', 'Risposta storica'), ...env.exchange('old', 'Prima domanda', 'Prima risposta')]);
  env.scan();
  assert.equal(env.saved.length, 0);
});

test('dopo Azzera un metadato o un testo tardivo non risalva la risposta cancellata', () => {
  const env = setup(), old = env.exchange('old', 'Contesto', 'Risposta vecchia');
  env.setTurns(old); env.scan();
  env.submit('Nuova domanda');
  const current = [...old, ...env.exchange('new', 'Nuova domanda', 'Risposta nuova')];
  env.setTurns(current); env.scan();
  assert.equal(env.saved.length, 1);
  env.reset();
  current[current.length - 1].el.text = 'Risposta nuova con metadato tardivo';
  env.scan();
  assert.equal(env.saved.length, 1, 'nessun nuovo tentativo per il record cancellato');
  env.submit('Altra domanda');
  env.setTurns([...current, ...env.exchange('after-clear', 'Altra domanda', 'Altra risposta')]);
  env.scan();
  assert.equal(env.saved.length, 2);
  assert.equal(env.saved[1].id, 'after-clear:assistant');
});

test('una risposta richiesta qui viene salvata anche quando la barra appare soltanto a generazione finita', () => {
  const env = setup();
  const old = env.exchange('old', 'Prima domanda', 'Prima risposta');
  env.setTurns(old); env.scan();
  env.submit('Nuova domanda');
  env.setTurns([...old, ...env.exchange('new', 'Nuova domanda', 'Nuova risposta')]);
  env.scan();
  assert.equal(env.saved.length, 1);
  assert.equal(env.saved[0].id, 'new:assistant');
  env.scan();
  assert.equal(env.saved.length, 1, 'nessun duplicato dopo una nuova scansione');
});

test('l\'intento di invio deve corrispondere alla nuova domanda', () => {
  const env = setup();
  env.submit('Domanda richiesta');
  env.setTurns(env.exchange('other', 'Domanda diversa', 'Risposta diversa'));
  env.scan();
  assert.equal(env.saved.length, 0);
});

test('una domanda ripetuta già presente non viene risalvata', () => {
  const env = setup();
  const old = env.exchange('old', 'Ciao', 'Ciao a te');
  env.setTurns(old); env.scan(); env.submit('Ciao'); env.scan();
  assert.equal(env.saved.length, 0);
  env.setTurns([...old, ...env.exchange('new', 'Ciao', 'Nuova risposta')]);
  env.scan();
  assert.equal(env.saved.length, 1);
  assert.equal(env.saved[0].id, 'new:assistant');
});

test('cambiare conversazione annulla un invio in attesa', () => {
  const env = setup();
  env.submit('Domanda'); env.root.location.pathname = '/c/another';
  env.setTurns(env.exchange('other', 'Domanda', 'Risposta'));
  env.scan();
  assert.equal(env.saved.length, 0);
});

test('Invio nel compositore registra l\'intento, mentre Maiusc+Invio non lo fa', () => {
  for (const shiftKey of [false, true]) {
    const env = setup();
    const editor = { value: 'Domanda', closest: () => editor };
    env.events.keydown({ type: 'keydown', target: editor, key: 'Enter', shiftKey });
    env.setTurns(env.exchange('new', 'Domanda', 'Risposta'));
    env.scan();
    assert.equal(env.saved.length, shiftKey ? 0 : 1);
    env.root.PromptFit.__content.stop();
    assert.equal(env.events.keydown, undefined, 'il riavvio non accumula listener');
  }
});

test('gli invii con Cmd o Ctrl vengono acquisiti solo quando compare la domanda corrispondente', () => {
  for (const modifier of ['metaKey', 'ctrlKey']) {
    const env = setup(), editor = { value: 'Domanda', closest: () => editor };
    env.events.keydown({ type: 'keydown', target: editor, key: 'Enter', [modifier]: true });
    env.scan(); assert.equal(env.saved.length, 0);
    env.setTurns(env.exchange('new', 'Domanda', 'Risposta')); env.scan();
    assert.equal(env.saved.length, 1);
    env.root.PromptFit.__content.stop();
  }
});

test('un compositore su più righe conserva la separazione visibile tra i paragrafi', () => {
  const env = setup();
  const editor = { textContent: 'Prima rigaSeconda riga', innerText: 'Prima riga\nSeconda riga', closest: () => editor };
  env.events.keydown({ type: 'keydown', target: editor, key: 'Enter' });
  env.setTurns(env.exchange('new', 'Prima riga\nSeconda riga', 'Risposta')); env.scan();
  assert.equal(env.saved.length, 1);
  env.root.PromptFit.__content.stop();
});

test('ricaricare il modulo storage mantiene la coda di salvataggio', async () => {
  const memory = {};
  const root = { console, setTimeout: () => 1, clearTimeout,
    chrome: { storage: { local: {
      get: async (key) => ({ [key]: memory[key] }),
      set: async (value) => Object.assign(memory, value),
    } } },
  };
  vm.createContext(root); vm.runInContext(storeSource, root); vm.runInContext(storageSource, root);
  const original = root.PromptFit.storage;
  original.save({ id: 'queued', ts: 1 });
  vm.runInContext(storageSource, root);
  assert.equal(root.PromptFit.storage, original);
  await root.PromptFit.storage.flush();
  assert.equal(Object.values(memory.pf_records_v1)[0].id, 'queued');
});

test('il nuovo client sospende il precedente e conserva i record già salvati', async () => {
  let pauses = 0;
  const existing = { KEY: 'pf_records_v1', build: '0.1.9', pause() { pauses++; },
    flush() { throw new Error('Il vecchio writer non deve essere usato.'); } };
  const root = { PromptFit: { storage: existing }, chrome: { storage: { local: {
    get: async (key) => key === 'pf_records_v1' ? { [key]: { old: { id: 'old', ts: 1 } } } : {},
  } } } };
  vm.createContext(root); vm.runInContext(storeSource, root); vm.runInContext(storageSource, root);
  assert.notEqual(root.PromptFit.storage, existing);
  assert.equal(root.PromptFit.storage.build, manifest.version);
  assert.equal(pauses, 1);
  assert.equal((await root.PromptFit.storage.loadAll())[0].id, 'old');
});
