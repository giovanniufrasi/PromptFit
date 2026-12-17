/**
 * PromptFit — tabella dei modelli OpenAI e risoluzione dello "slug" letto dalla pagina.
 *
 * Parametri (miliardi) = stime di EcoLogits 0.11.3 (data/models.json). OpenAI non pubblica
 * le architetture: EcoLogits stesso li marca "model-arch-not-released", quindi sono intervalli.
 *
 * I nomi dei modelli in ChatGPT cambiano spesso (nel 2026: GPT-5.5, GPT-5.5 Instant,
 * GPT-5.6 Sol/Terra/Luna, ...). Per questo oltre alla tabella esatta ci sono regole a
 * "fasce" (pro / standard / mini / nano) che coprono anche i modelli futuri non in tabella.
 *
 * tps = token/secondo tipici, usati solo se il browser non riesce a misurarli.
 *       ASSUNZIONE: sostituire con misure pubbliche di throughput quando disponibili.
 */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const SRC = 'EcoLogits 0.11.3 data/models.json';

  // active: intervallo parametri attivi (B), total: parametri totali (B)
  const MODELS = {
    'gpt-5.6-sol':   { label: 'GPT-5.6 Sol',   active: [90, 300], total: 900, tps: [40, 110], src: SRC },
    'gpt-5.6-terra': { label: 'GPT-5.6 Terra', active: [45, 150], total: 450, tps: [50, 140], src: SRC },
    'gpt-5.6-luna':  { label: 'GPT-5.6 Luna',  active: [18, 60],  total: 180, tps: [80, 200], src: SRC },
    'gpt-5.5':       { label: 'GPT-5.5',       active: [90, 300], total: 900, tps: [40, 110], src: SRC },
    'gpt-5.5-pro':   { label: 'GPT-5.5 Pro',   active: [540, 1800], total: 5400, tps: [15, 50], src: SRC },
    'gpt-5.4':       { label: 'GPT-5.4',       active: [45, 150], total: 450, tps: [50, 140], src: SRC },
    'gpt-5.4-mini':  { label: 'GPT-5.4 mini',  active: [56, 158], dense: true, tps: [80, 200], src: SRC },
    'gpt-5.4-nano':  { label: 'GPT-5.4 nano',  active: [15, 58],  dense: true, tps: [120, 250], src: SRC },
    'gpt-5.2':       { label: 'GPT-5.2',       active: [42, 126], total: 420, tps: [50, 140], src: SRC },
    'gpt-5.1':       { label: 'GPT-5.1',       active: [30, 90],  total: 300, tps: [50, 140], src: SRC },
    'gpt-5':         { label: 'GPT-5',         active: [30, 90],  total: 300, tps: [50, 140], src: SRC },
    'gpt-5-mini':    { label: 'GPT-5 mini',    active: [25, 70],  dense: true, tps: [80, 200], src: SRC },
    'gpt-4o':        { label: 'GPT-4o',        active: [44, 132], total: 440, tps: [50, 120], src: SRC },
    'gpt-4o-mini':   { label: 'GPT-4o mini',   active: [8, 28],   dense: true, tps: [80, 200], src: SRC },
  };

  // Fasce per slug sconosciuti. Ordine importante: la prima regola che corrisponde vince.
  const TIERS = [
    { re: /\bpro\b|-pro\b/, key: 'tier:pro',      label: 'modello "Pro" (fascia)',       active: [360, 1800], total: 5400, tps: [15, 50] },
    { re: /nano/,           key: 'tier:nano',     label: 'modello "nano" (fascia)',      active: [5, 58], dense: true, tps: [120, 250] },
    { re: /mini|luna/,      key: 'tier:mini',     label: 'modello piccolo (fascia)',     active: [18, 158], dense: true, tps: [80, 200] },
    { re: /^gpt-[5-9]/,     key: 'tier:frontier', label: 'modello di punta (fascia)',    active: [30, 300], total: 900, tps: [40, 140] },
  ];

  const UNKNOWN = { key: 'unknown', label: 'profilo generico (parametri del modello non disponibili)', active: [18, 300], total: 900, tps: [40, 200] };

  /**
   * Normalizza lo slug letto dal DOM: "GPT-5-5-thinking" → "gpt-5.5-thinking".
   * @param {string|null|undefined} slug
   */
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
      .replace(/(sol|terra|luna|astra)(?=massimo|esteso|thinking|instant|standard)/gi, '$1 ')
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
    const mode = /\b(thinking|reasoning|ragionamento)\b/i.test(tail) ? 'thinking'
      : /\binstant\b/i.test(tail) ? 'instant' : /\b(auto|automatico)\b/i.test(tail) ? 'auto' : null;
    if (mode) slug += '-' + mode;
    const effort = /\b(massimo|esteso|standard|leggero|maximum|extended|high|medium|low)\b/i.exec(tail);
    return { slug, label, mode, effort: effort ? effort[1] : null };
  }

  /**
   * @param {string|null} rawSlug  slug letto dalla pagina (può essere null)
   * @returns {{key:string,label:string,active:number[],total?:number,dense?:boolean,tps:number[],matchedBy:'exact'|'prefix'|'tier'|'unknown',thinking:boolean}}
   */
  function resolveModel(rawSlug) {
    const slug = normalizeSlug(rawSlug);
    if (!slug) return { ...UNKNOWN, matchedBy: 'unknown', thinking: false };
    const thinking = /thinking|reason|\bo[134]\b/.test(slug);
    // togliamo i suffissi di "modalità" che non cambiano il modello di base
    const base = slug.replace(/-(thinking|instant|chat-latest|auto|reasoning)$/g, '');

    if (MODELS[base]) return { key: base, ...MODELS[base], matchedBy: 'exact', thinking };
    // prefisso più lungo: "gpt-5.5-2026-04-23" → "gpt-5.5"
    const prefix = Object.keys(MODELS)
      .filter((k) => base.startsWith(k + '-'))
      .sort((a, b) => b.length - a.length)[0];
    if (prefix) return { key: prefix, ...MODELS[prefix], matchedBy: 'prefix', thinking };
    for (const t of TIERS) {
      if (t.re.test(base)) {
        const { re, ...rest } = t;
        return { ...rest, matchedBy: 'tier', thinking };
      }
    }
    return { ...UNKNOWN, matchedBy: 'unknown', thinking };
  }

  PF.experimentalModels = { MODELS, TIERS, UNKNOWN, normalizeSlug, parseModelLabel, resolveModel };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.experimentalModels;
})(typeof globalThis !== 'undefined' ? globalThis : this);
