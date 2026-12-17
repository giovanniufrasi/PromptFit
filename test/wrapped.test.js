// Riepilogo del mese e dell'anno ("Wrapped"): barre, frasi a regole, quando proporlo.
const test = require('node:test');
const assert = require('node:assert/strict');
const report = require('../src/storage/report.js');
const training = require('../src/storage/training.js');
const wrapped = require('../src/storage/wrapped.js');

const at = (y, m, d, h = 12) => new Date(y, m - 1, d, h).getTime();
const metric = (v) => ({ min: v / 2, central: v, max: v * 2 });
let n = 0;
const rec = (ts, extra = {}) => ({ id: 'w' + (++n), ts, methodId: report.METHOD, estimateStatus: 'available',
  conversationKey: '/c/a', inputTokensVisible: 500, visibleOutputTokens: 400, thinkingSeconds: null,
  modelLabel: 'GPT-6 Sol', energyWh: metric(1), co2g: metric(0.4), waterMlOnsite: metric(2), ...extra });

test('mese: una barra per settimana (1–7 … 29–30) con risposte ed energia', () => {
  const all = [rec(at(2026, 11, 2)), rec(at(2026, 11, 3)), rec(at(2026, 11, 20)), rec(at(2026, 11, 30, 23)), rec(at(2026, 12, 1))];
  const w = wrapped.summarize(all, { kind: 'month', year: 2026, month: 10 });
  assert.deepEqual(w.bars.map((b) => [b.firstDay, b.lastDay, b.responses]), [[1, 7, 2], [8, 14, 0], [15, 21, 1], [22, 28, 0], [29, 30, 1]]);
  assert.equal(w.responses, 4, 'il 1° dicembre non è novembre');
  assert.equal(w.totals.energyWh, 4);
  assert.equal(w.daysUsed, 4);
});

test('anno: dodici barre, una per mese', () => {
  const all = [rec(at(2026, 1, 10)), rec(at(2026, 3, 1)), rec(at(2026, 3, 2)), rec(at(2025, 12, 31))];
  const w = wrapped.summarize(all, { kind: 'year', year: 2026 });
  assert.equal(w.bars.length, 12);
  assert.deepEqual(w.bars.slice(0, 3).map((b) => b.responses), [1, 0, 2]);
  assert.equal(w.busiest.month, 2, 'marzo è il mese più intenso');
});

test('frasi: mese green, miglioramento, uso intenso, modelli grandi, pochi prompt', () => {
  const nov = (d) => at(2026, 11, d);
  // pochi prompt e tutti puliti → green + light
  let w = wrapped.summarize([rec(nov(2)), rec(nov(3))], { kind: 'month', year: 2026, month: 10 });
  assert.deepEqual(w.headlines.map((h) => h.key), ['green', 'light']);
  // ottobre consumava il doppio per risposta → improved, con la percentuale
  const oct = [rec(at(2026, 10, 5), { energyWh: metric(2) }), rec(at(2026, 10, 6), { energyWh: metric(2) })];
  w = wrapped.summarize([...oct, rec(nov(2)), rec(nov(3))], { kind: 'month', year: 2026, month: 10 });
  assert.equal(w.headlines[1].key, 'improved');
  assert.equal(w.headlines[1].pct, 50);
  // 160 risposte → heavy
  const many = Array.from({ length: 160 }, (_, i) => rec(nov(1 + (i % 28))));
  assert.ok(wrapped.summarize(many, { kind: 'month', year: 2026, month: 10 }).headlines.some((h) => h.key === 'heavy' && h.n === 160));
  // Astra per risposte brevi → bigModels, e non è un mese green
  const astra = Array.from({ length: 30 }, (_, i) => rec(nov(1 + i % 28), { modelKey: 'gpt-6-astra', modelMatchedBy: 'selection', visibleOutputTokens: 30 }));
  w = wrapped.summarize(astra, { kind: 'month', year: 2026, month: 10 });
  assert.equal(w.headlines[0].key, 'bigModels');
  assert.ok(w.avoidableWh > 0);
});

test('serie più lunga: i giorni senza uso non la interrompono, uno spreco sì', () => {
  const long = { inputTokensVisible: 9000 };
  const all = [rec(at(2026, 11, 1)), rec(at(2026, 11, 3)), rec(at(2026, 11, 5)), rec(at(2026, 11, 6), long), rec(at(2026, 11, 7)), rec(at(2026, 11, 8))];
  assert.equal(wrapped.summarize(all, { kind: 'month', year: 2026, month: 10 }).streak, 3);
});

test('mese vuoto: nessuna frase, barre a zero', () => {
  const w = wrapped.summarize([], { kind: 'month', year: 2026, month: 1 });
  assert.equal(w.empty, true);
  assert.equal(w.bars.length, 4, 'febbraio 2026: 28 giorni, quattro settimane');
  assert.deepEqual(w.headlines, []);
});

test('quando proporlo: ultimi 3 giorni e prima settimana del mese dopo; l’anno dal 24 dicembre al 14 gennaio', () => {
  const keys = (ts) => wrapped.available(ts).map((x) => `${x.kind}:${x.year}-${x.month}`);
  assert.deepEqual(keys(at(2026, 11, 15)), []);
  assert.deepEqual(keys(at(2026, 11, 28)), ['month:2026-10']);
  assert.deepEqual(keys(at(2026, 12, 3)), ['month:2026-10']);
  assert.deepEqual(keys(at(2026, 12, 29)), ['year:2026-0', 'month:2026-11']);
  assert.deepEqual(keys(at(2027, 1, 5)), ['year:2026-0', 'month:2026-11']);
  assert.deepEqual(keys(at(2027, 1, 20)), []);
});

test('dati di esempio: risposte stimate con EcoLogits, riconoscibili come esempio', () => {
  globalThis.window = globalThis; require('../vendor/ecologits-3.0.0.js'); require('../src/estimator/models.js'); require('../src/estimator/estimator.js');
  const demo = wrapped.demoRecords({ kind: 'month', year: 2026, month: 10 });
  assert.ok(demo.length > 40);
  assert.ok(demo.every((r) => r.id.startsWith('demo-') && r.energyWh.central > 0));
  const w = wrapped.summarize(demo, { kind: 'month', year: 2026, month: 10 });
  assert.equal(w.bars.length, 5);
  assert.ok(training.score(demo) < 100);
});

test('ogni testo del riepilogo esiste nelle sei lingue, con gli stessi segnaposto', () => {
  for (const code of ['it', 'en', 'es', 'fr', 'de', 'pt']) require('../src/ui/locales/' + code + '.js');
  const L = globalThis.PromptFit.locales;
  const keys = Object.keys(L.it.strings).filter((k) => k.startsWith('wrap.'));
  assert.ok(keys.length >= 40);
  const holes = (v) => [...String(v).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
  for (const code of ['en', 'es', 'fr', 'de', 'pt'])
    for (const key of keys) {
      assert.ok(L[code].strings[key], code + ' ' + key);
      assert.equal(holes(L[code].strings[key]), holes(L.it.strings[key]), code + ' ' + key);
    }
});
