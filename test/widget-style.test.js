const test = require('node:test');
const assert = require('node:assert/strict');
const widget = require('../src/ui/widget.js');
const manifest = require('../manifest.json');

// Confine CSSOM: i valori letti sono serializzati dal browser, non il testo
// passato a setProperty. Per esempio margin:0 viene restituito come 0px.
function cssStyle(onWrite = () => {}) {
  const values = new Map(), priorities = new Map();
  return {
    getPropertyValue: (name) => values.get(name) || '',
    getPropertyPriority: (name) => priorities.get(name) || '',
    setProperty(name, value, priority = '') {
      onWrite();
      values.set(name, ['margin', 'padding', 'border'].includes(name) && value === '0' ? '0px' : value);
      priorities.set(name, priority);
    },
  };
}

function mounted() {
  let writes = 0;
  const doc = { createElement: () => ({ style: cssStyle() }) };
  const bar = { closest: () => null, children: [], lastElementChild: null, nextElementSibling: null,
    matches: () => false, parentNode: { children: [] } };
  const attrs = { 'data-pf-key': 'stable', 'data-pf-owner': 'answer', 'data-pf-build': manifest.version };
  const host = { ownerDocument: doc, style: cssStyle(() => writes++), parentNode: bar,
    matches: () => true, getAttribute: (name) => attrs[name] || null,
    shadowRoot: { querySelectorAll: () => [{}, {}, {}] } };
  bar.children = [host]; bar.lastElementChild = host; bar.parentNode.children = [bar];
  return { bar, host, writes: () => writes, meta: { key: 'stable', recordId: 'answer' } };
}

test('le scansioni di un widget sano non riscrivono stili già serializzati dal CSSOM', () => {
  const env = mounted();
  widget.ensureWidget(env.bar, {}, env.meta);
  assert.equal(env.host.style.getPropertyValue('margin'), '0px');
  const initialWrites = env.writes();
  for (let i = 0; i < 4; i++) widget.ensureWidget(env.bar, {}, env.meta);
  assert.equal(env.writes(), initialWrites);
});

test('gli stili modificati esternamente vengono ripristinati una volta e poi rimangono stabili', () => {
  const env = mounted();
  widget.ensureWidget(env.bar, {}, env.meta);
  env.host.style.setProperty('display', 'none');
  widget.ensureWidget(env.bar, {}, env.meta);
  assert.equal(env.host.style.getPropertyValue('display'), 'inline-flex');
  assert.equal(env.host.style.getPropertyPriority('display'), 'important');
  const repairedWrites = env.writes();
  widget.ensureWidget(env.bar, {}, env.meta);
  assert.equal(env.writes(), repairedWrites);
});
