/* Identità osservata e profilo di calcolo rimangono distinti. */
(function(root) {
  const PF=(root.PromptFit=root.PromptFit||{});
  const Eco=PF.ecologits||(typeof require!=='undefined'?require('../../vendor/ecologits-3.0.0.js'):null);
  /** Livelli di ragionamento del selettore nelle lingue supportate dall'estensione.
   * Le forme più lunghe vengono prima ("molto alto" prima di "alto"). */
  const LEVEL_WORDS = [
    'molto alto', 'muy alto', 'muito alto', 'très élevé', 'sehr hoch',
    'nessuno', 'ninguno', 'nenhum', 'aucun', 'keiner', 'keine', 'none',
    'minimo', 'mínimo', 'minimal', 'light', 'leggero', 'ligero', 'leve', 'léger', 'leicht',
    'medio', 'médio', 'moyen', 'mittel', 'medium', 'standard',
    'basso', 'bajo', 'baixo', 'faible', 'niedrig', 'low',
    'alto', 'élevé', 'hoch', 'high',
    'massimo', 'máximo', 'maximum', 'maximal', 'ultra', 'heavy',
    'persistente', 'persistant', 'dauerhaft', 'esteso', 'extendido', 'estendido', 'étendu', 'erweitert', 'extended',
  ];
  const LEVELS = LEVEL_WORDS.join('|');
  /** Livelli alti: Alto, Massimo, Esteso... nelle sei lingue. */
  const HIGH_EFFORT_WORDS = ['alto', 'molto alto', 'muy alto', 'muito alto', 'élevé', 'très élevé', 'hoch', 'sehr hoch', 'high',
    'massimo', 'máximo', 'maximum', 'maximal', 'ultra', 'heavy',
    'persistente', 'persistant', 'dauerhaft', 'esteso', 'extendido', 'estendido', 'étendu', 'erweitert', 'extended'];

  const raw=Eco.models.listModels().filter((model)=>model.provider==='openai');
  const label=(slug)=>parseModelLabel(slug)?.label||slug;
  const MODELS=Object.fromEntries(raw.map((model)=>[model.name,{key:model.name,label:label(model.name),
    architecture:model.architecture,sources:model.sources,warnings:model.warnings}]));
  const DEFAULT_REFERENCE='gpt-6.1-sol';
  function normalizeSlug(slug) {
    if (!slug) return null;
    return String(slug).trim().toLowerCase()
      .replace(/\s+/g, '-')
      // solo la versione subito dopo "gpt-": gpt-5-5 → gpt-5.5 (ma non le date 2026-04-23)
      .replace(/^(gpt-\d+)-(\d)(?=$|-)/, '$1.$2');
  }

  /** Identità letta dal controllo del modello, indipendente dai parametri energetici.
   * Non cerca nomi dentro il testo dei messaggi. `strict` richiede che l'etichetta
   * inizi con il nome: utile per i pulsanti senza attributi semantici.
   */
  function parseModelLabel(value, { strict = false, allowAuto = false } = {}) {
    const text = String(value || '').replace(/[\u2010-\u2015\u2212]/g, '-')
      .replace(new RegExp('(sol|terra|luna|astra)(?=thinking|instant|' + LEVELS + ')', 'giu'), '$1 ')
      .replace(/(\d)(?=sol\b|terra\b|luna\b|astra\b)/gi, '$1 ')
      .replace(/\s+/g, ' ').trim();
    if (!text || text.length > 180) return null;
    const match = /\b(?:chatgpt|gpt)\s*-?\s*(4o|\d+(?:[.-]\d+)?[a-z]?)(?=$|[\s-])/i.exec(text)
      || /\bo([134])(?:[- ](mini|pro))?(?=$|[\s-])/i.exec(text);
    if (!match) {
      if (allowAuto && /^(?:auto|automatico|automatic|chatgpt)$/i.test(text))
        return { slug: null, label: 'Automatico', mode: 'auto', effort: null };
      return null;
    }
    if (strict && text.slice(0, match.index).trim()) return null;
    const isO = /^o[134]/i.test(match[0]);
    const version = match[1].toLowerCase().replace(/^(\d+)-(\d+)$/, '$1.$2');
    let slug = isO ? 'o' + version : 'gpt-' + version;
    let label = isO ? 'o' + version : 'GPT-' + version;
    let tail = text.slice(match.index + match[0].length);
    if (isO && match[2]) { slug += '-' + match[2].toLowerCase(); label += ' ' + match[2].toLowerCase(); }
    const families = { sol: 'Sol', terra: 'Terra', luna: 'Luna', astra: 'Astra', mini: 'mini', nano: 'nano', pro: 'Pro', turbo: 'Turbo' };
    let suffix;
    while ((suffix = /^[ -]+(sol|terra|luna|astra|mini|nano|pro|turbo)(?=$|[ -])/i.exec(tail))) {
      const family = suffix[1].toLowerCase();
      slug += '-' + family; label += ' ' + families[family]; tail = tail.slice(suffix[0].length);
    }
    const mode = /(?<!\p{L})(thinking|reasoning|ragionamento|razonamiento|raisonnement|nachdenken|denken|raciocínio)(?!\p{L})/iu.test(tail) ? 'thinking'
      : /\binstant\b/i.test(tail) ? 'instant' : /\b(auto|automatico)\b/i.test(tail) ? 'auto' : null;
    if (mode) slug += '-' + mode;
    // Su chatgpt.com il pulsante contiene il livello scelto e, subito dopo, tutto il menu nascosto dei
    // livelli senza spazi ("LightNessunoMinimoLightMedio…"): vale la prima parola dopo la famiglia.
    const effort = new RegExp('^\\s*(' + LEVELS + ')', 'iu').exec(tail)
      || new RegExp('(?<!\\p{L})(' + LEVELS + ')(?!\\p{L})', 'iu').exec(tail);
    return { slug, label, mode, effort: effort ? effort[1] : null };
  }

  function resolveModel(value) {
    const slug=normalizeSlug(value);
    if(slug && MODELS[slug]) return {...MODELS[slug],matchedBy:'exact'};
    const base=slug&&slug.replace(/-(thinking|instant|auto|reasoning)$/g,'');
    if(base && MODELS[base]) return {...MODELS[base],matchedBy:'mode-normalized'};
    return {key:null,label:'Profilo assente dal catalogo',matchedBy:'unknown'};
  }
  function selectProfile(value) {
    const found=resolveModel(value);
    if(found.key) return {...found,isReference:false,referenceRule:'catalog',referenceReason:null};
    const slug=normalizeSlug(value)||'';
    const family=/(?:^|-)(sol|terra|luna|astra|mini|nano|pro)(?=-|$)/.exec(slug)?.[1];
    const version=(name)=>{
      const match=/^gpt-(\d+)(?:\.(\d+))?/.exec(name);
      return match?[Number(match[1]),Number(match[2]||0)]:[0,0];
    };
    const candidates=family?Object.keys(MODELS).filter((name)=>
      new RegExp('^gpt-\\d+(?:\\.\\d+)?-'+family+'$').test(name)):[];
    candidates.sort((a,b)=>{const av=version(a),bv=version(b);return bv[0]-av[0]||bv[1]-av[1]||a.localeCompare(b);});
    const key=candidates[0]||DEFAULT_REFERENCE;
    return {...MODELS[key],matchedBy:'reference',isReference:true,
      referenceRule:candidates.length?'latest-documented-family':'default-reference',
      referenceReason:!value?'Modello non identificato: usato un profilo di riferimento predefinito.'
        :candidates.length?'Profilo assente: usata la versione documentata più recente della stessa famiglia nominale.'
        :'Profilo assente: usato un profilo di riferimento predefinito.',
    };
  }
  /** La risposta riporta a volte solo la versione (gpt-6) mentre la selezione
   * all'invio ha anche la famiglia (gpt-6-luna): la selezione è più precisa e
   * non contraddice la risposta, quindi va tenuta. */
  function refines(specific, generic) {
    const a=normalizeSlug(specific), b=normalizeSlug(generic);
    return !!(a && b && a!==b && a.startsWith(b+'-')
      && !/(?:^|-)(sol|terra|luna|astra|mini|nano|pro)(?=-|$)/.test(b));
  }
  /** Livello di ragionamento alto scelto nel selettore (Alto, Massimo, Esteso...). */
  const isHighEffort=(effort)=>HIGH_EFFORT_WORDS.includes(String(effort||'').trim().toLowerCase().replace(/\s+/g,' '));
  PF.models={MODELS,DEFAULT_REFERENCE,LEVEL_WORDS,HIGH_EFFORT_WORDS,normalizeSlug,parseModelLabel,resolveModel,selectProfile,refines,isHighEffort};
  if(typeof module!=='undefined'&&module.exports)module.exports=PF.models;
})(typeof globalThis!=='undefined'?globalThis:this);
