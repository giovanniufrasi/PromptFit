/* Traduzione dello stato tecnico in istruzioni per il popup. Usabile anche in Node. */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  // Testi nella lingua dell'utente (chiavi tech.* dei file in src/ui/locales). In Node, senza i18n,
  // si usa il file italiano.
  const strings = () => PF.i18n ? null : (() => { try { return require('../ui/locales/it.js').strings; } catch (_) { return {}; } })();
  function T(key, params) {
    if (PF.i18n) return PF.i18n.t(key, params);
    const value = (strings() || {})[key] || key;
    return params ? value.replace(/\{(\w+)\}/g, (m, name) => (name in params ? params[name] : m)) : value;
  }
  const status = (kind, key, params, extra) => ({ kind, key, params: params || null, text: T(key, params), ...(extra || {}) });
  function supportedUrl(url) {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' && ['chatgpt.com', 'chat.openai.com'].includes(parsed.hostname);
    } catch (_) { return false; }
  }
  function statusOf(report) {
    if (!report) return status('disconnected', 'tech.noResponse');
    if (report.needsReload || report.phase === 'needs-reload'
      || report.error && report.error.code === 'EXTENSION_CONTEXT_INVALIDATED') {
      return status('waiting', 'tech.needsReload', null, { needsReload: true });
    }
    if (report.error) return status('error', 'tech.errorStage', { stage: report.error.stage, message: report.error.message });
    if (report.ready && report.implementation && !report.implementation.sameAdapter) {
      return status('error', 'tech.oldAdapter');
    }
    const missing = Object.entries(report.modules || {}).filter(([, ready]) => !ready).map(([name]) => name);
    if (missing.length || !report.ready) return status('error', 'tech.incomplete');
    const widgets = report.page && report.page.widgets || 0;
    const responses = report.scan && report.scan.responses || 0;
    if (widgets) {
      if (report.page.widgetsInUserControls > 0) return status('error', 'tech.userControls');
      if (report.page.widgetsEmpty > 0) return status('error', 'tech.emptyWidgets');
      if (typeof report.page.widgetsInViewport !== 'number') {
        return status('waiting', 'tech.visibilityPending');
      }
      if (report.page.widgetsInViewport > 0) {
        return status('ok', 'tech.active', { responses, visible: report.page.widgetsInViewport });
      }
      return status('waiting', 'tech.notVisible');
    }
    if (report.scan && report.scan.generating) return status('waiting', 'tech.generating');
    if (responses) return status('waiting', 'tech.waitingWidgets');
    if (report.page && (report.page.actionBars || report.page.legacyTurns || report.page.virtualTurns)) {
      return status('error', 'tech.unrecognized');
    }
    return status('waiting', 'tech.connected');
  }
  PF.connectionStatus = { supportedUrl, statusOf, T, status };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.connectionStatus;
})(typeof globalThis !== 'undefined' ? globalThis : this);
