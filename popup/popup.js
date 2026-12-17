/* PromptFit — popup: "Questa chat", interruttore Allenamento (contachilometri, risparmi, 7 giorni,
   consiglio) e, in una sezione richiusa, collegamento, riepilogo per modello, CSV e azzeramento. */
(async function () {
  const PF = globalThis.PromptFit;
  const f = PF.format;
  const $ = (id) => document.getElementById(id);
  const T = (key, params) => (PF.i18n ? PF.i18n.t(key, params) : key);
  const count = (key, n) => (PF.i18n ? PF.i18n.count(key, n) : String(n));
  const manifest = chrome.runtime.getManifest();
  $('version').textContent = `v${manifest.version}`;
  let probing = false;
  let reconnecting = false; // solo un clic su "Ricollega pagina" disattiva il pulsante, non i controlli periodici
  let needsReload = false;
  const isContextError = (err) => /extension context invalidated/i.test(String(err && err.message || err));
  const isMissingReceiver = (err) => /receiving end does not exist|could not establish connection/i.test(String(err && err.message || err));

  let lastStatus = null;
  function showConnection(status, report) {
    lastStatus = { status, report };
    needsReload = !!status.needsReload;
    $('reconnect').disabled = reconnecting || needsReload;
    // Il testo si traduce qui, così segue anche un cambio di lingua fatto nel popup.
    $('connectionStatus').textContent = status.key ? T(status.key, status.params || undefined) : status.text;
    $('connectionStatus').dataset.kind = status.kind;
    // Avviso in alto solo quando c'è da fare qualcosa; altrimenti lo stato resta tra le informazioni tecniche.
    const problem = status.kind === 'error' || status.kind === 'disconnected' || !!status.needsReload;
    $('problem').hidden = !problem;
    // Messaggio semplice nella lingua dell'utente; il testo tecnico resta nelle informazioni tecniche.
    $('problemText').textContent = !problem ? '' : status.needsReload ? T('problem.reload')
      : status.kind === 'disconnected' ? T('problem.disconnected') : T('problem.error');
    $('problemFix').hidden = !!status.needsReload;
    $('diagnostics').textContent = JSON.stringify(report, null, 2);
    const selection = report && report.modelSelection;
    $('activeModel').textContent = selection
      ? T('tech.selection', { model: selection.label + (selection.effort ? ' · ' + selection.effort : '') })
        + (selection.mode === 'auto' ? ' ' + T('tech.autoModel') : '')
      : report && report.ready ? T('tech.noSelector') : '';
  }

  async function checkConnection(reconnect = false) {
    if (probing) return;
    probing = true;
    reconnecting = reconnect;
    if (reconnect) $('reconnect').disabled = true;
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab || !PF.connectionStatus.supportedUrl(tab.url)) {
        showConnection({ kind: 'waiting', key: 'tech.openChat' },
          { extensionVersion: manifest.version, supportedPage: false });
        return;
      }
      let report = null;
      try { report = await chrome.tabs.sendMessage(tab.id, { type: `promptfit:rescan:${manifest.version}` }, { frameId: 0 }); }
      catch (err) { if (isContextError(err)) report = { needsReload: true }; }
      if (reconnect && !(report && report.needsReload)) {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: manifest.content_scripts[0].js,
          world: 'ISOLATED',
        });
        try {
          report = await chrome.tabs.sendMessage(tab.id, { type: `promptfit:rescan:${manifest.version}` }, { frameId: 0 });
        } catch (err) {
          if (isContextError(err) || isMissingReceiver(err)) report = { needsReload: true };
          else throw err;
        }
      }
      showConnection(PF.connectionStatus.statusOf(report), report || {
        extensionVersion: manifest.version, receiver: false,
      });
    } catch (err) {
      const report = { extensionVersion: manifest.version, needsReload: isContextError(err),
        message: String(err.message || err).slice(0, 250) };
      showConnection(report.needsReload ? PF.connectionStatus.statusOf(report)
        : { kind: 'error', key: 'tech.failed' }, report);
    } finally {
      probing = false;
      reconnecting = false;
      $('reconnect').disabled = needsReload;
    }
  }

  $('reconnect').addEventListener('click', () => checkConnection(true));
  $('problemFix').addEventListener('click', () => checkConnection(true));
  // "Informazioni tecniche": apre e chiude il riquadro con versione, stato e diagnostica.
  // Il popup di Chrome è alto al massimo 600 px: ciò che si apre in fondo finirebbe sotto il bordo
  // visibile. Dopo l'apertura la parte aperta viene portata in vista.
  const reveal = (el) => {
    if (el && typeof el.scrollIntoView === 'function') {
      const smooth = !(globalThis.matchMedia && globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches);
      el.scrollIntoView({ block: 'end', behavior: smooth ? 'smooth' : 'auto' });
    }
  };
  // Anteprima per la demo: il mese in corso con dati di esempio (dichiarati nella pagina).
  if ($('wrapPreview')) $('wrapPreview').addEventListener('click', () => {
    const d = new Date();
    openWrapped({ kind: 'month', year: d.getFullYear(), month: d.getMonth() }, true);
  });
  $('techToggle').addEventListener('click', () => {
    const open = $('tech').hidden;
    $('tech').hidden = !open;
    if ($('techToggle').setAttribute) $('techToggle').setAttribute('aria-expanded', String(open));
    if (open) reveal($('tech'));
  });
  if ($('more') && $('more').addEventListener) $('more').addEventListener('toggle', () => {
    if ($('more').open) reveal($('more').querySelector('.links') || $('more'));
  });
  checkConnection();
  setInterval(() => checkConnection(), 1500);

  /* ---------- testi, interruttore e numero sull'icona ---------- */
  const storageArea = chrome.storage && chrome.storage.local;
  const TRAINING_KEY = 'pf_training_enabled';
  let trainingOn = false;

  function applyStaticTexts() {
    if (!document.querySelectorAll) return;
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = T(el.getAttribute('data-i18n')); });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', T(el.getAttribute('data-i18n-aria'))); });
    if (lastStatus) showConnection(lastStatus.status, lastStatus.report); // lo stato già noto, nella nuova lingua
    if (document.documentElement && PF.i18n) document.documentElement.lang = PF.i18n.lang();
  }
  function showTraining(on) {
    trainingOn = !!on;
    $('training').setAttribute && $('training').setAttribute('aria-checked', String(trainingOn));
    $('trainingSection').hidden = !trainingOn;
  }
  /** In allenamento l'icona dell'estensione mostra l'efficienza, colorata come il contachilometri. */
  function updateBadge(score) {
    if (PF.toolbarIcon) PF.toolbarIcon.show(trainingOn ? score : NaN).catch(() => {});
  }

  async function activeConversationKey() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      return tab && PF.connectionStatus.supportedUrl(tab.url) && PF.training
        ? PF.training.conversationKeyFromUrl(tab.url) : null;
    } catch (_) { return null; }
  }

  // Ambito dei blocchi: "chat" (la chat aperta, o oggi fuori da una chat) oppure "all" (tutte le chat).
  const SCOPE_KEY = 'pf_scope', PERIOD_KEY = 'pf_all_period';
  let scopeMode = 'chat';

  /** Energia grande in Wh, kWh, MWh, GWh o TWh, con due o tre cifre significative. */
  function bigEnergy(wh) {
    const units = [['TWh', 1e12], ['GWh', 1e9], ['MWh', 1e6], ['kWh', 1e3], ['Wh', 1]];
    const [unit, size] = units.find(([, s]) => Math.abs(wh) >= s) || units[units.length - 1];
    return f.num(wh / size) + ' ' + unit;
  }
  /** "1,2 miliardi", "1.2 billion"... nella lingua dell'interfaccia. */
  function bigCount(n) {
    try { return new Intl.NumberFormat(PF.i18n ? PF.i18n.locale() : 'it-IT', { notation: 'compact', compactDisplay: 'long', maximumFractionDigits: 1 }).format(n); }
    catch (_) { return String(n); }
  }
  /** Equivalente dell'energia moltiplicata: famiglie per un anno, o una famiglia per N giorni. */
  function households(w) {
    const years = w.households;
    const locale = PF.i18n ? PF.i18n.locale() : 'it-IT';
    if (years >= 1) {
      const n = Math.round(years);
      const form = PF.i18n ? PF.i18n.plural('world.homesYear', n) : T('world.homesYear');
      return String(form).replace('{n}', n.toLocaleString(locale));
    }
    return count('world.homeDays', Math.max(1, Math.round(years * 365)));
  }

  function renderWorld(w) {
    $('world').hidden = !w;
    if (!w) return;
    if ($('world').dataset) $('world').dataset.kind = w.kind;
    const params = { users: bigCount(w.users), period: T('world.period.' + w.days), prev: T('world.prev.' + w.days) };
    if (w.kind !== 'clean') Object.assign(params, { energy: bigEnergy(w.wh), equivalent: households(w) });
    $('worldText').textContent = T('world.' + w.kind, params);
    $('worldLabel').textContent = T('world.title');
    $('worldSource').textContent = T('world.source');
  }

  function renderScope(view, key, all) {
    const allMode = scopeMode === 'all';
    const days = Number($('allPeriod').value);
    const scope = allMode ? PF.training.allChats(all, { days }) : key ? view.chat : view.today;
    $('scopeTitle').textContent = T(key ? 'popup.thisChat' : 'popup.today');
    $('scopeChat').setAttribute('aria-selected', String(!allMode));
    $('scopeAll').setAttribute('aria-selected', String(allMode));
    $('allPeriod').hidden = !allMode;
    $('scopeCount').textContent = !scope.responses ? ''
      : allMode ? T('popup.allCount', { responses: count('popup.answers', scope.responses), chats: count('popup.chats', scope.chats) })
        : count('popup.responses', scope.responses);
    // Nessuna risposta: messaggio. Risposte senza stima: blocchi N/D, non "nessuna risposta".
    const empty = !scope.responses;
    const values = scope.totals || { energyWh: NaN, co2g: NaN, waterMl: NaN };
    $('blocks').innerHTML = empty || !PF.blocks ? '' : PF.blocks.render(values);
    $('scopeEmpty').hidden = !empty;
    $('scopeEmpty').textContent = !empty ? '' : allMode ? T('popup.noData') : T(key ? 'popup.noChatData' : 'popup.noTodayData');
    renderWorld(allMode && PF.training.world ? PF.training.world(all, { days }) : null);
  }

  function renderTraining(view) {
    $('gauge').innerHTML = PF.gauge ? PF.gauge.render(view.score, null, { compact: true }) : '';
    const has = Number.isFinite(view.score);
    // Senza risposte oggi: trattino grigio al posto del numero, che comparirà con la prima risposta.
    $('gaugeScore').textContent = has ? String(Math.round(view.score)) : '––';
    $('gaugeScore').parentNode.setAttribute('data-zone', !has ? 'none' : view.score >= (PF.training ? PF.training.THRESHOLDS.goodDayScore : 80) ? 'good' : view.score >= 50 ? 'mid' : 'low');
    $('gaugeLabel').textContent = T('gauge.label');
    $('gaugeCaption').textContent = T(has ? 'gauge.caption' : 'gauge.empty');
    // Freccia: effetto dell'ultima risposta sull'efficienza di oggi.
    const change = view.lastChange;
    $('gaugeChange').hidden = !change;
    if (change) {
      $('gaugeChange').className = 'change ' + (change.delta > 0 ? 'up' : change.delta < 0 ? 'down' : 'same');
      $('gaugeChange').textContent = change.delta > 0 ? count('gauge.lastUp', change.delta)
        : change.delta < 0 ? count('gauge.lastDown', -change.delta) : T('gauge.lastSame');
    }
    const deltas = view.comparison.deltas;
    if (deltas && PF.blocks) {
      $('savings').innerHTML = [['energyWh', 'Wh'], ['co2g', T('unit.co2')], ['waterMl', 'mL']].map(([field, unit]) => {
        const d = PF.blocks.deltaInfo(deltas[field], unit);
        return d ? '<div class="pf-delta ' + d.cls + '">' + d.text + '<span>' + d.note + '</span></div>' : '<div></div>';
      }).join('');
      $('savingsCaption').textContent = T('popup.savingsCaption');
    } else {
      $('savings').innerHTML = '';
      $('savingsCaption').textContent = T('popup.noComparison');
    }
    $('streak').textContent = view.streak ? count('popup.streak', view.streak) : T('popup.streakZero');
    const locale = PF.i18n ? PF.i18n.locale() : 'it-IT';
    const week = $('week');
    if (week.replaceChildren && document.createElement) {
      week.replaceChildren(...view.days.map((day) => {
        const li = document.createElement('li');
        li.className = day.state + (day.today ? ' today' : '');
        const name = new Date(day.start).toLocaleDateString(locale, { weekday: 'long' });
        li.setAttribute('aria-label', name + ': ' + T('day.' + day.state) + (day.today ? ' (' + T('day.today') + ')' : ''));
        const leaf = document.createElement('div');
        leaf.className = 'leaf';
        if (day.state !== 'none' && PF.icons) leaf.innerHTML = PF.icons.icon(day.state === 'good' ? 'leaf' : 'leafWithered');
        const label = document.createElement('span');
        label.textContent = new Date(day.start).toLocaleDateString(locale, { weekday: 'narrow' });
        li.append(leaf, label);
        return li;
      }));
    }
    // Il coach: un consiglio alla volta (chat aperta, abitudine della settimana, consiglio del giorno).
    const advice = view.coach || (view.tip ? { kind: 'chat', ...view.tip } : null);
    $('tip').hidden = !advice;
    if (advice) {
      const p = advice.params || {};
      const text = p.n != null ? count(advice.key, p.n)
        : T(advice.key, p.ratio != null ? { ...p, ratio: f.num(p.ratio) } : p);
      if ($('tip').dataset) $('tip').dataset.kind = advice.kind;
      $('tipLabel').textContent = T('coach.' + advice.kind);
      $('tipText').textContent = text;
    }
  }

  /** Apre il riepilogo in una scheda nuova; demo = dati di esempio per l'anteprima. */
  function openWrapped(item, demo = false) {
    const q = new URLSearchParams({ kind: item.kind, y: String(item.year), m: String(item.month || 0) });
    if (demo) q.set('demo', '1');
    const url = chrome.runtime.getURL('wrapped/wrapped.html?' + q.toString());
    if (chrome.tabs && chrome.tabs.create) chrome.tabs.create({ url });
  }
  /** Link "Il tuo novembre è pronto" negli ultimi giorni del mese (e "Il tuo 2026" a fine anno). */
  function renderWrapLinks(all) {
    const box = $('wrapLinks');
    if (!PF.wrapped || !box || !document.createElement) return;
    // Solo periodi con almeno una risposta; una sola pastiglia: a cavallo di fine anno l'anno
    // (dal suo riepilogo si passa a dicembre).
    const used = (item) => { const b = PF.wrapped.bounds(item.kind, item.year, item.month); return (all || []).some((r) => r && r.ts >= b.from && r.ts < b.to); };
    const items = PF.wrapped.available(Date.now()).filter(used).slice(0, 1);
    box.hidden = !items.length;
    const locale = PF.i18n ? PF.i18n.locale() : 'it-IT';
    const nodes = items.map((item) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'wrap-link';
      const name = item.kind === 'year' ? String(item.year)
        : new Intl.DateTimeFormat(locale, { month: 'long' }).format(new Date(item.year, item.month, 1));
      // Pastiglia corta ("🎁 novembre"); la frase intera resta come suggerimento e per i lettori di schermo.
      const full = T('wrap.ready.' + item.kind, { month: name, year: item.year });
      b.textContent = '🎁 ' + name;
      b.title = full;
      b.setAttribute('aria-label', full);
      b.addEventListener('click', () => openWrapped(item));
      return b;
    });
    box.replaceChildren(...nodes);
  }

  async function render() {
    const all = await PF.storage.loadAll();
    renderWrapLinks(all);
    // Consumi per modello nel periodo scelto (sezione "Impostazioni e dati").
    const report = PF.recordsReport.summarize(all, { days: Number($('period').value) });
    $('summary').textContent = report.responses
      ? count('popup.summaryResponses', report.responses)
        + (report.estimated ? ' · ' + f.num(report.totals.energyWh) + ' Wh' : '')
      : T('popup.noData');
    $('methodNote').textContent = report.archived ? count('popup.archived', report.archived) : '';
    $('methodNote').hidden = !report.archived;
    const list = $('byModel');
    list.replaceChildren(...report.byModel.map((entry) => {
      const li = document.createElement('li');
      const [name, profile] = String(entry.label).split(' → ');
      const left = document.createElement('div'); left.className = 'name';
      left.textContent = name === 'Non identificato' ? T('popup.unknownModel') : name;
      if (profile) { const s = document.createElement('small'); s.textContent = T('popup.estimatedAs', { model: profile }); left.appendChild(s); }
      const right = document.createElement('div'); right.className = 'num';
      right.textContent = entry.estimated ? f.num(entry.wh) + ' Wh' : 'N/D';
      const n = document.createElement('small'); n.textContent = count('popup.responses', entry.responses); right.appendChild(n);
      li.append(left, right);
      return li;
    }));
    if (!PF.training) return;
    // Parte principale: "Questa chat" (o "Oggi") e, in allenamento, contachilometri, risparmi e settimana.
    const key = await activeConversationKey();
    const view = PF.training.summary(all, { conversationKey: key });
    renderScope(view, key, all);
    renderTraining(view);
    updateBadge(view.score);
  }

  /** Menu della lingua: "Automatica" (lingua di Chrome) e ogni lingua scritta nella propria lingua. */
  function fillLanguages() {
    const select = $('lang');
    if (!PF.i18n || !select.replaceChildren || !document.createElement) return;
    const option = (value, text) => { const o = document.createElement('option'); o.value = value; o.textContent = text; return o; };
    select.replaceChildren(option('auto', T('lang.auto')), ...PF.i18n.languages().map((l) => option(l.code, l.name)));
    select.value = PF.i18n.choice();
  }

  async function initPreferences() {
    if (PF.i18n && PF.i18n.ready) await PF.i18n.ready;
    fillLanguages();
    applyStaticTexts();
    if (PF.blocks && PF.gauge && $('componentsCss')) $('componentsCss').textContent = PF.blocks.CSS + PF.gauge.CSS;
    if (storageArea && storageArea.get) {
      try { const saved = await storageArea.get(TRAINING_KEY); showTraining(saved && saved[TRAINING_KEY]); }
      catch (_) { showTraining(false); }
      try {
        const saved = await storageArea.get([SCOPE_KEY, PERIOD_KEY]) || {};
        if (saved[SCOPE_KEY] === 'all' || saved[SCOPE_KEY] === 'chat') scopeMode = saved[SCOPE_KEY];
        if (['1', '7', '30', '0'].includes(saved[PERIOD_KEY])) $('allPeriod').value = $('period').value = saved[PERIOD_KEY];
      } catch (_) { /* restano "chat" e 7 giorni */ }
    }
  }
  $('training').addEventListener('click', async () => {
    showTraining(!trainingOn);
    if (storageArea && storageArea.set) await storageArea.set({ [TRAINING_KEY]: trainingOn });
    render().catch(operationError);
  });
  $('lang').addEventListener('change', async () => {
    if (PF.i18n) await PF.i18n.save($('lang').value);
    fillLanguages();
    applyStaticTexts();
    render().catch(operationError);
  });
  if (chrome.storage && chrome.storage.onChanged && chrome.storage.onChanged.addListener) {
    // I totali si aggiornano anche a popup aperto, quando arriva una nuova risposta.
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && PF.recordStore && changes[PF.recordStore.KEY]) render().catch(operationError);
    });
  }

  function operationError(err) {
    if (isContextError(err)) {
      const report = { needsReload: true };
      showConnection(PF.connectionStatus.statusOf(report), report);
      $('summary').textContent = T('popup.reopen');
    } else {
      $('summary').textContent = T('popup.dataError');
      console.warn('[PromptFit] operazione sui dati fallita', err);
    }
  }

  $('export').addEventListener('click', async () => {
    try {
      const blob = new Blob([PF.recordsReport.toCSV(await PF.storage.loadAll())], { type: 'text/csv' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `promptfit_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (err) { operationError(err); }
  });
  $('clear').addEventListener('click', async () => {
    if (!confirm(T('popup.confirmClear'))) return;
    try {
      await PF.storage.clearAll();
      await render();
    } catch (err) { operationError(err); }
  });
  // Un solo periodo: "Tutte le chat" e "Consumi per modello" si muovono insieme.
  const syncPeriod = (from, to) => { $(to).value = $(from).value; saveScope(); return render().catch(operationError); };
  $('period').addEventListener('change', () => syncPeriod('period', 'allPeriod'));
  const saveScope = () => { try { if (storageArea) storageArea.set({ [SCOPE_KEY]: scopeMode, [PERIOD_KEY]: $('allPeriod').value }); } catch (_) {} };
  for (const [id, mode] of [['scopeChat', 'chat'], ['scopeAll', 'all']]) {
    $(id).addEventListener('click', () => { scopeMode = mode; saveScope(); render().catch(operationError); });
  }
  $('allPeriod').addEventListener('change', () => syncPeriod('allPeriod', 'period'));
  initPreferences().catch(() => {}).then(() => render()).catch(operationError);
})();
