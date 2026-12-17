// Contratti delle API DOM, senza un parser HTML simulato.
const test = require('node:test');
const assert = require('node:assert/strict');
const adapter = require('../src/adapters/chatgpt.js');
const widget = require('../src/ui/widget.js');
const estimator = require('../src/estimator/estimator.js');
require('../src/ui/format.js');

function button(text, { attrs = {}, excluded = false, hidden = false } = {}) {
  return {
    textContent: text, hidden, nodeType: 1, parentElement: null,
    getAttribute: (name) => attrs[name] || null,
    closest: () => excluded ? {} : null,
  };
}
function documentOf({ explicit = [], controls = [], composer = [] } = {}) {
  const form = { querySelectorAll: () => composer };
  return {
    querySelector: () => composer.length ? { closest: () => form } : null,
    querySelectorAll: (selector) => selector === 'button, [role="button"], [role="combobox"]'
      ? controls : explicit,
  };
}

test('un pulsante del compositore senza data-testid identifica il modello', () => {
  const control = button('GPT-6.1 Sol Massimo');
  const info = adapter.getSelectedModel(documentOf({ composer: [control] }));
  assert.equal(info.slug, 'gpt-6.1-sol');
  assert.equal(info.effort, 'Massimo');
});

test('un selettore semantico può dichiarare il modello tramite aria-label', () => {
  const control = button('', { attrs: { 'aria-label': 'Modello attuale: GPT-6.1 Sol' } });
  const info = adapter.getSelectedModel(documentOf({ explicit: [control] }));
  assert.equal(info.label, 'GPT-6.1 Sol');
});

test('il nome esplicito nel compositore prevale su un generico ChatGPT in alto', () => {
  const info = adapter.getSelectedModel(documentOf({
    explicit: [button('ChatGPT')], composer: [button('GPT-6.1 Sol')],
  }));
  assert.equal(info.slug, 'gpt-6.1-sol');
});

test('testi e controlli nella cronologia non diventano selettori del modello', () => {
  const info = adapter.getSelectedModel(documentOf({ controls: [
    button('GPT-4o', { excluded: true }), button('Chiedi informazioni su GPT-6.1 Sol'),
  ] }));
  assert.equal(info, null);
});

test('controlli nascosti non prevalgono sul selettore visibile', () => {
  const info = adapter.getSelectedModel(documentOf({ controls: [
    button('GPT-4o', { hidden: true }), button('GPT-6.1 Sol'),
  ] }));
  assert.equal(info.slug, 'gpt-6.1-sol');
});

test('Auto rimane una selezione automatica senza un modello attribuito', () => {
  const info = adapter.getSelectedModel(documentOf({ explicit: [button('Auto')] }));
  assert.equal(info.slug, null);
  assert.equal(info.mode, 'auto');
});

test('i metadati si leggono anche da una risposta priva dei vecchi ruoli HTML', () => {
  const element = {
    matches: () => true, querySelectorAll: () => [], closest: () => null,
    getAttribute: (name) => name === 'data-message-model-slug' ? 'gpt-6.1-sol' : null,
  };
  assert.equal(adapter.getResponseModel(element).label, 'GPT-6.1 Sol');
  assert.equal(adapter.getModelSlug(element), 'gpt-6.1-sol');
});

test('getModelSlug non usa il selettore globale per identificare una risposta storica', () => {
  const turn = { matches: () => false, querySelectorAll: () => [] };
  const doc = documentOf({ explicit: [button('GPT-6.1 Sol')] });
  assert.equal(adapter.getModelSlug(turn, doc), null);
});

test('l’identità utente si legge dai metadati del messaggio indipendenti dal turno esterno', () => {
  const el = { getAttribute: (name) => name === 'data-chatgpt-search-message-ids' ? '[ "stable-user" ]' : null,
    closest: () => null, querySelectorAll: () => [] };
  assert.equal(adapter.getUserMessageId(el), 'chatgpt-user:["stable-user"]');
});

test('un contenitore privo di metadati utente lascia usare il fallback di getMessageId', () => {
  const el = { getAttribute: () => null, closest: () => null, querySelectorAll: () => [] };
  assert.equal(adapter.getUserMessageId(el), null);
});

test('i metadati di esempio dentro il codice non diventano identità utente', () => {
  const example = { getAttribute: () => 'example-id', closest: () => ({}) };
  const el = { getAttribute: () => null, closest: () => null, querySelectorAll: () => [example] };
  assert.equal(adapter.getUserMessageId(el), null);
});

test('Sol 6.1 dal catalogo: nome e livello, senza stima approssimata', () => {
  const est = estimator.estimate({ id: 'view', modelSlug: 'gpt-6.1-sol', visibleOutputTokens: 20 }, { samples: 30 });
  const html = widget.popoverHTML(est, { modelSlug: 'gpt-6.1-sol', modelLabel: 'GPT-6.1 Sol',
    modelSource: 'selection-at-submit', modelEffort: 'Massimo' });
  assert.match(html, /<span>GPT-6.1 Sol<\/span>/);
  assert.doesNotMatch(html, /pf-approx|N\/D/);
});

test('il nome del modello è escapato anche quando è fornita un’etichetta separata', () => {
  const est = estimator.estimate({ id: 'escape', visibleOutputTokens: 20 }, { samples: 30 });
  const html = widget.popoverHTML(est, { modelSlug: 'gpt-6.1-sol', modelLabel: '<img src=x>' });
  assert.doesNotMatch(html, /<img/);
  assert.match(html, /&lt;img/);
});
