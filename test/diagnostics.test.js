const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const { supportedUrl, statusOf } = require('../src/diagnostics/status.js');
const bootstrap = fs.readFileSync(path.join(__dirname, '../src/diagnostics/bootstrap.js'), 'utf8');
const content = fs.readFileSync(path.join(__dirname, '../src/content.js'), 'utf8');
const manifest = require('../manifest.json');
const running = (over = {}) => ({
  ready: true, error: null, modules: { estimator: true, adapter: true, widget: true },
  scan: { responses: 2, generating: false },
  page: { widgets: 2, actionBars: 2, widgetsRendered: 2, widgetsInViewport: 2, widgetsEmpty: 0 }, ...over,
});

test('la diagnostica distingue URL supportati e pagine estranee', () => {
  assert.equal(supportedUrl('https://chatgpt.com/c/example'), true);
  assert.equal(supportedUrl('https://chat.openai.com/'), true);
  for (const url of ['chrome://extensions', 'file:///demo.html', 'http://chatgpt.com/',
    'https://chatgpt.com.example.org/', 'invalid']) assert.equal(supportedUrl(url), false, url);
});

test('un content script assente propone il ricollegamento', () => {
  const status = statusOf(null);
  assert.equal(status.kind, 'disconnected');
  assert.match(status.text, /Ricollega/);
});

test('un modulo mancante viene segnalato prima di dichiarare attiva la pagina', () => {
  assert.equal(statusOf(running({ modules: { estimator: false } })).kind, 'error');
  assert.equal(statusOf(running({ ready: false })).kind, 'error');
});

test('un errore del motore è distinto dal mancato collegamento', () => {
  const status = statusOf(running({ error: { stage: 'scan', message: 'errore di prova' } }));
  assert.equal(status.kind, 'error');
  assert.match(status.text, /errore di prova/);
});

test('il popup conferma il collegamento soltanto quando esistono indicatori', () => {
  assert.equal(statusOf(running()).kind, 'ok');
  assert.equal(statusOf(running({ page: { widgets: 0, actionBars: 2 } })).kind, 'waiting');
});

test('una risposta in generazione e una struttura non riconosciuta hanno stati diversi', () => {
  const page = { widgets: 0, actionBars: 2 };
  const busy = statusOf(running({ page, scan: { responses: 0, generating: true } }));
  const unsupported = statusOf(running({ page, scan: { responses: 0, generating: false } }));
  assert.equal(busy.kind, 'waiting');
  assert.equal(unsupported.kind, 'error');
  assert.match(unsupported.text, /struttura/);
});

test('una pagina senza conversazione resta in attesa', () => {
  const status = statusOf(running({ page: { widgets: 0 }, scan: { responses: 0 } }));
  assert.equal(status.kind, 'waiting');
  assert.match(status.text, /Apri una conversazione/);
});

function environment() {
  const listeners = [];
  const events = {};
  const frames = [];
  const root = {
    console: { warn() {} }, URL, Date, setTimeout, clearTimeout,
    location: { hostname: 'chatgpt.com' },
    document: { body: {}, querySelectorAll: () => [] },
    addEventListener: (type, callback) => { events[type] = callback; },
    requestAnimationFrame: (callback) => frames.push(callback),
    chrome: { runtime: {
      id: 'test-extension', getManifest: () => manifest,
      getURL: (value) => `chrome-extension://test-extension/${value}`,
      onMessage: { addListener: (callback) => listeners.push(callback) },
    } },
  };
  vm.createContext(root);
  vm.runInContext(bootstrap, root);
  return { root, listeners, events, frames };
}

test('il bootstrap risponde anche quando gli altri moduli non sono stati caricati', () => {
  const { root, listeners } = environment();
  let report;
  listeners[0]({ type: 'promptfit:inspect' }, { id: 'test-extension' }, (value) => { report = value; });
  assert.equal(report.version, manifest.version);
  assert.equal(report.ready, false);
  assert.equal(report.modules.estimator, false);
  assert.equal(report.page.widgets, 0);
  assert.equal(listeners.length, 1);
  vm.runInContext(bootstrap, root);
  assert.equal(listeners.length, 1, 'il reinserimento non duplica il listener');
});

test('il bootstrap ignora richieste estranee e mittenti diversi', () => {
  const { listeners } = environment();
  let replies = 0;
  const reply = () => replies++;
  listeners[0]({ type: 'other' }, { id: 'test-extension' }, reply);
  listeners[0]({ type: 'promptfit:inspect' }, { id: 'other-extension' }, reply);
  assert.equal(replies, 0);
});

test('il report contiene contatori e stato, senza aggiungere il testo della pagina', () => {
  const { root } = environment();
  root.document.querySelectorAll = () => [{ textContent: 'TESTO_PRIVATO_DI_PROVA' }];
  const report = root.PromptFit.diagnostics.snapshot();
  assert.equal(report.page.actionBars, 1);
  assert.doesNotMatch(JSON.stringify(report), /TESTO_PRIVATO/);
});

test('gli errori della pagina non vengono scambiati per errori di PromptFit', () => {
  const { root, events } = environment();
  events.error({ filename: 'https://chatgpt.com/page.js', message: 'errore pagina' });
  assert.equal(root.PromptFit.diagnostics.snapshot().error, null);
  events.error({ filename: 'chrome-extension://test-extension/src/content.js', message: 'errore estensione' });
  assert.equal(root.PromptFit.diagnostics.snapshot().error.message, 'errore estensione');
});

test('un avvio fallito non blocca il tentativo successivo', () => {
  const { root, frames } = environment();
  root.PromptFit.adapters = [{ name: 'chatgpt', matches: () => true, isGenerating: () => false, listTurns: () => [] }];
  vm.runInContext(content, root); // MutationObserver non è ancora disponibile.
  assert.equal(root.PromptFit.__contentStarted, false);
  assert.equal(root.PromptFit.diagnostics.snapshot().error.stage, 'startup');
  root.MutationObserver = class { observe() {} };
  vm.runInContext(content, root);
  assert.equal(root.PromptFit.__contentStarted, true);
  assert.ok(root.PromptFit.__content);
  frames.forEach((callback) => callback());
  assert.equal(root.PromptFit.diagnostics.snapshot().error, null);
  assert.equal(root.PromptFit.diagnostics.snapshot().phase, 'running');
  assert.equal(root.PromptFit.diagnostics.snapshot().scheduling.pending, false);
  assert.equal(root.PromptFit.diagnostics.snapshot().scheduling.lastTrigger, 'frame');
});

test('un adapter precedente viene distinto dai moduli caricati correttamente', () => {
  const report = running({ implementation: { sameAdapter: false } });
  assert.equal(statusOf(report).kind, 'error');
  assert.match(statusOf(report).text, /adapter precedente/);
});

test('il riavvio interrompe il vecchio controller e usa il nuovo adapter', () => {
  const { root, frames } = environment();
  const observers = [];
  root.MutationObserver = class {
    constructor() { this.disconnected = false; observers.push(this); }
    observe() {}
    disconnect() { this.disconnected = true; }
  };
  const makeAdapter = () => ({ name: 'chatgpt', build: manifest.version, matches: () => true,
    isGenerating: () => false, listTurns: () => [] });
  const first = makeAdapter();
  root.PromptFit.adapters = [first]; root.PromptFit.chatgptAdapter = first;
  vm.runInContext(content, root);
  const original = root.PromptFit.__content;
  const second = makeAdapter();
  root.PromptFit.adapters = [second]; root.PromptFit.chatgptAdapter = second;
  vm.runInContext(content, root);
  assert.notEqual(root.PromptFit.__content, original);
  assert.equal(root.PromptFit.__content.adapter, second);
  assert.equal(observers[0].disconnected, true);
  frames.forEach((callback) => callback());
  const report = root.PromptFit.diagnostics.snapshot();
  assert.equal(report.implementation.sameAdapter, true);
  assert.equal(report.implementation.activeAdapterBuild, manifest.version);
  assert.equal(report.implementation.contentBuild, manifest.version);
});

test('i messaggi diagnostici distinguono le versioni degli script', () => {
  const { listeners } = environment();
  let report;
  listeners[0]({ type: `promptfit:inspect:${manifest.version}` }, { id: 'test-extension' }, (value) => { report = value; });
  assert.ok(report);
  let unexpected = false;
  listeners[0]({ type: 'promptfit:inspect:0.1.2' }, { id: 'test-extension' }, () => { unexpected = true; });
  assert.equal(unexpected, false);
});
