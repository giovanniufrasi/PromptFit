/* Aggregazione e CSV: i metodi differenti non condividono lo stesso totale. */
(function (root) {
  const METRICS = ['energyWh', 'co2g', 'waterMlOnsite', 'waterMlTotal'];
  const METHOD = 'ecologits-js-3.0.0-output-reference-1';
  function summarize(all, { days = 7, now = Date.now(), methodId = METHOD } = {}) {
    const day = new Date(now); day.setHours(0, 0, 0, 0);
    const since = days === 0 ? 0 : day.getTime() - (days - 1) * 86400000;
    const period = all.filter((r) => r.ts >= since);
    const current = period.filter((r) => r.methodId === methodId);
    const estimated = current.filter((r) => r.estimateStatus === 'available'
      && METRICS.every((key) => r[key] && Number.isFinite(r[key].central)));
    const accepted = new Set(estimated);
    const totals = Object.fromEntries(METRICS.map((key) => [key,
      estimated.length ? estimated.reduce((sum, r) => sum + r[key].central, 0) : null]));
    const grouped = new Map();
    for (const record of current) {
      const actual = record.modelLabel || record.modelSlug || 'Non identificato';
      const label = actual + (record.estimateKind === 'reference' ? ' → ' + (record.profileLabel || record.profileModel) : '');
      const entry = grouped.get(label) || { label, responses: 0, estimated: 0, wh: 0 };
      entry.responses++;
      if (accepted.has(record)) { entry.estimated++; entry.wh += record.energyWh.central; }
      grouped.set(label, entry);
    }
    return { totals, responses: current.length, estimated: estimated.length,
      references: estimated.filter((r) => r.estimateKind === 'reference').length,
      unavailable: current.length - estimated.length, archived: period.length - current.length,
      byModel: [...grouped.values()].sort((a, b) => b.wh - a.wh) };
  }
  const COLS = ['id', 'site', 'ts', 'iso_time', 'conversationKey', 'methodId', 'methodVersion', 'methodLabel',
    'estimateStatus', 'estimateReason', 'inputScope', 'estimateKind', 'profileModel', 'profileLabel',
    'referenceRule', 'referenceReason', 'referenceVersion', 'sourceArchive', 'latencySource',
    'modelSlug', 'modelLabel', 'modelSource', 'modelMode',
    'modelEffort', 'modelKey', 'modelMatchedBy', 'visibleOutputTokens', 'inputTokensVisible', 'promptTokensVisible', 'tokensExact',
    ...METRICS.flatMap((key) => [key + '_min', key + '_central', key + '_max',
      key + '_p5', key + '_p50', key + '_p95']), 'estimatorVersion'];
  function toCSV(rows) {
    const cell = (value) => {
      let s = value == null ? '' : String(value);
      if (typeof value === 'string' && /^[=+@\t\r-]/.test(s)) s = "'" + s;
      return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const lines = [COLS.join(',')];
    for (const r of rows) {
      const date = new Date(r.ts);
      const flat = { ...r, iso_time: Number.isFinite(date.getTime()) ? date.toISOString() : '',
        methodId: r.methodId || 'promptfit-experimental-0.1', methodLabel: r.methodLabel || 'Metodo storico',
        estimateStatus: r.estimateStatus || 'legacy' };
      for (const key of METRICS) {
        const value = r[key];
        if (Array.isArray(value)) [flat[key + '_p5'], flat[key + '_p50'], flat[key + '_p95']] = value;
        else if (value) for (const field of ['min', 'central', 'max']) flat[key + '_' + field] = value[field];
      }
      lines.push(COLS.map((column) => cell(flat[column])).join(','));
    }
    return lines.join('\n');
  }
  const api = { METHOD, summarize, toCSV, COLS };
  (root.PromptFit = root.PromptFit || {}).recordsReport = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

