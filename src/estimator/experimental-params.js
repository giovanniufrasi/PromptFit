/**
 * PromptFit — parametri del motore di stima.
 *
 * REGOLA: ogni numero qui dentro ha una fonte (`src`) oppure è marcato come
 * `assumption: true` con il motivo. Le assunzioni sono esattamente le cose che
 * il notebook di calibrazione (notebook/calibrazione_promptfit.ipynb) deve
 * misurare o restringere.
 *
 * Distribuzioni usate nel Monte Carlo:
 *   { fixed: x }                 valore fisso
 *   { uniform: [a, b] }          uniforme tra a e b
 *   { logUniform: [a, b] }       log-uniforme (per grandezze che variano di ordini di grandezza)
 *   { choice: [x, y, ...] }      uno dei valori, equiprobabili
 */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});

  const ECOLOGITS = 'EcoLogits 0.11.3, ecologits/impacts/llm.py (MPL-2.0) — https://ecologits.ai';

  PF.experimentalParams = {
    version: '0.1.0',

    /* ---------- Regressioni EcoLogits (copiate 1:1, verificate dai test) ---------- */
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

    /* ---------- Parametri di servizio: EcoLogits li fissa, noi li trattiamo come incerti ---------- */
    serving: {
      batchSize: {
        uniform: [32, 128],
        assumption: true,
        why: 'EcoLogits usa 64 fisso. In produzione il batch varia con il carico. Oltre 128 la regressione esponenziale verrebbe estrapolata troppo lontano dai dati su cui è stata stimata.',
      },
      quantBits: {
        choice: [8, 16],
        assumption: true,
        why: 'EcoLogits assume 16 bit. Il serving in FP8 è diffuso su H100/H200/B200 e dimezza le GPU necessarie.',
      },
      gpuMemoryGB: {
        choice: [80, 141, 192],
        assumption: true,
        why: 'H100 (80 GB), H200 (141 GB), B200 (192 GB). EcoLogits assume 80 GB. Più memoria = meno GPU per modello.',
      },
      prefillToDecodeEnergyRatio: {
        logUniform: [0.02, 0.2],
        assumption: true,
        why: 'Energia per token in input (prefill) rispetto a un token generato (decode). EcoLogits ignora del tutto i token in input. DA MISURARE con il notebook di calibrazione (sezione 4).',
      },
      cachedInputFraction: {
        uniform: [0.0, 0.8],
        assumption: true,
        why: 'Quota della cronologia servita da prompt cache (quasi gratuita). Ignota dal browser.',
      },
    },

    /* ---------- Data center (OpenAI → Azure, USA) ---------- */
    datacenter: {
      openai: {
        pue: { fixed: 1.2, src: ECOLOGITS + ', PROVIDER_CONFIG_MAP["openai"]' },
        wueOnsiteLperKWh: { fixed: 0.569, src: ECOLOGITS + ', PROVIDER_CONFIG_MAP["openai"]' },
        location: 'USA',
      },
    },

    /* ---------- Rete elettrica ---------- */
    electricity: {
      gwpKgPerKWh: {
        uniform: [0.30, 0.46],
        assumption: true,
        why: 'Regione esatta del data center ignota. Centro ≈ USA 0.3844 kgCO2e/kWh; estremo alto ≈ media mondiale 0.4583 (EcoLogits electricity_mixes.json). Location-based, non market-based.',
        src: ECOLOGITS + ', data/electricity_mixes.json (USA, WOR)',
      },
      wueOffsiteLperKWh: {
        fixed: 3.1321,
        src: ECOLOGITS + ', data/electricity_mixes.json (USA): acqua consumata per produrre 1 kWh',
      },
    },

    /* ---------- Ragionamento nascosto ---------- */
    reasoning: {
      // usato quando l'interfaccia mostra "Ragionato per N s"
      // token/s di ciascun modello: vedi models.js (campo tps)
      // usato quando sappiamo solo che il ragionamento era attivo, senza durata
      hiddenToVisibleRatio: {
        logUniform: [1, 15],
        assumption: true,
        why: 'Microsoft Research stima ~15× token per i modelli con test-time scaling: lo usiamo come estremo alto.',
        src: 'Oviedo et al., "Energy Use of AI Inference: Efficiency Pathways and Test-Time Compute", Microsoft Research 2025',
      },
    },

    /* ---------- Overhead nascosto del prompt ---------- */
    hiddenPromptTokens: {
      uniform: [500, 3000],
      assumption: true,
      why: 'Il system prompt di ChatGPT, le istruzioni personalizzate e le memorie vengono rielaborati a ogni messaggio ma non compaiono nella pagina.',
    },

    /* ---------- Valori di riferimento pubblicati (usati SOLO nei test, non nel calcolo) ---------- */
    anchors: [
      { id: 'google-gemini-median', wh: 0.24, mlWaterOnsite: 0.26, gco2: 0.03, kind: 'misura in produzione', src: 'Google, "Measuring the environmental impact of delivering AI at Google Scale", ago 2025' },
      { id: 'openai-altman-avg', wh: 0.34, kind: 'dichiarazione', src: 'Sam Altman, blog "The Gentle Singularity", giu 2025' },
      { id: 'epoch-gpt4o', wh: 0.3, kind: 'stima', src: 'Epoch AI, "How much energy does ChatGPT use?", feb 2025' },
      { id: 'jegham-gpt4o-short', wh: 0.42, kind: 'stima benchmark', src: 'Jegham et al., "How Hungry is AI?", arXiv:2505.09598' },
      { id: 'microsoft-frontier-median', wh: 0.34, iqr: [0.18, 0.67], kind: 'stima bottom-up', src: 'Oviedo et al., Microsoft Research 2025' },
    ],
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = PF.experimentalParams;
})(typeof globalThis !== 'undefined' ? globalThis : this);
