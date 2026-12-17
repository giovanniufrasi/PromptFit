const test = require('node:test');
const assert = require('node:assert/strict');
const adapter = require('../src/adapters/chatgpt.js');
const { sharedControls } = require('./helpers/controls.js');

test('il selettore sceglie i controlli assistente anche quando i controlli utente sono i primi', () => {
  const { turn, userBar, assistantBar } = sharedControls();
  assert.equal(turn.querySelector('.turn-action-controls'), userBar, 'il DOM restituisce prima la barra utente');
  assert.equal(adapter.getActionBar(turn), assistantBar);
});

test('il selettore non ripiega sui controlli utente se la barra assistente manca', () => {
  const { turn, userBar, userButton } = sharedControls();
  turn.querySelectorAll = (selector) => selector === '.turn-action-controls' ? [userBar]
    : selector.includes('button') ? [userButton] : [];
  assert.equal(adapter.getActionBar(turn), null);
});

test('il selettore mantiene il fallback Copia del layout precedente', () => {
  const actions = {};
  const copy = { parentElement: actions, closest: () => null };
  const turn = { closest: () => null, matches: () => false,
    querySelectorAll: (selector) => selector.includes('button') ? [copy] : [],
  };
  assert.equal(adapter.getActionBar(turn), actions);
});

function rect(width, height, top = 226) {
  return { width, height, x: 355, y: top, left: 355, right: 355 + width, top, bottom: top + height };
}

test('una barra renderizzata prevale sulla copia con rettangolo nullo incontrata per prima', () => {
  const { turn, assistantBar } = sharedControls();
  assistantBar.getBoundingClientRect = () => rect(0, 0);
  const live = { ...assistantBar, getBoundingClientRect: () => rect(507, 32) };
  turn.querySelectorAll = (selector) => selector === '.turn-action-controls' ? [assistantBar, live] : [];
  assert.equal(adapter.getActionBar(turn), live);
});

test('tra due copie renderizzate la barra nella finestra precede quella fuori schermo', () => {
  const { turn, assistantBar } = sharedControls();
  assistantBar.getBoundingClientRect = () => rect(507, 32, 2000);
  const live = { ...assistantBar, getBoundingClientRect: () => rect(507, 32) };
  turn.querySelectorAll = (selector) => selector === '.turn-action-controls' ? [assistantBar, live] : [];
  assert.equal(adapter.getActionBar(turn), live);
});

test('senza geometria disponibile rimane il riconoscimento semantico delle barre', () => {
  const { turn, assistantBar } = sharedControls();
  assistantBar.getBoundingClientRect = () => rect(0, 0);
  assert.equal(adapter.getActionBar(turn), assistantBar);
});

test('anche il fallback Copia sceglie il comando renderizzato', () => {
  const hiddenParent = {}, liveParent = {};
  const hidden = { parentElement: hiddenParent, closest: () => null, getBoundingClientRect: () => rect(0, 0) };
  const live = { parentElement: liveParent, closest: () => null, getBoundingClientRect: () => rect(32, 32) };
  const turn = { closest: () => null, matches: () => false,
    querySelectorAll: (selector) => selector.includes('button') ? [hidden, live] : [] };
  assert.equal(adapter.getActionBar(turn), liveParent);
});
