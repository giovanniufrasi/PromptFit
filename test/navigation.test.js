const test = require('node:test');
const assert = require('node:assert/strict');
const adapter = require('../src/adapters/chatgpt.js');

function control(text, { attrs = {}, pathname, hostname, excluded = false } = {}) {
  const el = { textContent: text, nodeType: 1, parentElement: null, pathname, hostname,
    getAttribute: (name) => attrs[name] || null, closest: () => excluded ? {} : null };
  return { closest: () => el };
}

test('il controllo Nuova chat è identificato anche dal testo con la scorciatoia', () => {
  const result = adapter.getNavigationIntent(control('Nuova chat ⌘⇧O'));
  assert.equal(result.kind, 'new-chat');
});

test('il controllo New chat può dichiarare il nome con aria-label', () => {
  assert.equal(adapter.getNavigationIntent(control('', { attrs: { 'aria-label': 'New chat' } })).kind, 'new-chat');
});

test('il collegamento alla home identifica la richiesta di nuova chat', () => {
  assert.equal(adapter.getNavigationIntent(control('', { attrs: { href: '/' }, pathname: '/', hostname: 'chatgpt.com' })).kind, 'new-chat');
});

test('un collegamento a una conversazione esistente resta distinto da Nuova chat', () => {
  const result = adapter.getNavigationIntent(control('Titolo sintetico', { attrs: { href: '/c/example' }, pathname: '/c/example', hostname: 'chatgpt.com' }));
  assert.equal(result.kind, 'conversation');
  assert.equal(result.path, '/c/example');
});

test('una conversazione intitolata Nuova chat resta un collegamento a una chat esistente', () => {
  const result = adapter.getNavigationIntent(control('Nuova chat', { attrs: { href: '/c/example' }, pathname: '/c/example', hostname: 'chatgpt.com' }));
  assert.equal(result.kind, 'conversation');
});

test('testo dei messaggi e collegamenti esterni non diventano controlli di navigazione', () => {
  assert.equal(adapter.getNavigationIntent(control('Nuova chat', { excluded: true })), null);
  assert.equal(adapter.getNavigationIntent(control('Nuova chat', { attrs: { href: 'https://example.org/' }, pathname: '/', hostname: 'example.org' })), null);
});

test('un pulsante del modello non è un comando Nuova chat', () => {
  assert.equal(adapter.getNavigationIntent(control('GPT-6.1 Sol')), null);
});

test('un controllo con href frammento non apre la conversazione contenuta in pathname', () => {
  const result = adapter.getNavigationIntent(control('GPT-6.1 Sol', { attrs: { href: '#model' }, pathname: '/c/current', hostname: 'chatgpt.com' }));
  assert.equal(result, null);
});

test('un href vuoto non diventa una navigazione verso pathname', () => {
  const result = adapter.getNavigationIntent(control('Menu', { pathname: '/c/current', hostname: 'chatgpt.com' }));
  assert.equal(result, null);
});

test('Nuova chat può essere un comando con href frammento', () => {
  const result = adapter.getNavigationIntent(control('Nuova chat', { attrs: { href: '#' }, pathname: '/c/current', hostname: 'chatgpt.com' }));
  assert.equal(result.kind, 'new-chat');
});
