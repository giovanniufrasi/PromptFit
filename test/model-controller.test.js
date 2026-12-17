// Confine DOM simulato: verifica associazione modello-risposta e invalidazione cache.
// Le query dei controlli HTML vengono verificate in model-dom.test.js e nella demo.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const models = require('../src/estimator/models.js');
const { hashSeed } = require('../src/estimator/estimator.js');
const manifest = require('../manifest.json');
const source = fs.readFileSync(path.join(__dirname, '../src/content.js'), 'utf8');
const info = (label) => ({ ...models.parseModelLabel(label), source: 'selector' });
const explicit = (slug) => ({ slug, label: models.parseModelLabel(slug).label, source: 'response' });

function setup({ records = [], pathname = '/c/model-test' } = {}) {
  let turns = [], selection = info('GPT-6.1 Sol Massimo'), generating = false, time = 1;
  const saved = [], shown = new Map(), calls = [], scans = [], events = {};
  const adapter = {
    name: 'chatgpt', build: manifest.version, matches: () => true,
    isGenerating: () => generating, listTurns: () => turns,
    getText: (el) => el.text, getMessageId: (el) => el.id,
    getSelectedModel: () => selection, getResponseModel: (el) => el.model || null,
    getNavigationIntent: (target) => target.navigation || null,
    getThinking: (el) => el.thinking || { detected: false, seconds: null },
    getActionBar: () => ({}),
  };
  const root = {
    console, Date, performance: { now: () => time }, setTimeout: () => 1, clearTimeout() {},
    location: { hostname: 'chatgpt.com', pathname },
    document: { body: {}, querySelectorAll: () => [],
      addEventListener(type, fn) { events[type] = fn; }, removeEventListener(type) { delete events[type]; } },
    addEventListener(type, fn) { events['window:' + type] = fn; },
    removeEventListener(type) { delete events['window:' + type]; },
    MutationObserver: class { observe() {} disconnect() {} }, requestAnimationFrame() {},
    PromptFitConfig: { STABLE_MS: 0, SAMPLES: 20 },
    PromptFit: {
      PARAMS: { version: 'test' }, models, adapters: [adapter], chatgptAdapter: adapter,
      diagnostics: { phase() {}, recordScan(value) { scans.push(value); } },
      tokenizer: { countTokens: (text) => text.length, isExact: () => false },
      estimator: { hashSeed, estimate(features) {
        calls.push({ ...features });
        return { assumptions: [], model: models.resolveModel(features.modelSlug), features: { ...features } };
      } },
      widget: { ensureWidget(bar, est, meta) { shown.set(meta.recordId, { est, meta }); }, hideFallbackBadge() {} },
      storage: { toRecord: (value) => value, save: (value) => saved.push(value), loadAll: async () => records },
    },
  };
  vm.createContext(root); vm.runInContext(source, root);
  const exchange = (id, prompt = 'Domanda', text = 'Risposta') => [
    { role: 'user', exchangeId: id, el: { id: id + ':u', text: prompt } },
    { role: 'assistant', exchangeId: id, el: { id: id + ':a', text } },
  ];
  return {
    root, saved, shown, calls, scans, events, exchange,
    newChat() { events.click({ type: 'click', target: { navigation: { kind: 'new-chat' }, closest: () => null } }); },
    openChat(path) { events.click({ type: 'click', target: { navigation: { kind: 'conversation', path }, closest: () => null } }); },
    setTurns(value) { turns = value; },
    select(value) { selection = value ? info(value) : null; },
    generating(value) { generating = value; },
    advance(value) { time += value; },
    submit(text = 'Domanda') { root.PromptFit.__content.noteSubmission(text); },
    scan() { root.PromptFit.__content.scan(); },
  };
}

test('il selettore corrente non viene attribuito a una risposta storica', () => {
  const env = setup();
  env.setTurns(env.exchange('old')); env.scan();
  assert.equal(env.shown.get('old:a').meta.modelSlug, null);
  assert.equal(env.saved.length, 0);
});

test('il modello selezionato viene acquisito all’invio anche senza vedere lo streaming', () => {
  const env = setup();
  env.submit(); env.setTurns(env.exchange('new')); env.scan();
  const meta = env.shown.get('new:a').meta;
  assert.equal(meta.modelSlug, 'gpt-6.1-sol');
  assert.equal(meta.modelLabel, 'GPT-6.1 Sol');
  assert.equal(meta.modelEffort, 'Massimo');
  assert.equal(meta.modelSource, 'selection-at-submit');
  assert.equal(env.saved[0].modelLabel, 'GPT-6.1 Sol');
});

test('una risposta rapida con soli ID dei messaggi conserva la selezione acquisita all’invio', () => {
  const env = setup(), turns = env.exchange('legacy');
  for (const turn of turns) turn.exchangeId = null;
  env.submit(); env.setTurns(turns); env.scan();
  assert.equal(env.shown.get('legacy:a').meta.modelSource, 'selection-at-submit');
  assert.equal(env.saved.length, 1);
});

test('domanda e risposta possono avere chiavi virtuali diverse senza perdere il modello', () => {
  const env = setup(), turns = env.exchange('split');
  turns[0].exchangeId = 'question-turn'; turns[1].exchangeId = 'answer-turn';
  env.submit(); env.setTurns(turns); env.scan();
  assert.equal(env.shown.get('split:a').meta.modelSlug, 'gpt-6.1-sol');
  assert.equal(env.saved.length, 1);
});

test('un messaggio senza chiave esterna non viene confuso con una domanda ripetuta nello storico', () => {
  const env = setup(), old = env.exchange('old');
  for (const turn of old) turn.exchangeId = null;
  env.setTurns(old); env.scan(); env.submit(); env.scan();
  assert.equal(env.shown.get('old:a').meta.modelSlug, null);
  const current = env.exchange('new');
  for (const turn of current) turn.exchangeId = null;
  env.setTurns([...old, ...current]); env.scan();
  assert.equal(env.shown.get('old:a').meta.modelSlug, null);
  assert.equal(env.shown.get('new:a').meta.modelSlug, 'gpt-6.1-sol');
  assert.equal(env.saved.length, 1);
});

test('il modello di un invio non passa a una risposta relativa a una domanda diversa', () => {
  const env = setup();
  env.submit('Domanda inviata');
  env.setTurns(env.exchange('other', 'Domanda diversa')); env.scan();
  assert.equal(env.shown.get('other:a').meta.modelSlug, null);
  assert.equal(env.saved.length, 0);
});

test('la diagnostica distingue un selettore non letto da una risposta non associata senza includere testo', () => {
  const env = setup();
  env.select(null); env.submit('Domanda privata DIAGNOSTICA_PRIVATA');
  env.setTurns(env.exchange('new', 'Domanda privata DIAGNOSTICA_PRIVATA', 'Risposta privata DIAGNOSTICA_PRIVATA'));
  env.scan();
  const report = env.scans.at(-1).modelDetection;
  assert.equal(report.submissionIntents, 1);
  assert.equal(report.intentsWithModel, 0);
  assert.equal(report.responsesMatched, 1);
  assert.equal(report.lastSubmittedModel, null);
  assert.equal(report.lastBinding, 'response-matched-without-model');
  assert.doesNotMatch(JSON.stringify(env.scans), /DIAGNOSTICA_PRIVATA/);
});

test('cambiare selezione durante la generazione non cambia il modello acquisito all’invio', () => {
  const env = setup();
  env.submit(); env.select('GPT-6.1 Luna');
  env.setTurns(env.exchange('new')); env.scan();
  assert.equal(env.shown.get('new:a').meta.modelSlug, 'gpt-6.1-sol');
});

test('risposte successive mantengono le selezioni distinte', () => {
  const env = setup(), first = env.exchange('first');
  env.submit(); env.setTurns(first); env.scan();
  env.select('GPT-6.1 Luna'); env.submit('Seconda');
  env.setTurns([...first, ...env.exchange('second', 'Seconda')]); env.scan();
  assert.equal(env.shown.get('first:a').meta.modelSlug, 'gpt-6.1-sol');
  assert.equal(env.shown.get('second:a').meta.modelSlug, 'gpt-6.1-luna');
});

test('un modello confermato dai metadati della risposta prevale sul selettore', () => {
  const env = setup(), turns = env.exchange('new');
  env.submit(); turns[1].el.model = explicit('gpt-4o'); env.setTurns(turns); env.scan();
  assert.equal(env.shown.get('new:a').meta.modelSlug, 'gpt-4o');
  assert.equal(env.shown.get('new:a').meta.modelSource, 'response');
});

test('una risposta con il solo "gpt-6" conserva la famiglia scelta all’invio (GPT-6 Luna)', () => {
  const env = setup(), turns = env.exchange('fam');
  env.select('GPT-6 Luna Light');
  env.submit(); turns[1].el.model = explicit('gpt-6'); env.setTurns(turns); env.scan();
  const meta = env.shown.get('fam:a').meta;
  assert.equal(meta.modelSlug, 'gpt-6-luna');
  assert.equal(meta.modelEffort, 'Light');
  assert.equal(env.calls.at(-1).modelSlug, 'gpt-6-luna', 'il calcolo usa il profilo Luna, non il riferimento Sol');
});

test('metadati tardivi aggiornano il widget anche se i token sono invariati', () => {
  const env = setup(), turns = env.exchange('old');
  env.setTurns(turns); env.scan();
  const previous = env.shown.get('old:a').meta.key;
  turns[1].el.model = explicit('gpt-4o'); env.scan();
  assert.notEqual(env.shown.get('old:a').meta.key, previous);
  assert.equal(env.shown.get('old:a').meta.modelSlug, 'gpt-4o');
  assert.equal(env.saved.length, 0, 'nessuna importazione nei totali dello storico');
});

test('un aggiornamento di una nuova risposta conserva ID e istante del record', () => {
  const env = setup(), turns = env.exchange('new');
  env.submit(); env.setTurns(turns); env.scan();
  turns[1].el.model = explicit('gpt-4o'); env.scan();
  assert.equal(env.saved.length, 2);
  assert.equal(env.saved[0].id, env.saved[1].id);
  assert.equal(env.saved[0].ts, env.saved[1].ts);
  assert.equal(env.saved[1].modelSource, 'response');
  const last = env.saved.length; env.scan();
  assert.equal(env.saved.length, last, 'scansioni ripetute non riscrivono il record');
});

test('la selezione viene osservata all’inizio dello streaming se l’evento di invio manca', () => {
  const env = setup(), turns = env.exchange('stream');
  env.setTurns(turns); env.generating(true); env.scan();
  env.select('GPT-6.1 Luna'); env.generating(false); env.advance(100); env.scan();
  assert.equal(env.shown.get('stream:a').meta.modelSlug, 'gpt-6.1-sol');
  assert.equal(env.shown.get('stream:a').meta.modelSource, 'selection-at-start');
});

test('un rimontaggio del messaggio conserva il modello associato alla risposta', () => {
  const env = setup();
  env.submit(); env.setTurns(env.exchange('new')); env.scan();
  env.select('GPT-6.1 Luna'); env.setTurns(env.exchange('new')); env.scan();
  assert.equal(env.shown.get('new:a').meta.modelSlug, 'gpt-6.1-sol');
});

test('cambiare conversazione non trasferisce il modello su ID riutilizzati', () => {
  const env = setup();
  env.submit(); env.setTurns(env.exchange('same')); env.scan();
  env.root.location.pathname = '/c/other';
  env.setTurns(env.exchange('same')); env.scan();
  assert.equal(env.shown.get('same:a').meta.modelSlug, null);
  assert.equal(env.saved.length, 1, 'nessuna importazione dello storico di un’altra conversazione');
});

test('il primo invio che crea una conversazione conserva la selezione', () => {
  const env = setup({ pathname: '/' });
  env.submit(); env.root.location.pathname = '/c/created';
  env.setTurns(env.exchange('new')); env.scan();
  assert.equal(env.shown.get('new:a').meta.modelSource, 'selection-at-submit');
  assert.equal(env.saved.length, 1);
});

for (const pathname of ['/', '/new/', '/g/project-example/project']) {
  test('la creazione della chat conserva l’invio anche con vecchi messaggi ancora nel DOM: ' + pathname, () => {
    const env = setup({ pathname }), old = env.exchange('old', 'Vecchia domanda');
    env.setTurns(old); env.scan(); env.submit();
    env.root.location.pathname = '/c/created-private-id';
    // Il cambio di URL può precedere il rimontaggio del thread: nessuna associazione
    // ai messaggi residui, ma la richiesta resta in attesa della nuova domanda.
    env.scan();
    assert.equal(env.scans.at(-1).awaitingSubmittedResponse, true);
    assert.equal(env.shown.get('old:a').meta.modelSlug, null);
    env.select('GPT-6.1 Luna');
    env.setTurns(env.exchange('new')); env.scan();
    assert.equal(env.shown.get('new:a').meta.modelSlug, 'gpt-6.1-sol');
    assert.equal(env.shown.get('new:a').meta.modelSource, 'selection-at-submit');
    assert.equal(env.saved.length, 1);
    assert.equal(env.saved[0].conversationKey, '/c/created-private-id');
    const report = env.scans.at(-1).modelDetection;
    assert.equal(report.lastNavigation.decision, 'created-conversation');
    assert.equal(report.lastBinding, 'response-matched');
    assert.doesNotMatch(JSON.stringify(report), /created-private-id|Vecchia domanda/);
  });
}

for (const pathname of ['/c/model-test/', '/g/project-example/c/model-test']) {
  test('un percorso diverso con lo stesso ID della conversazione conserva l’invio: ' + pathname, () => {
    const env = setup({ pathname });
    env.submit(); env.root.location.pathname = '/c/model-test';
    env.setTurns(env.exchange('new')); env.scan();
    assert.equal(env.shown.get('new:a').meta.modelSlug, 'gpt-6.1-sol');
    assert.equal(env.saved.length, 1);
    assert.equal(env.scans.at(-1).modelDetection.lastNavigation.decision, 'same-conversation');
  });
}

test('una navigazione a un altro ID non attribuisce il modello anche con domanda e messaggi uguali', () => {
  const env = setup();
  env.submit(); env.root.location.pathname = '/c/unrelated';
  env.setTurns(env.exchange('same')); env.scan();
  assert.equal(env.shown.get('same:a').meta.modelSlug, null);
  assert.equal(env.saved.length, 0);
  assert.equal(env.scans.at(-1).modelDetection.lastBinding, 'cancelled-navigation');
  assert.equal(env.scans.at(-1).modelDetection.lastNavigation.decision, 'cancelled-navigation');
});

test('dopo la creazione della chat un secondo cambio di ID annulla la richiesta pendente', () => {
  const env = setup({ pathname: '/' });
  env.submit(); env.root.location.pathname = '/c/created'; env.scan();
  env.root.location.pathname = '/c/unrelated';
  env.setTurns(env.exchange('same')); env.scan();
  assert.equal(env.shown.get('same:a').meta.modelSlug, null);
  assert.equal(env.saved.length, 0);
  assert.equal(env.scans.at(-1).modelDetection.lastBinding, 'cancelled-navigation');
});

test('la creazione della chat non associa una domanda diversa a quella acquisita', () => {
  const env = setup({ pathname: '/g/project-example/project' });
  env.submit('Domanda inviata'); env.root.location.pathname = '/c/created';
  env.setTurns(env.exchange('new', 'Domanda differente')); env.scan();
  assert.equal(env.shown.get('new:a').meta.modelSlug, null);
  assert.equal(env.saved.length, 0);
  assert.equal(env.scans.at(-1).modelDetection.responsesMatched, 0);
});

test('una domanda riconosciuta conserva il modello durante due assegnazioni successive dell’URL senza Nuova chat', () => {
  const env = setup({ pathname: '/' }), request = env.exchange('sent');
  env.submit(); env.root.location.pathname = '/c/provisional';
  env.setTurns([request[0]]); env.scan();
  assert.equal(env.scans.at(-1).modelDetection.recentSubmissions[0].latestUserMatchesPrompt, true);
  env.select('GPT-6.1 Luna');
  env.root.location.pathname = '/c/final'; env.setTurns(env.exchange('sent')); env.scan();
  assert.equal(env.shown.get('sent:a').meta.modelSlug, 'gpt-6.1-sol');
  assert.equal(env.shown.get('sent:a').meta.modelSource, 'selection-at-submit');
  assert.equal(env.saved.length, 1);
  assert.equal(env.saved[0].conversationKey, '/c/final');
  const report = env.scans.at(-1).modelDetection;
  assert.equal(report.newChatIntents, 0);
  assert.equal(report.navigationContinuations, 2);
  assert.equal(report.lastNavigation.evidence, 'matched-user');
});

test('il messaggio già riconosciuto permette di continuare tra due URL di chat anche con messaggi precedenti', () => {
  const env = setup(), old = env.exchange('old', 'Vecchia domanda'), request = env.exchange('sent');
  env.setTurns(old); env.scan(); env.submit(); env.setTurns([...old, request[0]]); env.scan();
  env.root.location.pathname = '/c/new'; env.setTurns([...old, ...env.exchange('sent')]); env.scan();
  assert.equal(env.shown.get('sent:a').meta.modelSource, 'selection-at-submit');
  assert.equal(env.saved.length, 1);
  assert.equal(env.shown.get('old:a').meta.modelSlug, null);
});

test('lo stesso testo con un’identità utente diversa in un’altra chat non eredita il modello', () => {
  const env = setup(); env.submit(); env.setTurns([env.exchange('sent')[0]]); env.scan();
  env.root.location.pathname = '/c/unrelated'; env.setTurns(env.exchange('different')); env.scan();
  assert.equal(env.shown.get('different:a').meta.modelSlug, null);
  assert.equal(env.saved.length, 0);
});

test('un comando esplicito di apertura chat annulla l’invio anche se la vecchia domanda rimane visibile', () => {
  const env = setup(); env.submit(); env.setTurns([env.exchange('sent')[0]]); env.scan();
  env.openChat('/c/unrelated'); env.root.location.pathname = '/c/unrelated';
  env.setTurns(env.exchange('sent')); env.scan();
  assert.equal(env.shown.get('sent:a').meta.modelSlug, null);
  assert.equal(env.saved.length, 0);
});

test('l’identità del nodo conserva la domanda quando l’ID del messaggio viene assegnato più tardi', () => {
  const env = setup(), request = env.exchange('sent');
  env.submit(); env.setTurns([request[0]]); env.scan();
  request[0].el.id = 'stable-user'; env.root.location.pathname = '/c/final';
  env.setTurns(request); env.scan();
  assert.equal(env.shown.get('sent:a').meta.modelSource, 'selection-at-submit');
  assert.equal(env.saved.length, 1);
});

test('la risposta già associata mantiene il modello durante un cambio URL se la domanda è virtualizzata', () => {
  const env = setup(), request = env.exchange('sent');
  env.submit(); env.generating(true); env.setTurns(request); env.scan();
  env.root.location.pathname = '/c/final'; env.setTurns([request[1]]); env.scan();
  env.generating(false); env.scan();
  assert.equal(env.shown.get('sent:a').meta.modelSource, 'selection-at-submit');
  assert.equal(env.saved.length, 1);
  assert.equal(env.scans.at(-1).modelDetection.lastNavigation.evidence, 'matched-response');
});

test('una domanda già associata non viene sostituita da un’altra domanda con testo uguale', () => {
  const env = setup(), request = env.exchange('sent');
  env.submit(); env.setTurns([request[0]]); env.scan();
  env.setTurns(env.exchange('different')); env.scan();
  assert.equal(env.shown.get('different:a').meta.modelSlug, null);
  assert.equal(env.saved.length, 0);
});

test('un messaggio con lo stesso ID ma testo cambiato non giustifica la continuazione su un altro URL', () => {
  const env = setup(), request = env.exchange('sent');
  env.submit(); env.setTurns([request[0]]); env.scan();
  request[0].el.text = 'Un’altra domanda'; env.root.location.pathname = '/c/other';
  env.setTurns(request); env.scan();
  assert.equal(env.shown.get('sent:a').meta.modelSlug, null);
  assert.equal(env.saved.length, 0);
});

test('un nodo DOM riutilizzato per un altro ID utente stabile non conserva l’associazione', () => {
  const env = setup(), request = env.exchange('sent');
  env.root.PromptFit.chatgptAdapter.getUserMessageId = (el) => el.stableId || null;
  request[0].el.stableId = 'original-user';
  env.submit(); env.setTurns([request[0]]); env.scan();
  request[0].el.stableId = 'different-user'; env.root.location.pathname = '/c/other';
  env.setTurns(request); env.scan();
  assert.equal(env.shown.get('sent:a').meta.modelSlug, null);
  assert.equal(env.saved.length, 0);
});

test('Nuova chat conserva il nuovo invio quando URL e dodici messaggi indicano ancora la chat precedente', () => {
  const env = setup(), old = Array.from({ length: 6 }, (_, i) => env.exchange('old-' + i, 'Vecchia domanda')).flat();
  env.setTurns(old); env.scan(); env.newChat(); env.submit();
  env.root.location.pathname = '/c/created'; env.setTurns(env.exchange('new')); env.scan();
  assert.equal(env.shown.get('new:a').meta.modelSlug, 'gpt-6.1-sol');
  assert.equal(env.shown.get('new:a').meta.modelSource, 'selection-at-submit');
  assert.equal(env.saved.length, 1);
  const report = env.scans.at(-1).modelDetection;
  assert.equal(report.lastSubmissionForNewChat, true);
  assert.equal(report.lastNavigation.previousTurns, 12);
  assert.equal(report.lastNavigation.evidence, 'explicit-new-chat');
});

test('Nuova chat annulla l’invio precedente prima di acquisire un’altra domanda', () => {
  const env = setup();
  env.submit(); env.newChat(); env.root.location.pathname = '/c/created';
  env.setTurns(env.exchange('new')); env.scan();
  assert.equal(env.shown.get('new:a').meta.modelSlug, null);
  assert.equal(env.saved.length, 0);
});

test('aprire una chat esistente annulla anche un invio marcato come Nuova chat', () => {
  const env = setup(); env.newChat(); env.submit(); env.openChat('/c/existing');
  env.root.location.pathname = '/c/existing'; env.setTurns(env.exchange('new')); env.scan();
  assert.equal(env.shown.get('new:a').meta.modelSlug, null);
  assert.equal(env.saved.length, 0);
  assert.equal(env.scans.at(-1).modelDetection.lastBinding, 'cancelled-navigation');
});

test('Nuova chat può passare dalla vecchia conversazione alla home prima di ricevere il nuovo ID', () => {
  const env = setup(); env.newChat(); env.submit();
  env.root.location.pathname = '/'; env.scan();
  assert.equal(env.scans.at(-1).awaitingSubmittedResponse, true);
  env.root.location.pathname = '/c/created'; env.setTurns(env.exchange('new')); env.scan();
  assert.equal(env.shown.get('new:a').meta.modelSource, 'selection-at-submit');
  assert.equal(env.saved.length, 1);
});

test('l’intenzione Nuova chat permette un solo cambio di ID', () => {
  const env = setup(); env.newChat(); env.submit();
  env.root.location.pathname = '/c/created'; env.scan();
  env.root.location.pathname = '/c/other'; env.setTurns(env.exchange('new')); env.scan();
  assert.equal(env.shown.get('new:a').meta.modelSlug, null);
  assert.equal(env.saved.length, 0);
});

test('una risposta completata prima del nuovo URL aspetta l’ID corretto per il salvataggio', () => {
  const env = setup(); env.newChat(); env.submit(); env.setTurns(env.exchange('new')); env.scan();
  assert.equal(env.shown.get('new:a').meta.modelSource, 'selection-at-submit');
  assert.equal(env.saved.length, 0);
  env.root.location.pathname = '/c/created'; env.scan();
  assert.equal(env.saved.length, 1);
  assert.equal(env.saved[0].conversationKey, '/c/created');
});

test('Indietro annulla il marcatore di Nuova chat e l’invio pendente', () => {
  const env = setup(); env.newChat(); env.submit(); env.events['window:popstate']();
  env.root.location.pathname = '/c/other'; env.setTurns(env.exchange('new')); env.scan();
  assert.equal(env.shown.get('new:a').meta.modelSlug, null);
  assert.equal(env.saved.length, 0);
  env.root.PromptFit.__content.stop();
  assert.equal(env.events['window:popstate'], undefined);
});

test('keydown seguito da submit non perde l’intenzione Nuova chat né la prima selezione', () => {
  const env = setup(); env.newChat();
  const editor = { value: 'Domanda', closest: () => editor };
  env.events.keydown({ type: 'keydown', key: 'Enter', target: editor });
  env.select('GPT-6.1 Luna');
  const form = { querySelector: () => editor };
  env.events.submit({ type: 'submit', target: { closest: () => form } });
  env.root.location.pathname = '/c/created'; env.setTurns(env.exchange('new')); env.scan();
  assert.equal(env.shown.get('new:a').meta.modelSlug, 'gpt-6.1-sol');
  assert.equal(env.scans.at(-1).modelDetection.submissionIntents, 1);
  assert.equal(env.scans.at(-1).modelDetection.lastSubmissionForNewChat, true);
});

for (const click of [{ isTrusted: false, detail: 0 }, { isTrusted: true, detail: 0 }]) {
  test('Invio seguito dal click del pulsante conserva un solo invio e la prima selezione: ' + click.isTrusted, () => {
    const env = setup(); env.newChat();
    const editor = { value: 'Domanda', closest: () => editor };
    env.events.keydown({ type: 'keydown', key: 'Enter', target: editor });
    env.select('GPT-6.1 Luna');
    const form = { querySelector: () => editor };
    const send = { closest: (selector) => selector === 'form' ? form : selector.includes('send-button') ? send : null };
    env.events.click({ type: 'click', target: send, ...click });
    env.root.location.pathname = '/c/created'; env.setTurns(env.exchange('new')); env.scan();
    assert.equal(env.shown.get('new:a').meta.modelSlug, 'gpt-6.1-sol');
    assert.equal(env.shown.get('new:a').meta.modelSource, 'selection-at-submit');
    const report = env.scans.at(-1).modelDetection;
    assert.equal(report.submissionIntents, 1);
    assert.equal(report.duplicateSubmissionEvents, 1);
    assert.equal(report.lastSubmissionForNewChat, true);
  });
}

test('due invii reali uguali e ravvicinati restano distinti', () => {
  const env = setup();
  const editor = { value: 'Domanda', closest: () => editor };
  env.events.keydown({ type: 'keydown', key: 'Enter', target: editor });
  env.setTurns(env.exchange('first')); env.scan();
  env.select('GPT-6.1 Luna');
  env.events.keydown({ type: 'keydown', key: 'Enter', target: editor });
  const first = env.exchange('first');
  env.setTurns([...first, ...env.exchange('second')]); env.scan();
  assert.equal(env.saved.length, 2);
  assert.equal(env.shown.get('second:a').meta.modelSlug, 'gpt-6.1-luna');
  assert.equal(env.scans.at(-1).modelDetection.submissionIntents, 2);
});

test('la cronologia distingue un prompt non corrispondente da un invio successivo annullato', () => {
  const env = setup(); env.newChat(); env.submit('PROMPT_PRIVATO_DI_TEST');
  env.setTurns(env.exchange('different', 'TESTO_RENDERIZZATO_PRIVATO')); env.scan();
  env.submit('ALTRO_PROMPT_PRIVATO'); env.openChat('/c/other'); env.scan();
  const reports = env.scans.at(-1).modelDetection.recentSubmissions;
  assert.equal(reports.length, 2);
  assert.equal(reports[0].forNewChat, true);
  assert.equal(reports[0].latestUserMatchesPrompt, false);
  assert.equal(reports[0].state, 'superseded');
  assert.equal(reports[1].state, 'cancelled-navigation');
  assert.doesNotMatch(JSON.stringify(reports), /PRIVATO|\/c\//);
});

test('la cronologia diagnostica è limitata agli ultimi quattro invii senza conservarne il testo', () => {
  const env = setup();
  for (let i = 0; i < 6; i++) env.submit('PROMPT_PRIVATO_' + i);
  env.scan();
  const reports = env.scans.at(-1).modelDetection.recentSubmissions;
  assert.equal(reports.length, 4);
  assert.equal(reports[0].id, 3);
  assert.equal(reports.at(-1).id, 6);
  assert.doesNotMatch(JSON.stringify(reports), /PROMPT_PRIVATO/);
});

test('un’intenzione Nuova chat scaduta non autorizza il trasferimento tra conversazioni', () => {
  const env = setup(); env.newChat(); env.root.Date = { now: () => Date.now() + 11 * 60 * 1000 };
  env.submit(); env.root.location.pathname = '/c/other'; env.setTurns(env.exchange('new')); env.scan();
  assert.equal(env.shown.get('new:a').meta.modelSlug, null);
  assert.equal(env.saved.length, 0);
});

test('la scadenza dell’attesa del nuovo ID non salva lo streaming nella conversazione precedente', () => {
  const env = setup(); env.newChat(); env.submit(); env.setTurns(env.exchange('new'));
  env.generating(true); env.scan();
  env.root.Date = { now: () => Date.now() + 11 * 60 * 1000 };
  env.generating(false); env.scan();
  assert.equal(env.saved.length, 0);
  assert.equal(env.scans.at(-1).modelDetection.lastBinding, 'expired');
});

test('la cache considera variazioni della cronologia a parità di testo di risposta', () => {
  const env = setup(), current = env.exchange('current');
  env.setTurns(current); env.scan();
  const key = env.shown.get('current:a').meta.key;
  env.setTurns([...env.exchange('previous', 'Contesto', 'Precedente'), ...current]); env.scan();
  assert.notEqual(env.shown.get('current:a').meta.key, key);
  assert.ok(env.shown.get('current:a').est.features.historyTokens > 0);
});

test('la cache considera il ragionamento rilevato dopo il primo calcolo', () => {
  const env = setup(), turns = env.exchange('late');
  env.setTurns(turns); env.scan();
  const key = env.shown.get('late:a').meta.key;
  turns[1].el.thinking = { detected: true, seconds: 12 }; env.scan();
  assert.notEqual(env.shown.get('late:a').meta.key, key);
  assert.equal(env.shown.get('late:a').est.features.thinkingSeconds, 12);
});

test('il modello registrato dalla 0.1.8 viene ripristinato dopo una ricarica', async () => {
  const env = setup({ records: [{ id: 'old:a', ts: 1000, conversationKey: '/c/model-test',
    modelSlug: 'gpt-6.1-sol', modelLabel: 'GPT-6.1 Sol', modelSource: 'selection-at-submit' }] });
  await Promise.resolve();
  env.select('GPT-6.1 Luna'); env.setTurns(env.exchange('old')); env.scan();
  assert.equal(env.shown.get('old:a').meta.modelSlug, 'gpt-6.1-sol');
  assert.equal(env.saved.length, 0);
});

test('i vecchi record senza provenienza non diventano conferme del modello', async () => {
  const env = setup({ records: [{ id: 'old:a', modelSlug: 'gpt-4o' }] });
  await Promise.resolve();
  env.setTurns(env.exchange('old')); env.scan();
  assert.equal(env.shown.get('old:a').meta.modelSlug, null);
});

test('la modifica del selettore a risposta conclusa non invalida una stima già associata', () => {
  const env = setup();
  env.submit(); env.setTurns(env.exchange('new')); env.scan();
  const key = env.shown.get('new:a').meta.key;
  const count = env.calls.length;
  env.select('GPT-6.1 Luna'); env.scan();
  assert.equal(env.shown.get('new:a').meta.key, key);
  assert.equal(env.calls.length, count);
});

test('un modello conservato per una conversazione non viene ripristinato in un’altra', async () => {
  const env = setup({ records: [{ id: 'old:a', conversationKey: '/c/other',
    modelSlug: 'gpt-4o', modelLabel: 'GPT-4o', modelSource: 'response' }] });
  await Promise.resolve();
  env.setTurns(env.exchange('old')); env.scan();
  assert.equal(env.shown.get('old:a').meta.modelSlug, null);
});
