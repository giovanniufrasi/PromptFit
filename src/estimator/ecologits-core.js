/* Port locale del nucleo EcoLogits. Nessun moltiplicatore PromptFit in questo modulo.
 * Riferimento: fixture EcoLogits 0.11.3 incluse e metodologia pubblica.
 * Il pacchetto ufficiale non è una dipendenza runtime di questo port. */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const PARAMS = PF.PARAMS || (typeof require !== 'undefined' ? require('./params.js') : null);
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

  function hashSeed(str) {
    let h = 0x811c9dc5;
    for (let k = 0; k < str.length; k++) { h ^= str.charCodeAt(k); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }
  PF.ecologitsCore = { compute: ecologitsCore, hashSeed };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.ecologitsCore;
})(typeof globalThis !== 'undefined' ? globalThis : this);
