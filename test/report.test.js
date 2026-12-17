const test = require('node:test');
const assert = require('node:assert/strict');
const report = require('../src/storage/report.js');
const metric = { min: 1, central: 2, max: 3 };
const record = (extra = {}) => ({ id: 'new', ts: Date.now(), methodId: report.METHOD,
  methodVersion: '1', estimateStatus: 'available', modelLabel: 'GPT-4o', energyWh: metric,
  co2g: metric, waterMlOnsite: metric, waterMlTotal: metric, ...extra });
test('i record di metodi differenti non vengono sommati', () => {
  const view = report.summarize([record(), record({ id:'legacy', methodId: undefined, energyWh:[100,200,300] })]);
  assert.equal(view.totals.energyWh, 2); assert.equal(view.archived, 1); assert.equal(view.responses, 1);
});
test('i risultati non disponibili vengono contati ma non diventano zero', () => {
  const view = report.summarize([record({ estimateStatus:'unavailable', energyWh:null })]);
  assert.equal(view.unavailable, 1); assert.equal(view.estimated, 0);
  assert.equal(view.totals.energyWh, null); assert.equal(view.byModel[0].estimated, 0);
});
test('un totale esclude i non disponibili senza perdere il conteggio dei modelli', () => {
  const view = report.summarize([record(),record({ id:'unknown',estimateStatus:'unavailable',energyWh:null,modelLabel:'GPT-6.1 Sol' })]);
  assert.equal(view.responses, 2); assert.equal(view.estimated, 1); assert.equal(view.unavailable, 1);
  assert.equal(view.totals.energyWh, 2); assert.equal(view.byModel.length, 2);
});
test('i filtri temporali valgono anche per i record storici', () => {
  const now = new Date(2026,10,22,12).getTime();
  const view = report.summarize([record({ts:now}),record({ts:now-5*86400000}),record({ts:now-5*86400000,methodId:undefined})],{days:1,now});
  assert.equal(view.responses, 1); assert.equal(view.archived, 0);
});
test('il CSV conserva metodo e significato degli intervalli senza trasformare bounds in percentili', () => {
  const csv = report.toCSV([record(),record({id:'old',methodId:undefined,energyWh:[4,5,6]})]).split('\n');
  const columns=csv[0].split(','), current=csv[1].split(','), legacy=csv[2].split(',');
  assert.equal(current[columns.indexOf('energyWh_central')], '2');
  assert.equal(current[columns.indexOf('energyWh_p50')], '');
  assert.equal(legacy[columns.indexOf('energyWh_p50')], '5');
  assert.equal(legacy[columns.indexOf('energyWh_central')], '');
  assert.equal(legacy[columns.indexOf('methodId')], 'promptfit-experimental-0.1');
});
test('il CSV gestisce valori mancanti e stringhe che potrebbero essere formule', () => {
  const csv=report.toCSV([record({modelLabel:'=1+1',estimateStatus:'unavailable',energyWh:null})]);
  assert.match(csv, /'=1\+1/); assert.doesNotMatch(csv, /NaN|Infinity|undefined/);
});

