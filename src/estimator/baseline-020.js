/* Storico 0.2.0, non caricato dal manifest. */
/* Modalità principale: port locale EcoLogits, senza estensioni numeriche PromptFit. */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const CORE = PF.ecologitsCore || (typeof require !== 'undefined' ? require('./ecologits-core.js') : null);
  const MODELS = PF.baselineModels020 || (typeof require !== 'undefined' ? require('./baseline-models-020.js') : null);
  const METHOD = Object.freeze({
    id: 'ecologits-local-baseline-1', version: '1.0.0',
    label: 'EcoLogits · port locale di PromptFit',
    reference: 'Nucleo confrontato con le fixture incluse etichettate EcoLogits 0.11.3',
    inputScope: 'visible-output-only', catalog: 'openai-reviewed-2026-11-22',
    intervalKind: 'parameter-scenarios',
  });
  const DEFAULTS = Object.freeze({ batchSize: 64, quantBits: 16, gpuMemoryGB: 80,
    pue: 1.2, wueDatacenter: 0.569, gwpElec: 0.3844, wueElec: 3.1321, tps: null });
  function estimate(features) {
    const model = MODELS.resolveModel(features.modelSlug);
    const n = features.visibleOutputTokens;
    const valid = Number.isSafeInteger(n) && n >= 0;
    const reason = !valid ? 'invalid-token-count' : !features.modelSlug ? 'model-not-identified'
      : !model.key ? 'model-not-supported' : null;
    const result = {
      version: METHOD.version, method: METHOD, status: reason ? 'unavailable' : 'available', reason,
      model: { key: model.key, label: model.label, matchedBy: model.matchedBy },
      energyWh: null, co2g: null, waterMlOnsite: null, waterMlTotal: null,
      breakdown: { visibleOutputTokens: valid ? n : null,
        inputTokensVisible: (features.userPromptTokens || 0) + (features.historyTokens || 0),
        hiddenReasoningTokens: null, observedTps: features.observedTps || null },
      assumptions: [
        'Stima del solo output testuale visibile: prompt, cronologia e ragionamento interno esclusi.',
        'Il profilo usa ipotesi sull’architettura; non misura il consumo sui server di OpenAI.',
      ],
    };
    if (reason) return result;
    const points = [model.active[0], (model.active[0] + model.active[1]) / 2, model.active[1]].map((activeB) =>
      CORE.compute({ ...DEFAULTS, activeB, totalB: model.dense ? activeB : model.total, outputTokens: n }));
    const bounds = (get) => ({ min: get(points[0]), central: get(points[1]), max: get(points[2]) });
    result.energyWh = bounds((r) => r.request_energy * 1000);
    result.co2g = bounds((r) => (r.request_usage_gwp + r.request_embodied_gwp) * 1000);
    result.waterMlOnsite = bounds((r) => r.request_usage_wcf_onsite * 1000);
    result.waterMlTotal = bounds((r) => r.request_usage_wcf * 1000);
    result.assumptions.push('Configurazione di riferimento fissa: batch 64, 16 bit, GPU da 80 GB, PUE 1,2 e mix elettrico USA.');
    if (features.thinkingDetected || features.thinkingSeconds)
      result.assumptions.push('La pagina segnala ragionamento: il relativo lavoro nascosto resta escluso dalla stima.');
    return result;
  }
  PF.baseline020 = { METHOD, DEFAULTS, estimate, hashSeed: CORE.hashSeed, ecologitsCore: CORE.compute };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.baseline020;
})(typeof globalThis !== 'undefined' ? globalThis : this);
