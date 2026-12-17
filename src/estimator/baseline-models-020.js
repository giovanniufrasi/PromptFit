/* Legge l'identità; il catalogo di calcolo ammette soltanto profili documentati. */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const MODELS = {
  "gpt-4o": {
    "label": "GPT-4o",
    "active": [
      44,
      132
    ],
    "total": 440,
    "source": "https://github.com/mlco2/ecologits/blob/main/ecologits/data/models.json",
    "profileVersion": "snapshot-reviewed-2026-11-22",
    "warnings": [
      "model-arch-not-released",
      "model-arch-multimodal"
    ]
  },
  "gpt-5.4": {
    "label": "GPT-5.4",
    "active": [
      45,
      150
    ],
    "total": 450,
    "source": "https://github.com/mlco2/ecologits/blob/main/ecologits/data/models.json",
    "profileVersion": "snapshot-reviewed-2026-11-22",
    "warnings": [
      "model-arch-not-released",
      "model-arch-multimodal"
    ]
  },
  "gpt-5.5": {
    "label": "GPT-5.5",
    "active": [
      90,
      300
    ],
    "total": 900,
    "source": "https://github.com/mlco2/ecologits/blob/main/ecologits/data/models.json",
    "profileVersion": "snapshot-reviewed-2026-11-22",
    "warnings": [
      "model-arch-not-released",
      "model-arch-multimodal"
    ]
  },
  "gpt-5.5-pro": {
    "label": "GPT-5.5 Pro",
    "active": [
      540,
      1800
    ],
    "total": 5400,
    "source": "https://github.com/mlco2/ecologits/blob/main/ecologits/data/models.json",
    "profileVersion": "snapshot-reviewed-2026-11-22",
    "warnings": [
      "model-arch-not-released",
      "model-arch-multimodal"
    ]
  },
  "gpt-5.6-sol": {
    "label": "GPT-5.6 Sol",
    "active": [
      90,
      300
    ],
    "total": 900,
    "source": "https://github.com/mlco2/ecologits/blob/main/ecologits/data/models.json",
    "profileVersion": "snapshot-reviewed-2026-11-22",
    "warnings": [
      "model-arch-not-released",
      "model-arch-multimodal"
    ]
  },
  "gpt-5.6-terra": {
    "label": "GPT-5.6 Terra",
    "active": [
      45,
      150
    ],
    "total": 450,
    "source": "https://github.com/mlco2/ecologits/blob/main/ecologits/data/models.json",
    "profileVersion": "snapshot-reviewed-2026-11-22",
    "warnings": [
      "model-arch-not-released",
      "model-arch-multimodal"
    ]
  },
  "gpt-5.6-luna": {
    "label": "GPT-5.6 Luna",
    "active": [
      18,
      60
    ],
    "total": 180,
    "source": "https://github.com/mlco2/ecologits/blob/main/ecologits/data/models.json",
    "profileVersion": "snapshot-reviewed-2026-11-22",
    "warnings": [
      "model-arch-not-released",
      "model-arch-multimodal"
    ]
  },
  "gpt-4o-mini": {
    "label": "GPT-4o mini",
    "active": [
      8,
      28
    ],
    "dense": true,
    "source": "https://github.com/mlco2/ecologits/blob/main/ecologits/data/models.json",
    "profileVersion": "snapshot-reviewed-2026-11-22",
    "warnings": [
      "model-arch-not-released",
      "model-arch-multimodal"
    ]
  }
};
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

  function resolveModel(raw) {
    const slug = normalizeSlug(raw);
    const base = slug && slug.replace(/-(thinking|instant|chat-latest|auto|reasoning)$/g, '');
    const aliases = { 'gpt-4o-mini-2024-07-18': 'gpt-4o-mini', 'gpt-4o-2024-11-20': 'gpt-4o', 'gpt-4o-2024-05-13': 'gpt-4o', 'gpt-4o-2024-08-06': 'gpt-4o',
      'gpt-5.5-2026-04-23': 'gpt-5.5', 'gpt-5.5-pro-2026-04-23': 'gpt-5.5-pro' };
    const key = base && (MODELS[base] ? base : aliases[base]);
    if (key) return { key, ...MODELS[key], matchedBy: base === key ? 'exact' : 'prefix' };
    return { key: null, label: 'Profilo di calcolo non disponibile', matchedBy: 'unknown' };
  }
  PF.baselineModels020 = { MODELS, normalizeSlug, parseModelLabel, resolveModel };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.baselineModels020;
})(typeof globalThis !== 'undefined' ? globalThis : this);
