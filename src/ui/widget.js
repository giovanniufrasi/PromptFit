/**
 * PromptFit — icone fulmine/nuvola/goccia nella barra azioni, scheda della risposta
 * (tre blocchi doppi + dettagli richiudibili), badge di riserva.
 *
 * I pulsanti vivono dentro Shadow DOM e sono inseriti alla fine della barra
 * dell'assistente, con un piccolo distacco dai comandi nativi.
 * Il popover è attaccato a <body> per evitare il ritaglio dei contenitori dei messaggi.
 */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  if (root.document && PF.widget) {
    if (PF.widget.closePopover) PF.widget.closePopover();
    if (PF.widget.hideFallbackBadge) PF.widget.hideFallbackBadge();
    if (PF.widget.hideReloadNotice) PF.widget.hideReloadNotice();
  }
  const BUILD = '1.2.2';
  const F = () => PF.format || lazy('format', './format.js');
  // Moduli dei blocchi: nel browser arrivano dal manifest; in Node si caricano da qui.
  const lazy = (name, file) => PF[name] || (typeof module !== 'undefined' && module.exports
    && typeof require === 'function' ? (() => { try { return require(file); } catch (_) { return null; } })() : null);
  const B = () => { lazy('i18n', './i18n.js'); lazy('icons', './icons.js'); return lazy('blocks', './blocks.js'); };
  const T = (key, params) => (PF.i18n ? PF.i18n.t(key, params) : key);
  const METRICS = ['energy', 'co2', 'water'];
  const metricOf = (value) => (METRICS.includes(value) ? value : 'energy');

  const ICON_BOLT = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/></svg>';
  const ICON_CLOUD = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M7 18.5a4 4 0 0 1-.6-7.95A6 6 0 0 1 18 9.6a4.5 4.5 0 0 1-.5 8.9z"/></svg>';
  const ICON_DROP = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M12 2.5S5 10.2 5 14.5a7 7 0 0 0 14 0C19 10.2 12 2.5 12 2.5z"/></svg>';

  const BUTTON_CSS = `
    :host { display: inline-flex; align-items: center; gap: 6px; }
    button { all: unset; box-sizing: border-box; display: inline-flex; align-items: center; gap: 3px;
      height: 32px; min-width: 32px; padding: 0 4px; cursor: pointer;
      color: inherit; background: transparent; border: 0; box-shadow: none;
      font: 400 12px/1.25 system-ui, -apple-system, "Segoe UI", sans-serif; opacity: .9; }
    button:hover, button:focus-visible { opacity: 1; }
    button:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
    svg { flex: 0 0 20px; display: block; }
    .e svg { color: light-dark(#ca8a04, #facc15); }
    .w svg { color: #3b82f6; }
    .c svg { color: #8a9bb0; }
    .value { white-space: nowrap; font-variant-numeric: tabular-nums; }
  `;

  const HOST_STYLE = {
    display: 'inline-flex', 'align-items': 'center', 'flex-wrap': 'nowrap', gap: '6px',
    width: 'max-content', 'max-width': '100%', height: '32px', 'min-height': '32px',
    'box-sizing': 'border-box', 'flex-shrink': '0', 'align-self': 'center',
    margin: '0', 'margin-inline-start': '12px', padding: '0', visibility: 'visible', opacity: '1',
    position: 'relative', 'z-index': '1', color: 'inherit',
    background: 'transparent', border: '0', 'box-shadow': 'none',
  };
  const serializedStyles = new WeakMap();
  function hostStyles(host) {
    const doc = host.ownerDocument;
    if (!doc || !doc.createElement) return Object.entries(HOST_STYLE);
    let styles = serializedStyles.get(doc);
    if (!styles) {
      const probe = doc.createElement('div').style;
      for (const [name, value] of Object.entries(HOST_STYLE)) probe.setProperty(name, value, 'important');
      // Usa la serializzazione dello stesso CSSOM del documento (0 può essere
      // riletto come 0px). Le proprietà non supportate non vanno riscritte.
      styles = Object.keys(HOST_STYLE).map((name) => [name, probe.getPropertyValue(name)])
        .filter(([, value]) => value !== '');
      serializedStyles.set(doc, styles);
    }
    return styles;
  }
  function protectHost(host) {
    for (const [name, value] of hostStyles(host)) {
      if (host.style.getPropertyValue(name) !== value || host.style.getPropertyPriority(name) !== 'important') {
        host.style.setProperty(name, value, 'important');
      }
    }
  }

  const currentLang = () => (PF.i18n ? PF.i18n.lang() : '');
  /**
   * Tema di ChatGPT, che può essere diverso da quello del sistema: la pagina mette la classe
   * "dark" o "light" su <html>. Senza indicazioni si segue il sistema ("light dark").
   * Il valore va nel color-scheme degli elementi di PromptFit e decide i colori light-dark().
   */
  function pageScheme() {
    const html = root.document && root.document.documentElement;
    if (!html) return 'light dark';
    if (html.classList.contains('dark')) return 'dark';
    if (html.classList.contains('light')) return 'light';
    const declared = (html.style && html.style.colorScheme || '').trim();
    return declared === 'dark' || declared === 'light' ? declared : 'light dark';
  }
  function applyScheme(host) {
    const scheme = pageScheme();
    const style = host.style;
    if (style && typeof style.setProperty === 'function' && style.getPropertyValue('color-scheme') !== scheme)
      style.setProperty('color-scheme', scheme, 'important');
    if (typeof host.setAttribute === 'function') host.setAttribute('data-pf-theme', scheme);
  }
  function healthy(host) {
    // Anche la lingua: se l'utente la cambia, le icone già disegnate vengono rifatte.
    return !!(host && host.getAttribute('data-pf-build') === BUILD && (host.getAttribute('data-pf-lang') || '') === currentLang()
      && (host.getAttribute('data-pf-theme') || pageScheme()) === pageScheme()
      && host.shadowRoot
      && host.shadowRoot.querySelectorAll('button').length === 3);
  }

  function measureVisibility(host) {
    const content = !!(host.shadowRoot && host.shadowRoot.querySelector('button'));
    const rect = host.getBoundingClientRect();
    let cssVisible = true;
    if (typeof host.checkVisibility === 'function') {
      cssVisible = host.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, contentVisibilityAuto: true });
    } else if (typeof root.getComputedStyle === 'function') {
      for (let node = host; node && node.nodeType === 1; node = node.parentElement) {
        const style = root.getComputedStyle(node);
        if (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse'
          || style.opacity !== '' && Number(style.opacity) === 0) { cssVisible = false; break; }
      }
    }
    const rendered = content && cssVisible && rect.width > 0 && rect.height > 0;
    const inViewport = rendered && rect.bottom > 0 && rect.right > 0
      && rect.top < (root.innerHeight || 768) && rect.left < (root.innerWidth || 1024);
    return { healthy: healthy(host), content, rendered, inViewport };
  }

  function visibilitySummary(doc) {
    const hosts = Array.from(doc.querySelectorAll('[data-promptfit]'));
    const states = hosts.map(measureVisibility);
    return {
      widgets: hosts.length,
      widgetsRendered: states.filter((value) => value.rendered).length,
      widgetsInViewport: states.filter((value) => value.inViewport).length,
      widgetsEmpty: states.filter((value) => !value.content).length,
      widgetsInUserControls: hosts.filter((host) => host.closest && host.closest('[class~="group/user-message"]')).length,
    };
  }

  const POPOVER_CSS = `
    .pop { position: fixed; z-index: 2147483647; box-sizing: border-box;
      width: 260px; max-width: calc(100vw - 16px); max-height: calc(100vh - 24px); overflow: auto;
      background: light-dark(#fff, #2b2b2b); color: light-dark(#1f1f1f, #ececec);
      border: 1px solid light-dark(rgba(0,0,0,.12), rgba(255,255,255,.14)); border-radius: 12px;
      box-shadow: 0 8px 28px light-dark(rgba(0,0,0,.18), rgba(0,0,0,.5)); padding: 14px 16px; font: 13px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif; }
    h3 { margin: 0 0 8px; font-size: 13px; font-weight: 650; }
    .row { display: grid; grid-template-columns: 22px 1fr; gap: 2px 6px; margin: 8px 0; }
    .big { font-size: 15px; font-weight: 650; }
    .muted { opacity: .7; font-size: 12px; }
    dl { display: grid; grid-template-columns: auto 1fr; gap: 2px 10px; margin: 10px 0 0; font-size: 12px; }
    dt { opacity: .7; } dd { margin: 0; }
    ul { margin: 8px 0 0; padding-left: 18px; font-size: 12px; opacity: .85; }
    footer { margin-top: 10px; font-size: 11px; opacity: .6; }
    .close { all: unset; position: absolute; top: 8px; right: 10px; cursor: pointer; opacity: .6; font-size: 16px; }
    .pf-head { display: flex; align-items: baseline; gap: 6px; margin: 0 22px 10px 0; }
    .pf-head h3 { margin: 0; font-size: 14px; }
    .pf-head span { font-size: 12px; opacity: .65; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .pf-range { margin: 10px 2px 0; font-size: 12px; line-height: 1.5; opacity: .75; font-variant-numeric: tabular-nums; }
    .pf-nowrap { white-space: nowrap; }
    .pf-range a { color: inherit; text-decoration: underline; text-underline-offset: 2px; }
  `;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------------- popover (uno solo alla volta) ---------------- */
  let popHost = null;
  let popAnchor = null;
  let popMetric = null;
  let listenerTimer = null;
  // Apertura al passaggio del cursore: la scheda aperta così si chiude uscendo,
  // un clic la fissa. Ritardi brevi evitano aperture per un passaggio casuale.
  const HOVER_OPEN_MS = 250, HOVER_CLOSE_MS = 300;
  let popHover = false;
  let hoverOpenTimer = null, hoverCloseTimer = null;
  function clearHoverTimers() {
    if (hoverOpenTimer != null) { clearTimeout(hoverOpenTimer); hoverOpenTimer = null; }
    if (hoverCloseTimer != null) { clearTimeout(hoverCloseTimer); hoverCloseTimer = null; }
  }
  function scheduleHoverClose() {
    if (!popHover || !popHost) return;
    if (hoverCloseTimer != null) clearTimeout(hoverCloseTimer);
    hoverCloseTimer = setTimeout(() => { hoverCloseTimer = null; if (popHover) closePopover(); }, HOVER_CLOSE_MS);
  }
  function cancelHoverClose() {
    if (hoverCloseTimer != null) { clearTimeout(hoverCloseTimer); hoverCloseTimer = null; }
  }
  let reloadHost = null;
  function hideReloadNotice() {
    if (reloadHost) { reloadHost.remove(); reloadHost = null; }
    if (root.document && document.querySelectorAll)
      document.querySelectorAll('[data-promptfit-reload-notice]').forEach((node) => node.remove());
  }
  function showReloadNotice() {
    if (reloadHost || !root.document || !document.body) return;
    reloadHost = document.createElement('div');
    reloadHost.setAttribute('data-promptfit-reload-notice', '');
    reloadHost.setAttribute('role', 'status');
    reloadHost.style.cssText = 'position:fixed;top:72px;right:16px;z-index:2147483647;max-width:340px';
    const sh = reloadHost.attachShadow({ mode: 'open' });
    sh.innerHTML = '<style>:host{color-scheme:light dark}.notice{font:13px/1.5 system-ui,sans-serif;padding:12px 14px;border:1px solid #8888;border-radius:10px;background:light-dark(#fff,#202020);color:light-dark(#222,#eee);box-shadow:0 4px 20px #0003}button{font:inherit;margin-top:8px;padding:6px 10px;border:0;border-radius:6px;background:#7ac39d;color:#10281c;cursor:pointer}</style>'
      + '<div class="notice"><b>PromptFit</b><div>' + esc(T('notice.text')) + '</div><button type="button">' + esc(T('notice.button')) + '</button></div>';
    sh.querySelector('button').addEventListener('click', () => root.location.reload());
    document.body.appendChild(reloadHost);
  }

  function closePopover() {
    if (listenerTimer != null) { clearTimeout(listenerTimer); listenerTimer = null; }
    clearHoverTimers();
    popHover = false;
    if (popAnchor) popAnchor.setAttribute('aria-expanded', 'false');
    if (popHost) { popHost.remove(); popHost = null; }
    popAnchor = popMetric = null;
    document.removeEventListener('mousedown', onOutside, true);
    document.removeEventListener('keydown', onEsc, true);
  }
  function onOutside(e) {
    const path = e.composedPath();
    if (popHost && !path.includes(popHost) && !path.includes(popAnchor)) closePopover();
  }
  function onEsc(e) { if (e.key === 'Escape') closePopover(); }

  /** Valori della risposta per i blocchi doppi (NaN se la stima non è disponibile). */
  function blockValues(est) {
    const f = F();
    if (!est || est.status === 'unavailable') return { energyWh: NaN, co2g: NaN, waterMl: NaN };
    return { energyWh: f.central(est.energyWh), co2g: f.central(est.co2g), waterMl: f.central(est.waterMlOnsite) };
  }

  const ECOLOGITS_URL = 'https://ecologits.ai/latest/methodology/llm_inference/';
  /**
   * Intervallo minimo–massimo restituito da EcoLogits (incertezza sui parametri,
   * non un intervallo di confidenza statistico) e collegamento alla metodologia.
   */
  function rangeHTML(est, metric) {
    if (!est || est.status === 'unavailable') return '';
    const f = F();
    const series = metric === 'water' ? est.waterMlOnsite : metric === 'co2' ? est.co2g : est.energyWh;
    const unit = metric === 'water' ? 'mL' : metric === 'co2' ? T('unit.co2') : 'Wh';
    return '<p class="pf-range">' + esc(T('card.range')) + ': <span class="pf-nowrap">' + esc(f.range(series) + ' ' + unit) + '</span><br>'
      + '<a href="' + ECOLOGITS_URL + '" target="_blank" rel="noopener noreferrer">' + esc(T('card.source')) + '</a></p>';
  }

  /** Scheda della risposta: titolo con il modello e il solo blocco dell'icona scelta. */
  function popoverHTML(est, meta, metric = 'energy') {
    const selected = metricOf(metric);
    const blocks = B();
    const identity = meta.modelLabel || meta.modelSlug || '';
    const reference = !!(est.model && est.model.isReference);
    return '<div class="pop" data-metric="' + selected + '" role="dialog" aria-label="' + esc(T('card.label')) + '">'
      + '<button class="close" aria-label="' + esc(T('card.close')) + '">×</button>'
      + '<div class="pf-head"><h3>' + esc(T('card.thisResponse')) + '</h3>'
      + (identity ? '<span>' + esc(identity) + '</span>' : '') + '</div>'
      + (blocks ? blocks.render(blockValues(est), { approx: reference, only: selected }) : '')
      + rangeHTML(est, selected) + '</div>';
  }

  function openPopover(anchorEl, est, meta, metric = 'energy', opts = {}) {
    closePopover();
    popHover = !!opts.hover;
    popMetric = metricOf(metric);
    popAnchor = anchorEl;
    popHost = document.createElement('div');
    popHost.setAttribute('data-promptfit-popover', '');
    popHost.setAttribute('data-pf-metric', popMetric);
    applyScheme(popHost);
    const sh = popHost.attachShadow({ mode: 'open' });
    const blocks = B();
    sh.innerHTML = `<style>${POPOVER_CSS}${blocks ? blocks.CSS : ''}</style>${popoverHTML(est, meta, popMetric)}`;
    if (typeof popHost.addEventListener === 'function') {
      popHost.addEventListener('mouseenter', cancelHoverClose);
      popHost.addEventListener('mouseleave', scheduleHoverClose);
    }
    document.body.appendChild(popHost);
    anchorEl.setAttribute('aria-expanded', 'true');

    const pop = sh.querySelector('.pop');
    const r = anchorEl.getBoundingClientRect();
    const vw = root.innerWidth || 1024, vh = root.innerHeight || 768;
    const w = Math.min(260, vw - 16);
    const h = pop.offsetHeight || 360;
    const left = Math.max(8, Math.min(r.left, vw - w - 8));
    const top = r.top - h - 8 > 8 ? r.top - h - 8 : Math.min(r.bottom + 8, vh - h - 8);
    pop.style.left = `${left}px`;
    pop.style.top = `${Math.max(8, top)}px`;

    sh.querySelector('.close').addEventListener('click', closePopover);
    listenerTimer = setTimeout(() => {
      listenerTimer = null;
      if (!popHost) return;
      document.addEventListener('mousedown', onOutside, true);
      document.addEventListener('keydown', onEsc, true);
    }, 0);
  }

  function togglePopover(anchorEl, est, meta, metric) {
    const selected = metricOf(metric);
    if (popHost && popAnchor === anchorEl && popMetric === selected) {
      if (popHover) { popHover = false; clearHoverTimers(); return; } // il clic fissa la scheda aperta col cursore
      closePopover();
      return;
    }
    openPopover(anchorEl, est, meta, selected);
  }

  /* ---------------- icone nella barra ---------------- */
  /**
   * @param {object} est   risultato di PF.estimator.estimate
   * @param {object} meta  { key, modelSlug, thinkingSeconds, tokensExact }
   */
  function createWidget(est, meta) {
    const f = F();
    const host = document.createElement('div');
    host.setAttribute('data-promptfit', '');
    host.setAttribute('data-pf-key', meta.key);
    host.setAttribute('data-pf-owner', String(meta.recordId || meta.key));
    host.setAttribute('data-pf-build', BUILD);
    host.setAttribute('data-pf-lang', currentLang());
    host.setAttribute('role', 'group');
    host.setAttribute('aria-label', T('bar.label'));
    protectHost(host);
    applyScheme(host);
    const available = est.status !== 'unavailable';
    const prefix = est.model && est.model.isReference ? '≈ ' : '';
    const na = T('na');
    const energyValue = available ? prefix + f.num(f.central(est.energyWh)) + ' Wh' : na;
    const waterValue = available ? prefix + f.num(f.central(est.waterMlOnsite)) + ' mL' : na;
    const co2Value = available ? prefix + f.num(f.central(est.co2g)) + ' ' + T('unit.co2') : na;
    host.setAttribute('data-pf-estimate-kind', available ? (prefix ? 'reference' : 'catalog') : 'unavailable');
    // Etichetta per gli screen reader, nella lingua dell'utente: "Energia: ≈ 0,8 Wh (stima approssimata, GPT-6.1 Sol)".
    const label = (metric, value) => esc(T('metric.' + metric) + ': ' + (available ? value : T('unavailable'))
      + (available && prefix ? ' (' + T('bar.approx') + ', ' + est.model.label + ')' : ''));
    const sh = host.attachShadow({ mode: 'open' });
    sh.innerHTML = `<style>${BUTTON_CSS}</style>
      <button type="button" class="e" aria-haspopup="dialog" aria-expanded="false" aria-label="${label('energy', energyValue)}">${ICON_BOLT}<span class="value">${esc(energyValue)}</span></button>
      <button type="button" class="c" aria-haspopup="dialog" aria-expanded="false" aria-label="${label('co2', co2Value)}">${ICON_CLOUD}<span class="value">${esc(co2Value)}</span></button>
      <button type="button" class="w" aria-haspopup="dialog" aria-expanded="false" aria-label="${label('water', waterValue)}">${ICON_DROP}<span class="value">${esc(waterValue)}</span></button>`;
    const metricFor = (btn) => (btn.classList.contains('w') ? 'water' : btn.classList.contains('c') ? 'co2' : 'energy');
    sh.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', (ev) => { ev.stopPropagation(); togglePopover(btn, est, meta, metricFor(btn)); });
      btn.addEventListener('mouseenter', () => hoverEnter(btn, est, meta, metricFor(btn)));
      btn.addEventListener('mouseleave', hoverLeave);
    });
    return host;
  }

  /** Idempotente: se il widget giusto c'è già non fa nulla; se è vecchio lo sostituisce. */
  function ensureWidget(bar, est, meta) {
    if (bar.closest('[class~="group/user-message"]')) {
      throw new Error('Barra della risposta associata ai controlli utente: inserimento annullato.');
    }
    // Conserva una sola coppia di indicatori dopo i comandi nativi e recupera
    // eventuali righe separate delle versioni precedenti.
    const owner = String(meta.recordId || meta.key);
    const embedded = Array.from(bar.children).filter((node) => node.matches('[data-promptfit]'));
    const legacyRows = Array.from(bar.parentNode.children).filter((node) => node.matches('[data-promptfit]')
      && node.getAttribute('data-pf-owner') === owner);
    const owned = [...embedded, ...legacyRows];
    const existing = owned[0] || (bar.nextElementSibling && bar.nextElementSibling.matches('[data-promptfit]')
      ? bar.nextElementSibling : null);
    owned.slice(1).forEach((node) => node.remove());
    if (existing && existing.getAttribute('data-pf-key') === meta.key && healthy(existing)) {
      if (existing.parentNode !== bar || bar.lastElementChild !== existing) bar.appendChild(existing);
      protectHost(existing);
      return false;
    }
    if (existing) {
      if (popAnchor && popAnchor.getRootNode && popAnchor.getRootNode().host === existing) closePopover();
      existing.remove();
    }
    const host = createWidget(est, meta);
    bar.appendChild(host);
    return true;
  }

  /* ---------------- badge di riserva ---------------- */
  let badgeHost = null;
  function showFallbackBadge(est, meta) {
    if (badgeHost && badgeHost.getAttribute('data-pf-key') === meta.key) return;
    hideFallbackBadge();
    badgeHost = document.createElement('div');
    badgeHost.setAttribute('data-promptfit-badge', '');
    badgeHost.setAttribute('data-pf-key', meta.key);
    badgeHost.style.cssText = 'position:fixed;right:16px;bottom:96px;z-index:2147483646;';
    applyScheme(badgeHost);
    const sh = badgeHost.attachShadow({ mode: 'open' });
    sh.innerHTML = `<style>
      .b{display:flex;align-items:center;gap:6px;padding:4px 8px;border-radius:999px;background:light-dark(#fff,#2b2b2b);color:light-dark(#1f1f1f,#ececec);
         box-shadow:0 2px 10px rgba(0,0,0,.2);font:12px system-ui,sans-serif}
      .t{opacity:.6}</style><div class="b"><span class="t">PromptFit</span><slot></slot></div>`;
    badgeHost.appendChild(createWidget(est, meta));
    document.body.appendChild(badgeHost);
  }
  function hideFallbackBadge() { if (badgeHost) { badgeHost.remove(); badgeHost = null; } }

  /** Cursore sopra un'icona: apre la scheda dopo un attimo, salvo una scheda già fissata. */
  function hoverEnter(anchorEl, est, meta, metric) {
    const selected = metricOf(metric);
    if (popHost && !popHover) return;
    if (popHost && popAnchor === anchorEl && popMetric === selected) { cancelHoverClose(); return; }
    if (hoverOpenTimer != null) clearTimeout(hoverOpenTimer);
    hoverOpenTimer = setTimeout(() => {
      hoverOpenTimer = null;
      if (!popHost || popHover) openPopover(anchorEl, est, meta, selected, { hover: true });
    }, HOVER_OPEN_MS);
  }
  function hoverLeave() {
    if (hoverOpenTimer != null) { clearTimeout(hoverOpenTimer); hoverOpenTimer = null; }
    scheduleHoverClose();
  }

  PF.widget = { build: BUILD, hoverEnter, hoverLeave, createWidget, ensureWidget, openPopover, togglePopover, closePopover, popoverHTML, blockValues,
    showReloadNotice, hideReloadNotice, pageScheme,
    showFallbackBadge, hideFallbackBadge, healthy, measureVisibility, visibilitySummary };
  if (PF.diagnostics && PF.diagnostics.needsReload) showReloadNotice();
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.widget;
})(typeof globalThis !== 'undefined' ? globalThis : this);
