/* Il contratto DOM qui verifica markup e attributi, non il rendering CSS di Chrome. */
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const engine=require('../src/estimator/estimator.js');
const format=require('../src/ui/format.js');
function widget() {
  const root={PromptFit:{format},document:{createElement(){
    const values=new Map();
    return {attributes:{},style:{getPropertyValue:(key)=>values.get(key),getPropertyPriority:()=>'',setProperty:(key,value)=>values.set(key,value)},
      setAttribute(name,value){this.attributes[name]=value;},
      attachShadow(){this.shadowRoot={innerHTML:'',querySelectorAll:()=>[]};return this.shadowRoot;}};
  }}};
  vm.createContext(root);
  // Stesso ordine del manifest: dizionario, icone e blocchi prima del widget.
  for (const file of ['locales/it.js','locales/en.js','locales/es.js','locales/fr.js','locales/de.js','locales/pt.js','i18n.js','icons.js','blocks.js','widget.js'])
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/ui',file),'utf8'),root);
  return root.PromptFit.widget;
}
test('il widget per Sol 6.1 mostra due consumi numerici senza N/D',()=>{
  const api=widget(),est=engine.estimate({modelSlug:'gpt-6.1-sol',visibleOutputTokens:100});
  const host=api.createWidget(est,{key:'x',recordId:'x'});
  assert.equal(host.attributes['data-pf-estimate-kind'],'catalog');
  assert.match(host.shadowRoot.innerHTML,/class="value">[0-9][^<]* Wh/);
  assert.match(host.shadowRoot.innerHTML,/class="value">[0-9][^<]* mL/);
  assert.doesNotMatch(host.shadowRoot.innerHTML,/N\/D/);
});
test('il riferimento ha ≈ accanto ai numeri e un’etichetta accessibile esplicita',()=>{
  const api=widget(),est=engine.estimate({modelSlug:'gpt-99-sol',visibleOutputTokens:100});
  const host=api.createWidget(est,{key:'x',recordId:'x'});
  assert.equal(host.attributes['data-pf-estimate-kind'],'reference');
  assert.match(host.shadowRoot.innerHTML,/class="value">≈ [0-9][^<]* Wh/);
  assert.match(host.shadowRoot.innerHTML,/aria-label="Energia: ≈ [0-9,]+ Wh \(stima approssimata, GPT-6.1 Sol\)"/);
  // Niente suggerimento nativo (title): coprirebbe la scheda che si apre col cursore.
  assert.doesNotMatch(host.shadowRoot.innerHTML,/ title="/);
  assert.match(api.popoverHTML(est,{},'energy'),/pf-approx">≈/);
});
test('il pannello non attribuisce un modello confermato alla risposta storica ignota',()=>{
  const api=widget(),est=engine.estimate({modelSlug:null,visibleOutputTokens:100});
  const html=api.popoverHTML(est,{modelSource:'unknown'});
  assert.doesNotMatch(html,/<div class="pf-head"><h3>Questa risposta<\/h3><span>/,'nessun nome di modello inventato');
  assert.match(html,/pf-approx">≈/,'la stima resta dichiarata approssimata');
});
test('un conteggio invalido mantiene N/D e non crea un numero ingannevole',()=>{
  const api=widget(),est=engine.estimate({modelSlug:'gpt-6.1-sol',visibleOutputTokens:NaN});
  const host=api.createWidget(est,{key:'x'});
  assert.equal(host.attributes['data-pf-estimate-kind'],'unavailable');
  assert.match(host.shadowRoot.innerHTML,/class="value">N\/D/);
  assert.doesNotMatch(host.shadowRoot.innerHTML,/NaN|Infinity|undefined/);
});

