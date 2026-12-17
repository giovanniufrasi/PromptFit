// Test del motore di stima. Esegui con:  npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

require('../src/estimator/experimental-params.js');
const models = require('../src/estimator/experimental-models.js');
const E = require('../src/estimator/experimental.js');
const PARAMS = globalThis.PromptFit.experimentalParams;
const ref = require('./fixtures/ecologits_reference.json');

const base = (over = {}) => ({
  id: 'test-msg', modelSlug: 'gpt-4o', visibleOutputTokens: 500, userPromptTokens: 30,
  historyTokens: 0, thinkingSeconds: null, observedTps: null, ...over,
});

/* ---------- 1. Il port JS coincide con EcoLogits (Python) ---------- */
test('ecologitsCore riproduce EcoLogits 0.11.3 su tutti i casi di riferimento', () => {
  for (const c of ref.cases) {
    const got = E.ecologitsCore(c.input);
    for (const [k, v] of Object.entries(c.expected)) {
      const rel = Math.abs(got[k] - v) / Math.max(Math.abs(v), 1e-30);
      assert.ok(rel < 1e-9, `${k}: atteso ${v}, ottenuto ${got[k]} (caso ${JSON.stringify(c.input)})`);
    }
  }
});

/* ---------- 2. Valori di riferimento pubblicati ---------- */
test('GPT-4o, 500 token: l\'intervallo p5–p95 contiene le stime pubblicate (0.30, 0.34, 0.42 Wh)', () => {
  const r = E.estimate(base());
  for (const a of PARAMS.anchors.filter((x) => ['openai-altman-avg', 'epoch-gpt4o', 'jegham-gpt4o-short'].includes(x.id))) {
    assert.ok(r.energyWh.p5 <= a.wh && a.wh <= r.energyWh.p95,
      `${a.id}=${a.wh} Wh fuori da [${r.energyWh.p5.toFixed(3)}, ${r.energyWh.p95.toFixed(3)}]`);
  }
});

test('GPT-4o, 500 token: acqua in loco nello stesso ordine di grandezza del dato Google (0.26 mL)', () => {
  const r = E.estimate(base());
  assert.ok(r.waterMlOnsite.p50 > 0.026 && r.waterMlOnsite.p50 < 2.6, `p50 = ${r.waterMlOnsite.p50}`);
  // l'acqua "totale" include la produzione di elettricità e deve essere molto più alta
  assert.ok(r.waterMlTotal.p50 > 3 * r.waterMlOnsite.p50);
});

/* ---------- 3. Proprietà di coerenza ---------- */
test('più token visibili ⇒ più energia (a parità di seed)', () => {
  const a = E.estimate(base({ visibleOutputTokens: 100 }), { seed: 1 });
  const b = E.estimate(base({ visibleOutputTokens: 1000 }), { seed: 1 });
  assert.ok(b.energyWh.p50 > a.energyWh.p50);
});

test('cronologia lunga ⇒ più energia, ma meno di quanto costerebbe generarla', () => {
  const short = E.estimate(base({ historyTokens: 0 }), { seed: 2 });
  const long = E.estimate(base({ historyTokens: 20000 }), { seed: 2 });
  const gen = E.estimate(base({ visibleOutputTokens: 20500 }), { seed: 2 });
  assert.ok(long.energyWh.p50 > short.energyWh.p50);
  assert.ok(long.energyWh.p50 < gen.energyWh.p50);
});

test('ragionamento: 30 s di "Ragionato per" costano più della sola risposta', () => {
  const a = E.estimate(base({ modelSlug: 'gpt-5.5' }), { seed: 3 });
  const b = E.estimate(base({ modelSlug: 'gpt-5.5', thinkingSeconds: 30 }), { seed: 3 });
  assert.ok(b.energyWh.p50 > 2 * a.energyWh.p50);
  assert.ok(b.breakdown.hiddenReasoningTokens.p50 > 1000);
});

test('con la velocità misurata, token nascosti = secondi × token/s', () => {
  const r = E.estimate(base({ thinkingSeconds: 10, observedTps: 50 }));
  assert.equal(Math.round(r.breakdown.hiddenReasoningTokens.p50), 500);
});

test('modello piccolo < modello di punta < modello Pro', () => {
  const luna = E.estimate(base({ modelSlug: 'gpt-5.6-luna' }), { seed: 4 }).energyWh.p50;
  const sol = E.estimate(base({ modelSlug: 'gpt-5.6-sol' }), { seed: 4 }).energyWh.p50;
  const pro = E.estimate(base({ modelSlug: 'gpt-5.5-pro' }), { seed: 4 }).energyWh.p50;
  assert.ok(luna < sol && sol < pro, `${luna} ${sol} ${pro}`);
});

test('percentili ordinati e tutti positivi', () => {
  const r = E.estimate(base());
  for (const k of ['energyWh', 'co2g', 'waterMlOnsite', 'waterMlTotal']) {
    assert.ok(r[k].p5 > 0 && r[k].p5 <= r[k].p50 && r[k].p50 <= r[k].p95, k);
  }
});

test('stesso id ⇒ stessi numeri (riproducibile tra ricariche della pagina)', () => {
  assert.deepEqual(E.estimate(base()), E.estimate(base()));
});

test('risposta vuota non produce NaN', () => {
  const r = E.estimate(base({ visibleOutputTokens: 0, userPromptTokens: 0 }));
  assert.ok(Number.isFinite(r.energyWh.p50));
});

/* ---------- 4. Risoluzione dei modelli ---------- */
test('resolveModel: slug esatti, varianti e fasce', () => {
  assert.equal(models.resolveModel('gpt-5-5').key, 'gpt-5.5');
  assert.equal(models.resolveModel('GPT-5.5-Thinking').key, 'gpt-5.5');
  assert.equal(models.resolveModel('gpt-5-5-thinking').thinking, true);
  assert.equal(models.resolveModel('gpt-5.5-2026-04-23').matchedBy, 'prefix');
  assert.equal(models.resolveModel('gpt-5.6-luna').key, 'gpt-5.6-luna');
  assert.equal(models.resolveModel('gpt-6-mini').key, 'tier:mini');
  assert.equal(models.resolveModel('gpt-6-astra').key, 'tier:frontier');
  assert.equal(models.resolveModel('gpt-6-pro').key, 'tier:pro');
  assert.equal(models.resolveModel(null).matchedBy, 'unknown');
  assert.equal(models.resolveModel('auto').matchedBy, 'unknown');
});

test('ogni parametro non fisso è o con fonte o marcato come assunzione', () => {
  const walk = (o, p) => {
    for (const [k, v] of Object.entries(o)) {
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        const isDist = ['fixed', 'uniform', 'logUniform', 'choice'].some((d) => d in v);
        if (isDist) assert.ok(v.src || v.assumption, `${p}.${k} senza fonte né assunzione`);
        else walk(v, `${p}.${k}`);
      }
    }
  };
  walk({ ecologits: PARAMS.ecologits, serving: PARAMS.serving, datacenter: PARAMS.datacenter, electricity: PARAMS.electricity, reasoning: PARAMS.reasoning }, 'PARAMS');
});
