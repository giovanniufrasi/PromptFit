const test = require('node:test');
const assert = require('node:assert/strict');
const { controlKind, inferRole } = require('../src/adapters/chatgpt.js');

test('la classe della barra fornita dall\'utente identifica una risposta', () => {
  const classes = 'actionRow-nqqZbm mt-1.5 flex turn-action-controls min-h-5 min-w-0 flex-wrap items-center justify-start gap-0.5 browser:mt-3';
  assert.equal(inferRole({ classes, actions: ['copy'] }), 'assistant');
});

test('i ruoli espliciti prevalgono sui segnali visuali', () => {
  assert.equal(inferRole({ explicitRole: 'user', actions: ['feedback'], classes: 'justify-start' }), 'user');
  assert.equal(inferRole({ explicitRole: 'assistant', classes: 'justify-end' }), 'assistant');
});

test('feedback in italiano e inglese viene riconosciuto come comando della risposta', () => {
  for (const label of ['Mi piace', 'Non mi piace', 'Good response', 'Bad response', 'Risposta utile',
    'Risposta non utile', 'Thumbs up', 'good-response-turn-action-button']) {
    assert.equal(controlKind(label), 'feedback', label);
  }
});

test('la lettura ad alta voce riconosce una risposta senza classi di allineamento', () => {
  for (const label of ['Leggi ad alta voce', 'Read aloud', 'Ascolta la risposta']) {
    assert.equal(inferRole({ actions: [controlKind(label), 'copy'] }), 'assistant', label);
  }
});

test('il solo pulsante Copia non assegna il ruolo di assistente', () => {
  assert.equal(controlKind('Copia'), 'copy');
  assert.equal(inferRole({ actions: ['copy'] }), null);
});

test('la modifica del messaggio identifica una domanda anche con allineamento generico', () => {
  for (const label of ['Modifica messaggio', 'Edit message', 'edit-message-button']) {
    assert.equal(inferRole({ actions: ['copy', controlKind(label)], classes: 'justify-start' }), 'user', label);
  }
});

test('segnali in conflitto vengono lasciati non classificati', () => {
  assert.equal(inferRole({ actions: ['edit', 'feedback'] }), null);
  assert.equal(inferRole({ classes: 'justify-start browser:justify-end' }), null);
});

test('le varianti responsive delle classi vengono riconosciute', () => {
  assert.equal(inferRole({ classes: 'browser:justify-start' }), 'assistant');
  assert.equal(inferRole({ classes: '!justify-end' }), 'user');
});

test('lo stile effettivo risolve classi responsive diverse', () => {
  assert.equal(inferRole({ classes: 'justify-start browser:justify-end', computedJustify: 'flex-end' }), 'user');
  assert.equal(inferRole({ computedJustify: 'flex-start', actions: ['copy'] }), 'assistant');
});

test('i segnali semantici prevalgono sullo stile della barra', () => {
  assert.equal(inferRole({ actions: ['feedback'], computedJustify: 'flex-end' }), 'assistant');
  assert.equal(inferRole({ actions: ['edit'], computedJustify: 'flex-start' }), 'user');
});

test('comandi sconosciuti non diventano risposte', () => {
  assert.equal(controlKind('Condividi'), 'unknown');
  assert.equal(inferRole({ actions: ['unknown'], computedJustify: 'normal' }), null);
});
