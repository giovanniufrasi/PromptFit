// Test dell'estensione su un DOM che IMITA chatgpt.com (jsdom).
// ⚠️ Il markup qui sotto è un'approssimazione: sostituitelo con un pezzo di HTML vero
// salvato da DevTools (tasto destro su <article> → Copy outerHTML) appena possibile.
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

async function waitFor(predicate, description, PF, timeoutMs = 5000) {
  const started = performance.now();
  while (!predicate()) {
    if (performance.now() - started >= timeoutMs) {
      const report = PF.diagnostics.snapshot();
      assert.fail(description + ' non osservato entro ' + timeoutMs + ' ms: '
        + JSON.stringify({ phase: report.phase, error: report.error, scheduling: report.scheduling, scan: report.scan }));
    }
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
const assistantTurn = (n, id, text, { slug = 'gpt-5-5', thinking = '', bar = true } = {}) => `
  <article data-testid="conversation-turn-${n}">
    ${thinking ? `<div class="thinking"><button><span>${thinking}</span></button></div>` : ''}
    <div data-message-author-role="assistant" data-message-id="${id}" data-message-model-slug="${slug}">
      <div class="markdown prose"><p>${text}</p></div>
    </div>
    ${bar ? `<div class="flex actions"><button data-testid="copy-turn-action-button">copia</button><button>👍</button><button>👎</button></div>` : ''}
  </article>`;

function makeDom(bodyHTML, { config = {}, framesPaused = false } = {}) {
  const dom = new JSDOM(`<!doctype html><html><body><main id="thread">${bodyHTML}</main><form id="composer"></form></body></html>`,
    { url: 'https://chatgpt.com/c/test', pretendToBeVisual: true, runScripts: 'outside-only' });
  const w = dom.window;
  openWindows.add(w);
  const close = w.close.bind(w);
  w.close = () => { openWindows.delete(w); close(); };
  if (framesPaused) {
    let id = 0;
    const frames = new Map();
    w.requestAnimationFrame = (callback) => { const key = ++id; frames.set(key, callback); return key; };
    w.cancelAnimationFrame = (key) => frames.delete(key);
  }
  // jsdom non ha TextEncoder/Decoder (i browser veri sì): li prendiamo da Node
  w.TextEncoder = require('node:util').TextEncoder;
  w.TextDecoder = require('node:util').TextDecoder;
  const store = {};
  w.chrome = { storage: { local: {
    get: async (k) => (k in store ? { [k]: JSON.parse(JSON.stringify(store[k])) } : {}),
    set: async (o) => { Object.assign(store, JSON.parse(JSON.stringify(o))); },
    remove: async (k) => { delete store[k]; },
  } } };
  w.PromptFitConfig = { STABLE_MS: 60, RESCAN_MS: 70, FALLBACK_AFTER_MS: 250, SAMPLES: 300, ...config };
  for (const s of SCRIPTS) w.eval(fs.readFileSync(path.join(ROOT, s), 'utf8'));
  return { w, doc: w.document, store, PF: w.PromptFit };
}

const widgetsIn = (el) => el.querySelectorAll('[data-promptfit]');
const widgetInBar = (bar) => bar.querySelector(':scope > [data-promptfit]');
const recordsIn = (store) => Object.values(store.pf_records_v1 || {});
const waitForScan = (PF) => waitFor(() => Number.isFinite(PF.diagnostics.snapshot().scan.scannedAt),
  'Prima scansione della pagina', PF);
const waitForWidgets = (doc, PF, count = 1) => waitFor(() => {
  const hosts = [...widgetsIn(doc)];
  return hosts.length >= count && hosts.every((host) => PF.widget.healthy(host));
}, 'Indicatori pronti: ' + count, PF);
async function waitForRecords(store, PF, count = 1) {
  await waitFor(() => recordsIn(store).length >= count, 'Record salvati: ' + count, PF);
  await PF.storage.flush();
}


test('frame sospesi: indicatore e record arrivano senza cambiare chat', async () => {
  const { w, doc, PF, store } = makeDom(userTurn(1, 'old-u', 'Vecchia domanda')
    + assistantTurn(2, 'old-a', 'Vecchia risposta'), { framesPaused: true });
  doc.querySelector('#composer').innerHTML = '<textarea id="prompt-textarea">Nuova domanda</textarea><button type="button">GPT-6.1 Sol</button>';
  await waitFor(() => widgetsIn(doc).length === 1, 'Indicatore iniziale con frame sospesi', PF);
  doc.querySelector('#prompt-textarea').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  doc.querySelector('#thread').insertAdjacentHTML('beforeend', userTurn(3, 'new-u', 'Nuova domanda')
    + assistantTurn(4, 'new-a', 'Nuova risposta completa', { slug: '' }));
  await waitFor(() => Object.values(store.pf_records_v1 || {}).some((record) => record.id === 'new-a'),
    'Record con frame sospesi', PF);
  const records = Object.values(store.pf_records_v1);
  assert.equal(records.length, 1);
  assert.equal(records[0].modelSource, 'selection-at-submit');
  assert.equal(widgetsIn(doc).length, 2);
  assert.ok(PF.__content.inspectScheduling().runs.timer > 0);
});

test('uno Stop nascosto non impedisce di completare gli indicatori della risposta', async () => {
  const { doc, PF } = makeDom(userTurn(1, 'u1', 'Domanda')
    + assistantTurn(2, 'a1', 'Risposta conclusa')
    + '<div hidden><button data-testid="stop-button">Stop precedente</button></div>');
  await waitFor(() => widgetsIn(doc).length === 1, 'Indicatore con Stop inattivo', PF);
  assert.equal(PF.diagnostics.snapshot().scan.generating, false);
});

for (const scenario of [
  { name: 'Enter', metaKey: false, frameDelayMs: 0 },
  { name: 'Meta+Enter', metaKey: true, frameDelayMs: 0 },
  { name: 'Enter con frame ritardati', metaKey: false, frameDelayMs: 450 },
]) test('invio reale su DOM legacy senza streaming e senza metadati: ' + scenario.name, async () => {
  const { w, doc, PF, store } = makeDom(userTurn(1, 'old-u', 'Vecchia domanda')
    + assistantTurn(2, 'old-a', 'Vecchia risposta', { slug: '' }));
  try {
    doc.querySelector('#composer').innerHTML = '<div id="prompt-textarea" contenteditable="true"><p>Prima riga</p><p>Seconda riga</p></div><button type="button">GPT-6.1 Sol Massimo</button>';
    const oldBar = doc.querySelector('[data-testid="conversation-turn-2"] .actions');
    await waitFor(() => widgetInBar(oldBar), 'Indicatore della risposta iniziale', PF);
    if (scenario.frameDelayMs) {
      const raf = w.requestAnimationFrame.bind(w);
      // L'attesa precedente di 400 ms scadeva prima di una scansione ritardata.
      // Non si forza scan(): il test deve osservare il controller automatico.
      w.requestAnimationFrame = (callback) => w.setTimeout(() => raf(callback), scenario.frameDelayMs);
    }
    doc.querySelector('#prompt-textarea').dispatchEvent(new w.KeyboardEvent('keydown', {
      key: 'Enter', metaKey: scenario.metaKey, bubbles: true,
    }));
    doc.querySelector('#thread').insertAdjacentHTML('beforeend', userTurn(3, 'new-u', 'Prima riga\nSeconda riga')
      + assistantTurn(4, 'new-a', 'Nuova risposta rapida', { slug: '' }));
    await waitFor(() => Object.values(store.pf_records_v1 || {}).some((record) => record.id === 'new-a'),
      'Salvataggio della nuova risposta', PF);
    await PF.storage.flush();
    const records = Object.values(store.pf_records_v1 || {});
    assert.equal(records.length, 1);
    assert.equal(records[0].id, 'new-a');
    assert.equal(records[0].modelSlug, 'gpt-6.1-sol');
    assert.equal(records[0].modelSource, 'selection-at-submit');
    if (scenario.frameDelayMs) assert.ok(PF.__content.inspectScheduling().runs.timer >= 1,
      'il timer di riserva deve completare il lavoro anche con frame ritardati');
    const oldWidget = widgetInBar(oldBar);
    assert.equal(oldWidget.getAttribute('data-pf-estimate-kind'), 'reference');
  } finally { PF.__content.stop(); w.close(); }
});

const sharedFixture = fs.readFileSync(path.join(ROOT, 'test/fixtures/chatgpt_shared_turn.html'), 'utf8');
const sharedExchange = (id, prompt, response, { userId = id } = {}) => sharedFixture.replaceAll('exchange-1', id)
  .replaceAll('synthetic-user-1', 'synthetic-user-' + userId).replaceAll('user-unit-1', 'user-unit-' + userId)
  .replaceAll('id="', 'id="' + id + '-')
  .replace('DOMANDA_SINTETICA: come va?', prompt).replace('RISPOSTA_SINTETICA: tutto bene.', response);

test('DOM virtualizzato: crea la chat dopo l’invio mentre il vecchio thread è ancora montato', async () => {
  const { w, doc, PF, store } = makeDom(sharedExchange('old', 'Vecchia domanda', 'Vecchia risposta'));
  try {
    w.history.replaceState({}, '', '/g/project-example/project');
    doc.querySelector('#composer').innerHTML = '<textarea id="prompt-textarea">Nuova domanda</textarea><button type="button">GPT-6.1 Sol</button>';
    await waitForScan(PF);
    doc.querySelector('#prompt-textarea').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    w.history.pushState({}, '', '/g/project-example/c/created');
    PF.__content.scan();
    assert.equal(PF.diagnostics.snapshot().scan.awaitingSubmittedResponse, true);
    assert.equal(Object.values(store.pf_records_v1 || {}).length, 0);
    doc.querySelector('#thread').innerHTML = sharedExchange('new', 'Nuova domanda', 'Nuova risposta');
    await waitForRecords(store, PF);
    const records = Object.values(store.pf_records_v1 || {});
    assert.equal(records.length, 1);
    assert.equal(records[0].modelSlug, 'gpt-6.1-sol');
    assert.equal(records[0].modelSource, 'selection-at-submit');
    assert.equal(records[0].conversationKey, '/g/project-example/c/created');
    const detection = PF.diagnostics.snapshot().scan.modelDetection;
    assert.equal(detection.responsesMatched, 1);
    assert.equal(detection.lastNavigation.decision, 'created-conversation');
    assert.equal(detection.lastBinding, 'response-matched');
  } finally { PF.__content.stop(); w.close(); }
});

test('DOM virtualizzato: una navigazione verso un’altra chat non eredita il modello dell’invio', async () => {
  const { w, doc, PF, store } = makeDom(sharedExchange('old', 'Vecchia domanda', 'Vecchia risposta'));
  try {
    doc.querySelector('#composer').innerHTML = '<textarea id="prompt-textarea">Domanda uguale</textarea><button type="button">GPT-6.1 Sol</button>';
    await waitForScan(PF);
    doc.querySelector('#prompt-textarea').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    w.history.pushState({}, '', '/c/unrelated');
    doc.querySelector('#thread').innerHTML = sharedExchange('different', 'Domanda uguale', 'Risposta storica');
    await waitForWidgets(doc, PF);
    await PF.storage.flush();
    assert.equal(Object.values(store.pf_records_v1 || {}).length, 0);
    assert.equal(PF.diagnostics.snapshot().scan.modelDetection.lastNavigation.decision, 'cancelled-navigation');
    const indicator = doc.querySelector('[data-promptfit]');
    assert.equal(indicator.getAttribute('data-pf-estimate-kind'), 'reference');
  } finally { PF.__content.stop(); w.close(); }
});

test('DOM virtualizzato: Nuova chat acquisisce l’invio prima che URL e dodici messaggi precedenti siano sostituiti', async () => {
  const old = Array.from({ length: 6 }, (_, i) => sharedExchange('old-' + i, 'Vecchia domanda', 'Vecchia risposta')).join('');
  const { w, doc, PF, store } = makeDom(old);
  try {
    doc.body.insertAdjacentHTML('afterbegin', '<nav><button type="button" id="new-chat">Nuova chat</button></nav>');
    doc.querySelector('#composer').innerHTML = '<textarea id="prompt-textarea">Nuova domanda</textarea><button type="button">GPT-6.1 Sol</button>';
    await waitForScan(PF);
    doc.querySelector('#new-chat').click();
    doc.querySelector('#prompt-textarea').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    doc.querySelector('#thread').innerHTML = sharedExchange('new', 'Nuova domanda', 'Nuova risposta');
    await waitFor(() => PF.diagnostics.snapshot().scan.modelDetection?.lastBinding === 'awaiting-conversation-id',
      'Attesa del nuovo ID di conversazione', PF);
    await PF.storage.flush();
    assert.equal(PF.diagnostics.snapshot().scan.modelDetection.lastBinding, 'awaiting-conversation-id');
    assert.equal(Object.values(store.pf_records_v1 || {}).length, 0);
    // Nessuna mutazione DOM: il controller deve ricontrollare il nuovo percorso.
    w.history.pushState({}, '', '/c/created');
    await waitForRecords(store, PF);
    const records = Object.values(store.pf_records_v1 || {});
    assert.equal(records.length, 1);
    assert.equal(records[0].conversationKey, '/c/created');
    assert.equal(records[0].modelSource, 'selection-at-submit');
    const report = PF.diagnostics.snapshot().scan.modelDetection;
    assert.equal(report.lastSubmissionForNewChat, true);
    assert.equal(report.lastNavigation.previousTurns, 12);
    assert.equal(report.lastNavigation.evidence, 'explicit-new-chat');
  } finally { PF.__content.stop(); w.close(); }
});

test('DOM virtualizzato: aprire una conversazione esistente annulla l’intenzione Nuova chat', async () => {
  const { w, doc, PF, store } = makeDom(sharedExchange('old', 'Vecchia domanda', 'Vecchia risposta'));
  try {
    doc.body.insertAdjacentHTML('afterbegin', '<nav><button type="button" id="new-chat">Nuova chat</button><a id="existing-chat" href="/c/existing">Nuova chat</a></nav>');
    doc.querySelector('#existing-chat').addEventListener('click', (event) => event.preventDefault());
    doc.querySelector('#composer').innerHTML = '<textarea id="prompt-textarea">Domanda uguale</textarea><button type="button">GPT-6.1 Sol</button>';
    await waitForScan(PF);
    doc.querySelector('#new-chat').click();
    doc.querySelector('#prompt-textarea').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    doc.querySelector('#existing-chat').click();
    w.history.pushState({}, '', '/c/existing');
    doc.querySelector('#thread').innerHTML = sharedExchange('existing', 'Domanda uguale', 'Risposta storica');
    await waitForWidgets(doc, PF);
    await PF.storage.flush();
    assert.equal(Object.values(store.pf_records_v1 || {}).length, 0);
    assert.equal(PF.diagnostics.snapshot().scan.modelDetection.lastBinding, 'cancelled-navigation');
    assert.equal(doc.querySelector('[data-promptfit]').getAttribute('data-pf-estimate-kind'), 'reference');
  } finally { PF.__content.stop(); w.close(); }
});

test('DOM: Invio attiva click e submit conservando la prima acquisizione di Nuova chat', async () => {
  const { w, doc, PF, store } = makeDom(sharedExchange('old', 'Vecchia domanda', 'Vecchia risposta'), { framesPaused: true });
  try {
    doc.body.insertAdjacentHTML('afterbegin', '<nav><button type="button" id="new-chat">Nuova chat</button></nav>');
    doc.querySelector('#composer').innerHTML = '<textarea id="prompt-textarea">Domanda nuova</textarea><a id="model-menu" href="#model">GPT-6.1 Sol</a><button type="button" data-testid="send-button">Invia</button><button type="button" id="selected-model">GPT-6.1 Sol</button>';
    const editor = doc.querySelector('#prompt-textarea'), form = doc.querySelector('#composer');
    const send = doc.querySelector('[data-testid="send-button"]');
    doc.querySelector('#model-menu').addEventListener('click', (event) => event.preventDefault());
    send.addEventListener('click', () => {
      w.history.pushState({}, '', '/c/created');
      form.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
      editor.value = '';
      doc.querySelector('#thread').innerHTML = sharedExchange('new', 'Domanda nuova', 'Nuova risposta');
    });
    editor.addEventListener('keydown', () => {
      doc.querySelector('#selected-model').textContent = 'GPT-6.1 Luna';
      send.click();
    });
    await waitForWidgets(doc, PF);
    doc.querySelector('#new-chat').click();
    doc.querySelector('#model-menu').click();
    editor.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await waitForRecords(store, PF);
    const records = Object.values(store.pf_records_v1 || {});
    assert.equal(records.length, 1);
    assert.equal(records[0].modelSlug, 'gpt-6.1-sol');
    assert.equal(records[0].modelSource, 'selection-at-submit');
    const report = PF.diagnostics.snapshot().scan.modelDetection;
    assert.equal(report.submissionIntents, 1);
    assert.equal(report.duplicateSubmissionEvents, 2);
    assert.equal(report.lastSubmissionForNewChat, true);
    assert.equal(report.recentSubmissions[0].eventCount, 3);
  } finally { PF.__content.stop(); w.close(); }
});

test('DOM: due pressioni reali di Invio restano due richieste anche con click automatici ravvicinati', async () => {
  const { w, doc, PF, store } = makeDom('');
  try {
    doc.querySelector('#composer').innerHTML = '<textarea id="prompt-textarea">Domanda ripetuta</textarea><button type="button" id="selected-model">GPT-6.1 Sol</button><button type="button" data-testid="send-button">Invia</button>';
    const editor = doc.querySelector('#prompt-textarea'), send = doc.querySelector('[data-testid="send-button"]');
    let sent = 0;
    editor.addEventListener('keydown', () => send.click());
    send.addEventListener('click', () => {
      sent++;
      doc.querySelector('#thread').insertAdjacentHTML('beforeend', sharedExchange('request-' + sent, editor.value, 'Risposta ' + sent));
      editor.value = '';
    });
    await waitForScan(PF);
    editor.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await waitForRecords(store, PF, 1);
    doc.querySelector('#selected-model').textContent = 'GPT-6.1 Luna';
    editor.value = 'Domanda ripetuta';
    editor.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await waitForRecords(store, PF, 2);
    const records = Object.values(store.pf_records_v1 || {});
    assert.equal(records.length, 2);
    assert.equal(records[0].modelSlug, 'gpt-6.1-sol');
    assert.equal(records[1].modelSlug, 'gpt-6.1-luna');
    assert.equal(PF.diagnostics.snapshot().scan.modelDetection.submissionIntents, 2);
  } finally { PF.__content.stop(); w.close(); }
});

for (const preserveUser of [true, false]) test('DOM: il messaggio utente stabile decide la continuazione tra URL provvisorio e finale: ' + preserveUser, async () => {
  const { w, doc, PF, store } = makeDom('');
  try {
    w.history.replaceState({}, '', '/');
    doc.querySelector('#composer').innerHTML = '<textarea id="prompt-textarea">ciao</textarea><button type="button" id="selected-model">GPT-6.1 Sol</button>';
    await waitForScan(PF);
    doc.querySelector('#prompt-textarea').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    w.history.pushState({}, '', '/c/provisional');
    doc.querySelector('#thread').innerHTML = sharedExchange('draft', 'ciao', 'Risposta non ancora riconosciuta', { userId: 'sent' });
    doc.querySelector('#draft-assistant-actions').remove();
    await waitFor(() => PF.diagnostics.snapshot().scan.modelDetection?.recentSubmissions[0]?.userIdentityBound === true,
      'Associazione della domanda prima del cambio di URL', PF);
    const before = PF.diagnostics.snapshot().scan.modelDetection;
    assert.equal(before.recentSubmissions[0].latestUserIsNew, true);
    assert.equal(before.recentSubmissions[0].latestUserMatchesPrompt, true);
    assert.equal(before.responsesMatched, 0);
    doc.querySelector('#selected-model').textContent = 'GPT-6.1 Luna';
    w.history.pushState({}, '', '/c/final');
    doc.querySelector('#thread').innerHTML = sharedExchange('final', 'ciao', 'Risposta completa', { userId: preserveUser ? 'sent' : 'different' });
    if (preserveUser) await waitForRecords(store, PF);
    else { await waitForWidgets(doc, PF); await PF.storage.flush(); }
    const records = Object.values(store.pf_records_v1 || {});
    const report = PF.diagnostics.snapshot().scan.modelDetection;
    if (preserveUser) {
      assert.equal(records.length, 1);
      assert.equal(records[0].modelSlug, 'gpt-6.1-sol');
      assert.equal(records[0].modelSource, 'selection-at-submit');
      assert.equal(records[0].conversationKey, '/c/final');
      assert.equal(report.navigationContinuations, 2);
      assert.equal(report.lastNavigation.evidence, 'matched-user');
      assert.equal(report.recentSubmissions[0].state, 'record-queued');
    } else {
      assert.equal(records.length, 0);
      assert.equal(report.lastBinding, 'cancelled-navigation');
      assert.equal(doc.querySelector('[data-promptfit]').getAttribute('data-pf-estimate-kind'), 'reference');
    }
    assert.equal(report.newChatIntents, 0);
    assert.equal(report.duplicateSubmissionEvents, 0);
  } finally { PF.__content.stop(); w.close(); }
});

test('DOM con geometria: gli indicatori seguono la copia renderizzata e il suo cambio durante lo scroll', async () => {
  const view = (id, live) => '<section id="view-' + id + '" data-layout="' + (live ? 'live' : 'cached') + '">'
    + sharedExchange(id, 'ciao', 'Risposta visibile', { userId: 'same-user' }) + '</section>';
  const { w, doc, PF, store } = makeDom(view('cached-one', false) + view('cached-two', false) + view('live', true));
  try {
    w.HTMLElement.prototype.getBoundingClientRect = function () {
      return this.closest('[data-layout="live"]')
        ? { x: 355, y: 226, left: 355, right: 862, top: 226, bottom: 258, width: 507, height: 32 }
        : { x: 0, y: 0, left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0 };
    };
    await waitFor(() => doc.querySelector('#view-live [data-promptfit]'), 'Indicatore nella vista renderizzata', PF);
    assert.equal(doc.querySelectorAll('#view-live [data-promptfit]').length, 1);
    assert.equal(doc.querySelectorAll('#view-cached-one [data-promptfit], #view-cached-two [data-promptfit]').length, 0);
    assert.equal(PF.diagnostics.snapshot().page.widgetsInViewport, 1);
    assert.equal(PF.chatgptAdapter.listTurns(doc).filter((turn) => turn.role === 'assistant').length, 1);
    doc.querySelector('#view-live').setAttribute('data-layout', 'cached');
    doc.querySelector('#view-cached-one').setAttribute('data-layout', 'live');
    doc.dispatchEvent(new w.Event('scroll'));
    await waitFor(() => doc.querySelector('#view-cached-one [data-promptfit]'), 'Indicatore nella vista attivata dallo scroll', PF);
    await PF.storage.flush();
    assert.equal(doc.querySelectorAll('#view-cached-one [data-promptfit]').length, 1);
    assert.equal(PF.diagnostics.snapshot().page.widgetsInViewport, 1);
    assert.equal(Object.values(store.pf_records_v1 || {}).length, 0);
  } finally { PF.__content.stop(); w.close(); }
});

test('layout virtualizzato: inserisce una stima per risposta senza contare la propria UI', async () => {
  const fixture = fs.readFileSync(path.join(ROOT, 'test/fixtures/chatgpt_virtualized.html'), 'utf8');
  const { doc, PF } = makeDom(fixture);
  await waitForWidgets(doc, PF, 2);
  assert.equal(widgetsIn(doc).length, 2);
  const turns = PF.chatgptAdapter.listTurns(doc);
  const before = turns.map((t) => PF.chatgptAdapter.getText(t.el));
  for (let i = 0; i < 3; i++) PF.__content.scan();
  assert.equal(widgetsIn(doc).length, 2);
  assert.deepEqual(turns.map((t) => PF.chatgptAdapter.getText(t.el)), before);
});

test('layout virtualizzato: riconosce la barra quando la classe viene aggiunta in ritardo', async () => {
  const { doc, PF } = makeDom('<div data-turn-key="late"><div data-talvt-turn-state="complete"><p>Risposta di prova</p><div id="late-bar"><button aria-label="Copia">Copia</button></div></div></div>');
  await waitForScan(PF);
  assert.equal(widgetsIn(doc).length, 0);
  doc.querySelector('#late-bar').className = 'turn-action-controls justify-start';
  await waitForWidgets(doc, PF);
  assert.equal(widgetsIn(doc).length, 1);
});

test('turno condiviso: l\'indicatore è sotto la risposta e non nei controlli utente a opacità zero', async () => {
  const html = fs.readFileSync(path.join(ROOT, 'test/fixtures/chatgpt_shared_turn.html'), 'utf8')
    .replace('<!--OLD_WIDGET-->', '<div data-promptfit data-pf-build="0.1.4">Indicatore precedente</div>');
  const { doc, PF } = makeDom(html);
  await waitForWidgets(doc, PF);
  assert.equal(widgetsIn(doc).length, 1);
  assert.equal(widgetsIn(doc.querySelector('#user-controls')).length, 0);
  assert.ok(widgetInBar(doc.querySelector('#assistant-actions')));
  const response = PF.chatgptAdapter.listTurns(doc).find((turn) => turn.role === 'assistant');
  assert.equal(PF.chatgptAdapter.getText(response.el), 'RISPOSTA_SINTETICA: tutto bene.');
});

test('tutti i file del manifest esistono', () => {
  for (const s of SCRIPTS) assert.ok(fs.existsSync(path.join(ROOT, s)), s);
  for (const f of ['popup/popup.html', 'popup/popup.js', 'icons/icon16.png', 'icons/icon48.png', 'icons/icon128.png'])
    assert.ok(fs.existsSync(path.join(ROOT, f)), f);
});

test('conversazione già aperta: una coppia di icone inline per risposta, nessun record storico salvato', async () => {
  const { doc, store, PF } = makeDom(
    userTurn(1, 'u1', 'Spiegami la fotosintesi in breve') +
    assistantTurn(2, 'a1', 'La fotosintesi è il processo con cui le piante...'.repeat(5)) +
    userTurn(3, 'u2', 'E la respirazione cellulare?') +
    assistantTurn(4, 'a2', 'La respirazione cellulare è...'.repeat(8), { slug: 'gpt-5-6-luna' }));
  await waitForWidgets(doc, PF, 2);
  const bars = doc.querySelectorAll('.actions');
  assert.equal(bars.length, 2);
  for (const b of bars) { assert.ok(widgetInBar(b), 'icone nella barra'); assert.equal(widgetsIn(b).length, 1); }
  // il widget mostra Wh e mL
  const txt = widgetInBar(bars[0]).shadowRoot.textContent;
  assert.match(txt, /Wh/); assert.match(txt, /mL/);
  await PF.storage.flush();
  assert.equal(store.pf_records_v1, undefined, 'le risposte non viste generare non entrano nei totali');
});

test('scan ripetute sono idempotenti', async () => {
  const { doc, PF } = makeDom(userTurn(1, 'u1', 'ciao') + assistantTurn(2, 'a1', 'Ciao! Come posso aiutarti?'));
  await waitForWidgets(doc, PF);
  for (let i = 0; i < 5; i++) PF.__content.scan();
  assert.equal(widgetsIn(doc).length, 1);
});

test('una pagina stabile non genera nuove mutazioni di stile quando il controller ripete la scansione', async () => {
  const { w, doc, PF } = makeDom(userTurn(1, 'u1', 'ciao') + assistantTurn(2, 'a1', 'Risposta stabile'));
  await waitForWidgets(doc, PF);
  const host = widgetsIn(doc)[0], mutations = [];
  const observer = new w.MutationObserver((records) => mutations.push(...records));
  observer.observe(host, { attributes: true, attributeFilter: ['style'] });
  try {
    for (let i = 0; i < 4; i++) PF.__content.scan();
    await sleep(0);
    assert.equal(mutations.length, 0, 'gli stili già corretti non devono riattivare il MutationObserver');
  } finally { observer.disconnect(); }
});

test('React rimonta la barra: le icone tornano da sole', async () => {
  const { doc, PF } = makeDom(userTurn(1, 'u1', 'ciao') + assistantTurn(2, 'a1', 'Ciao! Come posso aiutarti oggi?'));
  await waitForWidgets(doc, PF);
  const oldBar = doc.querySelector('.actions');
  assert.ok(widgetInBar(oldBar));
  const fresh = doc.createElement('div');
  fresh.className = 'flex actions';
  fresh.innerHTML = '<button data-testid="copy-turn-action-button">copia</button><button>👍</button>';
  oldBar.replaceWith(fresh); // come fa React quando rimonta il componente
  await waitFor(() => widgetInBar(fresh), 'Indicatori nella barra rimontata', PF);
  assert.ok(widgetInBar(doc.querySelector('.actions')));
});

test('streaming dal vivo: misura token/s, legge il ragionamento, salva il record con la cronologia', async () => {
  const { w, doc, store, PF } = makeDom(
    userTurn(1, 'u1', 'Prima domanda di contesto') + assistantTurn(2, 'a1', 'Prima risposta di contesto.'));
  await waitForWidgets(doc, PF);

  // l'utente invia una domanda: compare il bottone stop e un turno assistente vuoto
  doc.querySelector('#thread').insertAdjacentHTML('beforeend', userTurn(3, 'u2', 'Dimostra che la radice di 2 è irrazionale'));
  doc.querySelector('#composer').innerHTML = '<button data-testid="stop-button">stop</button>';
  doc.querySelector('#thread').insertAdjacentHTML('beforeend',
    assistantTurn(4, 'a2', '', { slug: 'gpt-5-5-thinking', thinking: 'Ragionato per 12s', bar: false }));
  const p = doc.querySelector('[data-message-id="a2"] .markdown p');

  // streaming: ~1,5 s di testo che cresce
  const chunk = 'Supponiamo per assurdo che la radice di due sia razionale, cioè p su q ridotta ai minimi termini. ';
  for (let i = 0; i < 15; i++) { p.textContent += chunk; await sleep(100); }
  assert.equal(widgetsIn(doc.querySelector('[data-testid="conversation-turn-4"]')).length, 0, 'niente icone durante lo streaming');

  // fine generazione: sparisce lo stop, compare la barra
  doc.querySelector('#composer').innerHTML = '';
  doc.querySelector('[data-testid="conversation-turn-4"]').insertAdjacentHTML('beforeend',
    '<div class="flex actions"><button data-testid="copy-turn-action-button">copia</button></div>');
  await waitFor(() => Object.values(store.pf_records_v1 || {}).some((record) => record.id === 'a2'),
    'Salvataggio della risposta trasmessa in streaming', PF);
  assert.equal(widgetsIn(doc.querySelector('[data-testid="conversation-turn-4"]')).length, 1);

  await PF.storage.flush();
  const recs = store.pf_records_v1;
  assert.ok(recs, 'record salvati');
  const r = Object.values(recs).find((record) => record.id === 'a2');
  assert.ok(r, 'record salvato per a2');
  assert.equal(r.modelSlug, 'gpt-5-5-thinking');
  assert.equal(r.modelKey, 'gpt-5.5');
  assert.equal(r.thinkingSeconds, 12);
  assert.ok(r.observedTps > 20 && r.observedTps < 400, `tps misurati: ${r.observedTps}`);
  assert.equal(r.hiddenReasoningTokensP50, null, 'ragionamento nascosto escluso dalla baseline');
  assert.equal(r.inputScope, 'visible-output-count');
  assert.equal(r.tokensExact, true, 'tokenizer o200k caricato');
  const T = (s) => w.PromptFitTiktoken.countTokens(s);
  assert.equal(r.inputTokensVisible,
    T('Prima domanda di contesto') + T('Prima risposta di contesto.') + T('Dimostra che la radice di 2 è irrazionale'),
    'contesto = turni precedenti + domanda attuale');
  assert.ok(r.energyWh.min < r.energyWh.central && r.energyWh.central < r.energyWh.max);
  assert.equal(Object.values(recs).find((record) => record.id === 'a1'), undefined, 'la risposta vecchia non viene salvata');
});

test('barra non trovata: compare il badge di riserva, poi sparisce quando la barra arriva', async () => {
  const { doc, PF } = makeDom(userTurn(1, 'u1', 'ciao') + assistantTurn(2, 'a1', 'Risposta senza barra azioni.', { bar: false }));
  await waitFor(() => doc.querySelector('[data-promptfit-badge]'), 'Badge di riserva', PF);
  const badge = doc.querySelector('[data-promptfit-badge]');
  assert.ok(badge, 'badge presente');
  assert.equal(widgetsIn(badge).length, 1);
  doc.querySelector('[data-testid="conversation-turn-2"]').insertAdjacentHTML('beforeend',
    '<div class="flex actions"><button data-testid="copy-turn-action-button">copia</button></div>');
  await waitFor(() => widgetInBar(doc.querySelector('.actions')), 'Indicatori nella barra arrivata in ritardo', PF);
  assert.equal(doc.querySelector('[data-promptfit-badge]'), null, 'badge rimosso');
  assert.ok(widgetInBar(doc.querySelector('.actions')));
});

test('una copia del contenitore senza Shadow DOM viene ricostruita', async () => {
  const { doc, PF } = makeDom(userTurn(1, 'u1', 'ciao') + assistantTurn(2, 'a1', 'Risposta di prova.'));
  await waitForWidgets(doc, PF);
  const original = widgetInBar(doc.querySelector('.actions'));
  const ghost = original.cloneNode(true);
  original.replaceWith(ghost);
  assert.equal(ghost.shadowRoot, null);
  await waitForWidgets(doc, PF);
  const repaired = widgetInBar(doc.querySelector('.actions'));
  assert.notEqual(repaired, ghost);
  assert.equal(repaired.shadowRoot.querySelectorAll('button').length, 3);
  assert.equal(widgetsIn(doc).length, 1);
});

test('una riga precedente viene ricollocata nella barra senza duplicati', async () => {
  const { doc, PF } = makeDom(userTurn(1, 'u1', 'ciao') + assistantTurn(2, 'a1', 'Risposta di prova.'));
  await waitForWidgets(doc, PF);
  const bar = doc.querySelector('.actions');
  const host = widgetInBar(bar);
  bar.parentNode.insertBefore(host, bar.nextSibling);
  PF.__content.scan();
  assert.equal(widgetInBar(bar), host);
  assert.equal(widgetsIn(doc).length, 1);
});

test('click sull\'icona apre il popover con i dettagli; Esc lo chiude', async () => {
  const { w, doc, PF } = makeDom(userTurn(1, 'u1', 'ciao') + assistantTurn(2, 'a1', 'Ciao! Ecco una risposta di prova.', { slug: 'gpt-5-6-luna' }));
  await waitForWidgets(doc, PF);
  const btn = widgetsIn(doc)[0].shadowRoot.querySelector('button');
  btn.click();
  const pop = doc.querySelector('[data-promptfit-popover]');
  assert.ok(pop, 'popover aperto');
  const t = pop.shadowRoot.textContent;
  assert.match(t, /GPT-5\.6 Luna/);
  assert.match(t, /Questa risposta/);
  const only = pop.shadowRoot.querySelectorAll('.pf-block');
  assert.equal(only.length, 1, 'solo il blocco dell’icona cliccata');
  assert.equal(only[0].getAttribute('data-metric'), 'energy');
  assert.match(t, /Wh/);
  assert.doesNotMatch(t, /mL/);
  assert.equal(pop.shadowRoot.querySelector('.pf-facts, details'), null, 'nessuna riga tecnica');
  assert.doesNotMatch(t, /5°–95°/);
  await sleep(0); // lascia registrare il listener Esc nel task successivo
  doc.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape' }));
  assert.equal(doc.querySelector('[data-promptfit-popover]'), null);
});

test('goccia e fulmine aprono dettagli distinti e consentono il passaggio diretto', async () => {
  const { doc, PF } = makeDom(userTurn(1, 'u1', 'ciao') + assistantTurn(2, 'a1', 'Risposta di prova.'));
  await waitForWidgets(doc, PF);
  const buttons = widgetsIn(doc)[0].shadowRoot;
  buttons.querySelector('.e').click();
  assert.equal(doc.querySelector('[data-promptfit-popover]').getAttribute('data-pf-metric'), 'energy');
  buttons.querySelector('.w').click();
  let pop = doc.querySelector('[data-promptfit-popover]');
  assert.equal(pop.getAttribute('data-pf-metric'), 'water');
  assert.match(pop.shadowRoot.textContent, /mL/);
  assert.doesNotMatch(pop.shadowRoot.textContent, /Wh|CO₂e/);
  buttons.querySelector('.w').click();
  assert.equal(doc.querySelector('[data-promptfit-popover]'), null);
});

test('il testo della pagina non può iniettare HTML nel popover', async () => {
  const { doc, PF } = makeDom(userTurn(1, 'u1', 'x') + assistantTurn(2, 'a1', 'risposta', { slug: '<img src=x onerror=alert(1)>' }));
  await waitForWidgets(doc, PF);
  widgetsIn(doc)[0].shadowRoot.querySelector('button').click();
  const pop = doc.querySelector('[data-promptfit-popover]');
  assert.equal(pop.shadowRoot.querySelector('img'), null);
});

test('parseDurationSeconds: formati italiani e inglesi', () => {
  const { PF } = makeDom('');
  const p = PF.chatgptAdapter.parseDurationSeconds;
  assert.equal(p('23s'), 23);
  assert.equal(p(' 1m 5s'), 65);
  assert.equal(p('1 min e 5 s'), 65);
  assert.equal(p('2 minuti'), 120);
  assert.equal(p('12 secondi'), 12);
  assert.equal(p('qualche secondo'), 3);
  assert.equal(p('a few seconds'), 3);
  assert.equal(p('niente numeri'), null);
});

test('passando il cursore sulla nuvola si apre la scheda della risposta, uscendo si chiude', async () => {
  const { w, doc, PF } = makeDom(userTurn(1, 'u1', 'ciao') + assistantTurn(2, 'a1', 'Risposta di prova.'));
  await waitForWidgets(doc, PF);
  const cloud = widgetsIn(doc)[0].shadowRoot.querySelector('.c');
  cloud.dispatchEvent(new w.MouseEvent('mouseenter'));
  await sleep(400);
  const pop = doc.querySelector('[data-promptfit-popover]');
  assert.ok(pop, 'scheda aperta col cursore');
  assert.equal(pop.getAttribute('data-pf-metric'), 'co2');
  const only = pop.shadowRoot.querySelectorAll('.pf-block');
  assert.equal(only.length, 1);
  assert.equal(only[0].getAttribute('data-metric'), 'co2');
  cloud.dispatchEvent(new w.MouseEvent('mouseleave'));
  await sleep(450);
  assert.equal(doc.querySelector('[data-promptfit-popover]'), null);
});

test('cambiando lingua le icone già nella pagina vengono ridisegnate nella nuova lingua', async () => {
  const { doc, PF } = makeDom(userTurn(1, 'u1', 'ciao') + assistantTurn(2, 'a1', 'Risposta di prova.'));
  await waitForWidgets(doc, PF);
  const before = widgetsIn(doc)[0];
  assert.match(before.shadowRoot.querySelector('.e').getAttribute('aria-label'), /^Energia:/);
  PF.i18n.setLang('en');
  try {
    await sleep(300);
    const after = widgetsIn(doc)[0];
    assert.notEqual(after, before, 'icone rifatte');
    assert.equal(after.getAttribute('data-pf-lang'), 'en');
    assert.match(after.shadowRoot.querySelector('.e').getAttribute('aria-label'), /^Energy:/);
  } finally { PF.i18n.setLang(null); }
});
