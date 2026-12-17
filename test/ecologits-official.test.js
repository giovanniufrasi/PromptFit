/* Replay dei vettori originali dello ZIP, senza richiedere Vitest o la rete. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const sdk = require('../vendor/ecologits-3.0.0.js');
const base = path.join(__dirname, '../vendor/ecologits.js-3.0.0/spec');
const vector = (name) => JSON.parse(fs.readFileSync(path.join(base, name), 'utf8'));
sdk.logger.setSink(() => {});
function close(actual, expected, at = 'value') {
  if (typeof expected === 'number') {
    assert.equal(typeof actual, 'number', at);
    if (!Number.isFinite(expected)) return assert.equal(actual, expected, at);
    assert.ok(Math.abs(actual - expected) <= Math.abs(expected) * 1e-12, at + ': ' + actual + ' != ' + expected);
  } else if (expected === null || typeof expected !== 'object') assert.equal(actual, expected, at);
  else {
    assert.ok(actual && typeof actual === 'object', at);
    assert.deepEqual(Object.keys(actual).sort(), Object.keys(expected).sort(), at);
    for (const key of Object.keys(expected)) close(actual[key], expected[key], at + '.' + key);
  }
}
const serialize = (value) => JSON.parse(JSON.stringify(value));
const revive = (value) => value && typeof value === 'object' && 'min' in value
  ? new sdk.RangeValue(value.min, value.max) : value;
test('EcoLogits ufficiale: replay dei 596 casi estimator originali', () => {
  const cases = vector('vectors/estimator.json').cases;
  assert.equal(cases.length, 596);
  for (const item of cases) {
    const inputs = { ...item.inputs };
    for (const key of ['modelActiveParameterCount', 'modelTotalParameterCount', 'datacenterPue', 'datacenterWue'])
      inputs[key] = revive(inputs[key]);
    if (item.pythonError) assert.throws(() => sdk.computeLlmImpacts(inputs), undefined, item.name);
    else close(serialize(sdk.computeLlmImpacts(inputs)), item.expected, item.name);
  }
});
test('EcoLogits ufficiale: replay dei 361 casi high-level originali', () => {
  const data = vector('vectors/high-level.json');
  assert.equal(data.cases.length, 361);
  close(serialize(sdk.PROVIDER_CONFIG_MAP), data.providerConfigMap, 'providerConfig');
  for (const item of data.cases) {
    if (item.pythonError) assert.throws(() => sdk.llmImpacts(item.inputs), undefined, item.name);
    else close(serialize(sdk.llmImpacts(item.inputs)), item.expected, item.name);
  }
});
test('bundle ufficiale: versione del riferimento uguale al manifest originale', () => {
  const metadata = vector('manifest.json');
  assert.equal(sdk.ECOLOGITS_VERSION, metadata.reference.version);
  assert.equal(sdk.ECOLOGITS_GIT_SHA, metadata.reference.commit);
  assert.equal(sdk.models.findModel('openai', 'gpt-6.1-sol').name, 'gpt-6.1-sol');
});
test('il bundle funziona in un mondo browser senza require, Node o rete', () => {
  let requests = 0;
  const sandbox = { console, fetch() { requests++; throw new Error('Rete vietata nel test'); } };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../vendor/ecologits-3.0.0.js'), 'utf8'), sandbox);
  sandbox.PromptFit.ecologits.logger.setSink(() => {});
  const result = sandbox.PromptFit.ecologits.llmImpacts({
    provider: 'openai', modelName: 'gpt-6.1-sol', outputTokenCount: 50, requestLatency: Infinity,
  });
  assert.equal(result.hasErrors, false);
  assert.ok(result.energy.value.max > 0);
  assert.equal(requests, 0);
});

