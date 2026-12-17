// Casi di regressione della struttura virtualizzata osservata nel browser.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const adapter = require('../src/adapters/chatgpt.js');
const fixture = fs.readFileSync(path.join(__dirname, 'fixtures/chatgpt_virtualized.html'), 'utf8');
const documentOf = (html) => new JSDOM(html).window.document;

test('layout virtualizzato: riconosce le risposte senza marcatori legacy e senza duplicati', () => {
  const doc = documentOf(fixture);
  assert.equal(doc.querySelectorAll('[data-testid^="conversation-turn-"]').length, 0);
  assert.equal(doc.querySelectorAll('[data-message-author-role="assistant"]').length, 0);
  const turns = adapter.listTurns(doc);
  assert.equal(turns.length, 2);
  assert.deepEqual(turns.map((t) => t.role), ['assistant', 'assistant']);
  assert.deepEqual(turns.map((t) => adapter.getMessageId(t.el)), ['turn-a', 'turn-b']);
  assert.equal(adapter.getText(turns[0].el).replace(/\s+/g, ' '), 'Prima risposta di prova. const x = 1;');
  assert.ok(adapter.getActionBar(turns[0].el).classList.contains('turn-action-controls'));
});

test('layout virtualizzato: testo e barra restano corretti dopo widget e pulsante copia nel codice', () => {
  const doc = documentOf(fixture);
  const turn = adapter.listTurns(doc)[0];
  const text = adapter.getText(turn.el);
  doc.querySelector('pre').insertAdjacentHTML('beforeend', '<button aria-label="Copy">Copia codice</button>');
  const bar = adapter.getActionBar(turn.el);
  bar.insertAdjacentHTML('beforeend', '<span data-promptfit>123 Wh 456 mL</span>');
  assert.equal(adapter.getText(turn.el), text);
  assert.equal(adapter.getActionBar(turn.el), bar);
  doc.querySelector('[data-turn-key="turn-a"]').setAttribute('data-turn-key', 'turn-after-reuse');
  assert.equal(adapter.getMessageId(turn.el), 'turn-after-reuse');
});

test('layout virtualizzato: separa domanda e risposta e segnala i turni non classificabili', () => {
  const doc = documentOf(`<div data-turn-key="pair">
    <div data-talvt-turn-state="complete"><p>Domanda</p>
      <div class="turn-action-controls justify-end"><button aria-label="Copia">Copia</button></div></div>
    <div data-talvt-turn-state="complete"><p>Risposta</p>
      <div class="turn-action-controls justify-start"><button aria-label="Copia">Copia</button></div></div>
  </div>`);
  let turns = adapter.listTurns(doc);
  assert.deepEqual(turns.map((t) => t.role), ['user', 'assistant']);
  assert.deepEqual(turns.map((t) => adapter.getMessageId(t.el)), ['pair:part0', 'pair:part1']);
  assert.equal(adapter.getText(turns[1].el), 'Risposta');
  doc.querySelector('.justify-end').remove();
  turns = adapter.listTurns(doc);
  assert.equal(turns.length, 1);
  assert.equal(turns[0].role, 'assistant');
  assert.equal(turns[0].contextIncomplete, true);
});

test('un pulsante Copia in un blocco di codice non identifica una risposta', () => {
  const doc = documentOf('<div data-turn-key="unknown"><pre><code>x</code><button aria-label="Copy">Copy</button></pre></div>');
  assert.deepEqual(adapter.listTurns(doc), []);
});

test('una barra azioni riconoscibile basta anche senza i wrapper virtualizzati', () => {
  const doc = documentOf('<section><p>Risposta senza wrapper</p><div class="turn-action-controls justify-start"><button aria-label="Copia">Copia</button></div></section>');
  const turns = adapter.listTurns(doc);
  assert.equal(turns.length, 1);
  assert.equal(turns[0].role, 'assistant');
  assert.equal(adapter.getText(turns[0].el), 'Risposta senza wrapper');
});

test('un wrapper comune non unisce più risposte in un unico messaggio', () => {
  const doc = documentOf(`<div data-turn-key="shared">
    <section><p>Prima risposta</p><div class="turn-action-controls justify-start"><button aria-label="Copia">Copia</button></div></section>
    <section><p>Seconda risposta</p><div class="turn-action-controls justify-start"><button aria-label="Copia">Copia</button></div></section>
  </div>`);
  const turns = adapter.listTurns(doc);
  assert.equal(turns.length, 2);
  assert.deepEqual(turns.map((turn) => adapter.getText(turn.el)), ['Prima risposta', 'Seconda risposta']);
  assert.notEqual(adapter.getMessageId(turns[0].el), adapter.getMessageId(turns[1].el));
});

test('le risposte con feedback vengono riconosciute senza classi justify', () => {
  const doc = documentOf('<div data-turn-key="feedback"><div data-talvt-turn-state="complete"><p>Risposta</p><div class="turn-action-controls"><button aria-label="Copia">Copia</button><button aria-label="Mi piace">+</button></div></div></div>');
  const turns = adapter.listTurns(doc);
  assert.equal(turns.length, 1);
  assert.equal(turns[0].role, 'assistant');
  assert.equal(adapter.getText(turns[0].el), 'Risposta');
});

test('un attributo di stato sulla barra non sostituisce il corpo del messaggio', () => {
  const doc = documentOf('<div data-turn-key="bar-state"><p>Testo della risposta</p><div data-talvt-turn-state="complete" class="turn-action-controls"><button aria-label="Read aloud">Ascolta</button></div></div>');
  const turns = adapter.listTurns(doc);
  assert.equal(turns.length, 1);
  assert.equal(adapter.getText(turns[0].el), 'Testo della risposta');
  assert.ok(adapter.getActionBar(turns[0].el));
});

test('turno condiviso reale: la barra della risposta non viene confusa con i controlli utente nascosti', () => {
  const html = fs.readFileSync(path.join(__dirname, 'fixtures/chatgpt_shared_turn.html'), 'utf8');
  const doc = documentOf(html);
  const turns = adapter.listTurns(doc);
  assert.deepEqual(turns.map((turn) => turn.role), ['user', 'assistant']);
  const response = turns[1];
  assert.equal(response.actionBar, doc.querySelector('#assistant-actions'));
  assert.equal(adapter.getActionBar(response.el), doc.querySelector('#assistant-actions'));
  assert.equal(adapter.getActionBar(response.el).closest('[class~="group/user-message"]'), null);
  assert.equal(adapter.getText(turns[0].el), 'DOMANDA_SINTETICA: come va?');
  assert.equal(adapter.getText(response.el), 'RISPOSTA_SINTETICA: tutto bene.');
  assert.notEqual(adapter.getMessageId(turns[0].el), adapter.getMessageId(response.el));
});

function measuredDom(html) {
  const doc = documentOf(html);
  doc.defaultView.HTMLElement.prototype.getBoundingClientRect = function () {
    const painted = !!this.closest('[data-layout="live"]');
    return painted ? { x: 355, y: 226, left: 355, right: 862, top: 226, bottom: 258, width: 507, height: 32 }
      : { x: 0, y: 0, left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0 };
  };
  return doc;
}

test('le due copie a dimensioni zero non nascondono la rappresentazione renderizzata della risposta', () => {
  const part = (id, painted) => '<section data-layout="' + (painted ? 'live' : 'cached') + '" data-turn-key="' + id + '"><div data-talvt-turn-state="complete"><p>' + id + '</p><div id="' + id + '-bar" class="turn-action-controls justify-start"><button aria-label="Copia">Copia</button></div></div></section>';
  const doc = measuredDom(part('cached-one', false) + part('cached-two', false) + part('live', true));
  const turns = adapter.listTurns(doc);
  assert.equal(turns.length, 1);
  assert.equal(adapter.getText(turns[0].el), 'live');
  assert.equal(turns[0].actionBar, doc.querySelector('#live-bar'));
  assert.equal(!!turns[0].contextIncomplete, false);
});

test('la barra associata viene rivalutata se React sposta la rappresentazione visibile', () => {
  const doc = measuredDom('<article data-testid="conversation-turn-1"><div data-message-author-role="assistant" data-message-id="a"><p>Risposta</p></div><section id="first" data-layout="cached"><div id="first-bar" class="turn-action-controls justify-start"><button aria-label="Copia">Copia</button></div></section><section id="second" data-layout="live"><div id="second-bar" class="turn-action-controls justify-start"><button aria-label="Copia">Copia</button></div></section></article>');
  const turn = adapter.listTurns(doc)[0];
  assert.equal(adapter.getActionBar(turn.el), doc.querySelector('#second-bar'));
  doc.querySelector('#first').setAttribute('data-layout', 'live');
  doc.querySelector('#second').setAttribute('data-layout', 'cached');
  assert.equal(adapter.getActionBar(turn.el), doc.querySelector('#first-bar'));
});

test('durata del ragionamento: forme estese e lingue diverse', () => {
  const { parseDurationSeconds } = globalThis.PromptFit.chatgptAdapter;
  const cases = { '12s': 12, '1m 5s': 65, '1 minuto e 5 secondi': 65, '1 Min. 5 Sek.': 65, '12 Sekunden': 12,
    '1 min y 5 s': 65, '2 minutos': 120, '1h 2m': 3720, '1,5 minuti': 90, 'qualche secondo': 3,
    'unos segundos': 3, 'quelques secondes': 3, 'ein paar Sekunden': 3, '': null, 'Thinking': null };
  for (const [text, seconds] of Object.entries(cases)) assert.equal(parseDurationSeconds(text), seconds, text);
});
