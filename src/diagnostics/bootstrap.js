/* Stato del content script: nessun testo della conversazione viene incluso nei report. */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const BUILD = '1.2.2';
  if (PF.diagnostics && PF.diagnostics.build === BUILD) {
    PF.diagnostics.ensureContext();
    return;
  }
  if (PF.diagnostics && typeof PF.diagnostics.dispose === 'function') {
    try { PF.diagnostics.dispose(); }
    catch (err) { if (!isContextError(err)) throw err; }
  }
  const runtime = root.chrome && root.chrome.runtime;
  let phase = 'starting';
  let error = null;
  let needsReload = false;
  let version = BUILD;
  let extensionUrl = '';
  let scan = { scannedAt: null, turns: 0, responses: 0, generating: false };

  function isContextError(err) {
    return /extension context invalidated/i.test(String(err && err.message || err));
  }

  function invalidate() {
    if (needsReload) return;
    needsReload = true;
    phase = 'needs-reload';
    error = { stage: 'context', code: 'EXTENSION_CONTEXT_INVALIDATED',
      message: 'Il collegamento a PromptFit non è più valido. Ricarica la pagina ChatGPT.' };
    if (PF.__content && PF.__content.stop) PF.__content.stop();
    if (PF.storage && PF.storage.pause) PF.storage.pause();
    if (PF.widget) {
      if (PF.widget.closePopover) PF.widget.closePopover();
      if (PF.widget.hideFallbackBadge) PF.widget.hideFallbackBadge();
      if (PF.widget.showReloadNotice) PF.widget.showReloadNotice();
    }
    dispose();
  }

  function ensureContext() {
    if (needsReload) return false;
    if (!runtime || (!runtime.getManifest && !runtime.onMessage)) return true;
    try {
      if (!runtime.id) { invalidate(); return false; }
      if (runtime.getManifest) version = runtime.getManifest().version || BUILD;
      return true;
    } catch (err) {
      fail(err, 'runtime');
      return false;
    }
  }

  function fail(err, stage) {
    if (isContextError(err)) { invalidate(); return; }
    if (needsReload) return;
    phase = 'error';
    error = { stage, message: String(err && err.message || err).slice(0, 250) };
  }

  function snapshot() {
    ensureContext();
    const modules = {
      parameters: !!(PF.PARAMS || PF.ecologits), models: !!PF.models,
      estimator: !!(PF.estimator && PF.estimator.estimate),
      tokenizer: !!PF.tokenizer, format: !!PF.format,
      widget: !!PF.widget, storage: !!PF.storage,
      adapter: !!PF.chatgptAdapter,
    };
    const doc = root.document;
    return {
      version, hostname: root.location.hostname, phase, error, needsReload,
      ready: !!PF.__content && !needsReload, modules,
      implementation: {
        adapterBuild: PF.chatgptAdapter && PF.chatgptAdapter.build || null,
        activeAdapterBuild: PF.__content && PF.__content.adapter && PF.__content.adapter.build || null,
        contentBuild: PF.__content && PF.__content.build || null,
        widgetBuild: PF.widget && PF.widget.build || null,
        storageBuild: PF.storage && PF.storage.build || null,
        sameAdapter: !!PF.__content && PF.__content.adapter === PF.chatgptAdapter,
      },
      layout: PF.chatgptAdapter && PF.chatgptAdapter.inspectLayout ? PF.chatgptAdapter.inspectLayout(doc) : [],
      scheduling: PF.__content && PF.__content.inspectScheduling ? PF.__content.inspectScheduling() : null,
      modelSelection: PF.chatgptAdapter && PF.chatgptAdapter.getSelectedModel
        ? PF.chatgptAdapter.getSelectedModel(doc) : null,
      modelControls: PF.chatgptAdapter && PF.chatgptAdapter.inspectModelControls
        ? PF.chatgptAdapter.inspectModelControls(doc) : [],
      scan: { ...scan },
      page: {
        legacyTurns: doc.querySelectorAll('[data-testid^="conversation-turn-"]').length,
        virtualTurns: doc.querySelectorAll('[data-turn-key]').length,
        actionBars: doc.querySelectorAll('.turn-action-controls').length,
        widgets: doc.querySelectorAll('[data-promptfit]').length,
        ...(PF.widget && PF.widget.visibilitySummary ? PF.widget.visibilitySummary(doc) : {}),
      },
    };
  }

  PF.diagnostics = {
    build: BUILD, snapshot, fail, dispose, invalidate, ensureContext, isContextError,
    get needsReload() { return needsReload; },
    phase(value) { if (!needsReload) phase = value; },
    recordScan(value) {
      if (!needsReload) { scan = { ...scan, ...value, scannedAt: Date.now() }; error = null; phase = 'running'; }
    },
  };

  function dispose() {
    try {
      if (runtime && runtime.onMessage && runtime.onMessage.removeListener) runtime.onMessage.removeListener(onMessage);
    } catch (err) {
      if (!isContextError(err)) fail(err, 'dispose');
    }
    if (root.removeEventListener) root.removeEventListener('error', onError);
  }

  // Il listener esiste anche se un modulo successivo non si avvia.
  function onMessage(message, sender, reply) {
    const inspect = message && ['promptfit:inspect', `promptfit:inspect:${BUILD}`].includes(message.type);
    const rescan = message && ['promptfit:rescan', `promptfit:rescan:${BUILD}`].includes(message.type);
    if (!inspect && !rescan) return false;
    if (!ensureContext()) return false;
    try {
      if (!sender || sender.id !== runtime.id) return false;
      if (rescan && PF.__content) {
        try { PF.__content.scan(); } catch (err) { fail(err, 'scan'); }
      }
      reply(snapshot());
    } catch (err) {
      fail(err, 'messaging');
    }
    return false;
  }

  function onError(event) {
    if (extensionUrl && event.filename && event.filename.startsWith(extensionUrl))
      fail(event.error || event.message, 'startup');
  }
  if (ensureContext()) {
    try {
      if (runtime && runtime.getURL) extensionUrl = runtime.getURL('');
      if (runtime && runtime.onMessage) runtime.onMessage.addListener(onMessage);
      if (extensionUrl && root.addEventListener) root.addEventListener('error', onError);
    } catch (err) {
      fail(err, 'listener');
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
