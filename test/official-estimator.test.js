const test=require('node:test');
const assert=require('node:assert/strict');
const sdk=require('../vendor/ecologits-3.0.0.js');
const E=require('../src/estimator/estimator.js');
const models=require('../src/estimator/models.js');
const storage=require('../src/storage/records.js');
const report=require('../src/storage/report.js');
const f=(modelSlug='gpt-6.1-sol',more={})=>({modelSlug,visibleOutputTokens:100,...more});
const lo=(value)=>sdk.lowerBound(value),hi=(value)=>sdk.upperBound(value);
test('Sol 6.1 usa il proprio profilo ufficiale e restituisce numeri',()=>{
  const r=E.estimate(f());
  assert.equal(r.status,'available');
  assert.equal(r.model.key,'gpt-6.1-sol');
  assert.equal(r.model.isReference,false);
  assert.ok(r.energyWh.central>0&&r.waterMlOnsite.central>0);
  assert.ok(models.MODELS['gpt-6.1-sol']);
});
test('energia, CO2 e acqua totale coincidono con le uscite del codice ufficiale',()=>{
  for(const slug of ['gpt-6.1-sol','gpt-4o-mini','gpt-5.5-pro','gpt-6-luna']) {
    const r=E.estimate(f(slug));
    const original=sdk.llmImpacts({provider:'openai',modelName:slug,outputTokenCount:100,requestLatency:Infinity});
    for(const [ours,key] of [['energyWh','energy'],['co2g','gwp'],['waterMlTotal','wcf']]) {
      assert.equal(r[ours].min,lo(original[key].value)*1000,slug+':'+key);
      assert.equal(r[ours].max,hi(original[key].value)*1000,slug+':'+key);
      assert.equal(r[ours].central,(r[ours].min+r[ours].max)/2);
    }
  }
});
test('l’acqua in loco è scorporata con gli stessi fattori del provider',()=>{
  const r=E.estimate(f()),config=sdk.PROVIDER_CONFIG_MAP.openai;
  assert.equal(r.waterMlOnsite.min,r.energyWh.min/config.datacenterPue*config.datacenterWue);
  assert.ok(r.waterMlTotal.central>r.waterMlOnsite.central);
});
test('un Sol non registrato usa il Sol documentato più recente senza moltiplicatori inventati',()=>{
  const direct=E.estimate(f()),proxy=E.estimate(f('gpt-99-sol'));
  assert.equal(proxy.model.key,'gpt-6.1-sol');
  assert.equal(proxy.model.isReference,true);
  assert.equal(proxy.model.referenceRule,'latest-documented-family');
  assert.deepEqual(proxy.energyWh,direct.energyWh);
  assert.match(proxy.assumptions.join(' '),/somiglianza.*non è verificata/);
});
test('i riferimenti mantengono la famiglia nominale quando presente nel catalogo',()=>{
  for(const [unknown,profile] of [['gpt-99-terra','gpt-5.6-terra'],['gpt-99-luna','gpt-6-luna'],
    ['gpt-99-astra','gpt-6-astra'],['gpt-99-pro','gpt-5.5-pro']]) {
    const r=E.estimate(f(unknown));
    assert.equal(r.model.key,profile,unknown);
    assert.equal(r.status,'available');assert.equal(r.model.isReference,true);
  }
});
test('il modello ignoto riceve un riferimento senza diventare un’identità confermata',()=>{
  const r=E.estimate(f(null));
  const record=storage.toRecord({id:'old',site:'chatgpt',est:r,modelSlug:null,modelSource:'unknown'});
  assert.equal(r.status,'available');
  assert.equal(record.modelSlug,null);assert.equal(record.modelSource,'unknown');
  assert.equal(record.profileModel,'gpt-6.1-sol');assert.equal(record.estimateKind,'reference');
  assert.equal(record.referenceRule,'default-reference');
});
test('il CSV e il riepilogo conservano la distinzione fra modello e riferimento',()=>{
  const est=E.estimate(f('gpt-99-sol'));
  const record=storage.toRecord({id:'new',site:'chatgpt',est,modelSlug:'gpt-99-sol',modelLabel:'GPT-99 Sol'});
  const view=report.summarize([record]);
  assert.equal(view.references,1);assert.equal(view.estimated,1);
  assert.match(view.byModel[0].label,/GPT-99 Sol → GPT-6.1 Sol/);
  const lines=report.toCSV([record]).split('\n'),cols=lines[0].split(','),row=lines[1].split(',');
  assert.equal(row[cols.indexOf('modelSlug')],'gpt-99-sol');
  assert.equal(row[cols.indexOf('profileModel')],'gpt-6.1-sol');
  assert.equal(row[cols.indexOf('estimateKind')],'reference');
});
test('la modalità ragionamento non sostituisce un modello documentato con un altro',()=>{
  const r=E.estimate(f('gpt-6.1-sol-thinking'));
  assert.equal(r.model.key,'gpt-6.1-sol');assert.equal(r.model.isReference,false);
});
test('prompt, cronologia, token/s del browser e tempo di ragionamento non alterano il motore ufficiale',()=>{
  const a=E.estimate(f()),b=E.estimate(f('gpt-6.1-sol',{
    userPromptTokens:50000,historyTokens:100000,observedTps:300,thinkingSeconds:120,thinkingDetected:true}));
  assert.deepEqual(a.energyWh,b.energyWh);
  assert.deepEqual(a.waterMlTotal,b.waterMlTotal);
  assert.equal(b.breakdown.hiddenReasoningTokens,null);
  assert.equal(b.breakdown.latencySource,'catalog-estimate');
});
test('input non validi restano distinti da un modello con profilo di riferimento',()=>{
  for(const value of [-1,NaN,Infinity,1.2,undefined]) {
    const r=E.estimate(f('gpt-99-sol',{visibleOutputTokens:value}));
    assert.equal(r.status,'unavailable');assert.equal(r.reason,'invalid-token-count');assert.equal(r.energyWh,null);
  }
  assert.equal(E.estimate(f('gpt-6.1-sol',{provider:'altro'})).reason,'unsupported-provider');
});
test('ogni profilo OpenAI importato resta calcolabile usando la libreria',()=>{
  for(const slug of Object.keys(models.MODELS)) {
    const r=E.estimate(f(slug));
    assert.equal(r.status,'available',slug);
    assert.equal(r.model.isReference,false,slug);
  }
});
test('la provenienza del metodo identifica lo ZIP e la versione originali',()=>{
  assert.equal(E.METHOD.referenceVersion,sdk.ECOLOGITS_VERSION);
  assert.equal(E.METHOD.referenceCommit,sdk.ECOLOGITS_GIT_SHA);
  assert.equal(E.METHOD.catalog,'archive:'+globalThis.PromptFit.ecologitsBuild.archiveSha256);
  assert.equal(report.METHOD,E.METHOD.id);
});

