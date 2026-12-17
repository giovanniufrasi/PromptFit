/**
 * PromptFit — content script: collega adapter, tokenizer, stimatore, UI e storage.
 *
 * Ciclo di vita di una risposta:
 *   1. il MutationObserver vede cambiare il DOM → scan() (frame con timer di riserva)
 *   2. finché il testo cambia o c'è il bottone "stop", la risposta è "in streaming":
 *      registriamo quando è apparso il primo testo (per misurare i token/s)
 *   3. quando il testo è fermo da STABLE_MS e non si sta generando → risposta completa:
 *      si calcola la stima (una volta sola, poi in cache) e si inseriscono le icone
 *   4. se React rimonta la barra e le icone spariscono, la scan successiva le rimette
 *      (ensureWidget è idempotente)
 *   5. se la barra non si trova per FALLBACK_AFTER_MS → badge flottante di riserva
 */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const BUILD = '1.2.2';
  if (PF.diagnostics && PF.diagnostics.ensureContext && !PF.diagnostics.ensureContext()) {
    if (PF.widget && PF.widget.showReloadNotice) PF.widget.showReloadNotice();
    return;
  }
  if (PF.__content && PF.__content.build === BUILD && PF.__content.adapter === PF.chatgptAdapter) return;
  if (PF.__content) {
    if (typeof PF.__content.stop === 'function') PF.__content.stop();
    else if (PF.__content.observer) PF.__content.observer.disconnect();
    delete PF.__content;
    PF.__contentStarted = false;
  }
  try {

    const CFG = Object.assign(
      { STABLE_MS: 600, RESCAN_MS: 700, FALLBACK_AFTER_MS: 5000, SAMPLES: 2000, DEBUG: false },
      root.PromptFitConfig || {}
    );
    const log = (...a) => { if (CFG.DEBUG) console.log('[PromptFit]', ...a); };

    // FORCE_ADAPTER serve solo alla pagina demo/ (aperta da file://, non da chatgpt.com)
    const adapter = (PF.adapters || []).find((a) =>
      CFG.FORCE_ADAPTER ? a.name === CFG.FORCE_ADAPTER : a.matches(root.location));
    if (!adapter) {
      if (PF.diagnostics) PF.diagnostics.phase('unsupported');
      return;
    }

    const turnState = new WeakMap();      // elemento turno → stato di streaming
    const tokenCache = new WeakMap();     // elemento turno → { text, tokens }
    const estimateCache = new Map();      // chiave stima → { est, meta }
    const cacheKeyByRecord = new Map();
    const responseModels = new Map();     // conversazione + risposta → identità acquisita
    const recordedIds = new Set();
    const recordedTimes = new Map();
    const savedKeys = new Set();
    // Risposte viste in streaming: se l'utente cambia chat prima della fine e poi torna,
    // la risposta completa viene comunque salvata (il content script resta attivo tra le chat).
    const streamedIds = new Set();
    let pendingSubmission = null;
    let newChatIntent = null;
    const submissionHistory = [];
    const modelDetection = { submissionIntents: 0, intentsWithModel: 0, responsesMatched: 0,
      lastSubmittedModel: null, lastBinding: null, navigationContinuations: 0, lastNavigation: null,
      newChatIntents: 0, lastSubmissionForNewChat: false, duplicateSubmissionEvents: 0 };
    let recordsQueued = 0;
    let scheduled = null;
    let stopped = false;
    let rescanTimer = null;
    const scanRuns = { frame: 0, timer: 0, resume: 0 };
    let lastScanTrigger = null;
    const now = () => (root.performance ? root.performance.now() : Date.now());
    const conversationKey = () => root.location.pathname || '';
    const modelKey = (id) => `${conversationKey()}|${id}`;
    const sourceRank = (info) => !info ? 0 : info.source === 'response' ? 3
      : info.source === 'selection-at-submit' ? 2 : 1;
    function selectedModel(source) {
      const info = adapter.getSelectedModel && adapter.getSelectedModel(document);
      return info && info.slug ? { ...info, source } : null;
    }
    function bindModel(id, info) {
      if (!info || !info.slug) return;
      const key = modelKey(id), previous = responseModels.get(key);
      const tools = PF.models;
      // "gpt-6" nella risposta conferma "gpt-6-luna" scelto all'invio: si tiene il più preciso.
      if (previous && info.source === 'response' && tools && tools.refines && tools.refines(previous.slug, info.slug)) {
        responseModels.set(key, { ...previous, responseSlug: info.slug });
        return;
      }
      if (!previous || sourceRank(info) >= sourceRank(previous)) responseModels.set(key, { ...info });
    }

    const normalizePrompt = (text) => String(text || '').replace(/\s+/g, ' ').trim();
    const stableUserId = (turn) => turn.role === 'user' && adapter.getUserMessageId
      ? adapter.getUserMessageId(turn.el) : null;
    function turnKey(turn) {
      const id = stableUserId(turn) || adapter.getMessageId(turn.el);
      // I ruoli distinguono anche i due messaggi che condividono una chiave esterna.
      return id ? `${turn.role}:message:${id}` : turn.exchangeId
        ? `${turn.role}:exchange:${turn.exchangeId}` : turn.el;
    }
    function updateSubmissionSummary(value) {
      if (!pendingSubmission) return;
      const index = submissionHistory.findIndex((item) => item.id === pendingSubmission.id);
      if (index >= 0) submissionHistory[index] = { ...submissionHistory[index], ...value };
    }
    function submissionState(value) {
      modelDetection.lastBinding = value;
      updateSubmissionSummary({ state: value });
    }
    function noteSubmission(text, origin = 'direct', event = null) {
      const prompt = normalizePrompt(text);
      if (!prompt) return;
      // Lo stesso invio può produrre keydown, un click attivato da tastiera o
      // dallo script della pagina e infine submit. Conserva
      // la prima selezione, la fotografia dei messaggi e l'intenzione Nuova chat.
      const repeatedSubmit = origin === 'submit' && pendingSubmission
        && ['keydown', 'click'].includes(pendingSubmission.origin);
      const keyboardClick = origin === 'click' && pendingSubmission && pendingSubmission.origin === 'keydown'
        && event && (event.isTrusted === false || event.detail === 0);
      if ((repeatedSubmit || keyboardClick) && pendingSubmission.prompt === prompt
        && Date.now() - pendingSubmission.createdAt < 1000) {
        modelDetection.duplicateSubmissionEvents++;
        const summary = submissionHistory.find((item) => item.id === pendingSubmission.id);
        if (summary) updateSubmissionSummary({ eventCount: summary.eventCount + 1 });
        return;
      }
      updateSubmissionSummary({ state: 'superseded' });
      const previousTurns = adapter.listTurns(document);
      const model = selectedModel('selection-at-submit');
      const createsConversation = !!newChatIntent && newChatIntent.expires >= Date.now();
      newChatIntent = null;
      pendingSubmission = {
        prompt, path: root.location.pathname || '', expires: Date.now() + 10 * 60 * 1000,
        previousTurns: new Set(previousTurns.map(turnKey)),
        userKey: null, userEl: null, userStableId: null, responseKey: null, responseEl: null, model,
        createsConversation, createdAt: Date.now(), origin,
        id: modelDetection.submissionIntents + 1,
      };
      modelDetection.submissionIntents++;
      submissionHistory.push({ id: pendingSubmission.id, origin, modelAtSubmit: model && model.slug || null,
        forNewChat: createsConversation, state: 'awaiting-user', eventCount: 1,
        latestUserIsNew: null, latestUserMatchesPrompt: null, responseMatched: false });
      if (submissionHistory.length > 4) submissionHistory.shift();
      if (model) modelDetection.intentsWithModel++;
      modelDetection.lastSubmittedModel = model && model.slug || null;
      modelDetection.lastBinding = 'awaiting-user';
      modelDetection.lastNavigation = null;
      modelDetection.lastSubmissionForNewChat = createsConversation;
    }
    function routeIdentity(path) {
      const normalized = String(path || '/').replace(/\/+$/, '') || '/';
      const match = /(?:^|\/)c\/([^/]+)(?:\/|$)/.exec(normalized);
      const id = match ? match[1] : null;
      return { normalized, id, kind: id ? 'conversation'
        : /^\/(?:new)?$/.test(normalized) ? 'new-chat' : 'other' };
    }
    function isSubmittedUser(turn) {
      if (!pendingSubmission || !pendingSubmission.userKey) return false;
      const stable = stableUserId(turn);
      if (stable && pendingSubmission.userStableId) return stable === pendingSubmission.userStableId;
      return turnKey(turn) === pendingSubmission.userKey || turn.el === pendingSubmission.userEl;
    }
    function matchedRequestAnchor(turns, texts) {
      if (!pendingSubmission) return null;
      for (let i = 0; i < turns.length; i++) {
        const turn = turns[i];
        if (turn.role === 'user' && isSubmittedUser(turn)
          && normalizePrompt(texts[i]) === pendingSubmission.prompt) return 'matched-user';
        if (turn.role === 'assistant' && pendingSubmission.responseKey
          && (turnKey(turn) === pendingSubmission.responseKey || turn.el === pendingSubmission.responseEl)) return 'matched-response';
      }
      return null;
    }
    function reconcileSubmissionNavigation(turns, texts) {
      if (!pendingSubmission) return;
      if (pendingSubmission.expires < Date.now()) {
        submissionState('expired'); pendingSubmission = null;
        return;
      }
      const currentPath = conversationKey();
      if (pendingSubmission.path === currentPath) return;
      const from = routeIdentity(pendingSubmission.path), to = routeIdentity(currentPath);
      const sameConversation = from.normalized === to.normalized
        || (from.id !== null && from.id === to.id);
      const anchor = matchedRequestAnchor(turns, texts);
      const sameRequest = to.id !== null && anchor !== null;
      // Un invio dal compositore può creare il primo ID della chat anche quando
      // React mostra ancora messaggi della vista precedente. La nuova domanda
      // deve comunque essere verificata rispetto alla fotografia presa all'invio.
      const createdConversation = to.id !== null && (from.id === null || pendingSubmission.createsConversation);
      const creatingConversation = pendingSubmission.createsConversation && to.id === null;
      const decision = sameConversation ? 'same-conversation'
        : createdConversation ? 'created-conversation'
        : sameRequest ? 'same-request'
        : creatingConversation ? 'creating-conversation' : 'cancelled-navigation';
      modelDetection.lastNavigation = { fromKind: from.kind, toKind: to.kind,
        previousTurns: pendingSubmission.previousTurns.size, decision,
        evidence: pendingSubmission.createsConversation ? 'explicit-new-chat'
          : anchor || (createdConversation ? 'unassigned-route' : sameConversation ? 'same-route' : 'different-conversation-id') };
      updateSubmissionSummary({ navigationDecision: decision, navigationEvidence: modelDetection.lastNavigation.evidence });
      if (sameConversation || createdConversation || creatingConversation || sameRequest) {
        pendingSubmission.path = currentPath;
        if ((createdConversation || sameRequest) && !sameConversation) pendingSubmission.createsConversation = false;
        modelDetection.navigationContinuations++;
      } else {
        submissionState('cancelled-navigation'); pendingSubmission = null;
      }
    }
    function cancelForHistoryNavigation() {
      newChatIntent = null;
      if (pendingSubmission) {
        submissionState('cancelled-navigation'); pendingSubmission = null;
      }
      scheduleScan();
    }
    function noteNavigation(navigation) {
      if (navigation.kind === 'new-chat') {
        // La richiesta precedente appartiene alla vecchia chat. Soltanto un invio
        // successivo può consumare questa intenzione e creare una conversazione.
        updateSubmissionSummary({ state: 'cancelled-new-chat' }); pendingSubmission = null;
        newChatIntent = { expires: Date.now() + 10 * 60 * 1000 };
        modelDetection.newChatIntents++;
        modelDetection.lastBinding = 'new-chat-requested';
      } else if (navigation.path) {
        newChatIntent = null;
        const from = routeIdentity(pendingSubmission ? pendingSubmission.path : conversationKey());
        const to = routeIdentity(navigation.path);
        if (pendingSubmission && from.normalized !== to.normalized && !(from.id && from.id === to.id)) {
          modelDetection.lastNavigation = { fromKind: from.kind, toKind: to.kind,
            previousTurns: pendingSubmission.previousTurns.size, decision: 'cancelled-navigation', evidence: 'navigation-control' };
          updateSubmissionSummary({ navigationDecision: 'cancelled-navigation', navigationEvidence: 'navigation-control' });
          submissionState('cancelled-navigation'); pendingSubmission = null;
        }
      }
      scheduleScan();
    }
    function editorText(editor) {
      if (!editor) return '';
      if (typeof editor.value === 'string') return editor.value;
      // textContent concatena i paragrafi di un contenteditable senza spazi.
      if (typeof editor.innerText === 'string') return editor.innerText;
      if (!editor.cloneNode) return editor.textContent || '';
      const copy = editor.cloneNode(true);
      copy.querySelectorAll('br').forEach((node) => node.replaceWith('\n'));
      copy.querySelectorAll('p, div, li').forEach((node) => node.appendChild(document.createTextNode('\n')));
      return copy.textContent || '';
    }
    function onSubmissionIntent(event) {
      if (PF.diagnostics && PF.diagnostics.ensureContext && !PF.diagnostics.ensureContext()) return;
      const target = event.target && (event.target.closest ? event.target : event.target.parentElement);
      if (!target) return;
      if (event.type === 'click' && adapter.getNavigationIntent) {
        const navigation = adapter.getNavigationIntent(target);
        if (navigation) { noteNavigation(navigation); return; }
      }
      if (event.type === 'keydown') {
        if (event.key !== 'Enter' || event.shiftKey || event.altKey || event.isComposing) return;
        const editor = target.closest('textarea, [contenteditable="true"]');
        if (editor) noteSubmission(editorText(editor), 'keydown');
        return;
      }
      const send = event.type === 'click' && target.closest(
        'button[data-testid="send-button"], button[data-testid="composer-submit-button"], '
        + 'button[aria-label="Send prompt"], button[aria-label="Send message"], '
        + 'button[aria-label="Invia"], button[aria-label="Invia prompt"], button[aria-label="Invia messaggio"]');
      if (event.type !== 'submit' && !send) return;
      const scope = target.closest('form') || document;
      const editor = scope.querySelector('#prompt-textarea, textarea, [contenteditable="true"]');
      if (editor) noteSubmission(editorText(editor), event.type, event);
    }

    function tokensOf(el, text) {
      const c = tokenCache.get(el);
      if (c && c.text === text) return c.tokens;
      const tokens = PF.tokenizer.countTokens(text);
      tokenCache.set(el, { text, tokens });
      return tokens;
    }

    function cancelScheduled(job) {
      if (job.timer !== null) clearTimeout(job.timer);
      if (job.frame !== null && typeof root.cancelAnimationFrame === 'function') root.cancelAnimationFrame(job.frame);
      job.timer = null; job.frame = null;
    }
    function runScheduled(job, trigger) {
      // Un callback vecchio può arrivare dopo il timer o dopo una ripresa.
      // Deve ignorare anche un eventuale nuovo lavoro già in coda.
      if (stopped || scheduled !== job) return;
      scheduled = null;
      cancelScheduled(job);
      scanRuns[trigger]++; lastScanTrigger = trigger;
      try { scan(); } catch (e) {
        if (PF.diagnostics) PF.diagnostics.fail(e, 'scan');
        console.warn('[PromptFit] scan fallita', e);
      }
    }
    function scheduleScan() {
      if (scheduled || stopped) return;
      const job = { frame: null, timer: null, createdAt: now() };
      scheduled = job;
      // requestAnimationFrame può essere sospeso nelle schede in secondo piano.
      // Anche i timer possono essere ritardati dal browser: la ripresa della
      // pagina attiva inoltre una scansione senza attendere il vecchio frame.
      job.timer = setTimeout(() => runScheduled(job, 'timer'), 250);
      if (typeof root.requestAnimationFrame === 'function' && document.visibilityState !== 'hidden') {
        job.frame = root.requestAnimationFrame(() => runScheduled(job, 'frame'));
      }
    }
    function resumeScan() {
      if (stopped || document.visibilityState === 'hidden') return;
      if (!scheduled) scheduled = { frame: null, timer: null, createdAt: now() };
      runScheduled(scheduled, 'resume');
    }
    function inspectScheduling() {
      return { visibility: document.visibilityState || null, pending: !!scheduled,
        pendingForMs: scheduled ? Math.max(0, Math.round(now() - scheduled.createdAt)) : 0,
        waitingForFrame: !!scheduled && scheduled.frame !== null,
        rescanPending: rescanTimer !== null, lastTrigger: lastScanTrigger, runs: { ...scanRuns } };
    }

    function scan() {
      if (stopped) return;
      if (PF.diagnostics && PF.diagnostics.ensureContext && !PF.diagnostics.ensureContext()) return;
      const t = now();
      const generating = adapter.isGenerating(document);
      const turns = adapter.listTurns(document);
      const texts = turns.map((x) => adapter.getText(x.el));
      reconcileSubmissionNavigation(turns, texts);
      let needRescan = false;
      let fallbackCandidate = null;
      let anyBarFound = false;

      // token di ogni turno + somme progressive per la cronologia
      const toks = turns.map((x, i) => tokensOf(x.el, texts[i]));
      const lastAssistantIdx = turns.map((x) => x.role).lastIndexOf('assistant');
      const lastUserIdx = turns.map((x) => x.role).lastIndexOf('user');

      let historyBefore = 0; // token di tutti i turni prima dell'ultimo messaggio utente
      let lastUserTokens = 0;
      let precedingUserKey = null;
      for (let i = 0; i < turns.length; i++) {
        const { el, role } = turns[i];
        const key = turnKey(turns[i]);
        if (role === 'user') {
          precedingUserKey = key;
          if (pendingSubmission && i === lastUserIdx) updateSubmissionSummary({
            latestUserIsNew: !pendingSubmission.previousTurns.has(key),
            latestUserMatchesPrompt: normalizePrompt(texts[i]) === pendingSubmission.prompt,
            latestUserMatchesIdentity: !pendingSubmission.userKey || isSubmittedUser(turns[i]),
          });
          if (pendingSubmission && i === lastUserIdx && !pendingSubmission.previousTurns.has(key)
            && normalizePrompt(texts[i]) === pendingSubmission.prompt
            && (!pendingSubmission.userKey || isSubmittedUser(turns[i]))) {
            pendingSubmission.userKey = key;
            pendingSubmission.userEl = el;
            pendingSubmission.userStableId = stableUserId(turns[i]) || pendingSubmission.userStableId;
            updateSubmissionSummary({ userIdentityBound: true });
            submissionState('user-matched');
          }
          historyBefore += lastUserTokens; // il messaggio utente precedente entra nella cronologia
          lastUserTokens = toks[i];
          continue;
        }

        // ----- turno dell'assistente -----
        const text = texts[i];
        let st = turnState.get(el);
        const identity = `${conversationKey()}|${adapter.getMessageId(el) || turns[i].exchangeId || ''}`;
        if (!st || st.identity !== identity) {
          st = { lastText: null, lastChange: t, firstSeen: null, firstTokens: 0,
                 sawStreaming: generating && i === lastAssistantIdx && i > lastUserIdx, barMissingSince: null,
                 identity, model: null, awaitingCreation: false };
          turnState.set(el, st);
        }
        if (text !== st.lastText) {
          if (st.firstSeen == null && text.length > 0) { st.firstSeen = t; st.firstTokens = toks[i]; }
          st.lastText = text;
          st.lastChange = t;
        }
        const stillGenerating = generating && i === lastAssistantIdx && i > lastUserIdx;
        if (stillGenerating) st.sawStreaming = true;
        const streamedId = adapter.getMessageId(el) ? st.identity : null;
        if (st.sawStreaming && streamedId) streamedIds.add(streamedId);
        const streamedEarlier = !!streamedId && streamedIds.has(streamedId);
        // Nel layout legacy e in alcune varianti virtualizzate domanda e risposta
        // hanno chiavi diverse. La risposta deve seguire la nuova domanda verificata
        // e non essere già presente al momento dell'invio.
        if (pendingSubmission && !pendingSubmission.responseKey && pendingSubmission.userKey
          && precedingUserKey === pendingSubmission.userKey && !pendingSubmission.previousTurns.has(key)) {
          pendingSubmission.responseKey = key; pendingSubmission.responseEl = el;
          modelDetection.responsesMatched++;
          updateSubmissionSummary({ responseMatched: true });
        }
        const requestedHere = !!pendingSubmission && (pendingSubmission.responseKey === key
          || pendingSubmission.responseEl === el);
        const awaitingConversationId = requestedHere && pendingSubmission.createsConversation;
        if (requestedHere) st.awaitingCreation = !!awaitingConversationId;
        if (awaitingConversationId) needRescan = true;
        if (requestedHere) submissionState(awaitingConversationId ? 'awaiting-conversation-id'
          : pendingSubmission.model ? 'response-matched' : 'response-matched-without-model');
        if (requestedHere && pendingSubmission.model) st.model = { ...pendingSubmission.model };
        if (stillGenerating && !st.model) st.model = selectedModel('selection-at-start');
        const complete = text.length > 0 && !stillGenerating && t - st.lastChange >= CFG.STABLE_MS;

        if (complete) {
          const entry = getEstimate(turns[i], text, toks[i], lastUserTokens, historyBefore, st);
          const recordScope = modelKey(entry.meta.recordId);
          const savedKey = `${recordScope}|${entry.meta.key}`;
          const bar = turns[i].actionBar || adapter.getActionBar(el);
          if (bar) {
            anyBarFound = true;
            st.barMissingSince = null;
            if (PF.widget.ensureWidget(bar, entry.est, entry.meta)) log('icone inserite', entry.meta.key);
          } else {
            if (st.barMissingSince == null) st.barMissingSince = t;
            if (t - st.barMissingSince >= CFG.FALLBACK_AFTER_MS) fallbackCandidate = entry;
            else needRescan = true;
          }
          if (!st.awaitingCreation && (st.sawStreaming || streamedEarlier || requestedHere || recordedIds.has(recordScope)) && !savedKeys.has(savedKey)) {
            savedKeys.add(savedKey);
            recordedIds.add(recordScope);
            if (!recordedTimes.has(recordScope)) recordedTimes.set(recordScope, Date.now());
            PF.storage.save(PF.storage.toRecord({
              id: entry.meta.recordId, site: adapter.name, modelSlug: entry.meta.modelSlug,
              est: entry.est, thinkingSeconds: entry.meta.thinkingSeconds, tokensExact: entry.meta.tokensExact,
              modelLabel: entry.meta.modelLabel, modelSource: entry.meta.modelSource,
              modelMode: entry.meta.modelMode, modelEffort: entry.meta.modelEffort,
              conversationKey: conversationKey(), ts: recordedTimes.get(recordScope),
            }));
            recordsQueued++;
            if (requestedHere) {
              updateSubmissionSummary({ state: 'record-queued', modelSource: entry.meta.modelSource });
              pendingSubmission = null;
            }
          }
        } else {
          needRescan = true;
        }
        // dopo una risposta, la cronologia include domanda + risposta
        historyBefore += lastUserTokens + toks[i];
        lastUserTokens = 0;
      }

      if (fallbackCandidate && !anyBarFound) PF.widget.showFallbackBadge(fallbackCandidate.est, fallbackCandidate.meta);
      else if (anyBarFound) PF.widget.hideFallbackBadge();

      if (PF.diagnostics) PF.diagnostics.recordScan({
        turns: turns.length, responses: turns.filter((turn) => turn.role === 'assistant').length,
        generating, recordsQueued, awaitingSubmittedResponse: !!pendingSubmission,
        modelDetection: { ...modelDetection, recentSubmissions: submissionHistory.map((item) => ({ ...item })),
          newChatPending: !!newChatIntent && newChatIntent.expires >= Date.now(), pending: pendingSubmission ? {
          hasModel: !!pendingSubmission.model, userMatched: !!pendingSubmission.userKey,
          responseMatched: !!pendingSubmission.responseKey, awaitingConversationId: !!pendingSubmission.createsConversation,
        } : null },
      });

      if (needRescan && !rescanTimer) {
        rescanTimer = setTimeout(() => { rescanTimer = null; scheduleScan(); }, CFG.RESCAN_MS);
      }
    }

    function getEstimate(turn, text, outTokens, userTokens, historyTokens, st) {
      const msgId = adapter.getMessageId(turn.el);
      const recordId = msgId || (turn.exchangeId ? turn.exchangeId + ':assistant'
        : 'h' + PF.estimator.hashSeed(text).toString(36));
      const explicit = adapter.getResponseModel ? adapter.getResponseModel(turn.el)
        : (() => { const slug = adapter.getModelSlug(turn.el, document); return slug ? { slug, label: slug, source: 'response' } : null; })();
      bindModel(recordId, st.model);
      bindModel(recordId, explicit);
      const model = responseModels.get(modelKey(recordId)) || null;
      const modelSlug = model && model.slug || null;
      const thinking = adapter.getThinking(turn.el);
      let observedTps = null;
      if (st.sawStreaming && st.firstSeen != null) {
        const secs = (st.lastChange - st.firstSeen) / 1000;
        const streamed = outTokens - st.firstTokens;
        if (secs >= 1 && streamed >= 20) observedTps = streamed / secs;
      }
      const features = {
        id: recordId, provider: 'openai', modelSlug,
        visibleOutputTokens: outTokens, userPromptTokens: userTokens, historyTokens,
        thinkingSeconds: thinking.seconds, thinkingDetected: thinking.detected, observedTps,
      };
      const signature = JSON.stringify([conversationKey(), features, model, !!turn.contextIncomplete,
        PF.PARAMS && PF.PARAMS.version, PF.estimator.METHOD || null, CFG.SAMPLES]);
      const fingerprint = PF.estimator.hashSeed ? PF.estimator.hashSeed(signature).toString(36) : signature;
      const key = `${recordId}:${outTokens}:${fingerprint}`;
      const cacheId = modelKey(recordId);
      const hit = estimateCache.get(key);
      if (hit) return hit;
      const est = PF.estimator.estimate(features, { samples: CFG.SAMPLES });
      if (turn.contextIncomplete) est.assumptions.push(
        'Alcuni messaggi della pagina non sono stati riconosciuti: il contesto visibile può essere incompleto.');
      const meta = { key, recordId, modelSlug, modelLabel: model && model.label || null,
        modelSource: model && model.source || 'unknown', modelMode: model && model.mode || null,
        modelEffort: model && model.effort || null,
        thinkingSeconds: thinking.seconds, tokensExact: PF.tokenizer.isExact(), features };
      const entry = { est, meta };
      const previousKey = cacheKeyByRecord.get(cacheId);
      if (previousKey) estimateCache.delete(previousKey);
      cacheKeyByRecord.set(cacheId, key);
      estimateCache.set(key, entry);
      log('stima', key, features, est.energyWh);
      return entry;
    }

    const observer = new MutationObserver(scheduleScan);
    document.querySelectorAll('[data-promptfit]').forEach((node) => {
      if (node.getAttribute('data-pf-build') !== BUILD || node.closest('[class~="group/user-message"]')) node.remove();
    });
    observer.observe(document.body, {
      childList: true, subtree: true, characterData: true, attributes: true,
      attributeFilter: ['class', 'data-testid', 'data-message-author-role', 'data-turn-key',
        'data-content-search-turn-key', 'data-talvt-turn-state', 'data-message-model-slug',
        'data-model-slug', 'aria-label', 'aria-checked', 'aria-hidden', 'hidden', 'style', 'title'],
    });
    // Tema di ChatGPT (classe dark/light su <html>, fuori da body): cambiato il tema, le icone si ridisegnano.
    const themeObserver = new MutationObserver(scheduleScan);
    if (document.documentElement) themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
    if (document.addEventListener) for (const type of ['keydown', 'click', 'submit']) {
      document.addEventListener(type, onSubmissionIntent, true);
    }
    if (root.addEventListener) root.addEventListener('popstate', cancelForHistoryNavigation);
    if (document.addEventListener) document.addEventListener('scroll', scheduleScan, { capture: true, passive: true });
    if (root.addEventListener) root.addEventListener('resize', scheduleScan);
    if (document.addEventListener) document.addEventListener('visibilitychange', resumeScan);
    // Lingua cambiata dal popup (o caricata dopo l'avvio): le icone si ridisegnano nella nuova lingua.
    if (PF.i18n && typeof PF.i18n.onChange === 'function') PF.i18n.onChange(scheduleScan);
    if (root.addEventListener) for (const type of ['focus', 'pageshow']) root.addEventListener(type, resumeScan);
    scheduleScan();

    const stopResetListener = PF.storage && PF.storage.onReset ? PF.storage.onReset(() => {
      recordedIds.clear(); recordedTimes.clear(); savedKeys.clear(); streamedIds.clear(); pendingSubmission = null; newChatIntent = null;
      submissionHistory.length = 0;
      recordsQueued = 0;
      for (const turn of adapter.listTurns(document)) {
        const state = turnState.get(turn.el);
        if (state) state.sawStreaming = false;
      }
    }) : null;

    // per i test e il debug dalla console dell'estensione
    const controller = {
      build: BUILD, scan, scheduleScan, inspectScheduling, observer, config: CFG, adapter, noteSubmission,
      stop() {
        stopped = true;
        if (scheduled) { cancelScheduled(scheduled); scheduled = null; }
        if (stopResetListener) stopResetListener();
        observer.disconnect();
        themeObserver.disconnect();
        if (rescanTimer) clearTimeout(rescanTimer);
        if (document.removeEventListener) for (const type of ['keydown', 'click', 'submit']) {
          document.removeEventListener(type, onSubmissionIntent, true);
        }
        if (root.removeEventListener) root.removeEventListener('popstate', cancelForHistoryNavigation);
        if (document.removeEventListener) document.removeEventListener('scroll', scheduleScan, true);
        if (root.removeEventListener) root.removeEventListener('resize', scheduleScan);
        if (document.removeEventListener) document.removeEventListener('visibilitychange', resumeScan);
        if (root.removeEventListener) for (const type of ['focus', 'pageshow']) root.removeEventListener(type, resumeScan);
        if (PF.__content === controller) { delete PF.__content; PF.__contentStarted = false; }
      },
    };
    PF.__content = controller;
    PF.__contentStarted = true;
    // Ripristina soltanto associazioni acquisite dalla 0.1.8: i vecchi record
    // potevano contenere il selettore globale attribuito alle risposte storiche.
    if (PF.storage && PF.storage.loadAll) PF.storage.loadAll().then((records) => {
      if (stopped) return;
      for (const record of records) {
        if (record.conversationKey !== conversationKey()) continue;
        if (PF.estimator.METHOD && record.methodId === PF.estimator.METHOD.id) {
          recordedIds.add(modelKey(record.id));
          if (typeof record.ts === 'number') recordedTimes.set(modelKey(record.id), record.ts);
        }
        if (!['response', 'selection-at-submit', 'selection-at-start'].includes(record.modelSource)) continue;
        bindModel(record.id, { slug: record.modelSlug, label: record.modelLabel || record.modelSlug,
          source: record.modelSource, mode: record.modelMode || null, effort: record.modelEffort || null });
      }
      scheduleScan();
    }).catch((err) => log('identità precedenti non disponibili', err));
    if (PF.diagnostics) PF.diagnostics.phase('ready');
    log('avviato su', adapter.name);
  } catch (e) {
    PF.__contentStarted = false;
    if (PF.diagnostics) PF.diagnostics.fail(e, 'startup');
    console.warn('[PromptFit] avvio fallito', e);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
