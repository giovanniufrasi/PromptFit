/* Calcoli delegati al codice ufficiale EcoLogits.js incluso nello ZIP dell'utente. */
(function(root) {
  const PF=(root.PromptFit=root.PromptFit||{});
  const Eco=PF.ecologits||(typeof require!=='undefined'?require('../../vendor/ecologits-3.0.0.js'):null);
  const models=PF.models||(typeof require!=='undefined'?require('./models.js'):null);
  Eco.logger.setSink(()=>{}); // Le avvertenze ritornano nei risultati, senza ripetere log nella pagina.
  const METHOD=Object.freeze({
    id:'ecologits-js-3.0.0-output-reference-1',version:'1.0.0',label:'EcoLogits.js 3.0.0',
    referenceVersion:Eco.ECOLOGITS_VERSION,referenceCommit:Eco.ECOLOGITS_GIT_SHA,
    inputScope:'visible-output-count',intervalKind:'upstream-range',
    catalog:'archive:32c8b7f18101e4e74914b87ffff141a3588864e1e93b55e40f3802fc8fe414df',
  });
  function hashSeed(value) {
    const str=String(value);let h=0x811c9dc5;
    for(let k=0;k<str.length;k++){h^=str.charCodeAt(k);h=Math.imul(h,0x01000193);}
    return h>>>0;
  }
  function bounds(value,scale=1) {
    const min=Eco.lowerBound(value)*scale,max=Eco.upperBound(value)*scale;
    if(!Number.isFinite(min)||!Number.isFinite(max)||min<0||max<min)throw new Error('Intervallo del motore non valido.');
    return {min,central:(min+max)/2,max};
  }
  function estimate(features) {
    const profile=models.selectProfile(features.modelSlug);
    const n=features.visibleOutputTokens;
    const valid=Number.isSafeInteger(n)&&n>=0;
    const result={
      version:METHOD.version,method:METHOD,status:'unavailable',reason:null,model:profile,
      energyWh:null,co2g:null,waterMlOnsite:null,waterMlTotal:null,
      breakdown:{visibleOutputTokens:valid?n:null,
        inputTokensVisible:(features.userPromptTokens||0)+(features.historyTokens||0),
        promptTokensVisible:Number.isFinite(features.userPromptTokens)?features.userPromptTokens:null,
        hiddenReasoningTokens:null,observedTps:features.observedTps||null,latencySource:'catalog-estimate'},
      warnings:[],assumptions:[
        'Il conteggio usa la sola risposta testuale visibile; prompt e cronologia non vengono passati al motore.',
        'Latenza, hardware e posizione del data center sono stimati da EcoLogits, non osservati sui server di OpenAI.',
        'Ragionamento interno, immagini, file e strumenti non vengono quantificati.',
      ],
    };
    if(!valid){result.reason='invalid-token-count';return result;}
    if(features.provider&&features.provider!=='openai'){result.reason='unsupported-provider';return result;}
    if(profile.isReference)result.assumptions.unshift(profile.referenceReason
      +' La somiglianza effettiva tra modelli non è verificata.');
    try {
      const impacts=Eco.llmImpacts({provider:'openai',modelName:profile.key,
        outputTokenCount:n,requestLatency:Infinity});
      if(impacts.hasErrors) {
        result.reason='engine-error';
        result.warnings=(impacts.errors||[]).map((item)=>({code:item.code,message:item.message}));
        return result;
      }
      result.energyWh=bounds(impacts.energy.value,1000);
      result.co2g=bounds(impacts.gwp.value,1000);
      result.waterMlTotal=bounds(impacts.wcf.value,1000);
      // Scorporo algebrico della sola acqua in loco dagli stessi fattori del motore.
      const config=Eco.PROVIDER_CONFIG_MAP.openai;
      result.waterMlOnsite=bounds(Eco.mul(Eco.div(impacts.energy.value,config.datacenterPue),config.datacenterWue),1000);
      result.warnings=(impacts.warnings||[]).map((item)=>({code:item.code,message:item.message}));
      if(result.warnings.some((item)=>item.code==='model-arch-not-released'))
        result.assumptions.push('L’architettura del modello non è pubblicata: il profilo EcoLogits ha precisione limitata.');
      if(result.warnings.some((item)=>item.code==='model-arch-multimodal'))
        result.assumptions.push('Il profilo è multimodale; qui viene considerato soltanto il testo visibile.');
      result.status='available';
      return result;
    } catch(err) {
      result.reason='engine-error';
      result.warnings=[{code:'engine-error',message:String(err.message||err).slice(0,250)}];
      result.energyWh=result.co2g=result.waterMlOnsite=result.waterMlTotal=null;
      return result;
    }
  }
  PF.estimator={METHOD,estimate,hashSeed};
  if(typeof module!=='undefined'&&module.exports)module.exports=PF.estimator;
})(typeof globalThis!=='undefined'?globalThis:this);
