const test = require('node:test');
const assert = require('node:assert/strict');
const adapter = require('../src/adapters/chatgpt.js');

const rectangle = (size) => ({ width: size, height: size, top: 0, left: 0, right: size, bottom: size });
function page({ layout = false, hidden = false } = {}) {
  const nodes = [];
  const doc = { hidden, body: { getBoundingClientRect: () => rectangle(layout ? 100 : 0) },
    defaultView: { getComputedStyle: (el) => el.css || {} },
    querySelector: (selector) => nodes.find((el) => el.selector === selector) || null,
    querySelectorAll: (selector) => nodes.filter((el) => selector.split(',').includes(el.selector)),
  };
  function stop({ selector = '[data-testid="stop-button"]', size = layout ? 32 : 0, css = {}, parent = null, hidden = false } = {}) {
    const el = { selector, ownerDocument: doc, nodeType: 1, css, hidden, parentElement: parent,
      getAttribute: () => null, closest: () => null, getBoundingClientRect: () => rectangle(size) };
    nodes.push(el); return el;
  }
  return { doc, stop };
}

test('uno Stop in un ramo nascosto non prolunga la generazione', () => {
  const env = page();
  env.stop({ parent: { nodeType: 1, hidden: true, getAttribute: () => null, parentElement: null } });
  assert.equal(adapter.isGenerating(env.doc), false);
});

test('uno Stop senza layout viene ignorato quando il documento ha geometria', () => {
  const env = page({ layout: true });
  env.stop({ size: 0 });
  assert.equal(adapter.isGenerating(env.doc), false);
});

test('lo Stop renderizzato viene trovato anche dopo una copia nascosta con un altro selettore', () => {
  const env = page({ layout: true });
  env.stop({ css: { display: 'none' } });
  env.stop({ selector: '[data-testid="composer-stop-button"]' });
  assert.equal(adapter.isGenerating(env.doc), true);
});

test('il fallback semantico riconosce uno Stop nei DOM privi di geometria', () => {
  const env = page(); env.stop();
  assert.equal(adapter.isGenerating(env.doc), true);
});

test('una scheda in secondo piano può avere una generazione reale', () => {
  const env = page({ layout: true, hidden: true }); env.stop();
  assert.equal(adapter.isGenerating(env.doc), true);
});
