/* Unico proprietario dei record. La coda serializza save, snapshot e clear. */
(function (root) {
  const KEY = 'pf_records_v1';
  const EPOCH_KEY = 'pf_records_epoch_v2';
  const fields = ['id', 'site', 'ts', 'modelSlug', 'modelKey', 'modelMatchedBy', 'modelLabel',
    'modelSource', 'modelMode', 'modelEffort', 'conversationKey', 'visibleOutputTokens',
    'inputTokensVisible', 'promptTokensVisible', 'hiddenReasoningTokensP50', 'thinkingSeconds', 'observedTps', 'tokensExact',
    'energyWh', 'co2g', 'waterMlOnsite', 'waterMlTotal', 'estimatorVersion',
    'methodId', 'methodVersion', 'methodLabel', 'estimateStatus', 'estimateReason', 'inputScope',
    'profileModel', 'profileLabel', 'estimateKind', 'referenceRule', 'referenceReason',
    'referenceVersion', 'sourceArchive', 'latencySource', 'engineWarnings'];
  function clean(record) {
    if (!record || typeof record.id !== 'string' || !record.id || record.id.length > 512)
      throw new Error('Identificativo del record non valido.');
    const out = {};
    for (const name of fields) {
      const value = record[name];
      if (value !== undefined) out[name] = JSON.parse(JSON.stringify(value));
    }
    return out;
  }
  function recordKey(record) {
    return JSON.stringify([record.methodId || 'legacy', record.site || '', record.conversationKey || '', record.id]);
  }
  function createStore(area) {
    let queue = Promise.resolve();
    function run(action) {
      const next = queue.then(action);
      queue = next.catch(() => {});
      return next;
    }
    async function state() {
      const records = await area.get(KEY);
      const meta = await area.get(EPOCH_KEY);
      return { records: records && records[KEY] || {},
        epoch: meta && Number.isSafeInteger(meta[EPOCH_KEY]) ? meta[EPOCH_KEY] : 0 };
    }
    return {
      snapshot() { return run(async () => {
        const value = await state();
        return { epoch: value.epoch, records: Object.values(value.records).sort((a, b) => a.ts - b.ts) };
      }); },
      save(record, expectedEpoch) { return run(async () => {
        const safe = clean(record);
        const value = await state();
        if (expectedEpoch !== value.epoch) return { accepted: false, stale: true, epoch: value.epoch };
        const key = recordKey(safe);
        const previous = value.records[key];
        if (previous && typeof previous.ts === 'number') safe.ts = previous.ts;
        value.records[key] = safe;
        await area.set({ [KEY]: value.records });
        return { accepted: true, epoch: value.epoch };
      }); },
      clear() { return run(async () => {
        const value = await state();
        const epoch = value.epoch + 1;
        await area.set({ [KEY]: {}, [EPOCH_KEY]: epoch });
        return { epoch };
      }); },
      idle() { return queue; },
    };
  }
  const api = { KEY, EPOCH_KEY, createStore, recordKey, clean };
  (root.PromptFit = root.PromptFit || {}).recordStore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

