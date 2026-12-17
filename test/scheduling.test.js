const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../src/content.js'), 'utf8');

function clock() {
  let time = 0, id = 0;
  const tasks = new Map();
  return {
    now: () => time, tasks,
    setTimeout(fn, delay) { const key = ++id; tasks.set(key, { fn, at: time + delay }); return key; },
    clearTimeout(key) { tasks.delete(key); },
    advance(ms) {
      const end = time + ms;
      for (let count = 0; ; count++) {
        assert.ok(count < 1000, 'il controller non deve creare un ciclo di timer');
        const next = [...tasks].filter(([, task]) => task.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
        if (!next) break;
        tasks.delete(next[0]); time = next[1].at; next[1].fn();
      }
      time = end;
    },
  };
}

function environment({ timer = clock(), hidden = false, raf = true, name = 'one' } = {}) {
  let turns = [], frameId = 0;
  const frames = new Map(), events = new Map(), saved = [], shown = [], scans = [];
  const adapter = {
    name: 'chatgpt', matches: () => true, isGenerating: () => false,
    listTurns: () => turns, getText: (el) => el.text, getMessageId: (el) => el.id,
    getSelectedModel: () => ({ slug: 'gpt-6.1-sol', label: 'GPT-6.1 Sol' }),
    getResponseModel: () => null, getThinking: () => ({ detected: false, seconds: null }),
    getActionBar: () => ({}),
  };
  const root = {
    console, Date, performance: { now: timer.now },
    setTimeout: timer.setTimeout, clearTimeout: timer.clearTimeout,
    location: { hostname: 'chatgpt.com', pathname: '/c/' + name },
    document: { body: {}, visibilityState: hidden ? 'hidden' : 'visible', hidden,
      querySelectorAll: () => [],
      addEventListener(type, fn) { events.set('doc:' + type, fn); },
      removeEventListener(type) { events.delete('doc:' + type); } },
    addEventListener(type, fn) { events.set('window:' + type, fn); },
    removeEventListener(type) { events.delete('window:' + type); },
    MutationObserver: class { observe() {} disconnect() {} },
    PromptFitConfig: { STABLE_MS: 0, RESCAN_MS: 70 },
    PromptFit: {
      adapters: [adapter], chatgptAdapter: adapter,
      diagnostics: { phase() {}, recordScan(value) { scans.push(value); } },
      tokenizer: { countTokens: (text) => text.length, isExact: () => false },
      estimator: { estimate: () => ({ assumptions: [] }) },
      widget: { ensureWidget(bar, est, meta) { shown.push(meta.recordId); }, hideFallbackBadge() {} },
      storage: { toRecord: (value) => value, save(value) { saved.push(value); } },
    },
  };
  if (raf) {
    root.requestAnimationFrame = (fn) => { const key = frameId++; frames.set(key, fn); return key; };
    root.cancelAnimationFrame = (key) => frames.delete(key);
  }
  vm.createContext(root); vm.runInContext(source, root);
  const controller = root.PromptFit.__content;
  const exchange = (id, prompt = 'Domanda') => [
    { role: 'user', el: { id: name + ':' + id + ':u', text: prompt } },
    { role: 'assistant', el: { id: name + ':' + id + ':a', text: 'Risposta completa' } },
  ];
  return {
    root, timer, controller, frames, events, saved, shown, scans, exchange,
    turns(value) { turns = value; },
    submit(prompt = 'Domanda') {
      const editor = { value: prompt, closest: () => editor };
      events.get('doc:keydown')({ type: 'keydown', key: 'Enter', target: editor });
    },
    frame() { const jobs = [...frames]; frames.clear(); for (const [, fn] of jobs) fn(); },
    event(name) { const fn = events.get(name); if (fn) fn(); },
    visible() { root.document.hidden = false; root.document.visibilityState = 'visible'; },
  };
}

test('un frame sospeso non blocca indicatori e salvataggio della risposta', () => {
  const env = environment();
  try {
    env.submit(); env.turns(env.exchange('new'));
    env.timer.advance(300);
    assert.equal(env.saved.length, 1);
    assert.equal(env.shown.length, 1);
    assert.equal(env.saved[0].modelSource, 'selection-at-submit');
  } finally { env.controller.stop(); }
});

test('le richieste ripetute si raggruppano e il frame vincente annulla il timer di riserva', () => {
  const env = environment();
  try {
    for (let i = 0; i < 10; i++) env.controller.scheduleScan();
    assert.equal(env.frames.size, 1);
    assert.equal(env.timer.tasks.size, 1);
    env.frame();
    assert.equal(env.scans.length, 1);
    assert.equal(env.timer.tasks.size, 0);
    env.timer.advance(10000);
    assert.equal(env.scans.length, 1, 'una pagina ferma non viene scandita continuamente');
  } finally { env.controller.stop(); }
});

test('senza requestAnimationFrame la scansione usa il timer e poi resta inattiva', () => {
  const env = environment({ raf: false });
  try {
    env.timer.advance(300);
    assert.equal(env.scans.length, 1);
    env.timer.advance(10000);
    assert.equal(env.scans.length, 1);
  } finally { env.controller.stop(); }
});

test('un vecchio frame arrivato dopo il timer non consuma una scansione nuova', () => {
  const env = environment();
  try {
    const stale = [...env.frames.values()][0];
    env.timer.advance(300);
    assert.equal(env.scans.length, 1);
    env.controller.scheduleScan();
    stale();
    assert.equal(env.scans.length, 1);
    env.frame();
    assert.equal(env.scans.length, 2);
    env.timer.advance(10000);
    assert.equal(env.scans.length, 2);
  } finally { env.controller.stop(); }
});

test('il ritorno alla pagina riprende una richiesta senza cambiare conversazione', () => {
  const env = environment({ hidden: true });
  try {
    env.submit(); env.turns(env.exchange('new'));
    env.visible(); env.event('doc:visibilitychange');
    assert.equal(env.saved.length, 1);
    for (const event of ['window:focus', 'window:pageshow']) env.event(event);
    assert.equal(env.saved.length, 1, 'focus e ripristino non duplicano il record');
  } finally { env.controller.stop(); }
});

test('stop annulla frame e timer e rimuove i listener di ripresa', () => {
  const env = environment();
  const stale = [...env.frames.values()][0];
  env.controller.stop();
  assert.equal(env.frames.size, 0);
  assert.equal(env.timer.tasks.size, 0);
  for (const event of ['doc:visibilitychange', 'window:focus', 'window:pageshow']) assert.equal(env.events.has(event), false);
  stale(); env.timer.advance(10000);
  assert.equal(env.scans.length, 0);
});

test('due schede con frame sospesi completano entrambe senza navigazione', () => {
  const timer = clock(), a = environment({ timer, name: 'a' }), b = environment({ timer, name: 'b', hidden: true });
  try {
    for (const env of [a, b]) { env.submit(); env.turns(env.exchange('new')); }
    timer.advance(300);
    assert.equal(a.saved.length, 1);
    assert.equal(b.saved.length, 1);
    assert.notEqual(a.saved[0].conversationKey, b.saved[0].conversationKey);
    a.visible(); b.visible();
    for (const env of [a, b]) { env.event('doc:visibilitychange'); env.event('window:focus'); env.frame(); }
    timer.advance(10000);
    assert.equal(a.saved.length + b.saved.length, 2);
  } finally { a.controller.stop(); b.controller.stop(); }
});
