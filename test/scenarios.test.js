// Situazioni reali mentre si scrive un prompt, simulate su un DOM che imita chatgpt.com.
// Ogni test dice cosa deve succedere a icone e record (e quindi a popup e allenamento).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const ROOT = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
const SCRIPTS = manifest.content_scripts[0].js;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const openWindows = new Set();

async function waitFor(predicate, description, timeoutMs = 5000) {
  const started = performance.now();
  while (!predicate()) {
    if (performance.now() - started >= timeoutMs) assert.fail(description + ' non osservato entro ' + timeoutMs + ' ms');
    await sleep(20);
  }
}

test.afterEach(async () => {
  for (const w of openWindows) {
    try {
      const PF = w.PromptFit;
      if (PF && PF.__content) PF.__content.stop();
      if (PF && PF.widget) PF.widget.closePopover();
      if (PF && PF.storage && PF.storage.flush) await PF.storage.flush();
    } finally { w.close(); }
  }
});

const userTurn = (n, id, text) => `
  <article data-testid="conversation-turn-${n}">
    <div data-message-author-role="user" data-message-id="${id}"><div class="whitespace-pre-wrap">${text}</div></div>
  </article>`;
const assistantMessage = (id, text, { slug = 'gpt-6-sol', thinking = '' } = {}) => `
    ${thinking ? `<div class="thinking"><button><span>${thinking}</span></button></div>` : ''}
    <div data-message-author-role="assistant" data-message-id="${id}" data-message-model-slug="${slug}">
      <div class="markdown prose"><p>${text}</p></div>
    </div>`;
const BAR = '<div class="flex actions"><button data-testid="copy-turn-action-button">copia</button><button>👍</button></div>';
const assistantTurn = (n, id, text, options = {}) => `
  <article data-testid="conversation-turn-${n}">${assistantMessage(id, text, options)}${options.bar === false ? '' : BAR}</article>`;

function makeDom(bodyHTML, { url = 'https://chatgpt.com/c/test' } = {}) {
  const dom = new JSDOM(`<!doctype html><html><body><main id="thread">${bodyHTML}</main><form id="composer"></form></body></html>`,
    { url, pretendToBeVisual: true, runScripts: 'outside-only' });
  const w = dom.window;
  openWindows.add(w);
  const close = w.close.bind(w);
  w.close = () => { openWindows.delete(w); close(); };
  w.TextEncoder = require('node:util').TextEncoder;
  w.TextDecoder = require('node:util').TextDecoder;
  const store = {};
  w.chrome = { storage: { local: {
    get: async (k) => (k in store ? { [k]: JSON.parse(JSON.stringify(store[k])) } : {}),
    set: async (o) => { Object.assign(store, JSON.parse(JSON.stringify(o))); },
    remove: async (k) => { delete store[k]; },
  } } };
  w.PromptFitConfig = { STABLE_MS: 60, RESCAN_MS: 70, FALLBACK_AFTER_MS: 250, SAMPLES: 300 };
  for (const s of SCRIPTS) w.eval(fs.readFileSync(path.join(ROOT, s), 'utf8'));
  return { w, doc: w.document, store, PF: w.PromptFit };
}
const records = (store) => Object.values(store.pf_records_v1 || {});
const widgets = (el) => el.querySelectorAll('[data-promptfit]');
const startGenerating = (doc) => { doc.querySelector('#composer').innerHTML = '<button data-testid="stop-button">stop</button>'; };
const stopGenerating = (doc) => { doc.querySelector('#composer').innerHTML = ''; };
async function stream(el, chunk, times) { for (let i = 0; i < times; i++) { el.textContent += chunk; await sleep(40); } }
const turnEl = (doc, n) => doc.querySelector(`[data-testid="conversation-turn-${n}"]`);
const settle = async (PF) => { await sleep(400); await PF.storage.flush(); };

/** Invio di una domanda nuova con risposta in streaming, come su chatgpt.com. */
async function ask(doc, n, prompt, { id, text = 'Risposta. ', times = 6, slug, thinking, stopEarly = false } = {}) {
  doc.querySelector('#thread').insertAdjacentHTML('beforeend', userTurn(n, 'u' + n, prompt));
  startGenerating(doc);
  doc.querySelector('#thread').insertAdjacentHTML('beforeend',
    `<article data-testid="conversation-turn-${n + 1}">${assistantMessage(id, '', { slug, thinking })}</article>`);
  const p = doc.querySelector(`[data-message-id="${id}"] .markdown p`);
  await stream(p, text, stopEarly ? 2 : times);
  stopGenerating(doc);
  turnEl(doc, n + 1).insertAdjacentHTML('beforeend', BAR);
}

test('Stop a metà risposta: la parte generata viene contata una volta, con i suoi token', async () => {
  const { doc, store, PF } = makeDom('');
  await ask(doc, 1, 'Scrivi un saggio lungo sul Rinascimento', { id: 'a1', text: 'Il Rinascimento fu un periodo. ', stopEarly: true });
  await waitFor(() => records(store).length === 1, 'record della risposta interrotta');
  await settle(PF);
  const [r] = records(store);
  assert.equal(r.id, 'a1');
  assert.ok(r.visibleOutputTokens > 0 && r.visibleOutputTokens < 30, 'solo i token davvero generati: ' + r.visibleOutputTokens);
  assert.equal(widgets(turnEl(doc, 2)).length, 1);
  assert.equal(records(store).length, 1, 'nessun doppione dopo altre scansioni');
});

test('Rigenera: la nuova versione è una seconda risposta consumata, la vecchia resta nei totali', async () => {
  const { doc, store, PF } = makeDom('');
  await ask(doc, 1, 'Dammi un titolo per una tesina', { id: 'a1', text: 'Un titolo. ' });
  await waitFor(() => records(store).length === 1, 'prima versione salvata');
  // ChatGPT sostituisce la risposta nello stesso turno con un nuovo id e riparte lo streaming
  const turn = turnEl(doc, 2);
  turn.innerHTML = assistantMessage('a1-bis', '');
  startGenerating(doc);
  await stream(turn.querySelector('.markdown p'), 'Un altro titolo. ', 5);
  stopGenerating(doc);
  turn.insertAdjacentHTML('beforeend', BAR);
  await waitFor(() => records(store).length === 2, 'seconda versione salvata');
  await settle(PF);
  assert.deepEqual(records(store).map((r) => r.id).sort(), ['a1', 'a1-bis']);
  assert.equal(widgets(turn).length, 1, 'una sola fila di icone per la versione visibile');
});

test('Frecce 1/2 ↔ 2/2: tornare a una versione già vista non crea record', async () => {
  const { doc, store, PF } = makeDom('');
  await ask(doc, 1, 'Spiega le maree', { id: 'v1', text: 'Le maree dipendono dalla Luna. ' });
  await waitFor(() => records(store).length === 1, 'prima versione');
  const turn = turnEl(doc, 2);
  turn.innerHTML = assistantMessage('v2', '');
  startGenerating(doc);
  await stream(turn.querySelector('.markdown p'), 'Seconda spiegazione. ', 5);
  stopGenerating(doc); turn.insertAdjacentHTML('beforeend', BAR);
  await waitFor(() => records(store).length === 2, 'seconda versione');
  // l'utente torna alla versione 1/2: compare già completa, senza streaming
  turn.innerHTML = assistantMessage('v1', 'Le maree dipendono dalla Luna. '.repeat(6)) + BAR;
  await waitFor(() => widgets(turn).length === 1, 'icone sulla versione 1/2');
  await settle(PF);
  assert.equal(records(store).length, 2);
});

test('Modifica della domanda: la nuova risposta conta, il contesto è solo il ramo visibile', async () => {
  const { w, doc, store, PF } = makeDom('');
  await ask(doc, 1, 'Quanto fa 2+2?', { id: 'a1', text: 'Fa 4. ' });
  await waitFor(() => records(store).length === 1, 'prima risposta');
  // modifica: ChatGPT sostituisce domanda e risposta con il nuovo ramo
  turnEl(doc, 1).remove(); turnEl(doc, 2).remove();
  await ask(doc, 3, 'Quanto fa 3+3?', { id: 'a2', text: 'Fa 6. ' });
  await waitFor(() => records(store).length === 2, 'risposta al prompt modificato');
  await settle(PF);
  const r = records(store).find((x) => x.id === 'a2');
  assert.equal(r.inputTokensVisible, w.PromptFitTiktoken.countTokens('Quanto fa 3+3?'), 'niente cronologia del ramo vecchio');
  assert.equal(r.promptTokensVisible, r.inputTokensVisible);
});

test('Cambio di modello a metà chat: ogni risposta tiene il suo modello', async () => {
  const { doc, store, PF } = makeDom('');
  await ask(doc, 1, 'Ciao', { id: 'a1', slug: 'gpt-6-luna', text: 'Ciao! ' });
  await waitFor(() => records(store).length === 1, 'risposta Luna');
  await ask(doc, 3, 'Dimostra il teorema di Fermat', { id: 'a2', slug: 'gpt-6-astra', text: 'Dimostrazione. ' });
  await waitFor(() => records(store).length === 2, 'risposta Astra');
  await settle(PF);
  const byId = Object.fromEntries(records(store).map((r) => [r.id, r.modelKey]));
  assert.deepEqual(byId, { a1: 'gpt-6-luna', a2: 'gpt-6-astra' });
});

test('Testo lungo incollato come primo messaggio: non è una "chat lunga"; lo diventa la domanda dopo', async () => {
  const { doc, store, PF } = makeDom('');
  const documento = 'Questo è un paragrafo di un documento incollato nella chat per farlo riassumere. '.repeat(600);
  await ask(doc, 1, documento, { id: 'a1', text: 'Riassunto. ' });
  await waitFor(() => records(store).length === 1, 'risposta al documento');
  await ask(doc, 3, 'E il secondo capitolo?', { id: 'a2', text: 'Il secondo capitolo. ' });
  await waitFor(() => records(store).length === 2, 'domanda successiva');
  await settle(PF);
  const training = require('../src/storage/training.js');
  const first = records(store).find((r) => r.id === 'a1'), second = records(store).find((r) => r.id === 'a2');
  assert.ok(first.promptTokensVisible > 8000, 'il documento supera la soglia: ' + first.promptTokensVisible);
  assert.ok(!training.wasteReasons(first).includes('long-chat'), 'prima domanda di una chat nuova');
  assert.ok(training.wasteReasons(second).includes('long-chat'), 'la cronologia ora contiene il documento');
});

test('Risposta senza testo (solo immagine): nessuna icona, nessun errore, nessun record', async () => {
  const { doc, store, PF } = makeDom('');
  doc.querySelector('#thread').insertAdjacentHTML('beforeend', userTurn(1, 'u1', 'Disegna un gatto'));
  startGenerating(doc);
  doc.querySelector('#thread').insertAdjacentHTML('beforeend',
    `<article data-testid="conversation-turn-2"><div data-message-author-role="assistant" data-message-id="img">
      <div class="markdown prose"><img alt="" src="data:,"></div></div></article>`);
  await sleep(200); stopGenerating(doc); turnEl(doc, 2).insertAdjacentHTML('beforeend', BAR);
  await settle(PF);
  assert.equal(widgets(turnEl(doc, 2)).length, 0);
  assert.equal(records(store).length, 0);
  assert.equal(PF.diagnostics.snapshot().error, null);
});

for (const [label, seconds] of [['Ragionato per 1 minuto e 5 secondi', 65], ['Nachgedacht für 1 Min. 5 Sek.', 65],
  ['Pensó durante 40 s', 40], ['Réflexion pendant 12 s', 12], ['Pensou por 2 minutos', 120]]) {
  test('Ragionamento letto nella lingua di ChatGPT: ' + label, async () => {
    const { doc, store, PF } = makeDom('');
    await ask(doc, 1, 'Domanda', { id: 'a1', thinking: label, slug: 'gpt-6-sol' });
    await waitFor(() => records(store).length === 1, 'record con ragionamento');
    await settle(PF);
    assert.equal(records(store)[0].thinkingSeconds, seconds);
  });
}

test('L’etichetta del ragionamento compare dopo la fine: il record viene aggiornato, non duplicato', async () => {
  const { doc, store, PF } = makeDom('');
  await ask(doc, 1, 'Domanda', { id: 'a1', slug: 'gpt-6-sol' });
  await waitFor(() => records(store).length === 1, 'primo salvataggio');
  turnEl(doc, 2).insertAdjacentHTML('afterbegin', '<div class="thinking"><button><span>Ragionato per 30s</span></button></div>');
  await waitFor(() => records(store)[0].thinkingSeconds === 30, 'secondi aggiunti al record');
  await settle(PF);
  assert.equal(records(store).length, 1);
});

test('Nuova chat dalla home: la prima risposta viene salvata sotto il percorso definitivo /c/…', async () => {
  const { w, doc, store, PF } = makeDom('', { url: 'https://chatgpt.com/' });
  const composer = doc.querySelector('#composer');
  composer.innerHTML = '<div id="prompt-textarea" contenteditable="true">Ciao, come stai?</div>';
  composer.querySelector('#prompt-textarea').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  w.history.pushState({}, '', '/c/nuova');
  composer.innerHTML = '<button data-testid="stop-button">stop</button>';
  doc.querySelector('#thread').insertAdjacentHTML('beforeend', userTurn(1, 'u1', 'Ciao, come stai?'));
  doc.querySelector('#thread').insertAdjacentHTML('beforeend',
    `<article data-testid="conversation-turn-2">${assistantMessage('a1', '')}</article>`);
  await stream(doc.querySelector('[data-message-id="a1"] .markdown p'), 'Bene, grazie! ', 5);
  stopGenerating(doc); turnEl(doc, 2).insertAdjacentHTML('beforeend', BAR);
  await waitFor(() => records(store).length === 1, 'record della nuova chat');
  await settle(PF);
  assert.equal(records(store)[0].conversationKey, '/c/nuova');
});

test('Cambio chat mentre la risposta è in generazione: al ritorno la risposta completa viene salvata', async () => {
  const { w, doc, store, PF } = makeDom('', { url: 'https://chatgpt.com/c/prima' });
  doc.querySelector('#thread').insertAdjacentHTML('beforeend', userTurn(1, 'u1', 'Analizza questo problema lungo'));
  startGenerating(doc);
  doc.querySelector('#thread').insertAdjacentHTML('beforeend',
    `<article data-testid="conversation-turn-2">${assistantMessage('lunga', '')}</article>`);
  await stream(doc.querySelector('[data-message-id="lunga"] .markdown p'), 'Primo passo. ', 3);
  // l'utente apre un'altra chat già esistente
  w.history.pushState({}, '', '/c/seconda');
  stopGenerating(doc);
  doc.querySelector('#thread').innerHTML = userTurn(1, 'x1', 'Vecchia') + assistantTurn(2, 'x2', 'Vecchia risposta.');
  await sleep(300);
  // torna: ChatGPT mostra la risposta finita, senza streaming
  w.history.pushState({}, '', '/c/prima');
  doc.querySelector('#thread').innerHTML = userTurn(1, 'u1', 'Analizza questo problema lungo')
    + assistantTurn(2, 'lunga', 'Primo passo. '.repeat(10) + 'Conclusione.');
  await waitFor(() => records(store).length === 1, 'risposta completata in background');
  await settle(PF);
  assert.equal(records(store)[0].id, 'lunga');
  assert.equal(records(store)[0].conversationKey, '/c/prima');
  assert.ok(!records(store).some((r) => r.id === 'x2'), 'la chat aperta nel frattempo non viene importata');
});

test('Tema di ChatGPT diverso da quello del sistema: icone e scheda seguono la pagina', async () => {
  const { doc, PF } = makeDom(userTurn(1, 'u1', 'Ciao') + assistantTurn(2, 'a1', 'Ciao a te, come posso aiutarti?'));
  await waitFor(() => widgets(doc).length === 1, 'icone');
  assert.equal(doc.querySelector('[data-promptfit]').getAttribute('data-pf-theme'), 'light dark', 'senza classe: segue il sistema');
  doc.documentElement.className = 'dark';
  await waitFor(() => doc.querySelector('[data-promptfit]') && doc.querySelector('[data-promptfit]').getAttribute('data-pf-theme') === 'dark',
    'icone ridisegnate col tema scuro di ChatGPT');
  const host = doc.querySelector('[data-promptfit]');
  assert.equal(host.style.getPropertyValue('color-scheme'), 'dark');
  host.shadowRoot.querySelector('button.c').click();
  const pop = doc.querySelector('[data-promptfit-popover]');
  assert.equal(pop.style.getPropertyValue('color-scheme'), 'dark', 'la scheda usa il tema della pagina');
  PF.widget.closePopover();
  doc.documentElement.className = 'light';
  await waitFor(() => doc.querySelector('[data-promptfit]') && doc.querySelector('[data-promptfit]').getAttribute('data-pf-theme') === 'light',
    'ritorno al tema chiaro');
});
