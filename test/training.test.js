process.env.TZ = 'Europe/Rome'; // giorni di calendario come sul Mac di chi usa l'estensione
const test = require('node:test');
const assert = require('node:assert/strict');
const report = require('../src/storage/report.js');
const training = require('../src/storage/training.js');

const at = (y, m, d, h = 12, min = 0) => new Date(y, m - 1, d, h, min).getTime();
const NOW = at(2026, 11, 25, 15);
const metric = (v) => ({ min: v / 2, central: v, max: v * 2 });
let n = 0;
const rec = (ts, extra = {}) => ({ id: 'r' + (++n), ts, methodId: report.METHOD, estimateStatus: 'available',
  conversationKey: '/c/a', inputTokensVisible: 500, visibleOutputTokens: 400, thinkingSeconds: null,
  energyWh: metric(1), co2g: metric(0.4), waterMlOnsite: metric(2), ...extra });
const long = { inputTokensVisible: 9000 };
const overthought = { thinkingSeconds: 30, visibleOutputTokens: 80 };

test('spreco evidente: chat lunga e ragionamento lungo per una risposta breve', () => {
  assert.deepEqual(training.wasteReasons(rec(NOW)), []);
  assert.deepEqual(training.wasteReasons(rec(NOW, long)), ['long-chat']);
  assert.deepEqual(training.wasteReasons(rec(NOW, overthought)), ['reasoning-short']);
  assert.deepEqual(training.wasteReasons(rec(NOW, { thinkingSeconds: 30, visibleOutputTokens: 900 })), [],
    'ragionare a lungo per una risposta lunga non è spreco evidente');
  assert.deepEqual(training.wasteReasons(rec(NOW, { thinkingSeconds: 30, visibleOutputTokens: null })), []);
});

test('efficienza = percentuale di risposte senza spreco, arrotondata', () => {
  assert.equal(training.score([]), null);
  assert.equal(training.score([rec(NOW), rec(NOW), rec(NOW, long)]), 67);
});

test('sette giorni dal più vecchio a oggi: buona, con spreco, senza uso', () => {
  const all = [rec(at(2026, 11, 19)), rec(at(2026, 11, 20)), rec(at(2026, 11, 20, 13), long),
    rec(at(2026, 11, 25, 9))];
  const days = training.days(all, NOW);
  assert.equal(days.length, 7);
  assert.deepEqual(days.map((d) => d.state), ['good', 'waste', 'none', 'none', 'none', 'none', 'good']);
  assert.equal(days[6].today, true);
  assert.equal(days[0].start, at(2026, 11, 19, 0));
});

test('il cambio dell’ora legale non sposta una risposta nel giorno sbagliato', () => {
  // 25 ottobre 2026: in Italia la giornata dura 25 ore.
  const now = at(2026, 10, 27, 12);
  const days = training.days([rec(at(2026, 10, 25, 0, 30))], now);
  const sunday = days.find((d) => d.start === at(2026, 10, 25, 0));
  assert.equal(sunday.responses, 1);
  assert.equal(days.filter((d) => d.responses).length, 1);
});

test('la serie conta le giornate buone; i giorni senza uso e oggi non la interrompono', () => {
  const list = (states) => states.map((state, i) => ({ state, today: i === states.length - 1 }));
  assert.equal(training.streak(list(['good', 'waste', 'good', 'none', 'good', 'good', 'none'])), 3);
  assert.equal(training.streak(list(['good', 'good', 'good', 'good', 'good', 'good', 'waste'])), 6);
  assert.equal(training.streak(list(['none', 'none', 'none', 'none', 'none', 'none', 'none'])), 0);
});

test('lancetta = efficienza di oggi; record = migliore giornata salvata', () => {
  const all = [rec(at(2026, 11, 20)), rec(at(2026, 11, 20, 13)),            // giornata perfetta
    rec(at(2026, 11, 25, 9)), rec(at(2026, 11, 25, 10), long), rec(at(2026, 11, 25, 11), long)];
  assert.equal(training.dayScore(all, NOW), 33);
  assert.equal(training.bestDayScore(all, NOW), 100);
  const view = training.summary(all, { now: NOW });
  assert.equal(view.score, 33);
  assert.equal(view.best, 100);
  assert.equal(training.dayScore([rec(at(2026, 11, 24))], NOW), null, 'nessuna risposta oggi: niente lancetta');
  assert.equal(training.bestDayScore([], NOW), null);
});

test('punteggio della settimana e migliore settimana (per il report)', () => {
  const all = [rec(at(2026, 11, 5)), rec(at(2026, 11, 6)), // settimana perfetta
    rec(at(2026, 11, 24)), rec(at(2026, 11, 24, 13), long)];
  assert.equal(training.weekScore(all, NOW), 50);
  assert.equal(training.bestWeekScore(all, NOW), 100);
  assert.equal(training.bestWeekScore([], NOW), null);
});

test('risparmi: totali degli ultimi 7 giorni contro i 7 precedenti', () => {
  const all = [rec(at(2026, 11, 14), { energyWh: metric(5) }), rec(at(2026, 11, 22), { energyWh: metric(2) })];
  const c = training.comparison(all, NOW);
  assert.equal(c.current.energyWh, 2);
  assert.equal(c.previous.energyWh, 5);
  assert.equal(c.deltas.energyWh, -3);
  assert.equal(training.comparison([rec(at(2026, 11, 22))], NOW).deltas, null, 'senza settimana precedente nessun confronto');
});

test('totale della chat aperta e consiglio legato alla sua ultima risposta', () => {
  const all = [rec(at(2026, 11, 25, 9)), rec(at(2026, 11, 25, 10), long),
    rec(at(2026, 11, 25, 11), { conversationKey: '/c/b', ...overthought })];
  const chat = training.chat(all, '/c/a');
  assert.equal(chat.responses, 2);
  assert.equal(chat.totals.energyWh, 2);
  assert.deepEqual(training.tip(all, '/c/a'), { key: 'tip.longChat' });
  assert.deepEqual(training.tip(all, '/c/b'), { key: 'tip.reasoning' });
  assert.equal(training.tip(all, '/c/nessuna'), null);
  assert.deepEqual(training.chat(all, null), { responses: 0, totals: null });
});

test('solo il metodo corrente e le stime disponibili entrano nei totali', () => {
  const all = [rec(NOW), rec(NOW, { methodId: 'vecchio' }), rec(NOW, { estimateStatus: 'unavailable', energyWh: null })];
  const chat = training.chat(all, '/c/a');
  assert.equal(chat.responses, 2, 'la risposta senza stima conta come risposta');
  assert.equal(chat.totals.energyWh, 1);
});

test('chat aperta ricavata dall’URL come conversationKey', () => {
  assert.equal(training.conversationKeyFromUrl('https://chatgpt.com/c/abc-123?model=x'), '/c/abc-123');
  assert.equal(training.conversationKeyFromUrl('https://chatgpt.com/'), null);
  assert.equal(training.conversationKeyFromUrl('non un url'), null);
});

test('livello di ragionamento Alto o Massimo per una risposta breve è spreco evidente', () => {
  assert.deepEqual(training.wasteReasons(rec(NOW, { modelEffort: 'Massimo', visibleOutputTokens: 20 })), ['reasoning-short']);
  assert.deepEqual(training.wasteReasons(rec(NOW, { modelEffort: 'Alto', visibleOutputTokens: 20 })), ['reasoning-short']);
  assert.deepEqual(training.wasteReasons(rec(NOW, { modelEffort: 'Light', visibleOutputTokens: 20 })), []);
  assert.deepEqual(training.wasteReasons(rec(NOW, { modelEffort: 'Massimo', visibleOutputTokens: 900 })), [],
    'per una risposta lunga il ragionamento alto può servire');
});

test('modello sovradimensionato: per una risposta breve GPT-6 Luna bastava al posto di GPT-6 Astra', () => {
  const astra = rec(NOW, { modelKey: 'gpt-6-astra', modelMatchedBy: 'exact', visibleOutputTokens: 30 });
  const alt = training.lighterAlternative(astra);
  assert.equal(alt.key, 'gpt-6-luna');
  assert.ok(alt.ratio > 2);
  assert.deepEqual(training.wasteReasons(astra), ['oversized-model']);
  const tip = training.tip([astra], '/c/a');
  assert.equal(tip.key, 'tip.lighterModel');
  assert.equal(tip.params.model, 'GPT-6 Luna');
});

test('nessun giudizio sul modello per risposte lunghe, per il più leggero e per i profili di riferimento', () => {
  assert.deepEqual(training.wasteReasons(rec(NOW, { modelKey: 'gpt-6-astra', modelMatchedBy: 'exact', visibleOutputTokens: 900 })), []);
  assert.deepEqual(training.wasteReasons(rec(NOW, { modelKey: 'gpt-6-luna', modelMatchedBy: 'exact', visibleOutputTokens: 30 })), []);
  assert.equal(training.lighterAlternative(rec(NOW, { modelKey: 'gpt-6.1-sol', modelMatchedBy: 'reference', visibleOutputTokens: 30 })), null);
  assert.equal(training.lighterAlternative(rec(NOW, { modelKey: 'gpt-5.5', modelMatchedBy: 'exact', visibleOutputTokens: 30 })), null,
    'senza varianti della stessa versione non c’è confronto');
});

test('coach: prima la chat aperta, poi l’abitudine della settimana, poi il consiglio del giorno', () => {
  const longs = [rec(at(2026, 11, 22), { ...long, conversationKey: '/c/x' }), rec(at(2026, 11, 23), { ...long, conversationKey: '/c/x' })];
  const fine = rec(at(2026, 11, 25, 9), { conversationKey: '/c/ok' });
  assert.deepEqual(training.coach([...longs, rec(at(2026, 11, 25, 10), long)], { now: NOW, conversationKey: '/c/a' }),
    { kind: 'chat', key: 'tip.longChat' });
  assert.deepEqual(training.coach([...longs, fine], { now: NOW, conversationKey: '/c/ok' }),
    { kind: 'habit', key: 'habit.long-chat', params: { n: 2 } });
  const daily = training.coach([fine], { now: NOW, conversationKey: '/c/ok' });
  assert.equal(daily.kind, 'daily');
  assert.ok(training.DAILY_TIPS.includes(daily.key));
});

test('il consiglio del giorno resta lo stesso per tutta la giornata e cambia il giorno dopo', () => {
  assert.deepEqual(training.dailyTip(at(2026, 11, 25, 0, 5)), training.dailyTip(at(2026, 11, 25, 23, 55)));
  assert.notDeepEqual(training.dailyTip(at(2026, 11, 25)), training.dailyTip(at(2026, 11, 26)));
  assert.deepEqual(training.dailyTip(at(2026, 10, 25, 0, 30)), training.dailyTip(at(2026, 10, 25, 23, 30)), 'anche nel giorno da 25 ore');
});

test('un solo spreco nella settimana non diventa un’abitudine', () => {
  assert.equal(training.habit([rec(at(2026, 11, 24), long)], NOW), null);
});

test('effetto dell’ultima risposta: efficienza di oggi prima e dopo', () => {
  const ok1 = rec(at(2026, 11, 25, 9)), ok2 = rec(at(2026, 11, 25, 10)), bad = rec(at(2026, 11, 25, 11), long);
  assert.deepEqual(training.lastChange([ok1, ok2, bad], NOW), { before: 100, after: 67, delta: -33 });
  assert.deepEqual(training.lastChange([bad, ok1, rec(at(2026, 11, 25, 12))], NOW), { before: 50, after: 67, delta: 17 });
  assert.equal(training.lastChange([ok1], NOW), null, 'con una sola risposta non c’è un prima');
  assert.equal(training.lastChange([rec(at(2026, 11, 24)), ok1], NOW), null, 'ieri non conta');
});

test('ragionamento in energia EcoLogits: gli stessi secondi pesano diversamente su Luna e su Astra', () => {
  assert.ok(training.secondsPerToken('gpt-6-astra') > training.secondsPerToken('gpt-6-luna'), 'Astra genera meno token al secondo');
  const luna = rec(NOW, { modelKey: 'gpt-6-luna', modelMatchedBy: 'exact', thinkingSeconds: 10, visibleOutputTokens: 150 });
  const astra = rec(NOW, { modelKey: 'gpt-6-astra', modelMatchedBy: 'exact', thinkingSeconds: 20, visibleOutputTokens: 60 });
  const eLuna = training.reasoningEnergy(luna), eAstra = training.reasoningEnergy(astra);
  assert.ok(eLuna.tokens > eAstra.tokens / 2, 'Luna genera molti più token al secondo');
  assert.ok(eAstra.wh > 10 * eLuna.wh, 'ma su Astra costano molto di più');
  assert.deepEqual(training.wasteReasons(luna), [], 'Luna: 10 s valgono meno di 0,05 Wh');
  assert.ok(training.wasteReasons({ ...luna, thinkingSeconds: 30 }).includes('reasoning-short'), 'Luna: 30 s sì');
  assert.ok(training.wasteReasons(astra).includes('reasoning-short'));
});

test('ragionamento: modello fuori catalogo usa i 20 s; senza secondi conta il livello scelto', () => {
  const unknown = { modelKey: 'gpt-6.1-sol', modelMatchedBy: 'reference', visibleOutputTokens: 50 };
  assert.deepEqual(training.wasteReasons(rec(NOW, { ...unknown, thinkingSeconds: 25 })), ['reasoning-short']);
  assert.deepEqual(training.wasteReasons(rec(NOW, { ...unknown, thinkingSeconds: 8 })), []);
  assert.deepEqual(training.wasteReasons(rec(NOW, { ...unknown, modelEffort: 'Massimo' })), ['reasoning-short']);
  assert.deepEqual(training.wasteReasons(rec(NOW, { ...unknown, modelEffort: 'Massimo', thinkingSeconds: 3 })), [],
    'i secondi letti nella pagina valgono più del livello scelto');
});

test('modello sovradimensionato: serve anche un risparmio di almeno 0,05 Wh', () => {
  const tiny = rec(NOW, { modelKey: 'gpt-6-sol', modelMatchedBy: 'exact', visibleOutputTokens: 5 });
  assert.equal(training.lighterAlternative(tiny), null, 'Sol per 5 token: differenza trascurabile');
  const big = training.lighterAlternative(rec(NOW, { modelKey: 'gpt-6-sol', modelMatchedBy: 'exact', visibleOutputTokens: 150 }));
  assert.equal(big.key, 'gpt-6-luna');
  assert.ok(big.savedWh >= 0.05);
});

test('una settimana senza uso dopo una con uso conta come tutto risparmiato', () => {
  const c = training.comparison([rec(at(2026, 11, 14), { energyWh: metric(5) })], NOW);
  assert.equal(c.current.energyWh, 0);
  assert.equal(c.deltas.energyWh, -5);
  assert.equal(training.comparison([], NOW).deltas, null);
});

test('chat lunga: conta la cronologia, non un solo testo lungo incollato in una chat nuova', () => {
  const pasted = rec(NOW, { inputTokensVisible: 12000, promptTokensVisible: 12000 });
  const followUp = rec(NOW, { inputTokensVisible: 12100, promptTokensVisible: 50 });
  const oldRecord = rec(NOW, { inputTokensVisible: 12000 }); // senza la lunghezza della domanda
  assert.equal(training.historyTokens(pasted), 0);
  assert.ok(!training.wasteReasons(pasted).includes('long-chat'));
  assert.ok(training.wasteReasons(followUp).includes('long-chat'));
  assert.ok(training.wasteReasons(oldRecord).includes('long-chat'), 'record precedenti: regola di prima');
});

test('livello alto nel selettore in tedesco o spagnolo segnala il ragionamento per una risposta breve', () => {
  for (const effort of ['Hoch', 'Máximo', 'Très élevé', 'Muito alto'])
    assert.ok(training.wasteReasons(rec(NOW, { modelEffort: effort, visibleOutputTokens: 50 })).includes('reasoning-short'), effort);
  assert.ok(!training.wasteReasons(rec(NOW, { modelEffort: 'Mittel', visibleOutputTokens: 50 })).includes('reasoning-short'));
});

test('tutte le chat insieme: risposte, numero di chat e totali del periodo', () => {
  const all = [rec(NOW, { conversationKey: '/c/a' }), rec(NOW, { conversationKey: '/c/b' }), rec(at(2026, 11, 24), { conversationKey: '/c/b' }),
    rec(at(2026, 10, 1), { conversationKey: '/c/z' })];
  const week = training.allChats(all, { days: 7, now: NOW });
  assert.equal(week.responses, 3);
  assert.equal(week.chats, 2);
  assert.equal(week.totals.energyWh, 3);
  assert.equal(training.allChats(all, { days: 1, now: NOW }).responses, 2);
  assert.equal(training.allChats(all, { days: 0, now: NOW }).chats, 3, 'Tutto: tutto lo storico');
});

test('se tutti facessero come te: spreco e miglioramento moltiplicati per gli utenti di ChatGPT', () => {
  const astra = (ts) => rec(ts, { modelKey: 'gpt-6-astra', modelMatchedBy: 'selection', visibleOutputTokens: 30 });
  const wasted = training.avoidableWh(astra(NOW));
  assert.ok(wasted > 0.05, 'Astra per 30 token: energia evitabile ' + wasted);
  assert.equal(training.avoidableWh(rec(NOW)), 0);
  // spreco nel periodo, nessun periodo precedente → "worse", scalato su 1,2 miliardi di utenti
  const worse = training.world([astra(NOW), rec(NOW)], { days: 7, now: NOW });
  assert.equal(worse.kind, 'worse');
  assert.ok(Math.abs(worse.wh - wasted * 1.2e9) < 1e-3 * worse.wh);
  assert.ok(Math.abs(worse.households - worse.wh / 2.7e6) < 1e-9 * worse.households);
  // settimana prima piena di sprechi, questa pulita → "better"
  const lastWeek = at(2026, 11, 15);
  const better = training.world([astra(lastWeek), astra(lastWeek), rec(NOW), rec(NOW)], { days: 7, now: NOW });
  assert.equal(better.kind, 'better');
  assert.ok(Math.abs(better.wh - 2 * wasted * 1.2e9) < 1e-3 * better.wh, 'a parità di risposte: 2 risposte × spreco medio precedente');
  // usare meno l'AI senza sprecare meno non è un miglioramento
  const fewer = training.world([astra(lastWeek), astra(lastWeek), astra(NOW)], { days: 7, now: NOW });
  assert.equal(fewer.kind, 'worse');
  assert.equal(training.world([rec(NOW)], { days: 7, now: NOW }).kind, 'clean');
  assert.equal(training.world([rec(NOW, long)], { days: 7, now: NOW }), null, 'spreco senza energia stimabile: nessun messaggio');
  assert.equal(training.world([], { days: 7, now: NOW }), null);
});
