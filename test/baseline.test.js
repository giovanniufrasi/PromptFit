const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../src/estimator/baseline-020.js');
const models = require('../src/estimator/baseline-models-020.js');
const ref = require('./fixtures/ecologits_reference.json');
const profiles = require('./fixtures/reviewed-models.json');
const f = (over = {}) => ({ id: 'baseline', modelSlug: 'gpt-4o', visibleOutputTokens: 500, ...over });
test('il nucleo storico 0.2.0 riproduce tutti i valori delle fixture EcoLogits incluse', () => {
  for (const c of ref.cases) for (const [key, expected] of Object.entries(c.expected)) {
    const actual = E.ecologitsCore(c.input)[key];
    assert.ok(Math.abs(actual - expected) <= 1e-9 * Math.max(Math.abs(expected), 1e-30), key);
  }
});
test('il catalogo storico 0.2.0 coincide con il sottoinsieme verificato, senza fasce generiche', () => {
  assert.deepEqual(models.MODELS, profiles.models);
  for (const slug of ['gpt-6.1-sol', 'gpt-4o-mini-fictional', 'gpt-5.5-pro-fictional', null])
    assert.equal(models.resolveModel(slug).key, null, String(slug));
});
test('i suffissi di data sono accettati senza confondere le famiglie di modelli', () => {
  assert.equal(models.resolveModel('gpt-4o-2024-08-06').key, 'gpt-4o');
  assert.equal(models.resolveModel('gpt-5.6-sol-thinking').key, 'gpt-5.6-sol');
  assert.equal(models.resolveModel('gpt-4o-mini').key, 'gpt-4o-mini');
  assert.equal(models.resolveModel('gpt-4o-2030-01-01').key, null);
});
test('il valore centrale e gli estremi sono scenari deterministici del nucleo fisso', () => {
  const r = E.estimate(f());
  const profile = models.MODELS['gpt-4o'];
  const expected = E.ecologitsCore({ ...E.DEFAULTS, activeB: 88, totalB: profile.total, outputTokens: 500 });
  assert.equal(r.energyWh.central, expected.request_energy * 1000);
  assert.ok(r.energyWh.min < r.energyWh.central && r.energyWh.central < r.energyWh.max);
  assert.equal(r.method.intervalKind, 'parameter-scenarios');
  assert.equal('p50' in r.energyWh, false);
  assert.equal('samples' in r, false);
  assert.deepEqual(r, E.estimate(f()));
});
test('prompt, cronologia, velocità osservata e ragionamento non applicano moltiplicatori nella baseline', () => {
  const a = E.estimate(f());
  const b = E.estimate(f({ userPromptTokens: 50000, historyTokens: 100000,
    thinkingSeconds: 120, thinkingDetected: true, observedTps: 200 }));
  assert.deepEqual(a.energyWh, b.energyWh);
  assert.deepEqual(a.waterMlOnsite, b.waterMlOnsite);
  assert.match(b.assumptions.join(' '), /esclus/);
  assert.equal(b.breakdown.hiddenReasoningTokens, null);
});
test('modello sconosciuto e Auto producono N/D senza valori numerici fittizi', () => {
  for (const slug of [null, 'auto', 'gpt-6.1-sol', 'inventato']) {
    const r = E.estimate(f({ modelSlug: slug }));
    assert.equal(r.status, 'unavailable');
    assert.equal(r.energyWh, null);
    assert.equal(r.co2g, null);
    assert.equal(r.waterMlOnsite, null);
    assert.equal(r.model.key, null);
  }
});
test('conteggi non validi sono diversi da una risposta con zero token', () => {
  for (const n of [-1, NaN, Infinity, 1.5, undefined])
    assert.equal(E.estimate(f({ visibleOutputTokens: n })).reason, 'invalid-token-count');
  assert.equal(E.estimate(f({ visibleOutputTokens: 0 })).energyWh.central, 0);
});
test('la conversione in Wh e mL è coerente per tutti i profili abilitati', () => {
  for (const slug of Object.keys(profiles.models)) {
    const r = E.estimate(f({ modelSlug: slug }));
    assert.equal(r.status, 'available', slug);
    for (const key of ['energyWh','co2g','waterMlOnsite','waterMlTotal']) {
      const s = r[key];
      assert.ok(Number.isFinite(s.central) && s.min > 0 && s.min <= s.central && s.central <= s.max, slug + ':' + key);
    }
  }
});

test('il record conserva metodo e bounds senza chiamarli percentili', () => {
  const storage = require('../src/storage/records.js');
  const est = E.estimate(f());
  const r = storage.toRecord({ id: 'test', site: 'chatgpt', est, text: 'TESTO_PRIVATO' });
  assert.equal(r.methodId, E.METHOD.id);
  assert.equal(r.estimateStatus, 'available');
  assert.equal(r.inputScope, 'visible-output-only');
  assert.deepEqual(r.energyWh, est.energyWh);
  assert.equal(Array.isArray(r.energyWh), false);
  assert.doesNotMatch(JSON.stringify(r), /TESTO_PRIVATO/);
});

test('un record non quantificabile mantiene valori nulli anche nel salvataggio', () => {
  const storage = require('../src/storage/records.js');
  const r = storage.toRecord({ id: 'test', est: E.estimate(f({ modelSlug: 'gpt-6.1-sol' })) });
  assert.equal(r.estimateStatus, 'unavailable');
  assert.equal(r.energyWh, null);
  assert.equal(r.estimateReason, 'model-not-supported');
});

