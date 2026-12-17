/**
 * PromptFit — adapter per chatgpt.com.
 *
 * ⚠️ TUTTI I SELETTORI SONO QUI, IN `SELECTORS`. Vanno verificati sul sito vero con DevTools
 * (tasto destro sul bottone "Copia" → Ispeziona), possibilmente con un account dell'università.
 * Ogni voce è una lista: si prova il primo selettore, poi il successivo (fallback).
 * Quando ChatGPT cambia HTML, si aggiorna solo questo oggetto.
 *
 * Interfaccia comune a tutti gli adapter (un futuro adapter per claude.ai implementa la stessa):
 *   name, matches(location), isGenerating(doc), listTurns(doc), getText(turnEl),
 *   getActionBar(turnEl), getMessageId(turnEl), getModelSlug(turnEl, doc), getThinking(turnEl)
 *   getSelectedModel(doc), getResponseModel(turnEl), getNavigationIntent(target), getUserMessageId(turnEl)
 */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const barsByTurn = new WeakMap();
  const rolesByTurn = new WeakMap();

  const SELECTORS = {
    // contenitore di un "turno" (un messaggio utente o una risposta completa)
    turn: ['article[data-testid^="conversation-turn-"]', '[data-testid^="conversation-turn-"]'],
    // Interfaccia virtualizzata osservata nel browser dell'utente (15 novembre 2026).
    // Si usano attributi e classi semantiche, mai il suffisso generato di actionRow.
    virtualTurn: ['[data-turn-key]', '[data-content-search-turn-key]'],
    virtualMessage: ['[data-talvt-turn-state]'],
    userMessage: ['[class~="group/user-message"]'],
    userIdentity: ['[data-chatgpt-search-message-ids]'],
    // dentro il turno: il singolo messaggio con il ruolo
    message: ['[data-message-author-role]'],
    // testo renderizzato della risposta
    content: ['.markdown', '[data-message-content]', '.whitespace-pre-wrap'],
    // un bottone sicuramente presente nella barra azioni: il suo genitore È la barra
    actionBarAnchor: [
      '[data-testid="copy-turn-action-button"]',
      'button[aria-label="Copy"]',
      'button[aria-label="Copia"]',
    ],
    actionBar: ['.turn-action-controls'],
    // presente solo mentre il modello sta generando
    stopButton: ['[data-testid="stop-button"]', '[data-testid="composer-stop-button"]',
      'button[aria-label="Stop streaming"]', 'button[aria-label="Stop generating"]',
      'button[aria-label="Interrompi"]', 'button[aria-label="Interrompi la generazione"]'],
    // selettore del modello in alto (fallback se il messaggio non ha lo slug)
    modelSwitcher: ['[data-testid="model-switcher-dropdown-button"]',
      'button[data-testid*="model-switcher"]', 'button[data-testid*="model-selector"]',
      'button[aria-label*="modello" i]', 'button[aria-label*="model" i]',
      '[role="combobox"][aria-label*="model" i]', '[role="combobox"][aria-label*="modello" i]'],
    navigationControl: ['a[href]', 'button', '[role="button"]',
      '[data-testid="create-new-chat-button"]', '[data-testid="new-chat-button"]'],
  };

  // "Ragionato per 23s", "Thought for 1m 5s", "Pensato per qualche secondo", ...
  // Etichetta "Ragionato per 12s" nelle lingue dell'interfaccia di ChatGPT supportate dall'estensione.
  const THINKING_TRIGGER = new RegExp('(?<!\\p{L})(?:thought|reasoned|ragionato|pensato|riflettuto'
    + '|pensó|pensado|razonó|razonado|reflexionó|réfléchi|réflexion|raisonné|nachgedacht|überlegt'
    + '|pensou|raciocinou|refletiu)(?!\\p{L})(?:\\s+(?:for|per|durante|pendant|durant|für|por))?', 'iu');

  const modelTools = () => PF.models || (typeof require !== 'undefined' ? require('../estimator/models.js') : null);
  const MODEL_EXCLUDED = '[data-promptfit], [data-promptfit-popover], [data-promptfit-badge], '
    + '.markdown, pre, code, nav, aside, article, [role="navigation"], [role="menu"], [role="listbox"], '
    + '[role^="menuitem"], [role="option"], [data-testid*="sidebar"], a[href*="/c/"], '
    + '[data-message-author-role], [data-talvt-turn-state], [data-turn-key], [data-content-search-turn-key], '
    + '[data-testid^="conversation-turn-"], [class~="group/user-message"]';

  function controlVisible(el) {
    const win = el.ownerDocument && el.ownerDocument.defaultView;
    for (let node = el; node && node.nodeType === 1; node = node.parentElement) {
      if (node.hidden || node.getAttribute('aria-hidden') === 'true') return false;
      if (win && win.getComputedStyle) {
        const style = win.getComputedStyle(node);
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
      }
    }
    return true;
  }

  function modelFromControl(el, strict, allowAuto) {
    const parser = modelTools();
    if (!parser || !parser.parseModelLabel || el.closest(MODEL_EXCLUDED)) return null;
    // Il testo del controllo è preferito: aria-label può contenere solo "Cambia modello".
    const values = [el.textContent, el.getAttribute('aria-label'), el.getAttribute('title'), el.getAttribute('data-model-slug')];
    for (const value of values) {
      const parsed = parser.parseModelLabel(value, { strict, allowAuto });
      if (parsed && controlVisible(el)) return { ...parsed, source: 'selector' };
    }
    return null;
  }

  /**
   * Il pulsante può contenere solo "GPT-6" mentre famiglia e livello ("Luna Light")
   * stanno in elementi vicini: si guarda il testo breve dei contenitori immediati,
   * accettandolo solo se precisa la stessa versione.
   */
  function refineFromContext(el, info) {
    const parser = modelTools();
    if (!parser || !parser.refines || !info || !info.slug) return null;
    let node = el.parentElement;
    for (let depth = 0; node && depth < 3; depth++, node = node.parentElement) {
      if (node.closest(MODEL_EXCLUDED)) break;
      const text = (node.textContent || '').trim();
      if (!text || text.length > 80) break;
      const parsed = parser.parseModelLabel(text);
      if (parsed && parser.refines(parsed.slug, info.slug))
        return { ...parsed, effort: parsed.effort || info.effort || null, source: 'selector' };
    }
    return null;
  }

  function q(rootEl, list) {
    for (const s of list) { const el = rootEl.querySelector(s); if (el) return el; }
    return null;
  }
  function qa(rootEl, list) {
    for (const s of list) { const els = rootEl.querySelectorAll(s); if (els.length) return Array.from(els); }
    return [];
  }

  function messages(el) {
    return el.matches(SELECTORS.message.join(',')) ? [el] : qa(el, SELECTORS.message);
  }

  function insideUserMessage(el) {
    return !!el.closest(SELECTORS.userMessage.join(','));
  }

  function exchangeId(el) {
    const container = el.closest('[data-turn-key]') || el.closest('[data-content-search-turn-key]');
    return container && (container.getAttribute('data-turn-key') || container.getAttribute('data-content-search-turn-key')) || null;
  }

  function outermost(elements) {
    const selected = new Set(elements);
    return elements.filter((el) => {
      for (let p = el.parentElement; p; p = p.parentElement) if (selected.has(p)) return false;
      return true;
    });
  }

  function renderedRect(el) {
    if (!el || typeof el.getBoundingClientRect !== 'function') return null;
    const rect = el.getBoundingClientRect();
    if (!(rect.width > 0 && rect.height > 0)) return null;
    if (typeof el.checkVisibility === 'function'
      && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, contentVisibilityAuto: true })) return null;
    return rect;
  }

  function layoutRank(el) {
    const rect = renderedRect(el);
    if (!rect) return 0;
    const win = el.ownerDocument && el.ownerDocument.defaultView || root;
    return rect.bottom > 0 && rect.right > 0 && rect.top < (win.innerHeight || 768)
      && rect.left < (win.innerWidth || 1024) ? 2 : 1;
  }

  function preferLayout(elements) {
    return elements.map((el, index) => ({ el, index, rank: layoutRank(el) }))
      .sort((a, b) => b.rank - a.rank || a.index - b.index).map((item) => item.el);
  }

  function hasRenderedContent(el) {
    if (renderedRect(el)) return true;
    if (!el || !el.querySelectorAll) return false;
    // Alcuni wrapper hanno display:contents: basta che il messaggio o un suo
    // controllo sia renderizzato. Le copie inattive hanno rettangoli tutti nulli.
    const anchors = [...SELECTORS.actionBar, ...SELECTORS.actionBarAnchor,
      ...SELECTORS.userMessage, ...SELECTORS.content];
    return Array.from(el.querySelectorAll(anchors.join(','))).some((node) => !!renderedRect(node));
  }

  function controlKind(label) {
    const value = String(label || '').toLowerCase().replace(/[_-]+/g, ' ');
    if (/good response|bad response|thumb|mi piace|non mi piace|risposta (?:non )?utile|risposta positiva|risposta negativa|^(?:like|dislike)$/.test(value)) return 'feedback';
    if (/read aloud|leggi.{0,20}alta voce|ascolta|listen|riproduci.{0,20}risposta/.test(value)) return 'read';
    if (/edit message|edit prompt|modifica (?:il )?messaggio|modifica (?:il )?prompt/.test(value)) return 'edit';
    if (/copy|copia/.test(value)) return 'copy';
    return 'unknown';
  }

  // Funzione pura: i test possono verificare i segnali reali senza simulare il DOM.
  function inferRole(evidence) {
    if (evidence.explicitRole === 'assistant' || evidence.explicitRole === 'user') return evidence.explicitRole;
    const actions = evidence.actions || [];
    const response = actions.some((action) => action === 'feedback' || action === 'read');
    const user = actions.includes('edit');
    if (response && user) return null;
    if (response) return 'assistant';
    if (user) return 'user';
    const computed = evidence.computedJustify;
    if (computed === 'flex-start' || computed === 'start') return 'assistant';
    if (computed === 'flex-end' || computed === 'end') return 'user';
    const classes = String(evidence.classes || '').split(/\s+/)
      .map((value) => value.split(':').pop().replace(/^!|!$/g, ''));
    const start = classes.includes('justify-start');
    const end = classes.includes('justify-end');
    return start !== end ? start ? 'assistant' : 'user' : null;
  }

  function barEvidence(bar) {
    let computedJustify = '';
    if (typeof root.getComputedStyle === 'function') {
      try { computedJustify = root.getComputedStyle(bar).justifyContent; } catch (_) { /* elemento non renderizzato */ }
    }
    const actions = Array.from(bar.querySelectorAll('button')).map((button) => {
      const signals = ['aria-label', 'title', 'data-testid'].map((name) => controlKind(button.getAttribute(name)));
      return signals.find((kind) => kind !== 'unknown') || 'unknown';
    });
    return { classes: bar.getAttribute('class') || '', computedJustify, actions };
  }

  function turnRole(el, preferredBar) {
    const msgs = messages(el);
    const explicit = msgs.length && msgs[msgs.length - 1].getAttribute('data-message-author-role');
    if (explicit === 'user' || explicit === 'assistant') return explicit;
    const bar = preferredBar || (el.matches(SELECTORS.actionBar.join(',')) ? el
      : preferLayout(Array.from(el.querySelectorAll(SELECTORS.actionBar.join(','))))[0]);
    return bar ? inferRole(barEvidence(bar)) : null;
  }

  function visibleMessageText(el, role) {
    const copy = el.cloneNode(true);
    if (role === 'assistant') copy.querySelectorAll(SELECTORS.userMessage.join(','))
      .forEach((node) => node.remove());
    copy.querySelectorAll('.turn-action-controls, [data-promptfit], [data-promptfit-popover], '
      + 'button, script, style, noscript, svg, [aria-hidden="true"]').forEach((node) => node.remove());
    // Anche quando il contenitore del testo non ha una classe nota, la struttura
    // ricostruita dal browser permette di separare testo e controlli della risposta.
    copy.querySelectorAll('br').forEach((node) => node.replaceWith('\n'));
    copy.querySelectorAll('p, div, li, pre, h1, h2, h3, h4, blockquote, tr')
      .forEach((node) => node.appendChild(copy.ownerDocument.createTextNode('\n')));
    return (copy.textContent || '').trim();
  }

  /** Durata dell'etichetta di ragionamento in secondi: somma ore, minuti e secondi
   * ("1m 5s" → 65, "1 minuto e 5 secondi" → 65, "1 Min. 5 Sek." → 65, "2 minutos" → 120).
   * "qualche secondo" e simili → 3. null se non c'è una durata. */
  const DURATION_UNITS = [
    [3600, 'h|hrs?|hours?|or[ae]|horas?|heures?|stunden?|std'],
    [60, 'm|mins?|minut[oiae]s?|minuten?'],
    [1, 's|secs?|seconds?|second[oi]|segundos?|segs?|secondes?|sekunden?|sek'],
  ];
  const DURATION_RE = new RegExp('(\\d+(?:[.,]\\d+)?)\\s*(' + DURATION_UNITS.map(([, u]) => u).join('|') + ')\\.?(?!\\p{L})', 'giu');
  const FEW_SECONDS = /(?:few|couple of|qualche|pochi|unos|algunos|pocos|quelques|ein paar|einige|wenige|alguns|poucos)\s+(?:second|segund|sekund)/i;
  function parseDurationSeconds(text) {
    if (!text) return null;
    const t = String(text).toLowerCase();
    let total = 0, found = false;
    for (const m of t.matchAll(DURATION_RE)) {
      const unit = DURATION_UNITS.find(([, u]) => new RegExp('^(?:' + u + ')$', 'iu').test(m[2]));
      if (!unit) continue;
      total += Number(m[1].replace(',', '.')) * unit[0];
      found = true;
    }
    if (found) return Math.round(total);
    if (FEW_SECONDS.test(t) || /\ba second\b|\bun secondo\b|\bun segundo\b|\bune seconde\b|\beine sekunde\b|\bum segundo\b/.test(t)) return 3;
    return null;
  }

  const adapter = {
    name: 'chatgpt',
    build: '1.2.2',
    SELECTORS,
    parseDurationSeconds,
    controlKind,
    inferRole,

    /**
     * Per la diagnostica: le etichette brevi dei controlli del modello (mai testo dei messaggi),
     * così una pagina diversa da quella prevista si capisce da uno screenshot del popup.
     */
    inspectModelControls(doc) {
      const out = [], seen = new Set();
      const short = (value) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, 80);
      const controls = [...SELECTORS.modelSwitcher.flatMap((s) => [...doc.querySelectorAll(s)]),
        ...doc.querySelectorAll('form button, form [role="button"], form [role="combobox"]')];
      for (const el of controls) {
        if (seen.has(el) || out.length >= 6) continue;
        seen.add(el);
        if (el.closest(MODEL_EXCLUDED)) continue;
        const rawText = String(el.textContent || '').replace(/\s+/g, ' ').trim();
        // I pulsanti del modello contengono anche il menu nascosto dei livelli (oltre 80 caratteri);
        // 160 basta per quelli e resta lontano da qualsiasi testo di conversazione.
        if (rawText.length > 160) continue;
        const text = rawText, aria = short(el.getAttribute('aria-label'));
        if (!/gpt|chatgpt|\b(sol|luna|astra|terra)\b|model/i.test(text + ' ' + aria)) continue;
        // Il contenitore solo se è breve per intero: mai un pezzo di un testo più lungo (messaggi).
        const parentEl = el.parentElement;
        const parentText = parentEl && parentEl !== doc.body && !parentEl.closest(MODEL_EXCLUDED)
          ? String(parentEl.textContent || '').replace(/\s+/g, ' ').trim() : '';
        out.push({ text, aria, parent: parentText.length <= 80 ? parentText : '' });
      }
      return out;
    },

    inspectLayout(doc) {
      return preferLayout(Array.from(doc.querySelectorAll(SELECTORS.actionBar.join(',')))).slice(0, 8).map((bar) => {
        const evidence = barEvidence(bar);
        const rect = renderedRect(bar);
        // Nel report si includono categorie dei comandi, mai etichette o testo del messaggio.
        return {
          role: inferRole(evidence), actions: evidence.actions,
          computedJustify: evidence.computedJustify,
          rendered: !!rect, dimensions: rect ? [Math.round(rect.width), Math.round(rect.height)] : [0, 0],
          alignmentClasses: evidence.classes.split(/\s+/).map((value) => value.split(':').pop().replace(/^!|!$/g, ''))
            .filter((value) => value === 'justify-start' || value === 'justify-end'),
        };
      });
    },

    matches(loc) {
      return /(^|\.)chatgpt\.com$|(^|\.)chat\.openai\.com$/.test(loc.hostname);
    },

    isGenerating(doc) {
      const controls = Array.from(doc.querySelectorAll(SELECTORS.stopButton.join(','))).filter(controlVisible);
      if (!controls.length) return false;
      if (controls.some((el) => !!renderedRect(el))) return true;
      // Le copie inattive dello Stop non devono trattenere una risposta già
      // finita. Nei DOM sintetici senza geometria resta il percorso semantico.
      const layoutAvailable = [doc.documentElement, doc.body].some((el) => !!renderedRect(el));
      return !layoutAvailable;
    },

    /** Intenzione esplicita: creare una chat oppure aprire un percorso esistente. */
    getNavigationIntent(target) {
      const control = target && target.closest && target.closest(SELECTORS.navigationControl.join(','));
      if (!control || control.closest('[data-promptfit], [data-promptfit-popover], .markdown, pre, code, '
        + 'article, [data-message-author-role], [data-turn-key], [data-content-search-turn-key], '
        + '[data-talvt-turn-state], [data-testid^="conversation-turn-"], [class~="group/user-message"]') || !controlVisible(control)) return null;
      if (control.hostname && !adapter.matches(control)) return null;
      const href = control.getAttribute('href');
      // Anche href="#" espone il pathname della chat, ma è spesso un comando
      // del menu: non rappresenta l'apertura di una conversazione esistente.
      const navigable = href && !/^(?:#|javascript:)/i.test(href.trim());
      const path = navigable ? control.pathname
        || (/^\/(?!\/)/.test(href) ? href.split(/[?#]/)[0] : null) : null;
      const labels = [control.getAttribute('aria-label'), control.getAttribute('title'), control.textContent]
        .map((value) => String(value || '').replace(/\s+/g, ' ').trim());
      const testid = control.getAttribute('data-testid') || '';
      const explicitNewChat = /^(?:create-)?new-chat(?:-button)?$/.test(testid);
      // Il titolo di una chat è arbitrario: anche "Nuova chat" può essere il nome
      // di una conversazione esistente. Il suo percorso prevale sul titolo.
      const conversationPath = path && /(?:^|\/)c\/[^/]+(?:\/|$)/.test(path);
      if (conversationPath && !explicitNewChat) return { kind: 'conversation', path };
      const newChat = explicitNewChat
        || labels.some((value) => /^(?:nuova chat|new chat)(?:$|\s|[⌘⇧⌃⌥])/i.test(value))
        || /^\/(?:new\/?)?$/.test(path || '');
      if (newChat) return { kind: 'new-chat' };
      if (!path) return null;
      return { kind: 'route', path };
    },

    /** Turni in ordine di pagina: [{ el, role: 'user'|'assistant' }] */
    listTurns(doc) {
      const rawTurns = Array.from(doc.querySelectorAll(SELECTORS.turn.join(',')));
      const rawUsers = Array.from(doc.querySelectorAll(SELECTORS.userMessage.join(',')));
      const rawBars = Array.from(doc.querySelectorAll(SELECTORS.actionBar.join(',')));
      const layoutAvailable = [...rawTurns, ...rawUsers, ...rawBars].some(hasRenderedContent);
      // I DOM senza layout (per esempio jsdom) conservano il percorso semantico.
      // Nel browser una rappresentazione renderizzata prevale sulle copie in cache.
      const active = (el) => !layoutAvailable || hasRenderedContent(el);
      const turns = outermost(rawTurns.filter(active));
      const out = [];
      function add(el, role, actionBar) {
        rolesByTurn.set(el, role);
        if (actionBar) barsByTurn.set(el, actionBar);
        out.push({ el, role, actionBar: actionBar || null, exchangeId: exchangeId(el) });
      }
      for (const el of turns) {
        const role = turnRole(el);
        if (role) {
          rolesByTurn.set(el, role);
          add(el, role, adapter.getActionBar(el));
        }
      }

      // Nel DOM reale domanda e risposta condividono il turno esterno. Il blocco
      // group/user-message identifica il testo dell'utente e i suoi controlli hover.
      const users = outermost(rawUsers.filter(active));
      for (const el of users) {
        if (!out.some((turn) => turn.role === 'user' && turn.el.contains(el))) add(el, 'user');
      }

      // Nel layout virtualizzato la barra azioni è il riferimento più vicino
      // alla risposta. Un wrapper esterno può contenere più messaggi.
      for (const bar of preferLayout(rawBars.filter(active))) {
        if (bar.closest('pre, code') || insideUserMessage(bar) || out.some((turn) => turn.el.contains(bar))) continue;
        let el = bar.closest(SELECTORS.virtualMessage.join(','))
          || bar.closest(SELECTORS.virtualTurn.join(',')) || bar.parentElement;
        if (!el) continue;
        if (el === bar) el = bar.parentElement;
        if (!el) continue;
        if (el.querySelectorAll(SELECTORS.actionBar.join(',')).length > 1) el = bar.parentElement;
        const role = turnRole(el, bar);
        if (role && !out.some((turn) => turn.el === el)) add(el, role, bar);
      }
      out.sort((a, b) => {
        const first = a.actionBar || a.el, second = b.actionBar || b.el;
        return first === second ? 0 : first.compareDocumentPosition(second) & 4 ? -1 : 1;
      });

      const virtualRoots = outermost(Array.from(doc.querySelectorAll(SELECTORS.virtualTurn.join(','))).filter(active));
      const unrecognized = virtualRoots.some((el) => !out.some((turn) => el.contains(turn.el) || turn.el.contains(el)))
        || virtualRoots.some((el) => outermost(qa(el, SELECTORS.virtualMessage).filter(active))
          .some((part) => !out.some((turn) => turn.el === part || turn.el.contains(part))));
      if (unrecognized) for (const turn of out) turn.contextIncomplete = true;
      return out;
    },

    /** Testo visibile del turno (tutti i messaggi del turno; esclude i bottoni). */
    getText(turnEl) {
      const msgs = messages(turnEl);
      if (!msgs.length) {
        let body = turnEl.matches(SELECTORS.virtualMessage.join(','))
          ? turnEl : q(turnEl, SELECTORS.virtualMessage) || turnEl;
        if (body.matches(SELECTORS.actionBar.join(','))) body = turnEl;
        const role = rolesByTurn.get(turnEl) || (insideUserMessage(turnEl) ? 'user' : 'assistant');
        return visibleMessageText(body, role);
      }
      return msgs.map((m) => {
        const c = q(m, SELECTORS.content) || m;
        return (c.innerText != null && c.innerText !== '' ? c.innerText : c.textContent) || '';
      }).join('\n').trim();
    },

    getActionBar(turnEl) {
      const role = rolesByTurn.get(turnEl) || (insideUserMessage(turnEl) ? 'user' : 'assistant');
      const bound = barsByTurn.get(turnEl);
      const validBound = bound && bound.isConnected && turnEl.contains(bound)
        && !(role === 'assistant' && insideUserMessage(bound));
      if (turnEl.matches(SELECTORS.actionBar.join(',')) && !(role === 'assistant' && insideUserMessage(turnEl))) return turnEl;
      const bars = Array.from(turnEl.querySelectorAll(SELECTORS.actionBar.join(',')))
        .filter((node) => role !== 'assistant' || !insideUserMessage(node));
      const matching = bars.filter((node) => inferRole(barEvidence(node)) === role);
      const candidates = [...(validBound ? [bound] : []), ...(matching.length ? matching : role === 'user' ? bars : [])];
      const bar = preferLayout(Array.from(new Set(candidates)))[0];
      if (bar) return bar;
      const anchor = preferLayout(SELECTORS.actionBarAnchor.flatMap((s) => Array.from(turnEl.querySelectorAll(s)))
        .filter((el) => !el.closest('pre, code, .markdown') && !(role === 'assistant' && insideUserMessage(el))))[0];
      return anchor ? anchor.parentElement : null;
    },

    getMessageId(turnEl) {
      const msgs = messages(turnEl);
      const last = msgs[msgs.length - 1];
      const legacyId = last && last.getAttribute('data-message-id');
      if (legacyId) return legacyId;
      const container = turnEl.closest('[data-turn-key]') || turnEl.closest('[data-content-search-turn-key]');
      if (!container) return null;
      const key = container.getAttribute('data-turn-key') || container.getAttribute('data-content-search-turn-key');
      if (!key) return null;
      const parts = outermost(qa(container, SELECTORS.virtualMessage));
      if (parts.length > 1 && parts.includes(turnEl)) return `${key}:part${parts.indexOf(turnEl)}`;
      const bars = Array.from(container.querySelectorAll(SELECTORS.actionBar.join(',')));
      if (bars.length > 1) return `${key}:action${bars.indexOf(adapter.getActionBar(turnEl))}`;
      return key;
    },

    /** Identità del messaggio utente, indipendente dalla chiave del turno esterno. */
    getUserMessageId(turnEl) {
      const nodes = [turnEl, ...turnEl.querySelectorAll(SELECTORS.userIdentity.join(','))];
      for (const node of nodes) {
        if (node.closest('pre, code, [data-promptfit]')) continue;
        const value = (node.getAttribute('data-chatgpt-search-message-ids') || '').trim();
        if (!value || value.length > 4096) continue;
        let ids = [value];
        try {
          const parsed = JSON.parse(value);
          if (Array.isArray(parsed) && parsed.length && parsed.every((id) => typeof id === 'string')) ids = parsed;
          else if (typeof parsed === 'string') ids = [parsed];
        } catch (_) { /* il valore può essere un singolo ID opaco */ }
        return 'chatgpt-user:' + JSON.stringify(ids);
      }
      return null;
    },

    /** Metadati della singola risposta: mai il selettore globale della pagina. */
    getResponseModel(turnEl) {
      const selector = '[data-message-model-slug], [data-model-slug]';
      const candidates = [...(turnEl.matches(selector) ? [turnEl] : []), ...turnEl.querySelectorAll(selector)];
      for (let i = candidates.length - 1; i >= 0; i--) {
        const el = candidates[i];
        if (insideUserMessage(el) || el.closest('.markdown, pre, code, [data-promptfit]')
          || el.getAttribute('data-message-author-role') === 'user') continue;
        const slug = el.getAttribute('data-message-model-slug') || el.getAttribute('data-model-slug');
        if (!slug || slug.length > 180) continue;
        const parsed = modelTools().parseModelLabel(slug);
        return { slug, label: parsed ? parsed.label : slug, mode: parsed && parsed.mode || null,
          effort: parsed && parsed.effort || null, source: 'response' };
      }
      return null;
    },

    getModelSlug(turnEl) {
      const info = adapter.getResponseModel(turnEl);
      return info ? info.slug : null;
    },

    /** Selezione corrente, da acquisire all'invio; non identifica lo storico. */
    getSelectedModel(doc) {
      let automatic = null;
      const found = [];
      for (const selector of SELECTORS.modelSwitcher) for (const el of doc.querySelectorAll(selector)) {
        const info = modelFromControl(el, false, true);
        if (info && info.slug) found.push(refineFromContext(el, info) || info);
        else if (info) automatic = info;
      }
      // Poi il form del compositore e gli altri controlli fuori dalla cronologia.
      const editor = doc.querySelector('#prompt-textarea, textarea, [contenteditable="true"]');
      const composer = editor && editor.closest('form');
      const controls = 'button, [role="button"], [role="combobox"]';
      const candidates = [...(composer ? composer.querySelectorAll(controls) : []), ...doc.querySelectorAll(controls)];
      const seen = new Set();
      for (const el of candidates) {
        if (seen.has(el)) continue;
        seen.add(el);
        const info = modelFromControl(el, true, false);
        if (info) { found.push(refineFromContext(el, info) || info); break; }
      }
      if (!found.length) return automatic;
      // Il pulsante in alto può dire solo "GPT-6" mentre quello del compositore dice
      // "GPT-6 Luna Light": a parità di versione vince il nome più preciso.
      const first = found[0], tools = modelTools();
      const refined = tools && tools.refines ? found.find((info) => tools.refines(info.slug, first.slug)) : null;
      return refined ? { ...refined, effort: refined.effort || first.effort || null } : first;
    },

    /** { detected, seconds } letti dall'indicatore di ragionamento, fuori dal testo della risposta. */
    getThinking(turnEl) {
      const candidates = turnEl.querySelectorAll('button, span, div');
      for (const el of candidates) {
        if (el.closest('.markdown')) continue;                 // dentro la risposta: no
        if (q(el, SELECTORS.content)) continue;                // contiene la risposta: troppo in alto
        if (el.children.length > 3) continue;                  // solo elementi "foglia" o quasi
        const txt = (el.textContent || '').trim();
        if (txt.length > 60 || !THINKING_TRIGGER.test(txt)) continue;
        return { detected: true, seconds: parseDurationSeconds(txt.replace(THINKING_TRIGGER, '')) };
      }
      return { detected: false, seconds: null };
    },
  };

  PF.adapters = PF.adapters || [];
  const previous = PF.adapters.findIndex((a) => a.name === adapter.name);
  if (previous >= 0) PF.adapters[previous] = adapter;
  else PF.adapters.push(adapter);
  PF.chatgptAdapter = adapter;
  if (typeof module !== 'undefined' && module.exports) module.exports = adapter;
})(typeof globalThis !== 'undefined' ? globalThis : this);
