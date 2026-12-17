/* ESPERIMENTO STORICO: non caricato dal manifest e non usato nelle stime principali. */
/**
 * PromptFit — motore di stima (energia, CO2e, acqua) per una singola risposta.
 *
 * Struttura:
 *   1. ecologitsCore(): port 1:1 della metodologia EcoLogits 0.11.3 (deterministico).
 *      I test confrontano questo port con i valori calcolati dalla libreria Python originale.
 *   2. estimate(): Monte Carlo sopra ecologitsCore, perché per i modelli chiusi quasi tutti
 *      gli input sono incerti (parametri, batch, GPU, token nascosti...). Restituisce
 *      percentili (p5, p50, p95), non un numero singolo.
 *
 * Estensioni rispetto a EcoLogits (tutte documentate in docs/METODOLOGIA.md):
 *   - token di input (cronologia + prompt nascosto) tramite il rapporto prefill/decode;
 *   - token di ragionamento nascosti (da "Ragionato per N s" o da un moltiplicatore);
 *   - token/s misurati dal browser al posto della regressione di latenza;
 *   - batch, quantizzazione e memoria GPU campionati invece che fissi.
 *
 * Nessuna dipendenza: gira nel content script, nel popup e in Node (test).
 */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const PARAMS = PF.experimentalParams || (typeof require !== 'undefined' ? require('./experimental-params.js') : null);
  const MODELS = PF.experimentalModels || (typeof require !== 'undefined' ? require('./experimental-models.js') : null);

  /* ------------------------------------------------------------------ */
  /* 1. Port deterministico di EcoLogits                                 */
  /* ------------------------------------------------------------------ */

  /**
   * @param {object} i
   * @param {number} i.activeB      parametri attivi (miliardi)
   * @param {number} i.totalB       parametri totali (miliardi), per il numero di GPU
   * @param {number} i.outputTokens token generati
   * @param {number} i.batchSize
   * @param {number} i.quantBits
   * @param {number} i.gpuMemoryGB
   * @param {number} i.pue
   * @param {number} i.wueDatacenter  L/kWh (acqua in loco)
   * @param {number} i.gwpElec        kgCO2e/kWh
   * @param {number} i.wueElec        L/kWh (acqua per produrre l'elettricità)
   * @param {number|null} [i.tps]     token/s; null → regressione di latenza EcoLogits
   * @returns {object} stesse unità di EcoLogits: kWh, kgCO2e, L, s
   */
  function ecologitsCore(i) {
    const e = PARAMS.ecologits;
    const A = e.gpuEnergyAlpha.fixed, B = e.gpuEnergyBeta.fixed, G = e.gpuEnergyGamma.fixed;

    const modelMemoryGB = 1.2 * i.totalB * i.quantBits / 8;
    const gpuNb = Math.ceil(modelMemoryGB / i.gpuMemoryGB);
    const gpuRequiredCount = 2 ** Math.ceil(Math.log2(gpuNb));

    const gpuEnergyPerTokenKWh = (A * Math.exp(B * i.batchSize) * i.activeB + G) / 1000;
    const gpuEnergy = i.outputTokens * gpuEnergyPerTokenKWh;

    const latencyPerToken = i.tps == null
      ? e.latencyAlpha.fixed * i.activeB + e.latencyBeta.fixed * i.batchSize + e.latencyGamma.fixed
      : 1 / i.tps;
    const generationLatency = i.outputTokens * latencyPerToken;

    const serverEnergy = (generationLatency / 3600) * e.serverPowerKW.fixed
      * (gpuRequiredCount / e.serverGpuCount.fixed) * (1 / i.batchSize);

    const requestItEnergy = serverEnergy + gpuRequiredCount * gpuEnergy;
    const requestEnergy = i.pue * requestItEnergy;
    const requestUsageGwp = requestEnergy * i.gwpElec;
    const requestUsageWcf = requestItEnergy * (i.wueDatacenter + i.pue * i.wueElec);
    const requestUsageWcfOnsite = requestItEnergy * i.wueDatacenter;

    const embodied = (gpuRequiredCount / e.serverGpuCount.fixed) * e.serverEmbodiedKgCO2.fixed
      + gpuRequiredCount * e.gpuEmbodiedKgCO2.fixed;
    const requestEmbodiedGwp = generationLatency * embodied / (e.hardwareLifetimeS.fixed * i.batchSize);

    return {
      gpu_required_count: gpuRequiredCount,
      generation_latency: generationLatency,
      gpu_energy: gpuEnergy,
      server_energy: serverEnergy,
      request_it_energy: requestItEnergy,
      request_energy: requestEnergy,
      request_usage_gwp: requestUsageGwp,
      request_usage_wcf: requestUsageWcf,
      request_usage_wcf_onsite: requestUsageWcfOnsite,
      request_embodied_gwp: requestEmbodiedGwp,
    };
  }

  /* ------------------------------------------------------------------ */
  /* 2. Generatore casuale riproducibile                                 */
  /* ------------------------------------------------------------------ */

  /** FNV-1a: stringa → seed a 32 bit. Stessa risposta ⇒ stessi numeri a ogni ricarica. */
  function hashSeed(str) {
    let h = 0x811c9dc5;
    for (let k = 0; k < str.length; k++) {
      h ^= str.charCodeAt(k);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  }

  /** mulberry32: PRNG minuscolo e veloce, sufficiente per un Monte Carlo. */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function sample(dist, rnd) {
    if ('fixed' in dist) return dist.fixed;
    if (dist.uniform) { const [a, b] = dist.uniform; return a + (b - a) * rnd(); }
    if (dist.logUniform) { const [a, b] = dist.logUniform; return Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * rnd()); }
    if (dist.choice) return dist.choice[Math.floor(rnd() * dist.choice.length)];
    throw new Error('distribuzione sconosciuta: ' + JSON.stringify(dist));
  }

  function quantile(sorted, q) {
    if (sorted.length === 0) return NaN;
    const pos = (sorted.length - 1) * q;
    const lo = Math.floor(pos), hi = Math.ceil(pos);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
  }

  function summary(values) {
    const s = Float64Array.from(values).sort();
    return { p5: quantile(s, 0.05), p50: quantile(s, 0.5), p95: quantile(s, 0.95) };
  }

  /* ------------------------------------------------------------------ */
  /* 3. Stima Monte Carlo per una risposta                               */
  /* ------------------------------------------------------------------ */

  /**
   * @typedef {object} Features  — prodotte dall'adapter del sito (vedi src/adapters/)
   * @property {string}  id                    identificativo stabile del messaggio
   * @property {string}  [provider='openai']
   * @property {string|null} modelSlug         es. "gpt-5-5-thinking" (null se ignoto)
   * @property {number}  visibleOutputTokens   token della risposta visibile
   * @property {number}  userPromptTokens      token dell'ultimo messaggio dell'utente
   * @property {number}  historyTokens         token di tutti i messaggi precedenti nella chat
   * @property {number|null} thinkingSeconds   da "Ragionato per N s", se presente
   * @property {boolean} [thinkingDetected]    true se c'è un indicatore di ragionamento senza durata
   * @property {number|null} observedTps       token/s misurati durante lo streaming
   */

  /**
   * @param {Features} f
   * @param {{samples?:number, seed?:number}} [opts]
   */
  function estimate(f, opts = {}) {
    const N = opts.samples || 2000;
    const rnd = mulberry32(opts.seed != null ? opts.seed : hashSeed(String(f.id || 'x')));
    const model = MODELS.resolveModel(f.modelSlug);
    const dc = PARAMS.datacenter[f.provider || 'openai'];
    const S = PARAMS.serving;

    const visible = Math.max(0, f.visibleOutputTokens | 0);
    const userTok = Math.max(0, f.userPromptTokens | 0);
    const historyTok = Math.max(0, f.historyTokens | 0);
    const tpsObs = f.observedTps && f.observedTps >= 5 && f.observedTps <= 400 ? f.observedTps : null;
    const hasThinkingTime = typeof f.thinkingSeconds === 'number' && f.thinkingSeconds > 0;
    const thinkingKnownOn = !hasThinkingTime && (f.thinkingDetected || model.thinking);

    const out = { wh: [], whOnsite: [], gco2: [], mlOnsite: [], mlTotal: [], hidden: [], prefillShare: [], gpus: [] };

    for (let n = 0; n < N; n++) {
      const activeB = model.active[0] + (model.active[1] - model.active[0]) * rnd();
      const totalB = model.dense ? activeB : model.total;
      const tps = tpsObs || sample({ uniform: model.tps }, rnd);

      // token di ragionamento nascosti
      let hidden = 0;
      if (hasThinkingTime) hidden = f.thinkingSeconds * tps;
      else if (thinkingKnownOn) hidden = visible * sample(PARAMS.reasoning.hiddenToVisibleRatio, rnd);

      // token di input "equivalenti": un token di input pesa r token di output
      const inputRaw = historyTok + userTok + sample(PARAMS.hiddenPromptTokens, rnd);
      const inputUncached = inputRaw * (1 - sample(S.cachedInputFraction, rnd));
      const r = sample(S.prefillToDecodeEnergyRatio, rnd);
      const prefillEq = inputUncached * r;
      const outputTokens = visible + hidden + prefillEq;

      const res = ecologitsCore({
        activeB, totalB, outputTokens,
        batchSize: sample(S.batchSize, rnd),
        quantBits: sample(S.quantBits, rnd),
        gpuMemoryGB: sample(S.gpuMemoryGB, rnd),
        pue: dc.pue.fixed,
        wueDatacenter: dc.wueOnsiteLperKWh.fixed,
        gwpElec: sample(PARAMS.electricity.gwpKgPerKWh, rnd),
        wueElec: PARAMS.electricity.wueOffsiteLperKWh.fixed,
        tps,
      });

      out.wh.push(res.request_energy * 1000);
      out.gco2.push((res.request_usage_gwp + res.request_embodied_gwp) * 1000);
      out.mlOnsite.push(res.request_usage_wcf_onsite * 1000); // L → mL
      out.mlTotal.push(res.request_usage_wcf * 1000);
      out.hidden.push(hidden);
      out.prefillShare.push(outputTokens > 0 ? prefillEq / outputTokens : 0);
      out.gpus.push(res.gpu_required_count);
    }

    const assumptions = [];
    if (model.matchedBy === 'unknown') assumptions.push(f.modelSlug
      ? 'Nome del modello disponibile, ma parametri non in tabella: usato un profilo generico.'
      : 'Modello della risposta non disponibile: usato un profilo generico.');
    if (model.matchedBy === 'tier') assumptions.push(`Modello non in tabella: usata la fascia "${model.label}".`);
    if (!tpsObs) assumptions.push('Velocità di generazione non misurata: usato un intervallo tipico per il modello.');
    if (thinkingKnownOn) assumptions.push('Ragionamento attivo ma durata ignota: token nascosti stimati con un moltiplicatore (1–15×).');
    if (hasThinkingTime) assumptions.push(`Ragionamento: ${f.thinkingSeconds}s × token/s → token nascosti.`);

    return {
      version: PARAMS.version,
      model: { key: model.key, label: model.label, matchedBy: model.matchedBy },
      energyWh: summary(out.wh),
      co2g: summary(out.gco2),
      waterMlOnsite: summary(out.mlOnsite),
      waterMlTotal: summary(out.mlTotal),
      breakdown: {
        visibleOutputTokens: visible,
        inputTokensVisible: historyTok + userTok,
        hiddenReasoningTokens: summary(out.hidden),
        prefillShareOfTokens: summary(out.prefillShare).p50,
        gpuCountMedian: summary(out.gpus).p50,
        observedTps: tpsObs,
      },
      assumptions,
      samples: N,
    };
  }

  PF.experimentalEstimator = { ecologitsCore, estimate, hashSeed, mulberry32, sample, summary };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.experimentalEstimator;
})(typeof globalThis !== 'undefined' ? globalThis : this);
