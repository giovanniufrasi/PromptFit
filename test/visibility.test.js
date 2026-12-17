const test = require('node:test');
const assert = require('node:assert/strict');
const widget = require('../src/ui/widget.js');
const { statusOf } = require('../src/diagnostics/status.js');
const manifest = require('../manifest.json');

function host({ content = true, visible = true, build = manifest.version,
  rect = { width: 180, height: 32, top: 100, bottom: 132, left: 200, right: 380 } } = {}) {
  return {
    nodeType: 1, parentElement: null,
    shadowRoot: content ? { querySelector: () => ({}), querySelectorAll: () => [{}, {}, {}] } : null,
    // La lingua dell'host coincide con quella corrente, come per un indicatore appena disegnato.
    getAttribute: (name) => name === 'data-pf-lang'
      ? (globalThis.PromptFit && globalThis.PromptFit.i18n ? globalThis.PromptFit.i18n.lang() : null)
      : name === 'data-pf-theme' ? null : build,
    getBoundingClientRect: () => rect,
    checkVisibility: () => visible,
  };
}

test('un indicatore con contenuto e dimensioni positive risulta visibile', () => {
  const state = widget.measureVisibility(host());
  assert.equal(state.healthy, true);
  assert.equal(state.rendered, true);
  assert.equal(state.inViewport, true);
});

test('un host rimasto senza Shadow DOM non è un indicatore valido', () => {
  const state = widget.measureVisibility(host({ content: false }));
  assert.equal(state.content, false);
  assert.equal(state.healthy, false);
  assert.equal(state.rendered, false);
});

test('la sola presenza nel DOM non basta se il layout ha dimensioni nulle', () => {
  const state = widget.measureVisibility(host({ rect: { width: 0, height: 0, top: 100, bottom: 100, left: 200, right: 200 } }));
  assert.equal(state.healthy, true);
  assert.equal(state.rendered, false);
  assert.equal(state.inViewport, false);
});

test('un elemento nascosto dal CSS non risulta visibile anche se ha dimensioni', () => {
  assert.equal(widget.measureVisibility(host({ visible: false })).rendered, false);
});

test('gli indicatori fuori dalla finestra restano distinti da quelli visibili', () => {
  const state = widget.measureVisibility(host({ rect: { width: 180, height: 32, top: 2000, bottom: 2032, left: 200, right: 380 } }));
  assert.equal(state.rendered, true);
  assert.equal(state.inViewport, false);
});

test('il report separa host, contenuto, layout e visibilità nella finestra', () => {
  const values = [host(), host({ content: false }), host({ visible: false })];
  const summary = widget.visibilitySummary({ querySelectorAll: () => values });
  assert.deepEqual(summary, { widgets: 3, widgetsRendered: 1, widgetsInViewport: 1, widgetsEmpty: 1, widgetsInUserControls: 0 });
});

test('l\'interfaccia rifiuta di inserire un indicatore nei controlli dell\'utente', () => {
  const userBar = { closest: () => ({}) };
  assert.throws(() => widget.ensureWidget(userBar, {}, {}), /controlli utente/);
});

function report(page) {
  return { ready: true, modules: { widget: true }, scan: { responses: 4 }, page };
}

test('il caso dello screenshot non viene dichiarato riuscito con quattro host invisibili', () => {
  const status = statusOf(report({ widgets: 4, widgetsRendered: 0, widgetsInViewport: 0, widgetsEmpty: 0 }));
  assert.equal(status.kind, 'waiting');
  assert.match(status.text, /nessuno risulta visibile/);
});

test('un report privo di misure di visibilità resta in attesa', () => {
  assert.equal(statusOf(report({ widgets: 4 })).kind, 'waiting');
});

test('il popup conferma gli indicatori visibili nella finestra', () => {
  const status = statusOf(report({ widgets: 4, widgetsRendered: 4, widgetsInViewport: 2, widgetsEmpty: 0 }));
  assert.equal(status.kind, 'ok');
  assert.match(status.text, /2 visibili sullo schermo/);
});

test('un contenitore vuoto viene segnalato come problema di interfaccia', () => {
  const status = statusOf(report({ widgets: 4, widgetsRendered: 0, widgetsInViewport: 0, widgetsEmpty: 4 }));
  assert.equal(status.kind, 'error');
});
