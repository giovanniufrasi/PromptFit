/* Coefficienti fissi del port locale EcoLogits; le ipotesi sperimentali sono in experimental-params.js. */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const ECOLOGITS = 'EcoLogits 0.11.3, ecologits/impacts/llm.py (MPL-2.0), riferimento delle fixture incluse';
  PF.PARAMS = {
    version: 'ecologits-local-baseline-1',
    ecologits: {
      gpuEnergyAlpha: { fixed: 1.1665273170451914e-6, src: ECOLOGITS },
      gpuEnergyBeta: { fixed: -0.011205921025579175, src: ECOLOGITS },
      gpuEnergyGamma: { fixed: 4.052928146734005e-5, src: ECOLOGITS },
      latencyAlpha: { fixed: 0.0006785088094353663, src: ECOLOGITS },
      latencyBeta: { fixed: 0.0003119310311688259, src: ECOLOGITS },
      latencyGamma: { fixed: 0.019473717579473387, src: ECOLOGITS },
      serverGpuCount: { fixed: 8, src: ECOLOGITS },
      serverPowerKW: { fixed: 1.2, src: ECOLOGITS + ' (potenza server esclusi GPU)' },
      gpuEmbodiedKgCO2: { fixed: 273, src: ECOLOGITS },
      serverEmbodiedKgCO2: { fixed: 5700, src: ECOLOGITS },
      hardwareLifetimeS: { fixed: 3 * 365 * 24 * 3600, src: ECOLOGITS },
    },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.PARAMS;
})(typeof globalThis !== 'undefined' ? globalThis : this);
