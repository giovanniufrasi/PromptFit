/* Client dello storage: invia solo metadati al writer del service worker. */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const BUILD = '1.2.2';
  if (PF.storage && PF.storage.build === BUILD) {
    if (typeof module !== 'undefined' && module.exports) module.exports = PF.storage;
    return;
  }
  if (PF.storage && PF.storage.pause) PF.storage.pause();
  const api = PF.recordStore || (typeof require !== 'undefined' ? require('./store.js') : null);
  if (!api) throw new Error('Modulo recordStore non caricato.');
  const runtime = root.chrome && root.chrome.runtime;
  const PROTOCOL = 'promptfit:records:0.2.0';
  // La demo senza runtime usa lo stesso writer in memoria, senza service worker.
  const localStore = !runtime && root.chrome && root.chrome.storage
    ? (PF.__demoStore || (PF.__demoStore = api.createStore(root.chrome.storage.local))) : null;
  const pending = new Set();
  const resetListeners = new Set();
  let epoch = null, paused = !!(PF.diagnostics && PF.diagnostics.needsReload), contextReported = false;
  const contextError = (err) => /extension context invalidated/i.test(String(err && err.message || err));
  function reportError(err) {
    if (contextError(err)) {
      pause();
      if (contextReported) return;
      contextReported = true;
      if (PF.diagnostics && PF.diagnostics.invalidate) PF.diagnostics.invalidate();
    } else {
      if (PF.diagnostics && PF.diagnostics.fail) PF.diagnostics.fail(err, 'storage');
      console.warn('[PromptFit] operazione sui record fallita', err);
    }
  }
  async function send(operation, extra = {}) {
    if (paused) throw new Error('Extension context invalidated.');
    if (localStore) return operation === 'save' ? localStore.save(extra.record, extra.epoch)
      : operation === 'clear' ? localStore.clear() : localStore.snapshot();
    if (!runtime || !runtime.sendMessage) {
      if (!runtime) return { records: [], epoch: 0 };
      throw new Error('Collegamento al writer dei record non disponibile. Ricarica ChatGPT.');
    }
    const result = await runtime.sendMessage({ type: PROTOCOL, operation, ...extra });
    if (!result || !result.ok) throw new Error(result && result.error || 'Il writer dei record non risponde.');
    return result;
  }
  function updateEpoch(value) {
    if (Number.isSafeInteger(value.epoch)) {
      const previous = epoch;
      epoch = Math.max(epoch == null ? 0 : epoch, value.epoch);
      if (previous != null && epoch > previous) for (const listener of resetListeners) listener();
    }
    return value;
  }
  const ready = send('snapshot').then(updateEpoch);
  // Un contesto invalidato all'avvio viene segnalato anche senza chiamanti.
  ready.catch(reportError);
  function changed(changes, area) {
    if (area === 'local' && changes[api.EPOCH_KEY] && !paused)
      updateEpoch({ epoch: changes[api.EPOCH_KEY].newValue });
  }
  const events = root.chrome && root.chrome.storage && root.chrome.storage.onChanged;
  if (events && events.addListener) events.addListener(changed);
  function pause() {
    paused = true;
    if (events && events.removeListener) {
      try { events.removeListener(changed); } catch (err) { if (!contextError(err)) throw err; }
    }
  }
  function save(record) {
    if (paused) return Promise.resolve({ accepted: false, paused: true });
    const knownEpoch = epoch;
    const operation = ready.then((initial) => send('save', { record: api.clean(record),
      epoch: knownEpoch == null ? initial.epoch : knownEpoch })).then(updateEpoch).catch((err) => {
      reportError(err); return { accepted: false, error: true };
    });
    pending.add(operation);
    operation.then(() => pending.delete(operation));
    return operation;
  }
  async function flush() { await Promise.all([...pending]); }
  async function loadAll() {
    try {
      await ready;
      let result = await send('snapshot');
      if (epoch != null && result.epoch < epoch) result = await send('snapshot');
      if (epoch != null && result.epoch < epoch) return [];
      return updateEpoch(result).records;
    }
    catch (err) { reportError(err); throw err; }
  }
  async function clearAll() {
    try { await ready; updateEpoch(await send('clear')); }
    catch (err) { reportError(err); throw err; }
  }
  function toRecord({ id, site, modelSlug, modelLabel, modelSource, modelMode, modelEffort,
    conversationKey, ts, est, thinkingSeconds, tokensExact }) {
    const metric = (s) => !s ? null : 'central' in s ? { min: s.min, central: s.central, max: s.max }
      : [s.p5, s.p50, s.p95];
    return {
      id, site, ts: ts ?? Date.now(), conversationKey: conversationKey || null,
      modelSlug: modelSlug || null, modelKey: est.model.key, modelMatchedBy: est.model.matchedBy,
      modelLabel: modelLabel || null, modelSource: modelSource || 'unknown',
      modelMode: modelMode || null, modelEffort: modelEffort || null,
      visibleOutputTokens: est.breakdown.visibleOutputTokens, inputTokensVisible: est.breakdown.inputTokensVisible,
      promptTokensVisible: est.breakdown.promptTokensVisible ?? null,
      hiddenReasoningTokensP50: est.breakdown.hiddenReasoningTokens && est.breakdown.hiddenReasoningTokens.p50 || null,
      thinkingSeconds: thinkingSeconds ?? null, observedTps: est.breakdown.observedTps, tokensExact: !!tokensExact,
      energyWh: metric(est.energyWh), co2g: metric(est.co2g),
      waterMlOnsite: metric(est.waterMlOnsite), waterMlTotal: metric(est.waterMlTotal),
      estimatorVersion: est.version,
      methodId: est.method && est.method.id || 'promptfit-experimental-0.1',
      methodVersion: est.method && est.method.version || est.version,
      methodLabel: est.method && est.method.label || 'EcoLogits + estensioni PromptFit (storico)',
      estimateStatus: est.status || 'available', estimateReason: est.reason || null,
      inputScope: est.method && est.method.inputScope || 'experimental',
      profileModel: est.model.key || null, profileLabel: est.model.label || null,
      estimateKind: est.status === 'unavailable' ? 'unavailable' : est.model.isReference ? 'reference' : 'catalog',
      referenceRule: est.model.referenceRule || null, referenceReason: est.model.referenceReason || null,
      referenceVersion: est.method && est.method.referenceVersion || null,
      sourceArchive: est.method && est.method.catalog || null,
      latencySource: est.breakdown.latencySource || null, engineWarnings: est.warnings || [],
    };
  }
  PF.storage = { build: BUILD, KEY: api.KEY, save, flush, loadAll, clearAll, toRecord, pause };
  PF.storage.onReset = (listener) => { resetListeners.add(listener); return () => resetListeners.delete(listener); };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.storage;
})(typeof globalThis !== 'undefined' ? globalThis : this);
