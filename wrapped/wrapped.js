/* Pagina del riepilogo ("Wrapped"). URL: wrapped.html?kind=month&y=2026&m=10 (mese 0–11) oppure
   ?kind=year&y=2026; con &demo=1 usa dati di esempio, dichiarati in alto nella pagina. */
(function () {
  const PF = window.PromptFit;
  const $ = (id) => document.getElementById(id);
  const T = (key, params) => PF.i18n.t(key, params);
  const count = (key, n) => PF.i18n.count ? PF.i18n.count(key, n) : String(PF.i18n.plural(key, n)).replace('{n}', n);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const f = PF.format;

  const params = new URLSearchParams(location.search);
  const now = new Date();
  const kind = params.get('kind') === 'year' ? 'year' : 'month';
  const year = Number(params.get('y')) || now.getFullYear();
  const month = params.has('m') ? Math.min(11, Math.max(0, Number(params.get('m')))) : now.getMonth();
  const demo = params.get('demo') === '1';

  const locale = () => PF.i18n.locale();
  const monthName = (m, style = 'long') => new Intl.DateTimeFormat(locale(), { month: style }).format(new Date(2000, m, 1));
  const periodName = () => (kind === 'year' ? String(year) : monthName(month));
  const inPeriod = () => T('wrap.in.' + kind, { month: monthName(month), year });
  const energy = (wh) => {
    const [unit, size] = [['MWh', 1e6], ['kWh', 1e3], ['Wh', 1]].find(([, s]) => wh >= s) || ['Wh', 1];
    return f.num(wh / size) + ' ' + unit;
  };
  // Asse del grafico con i mesi abbreviati, legenda con i nomi interi.
  const barLabel = (b, style = 'short') => (kind === 'year' ? monthName(b.month, style) : `${b.firstDay}–${b.lastDay}`);

  /** Grafico a barre SVG: energia per settimana (mese) o per mese (anno); la barra migliore in verde. */
  function chart(w) {
    const W = 360, H = 200, top = 22, bottom = 22, n = w.bars.length, gap = n > 6 ? 6 : 14;
    const bw = (W - gap * (n - 1)) / n, max = Math.max(...w.bars.map((b) => b.energyWh), 1e-9);
    const bars = w.bars.map((b, i) => {
      const h = b.energyWh > 0 ? Math.max(3, (H - top - bottom) * b.energyWh / max) : 0;
      const x = i * (bw + gap), y = H - bottom - h;
      const best = w.best && b.index === w.best.index;
      return `<rect class="bar${best ? ' best' : ''}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="6"/>`
        + (n <= 6 && b.energyWh > 0 ? `<text class="val" x="${(x + bw / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}">${esc(f.num(b.energyWh))}</text>` : '')
        + `<text class="lbl" x="${(x + bw / 2).toFixed(1)}" y="${H - 6}">${esc(barLabel(b))}</text>`;
    }).join('');
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(T('wrap.chartTitle.' + kind))}">${bars}</svg>`;
  }

  function slides(w) {
    const title = T('wrap.title.' + kind, { month: monthName(month), year });
    if (w.empty) return [{ theme: 'intro', html: `<div class="big-emoji">🌱</div><h1>${esc(title)}</h1><p class="sub">${esc(T('wrap.empty'))}</p>` }];
    const main = w.headlines[0];
    const headline = (h) => T('wrap.h.' + h.key, { in: inPeriod(), pct: h.pct, n: h.n });
    const zone = w.score >= 80 ? '#7CF0A8' : w.score >= 50 ? '#FFD37A' : '#FF9C8A';
    const out = [
      { theme: 'intro', html: `<div class="big-emoji">🎁</div><h1>${esc(title)}</h1>`
        + `<p class="sub">${esc(count('popup.answers', w.responses))} · ${esc(count('popup.chats', w.chats))}</p>`
        + `<p class="note">${esc(count('wrap.days', w.daysUsed))}</p>` },
      { theme: 'total', html: `<p class="kicker">${esc(periodName())}</p><h2>${esc(T('wrap.totalTitle'))}</h2>`
        + (PF.blocks ? PF.blocks.render(w.totals) : '') },
      { theme: 'chart', html: `<h2>${esc(T('wrap.chartTitle.' + kind))}</h2>${chart(w)}<div class="legend">`
        + (w.best ? `<span>🏅 ${esc(T('wrap.best.' + kind, { label: barLabel(w.best, 'long') }))}</span>` : '')
        + (w.busiest && (!w.best || w.busiest.index !== w.best.index)
          ? `<span>🔥 ${esc(T('wrap.busiest.' + kind, { label: barLabel(w.busiest, 'long'), responses: count('popup.answers', w.busiest.responses) }))}</span>` : '')
        + '</div>' },
      { theme: 'eff', html: `<p class="kicker">${esc(T('wrap.effTitle'))}</p><div class="huge" style="color:${zone}">${w.score}%</div>`
        + `<p class="sub">${esc(T('wrap.effCaption'))}</p>`
        + `<p>🔥 ${esc(count('wrap.streak', w.streak))}</p>`
        + `<p class="note">${esc(w.avoidableWh > 0 ? T('wrap.avoidable', { energy: energy(w.avoidableWh) }) : T('wrap.noAvoidable'))}</p>` },
    ];
    if (w.topModel) out.push({ theme: 'model', html: `<p class="kicker">${esc(T('wrap.modelTitle.' + kind))}</p>`
      + `<div class="big-emoji">🤖</div><h1>${esc(w.topModel.label)}</h1>`
      + `<p class="sub">${esc(T('wrap.modelShare', { pct: Math.round(100 * w.topModel.share) }))}</p>` });
    out.push({ theme: 'final', final: true, html: `<div class="big-emoji">${esc(main.emoji)}</div><h2>${esc(headline(main))}</h2>`
      + (w.headlines.length > 1 ? `<div class="chips">${w.headlines.slice(1, 4).map((h) => `<span class="chip">${esc(h.emoji)} ${esc(T('wrap.chip.' + h.key))}</span>`).join('')}</div>` : '')
      + `<button class="again" type="button" id="again">${esc(T('wrap.again'))}</button>`
      + (demo && kind === 'month' ? `<button class="again ghost" type="button" id="toYear">${esc(T('wrap.previewYear'))} ›</button>` : '')
      + (!demo && kind === 'year' ? `<button class="again ghost" type="button" id="toMonth">${esc(T('wrap.ready.month', { month: monthName(11) }))} ›</button>` : '') });
    return out;
  }

  let list = [], index = 0, timer = null;
  const AUTO_MS = 7000;
  function show(i) {
    index = Math.max(0, Math.min(list.length - 1, i));
    const s = list[index];
    $('story').dataset.theme = s.theme;
    $('slide').innerHTML = s.html;
    $('progress').innerHTML = list.map((_, k) => `<span class="${k < index ? 'done' : k === index ? 'now' : ''}"></span>`).join('');
    $('prev').disabled = index === 0;
    $('next').disabled = index === list.length - 1;
    const again = $('again');
    if (again) again.addEventListener('click', (e) => { e.stopPropagation(); show(0); });
    const toYear = $('toYear');
    if (toYear) toYear.addEventListener('click', (e) => { e.stopPropagation(); location.search = '?kind=year&y=' + year + '&demo=1'; });
    const toMonth = $('toMonth');
    if (toMonth) toMonth.addEventListener('click', (e) => { e.stopPropagation(); location.search = '?kind=month&y=' + year + '&m=11'; });
    clearTimeout(timer);
    // avanza da solo come una storia; si ferma sull'ultima schermata
    if (index < list.length - 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setTimeout(() => show(index + 1), AUTO_MS);
  }

  async function records() {
    if (demo) {
      const prev = kind === 'year' ? { year: year - 1, month: 0 } : month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 };
      return [...PF.wrapped.demoRecords({ kind, year: prev.year, month: prev.month, seed: 3, worse: true }),
        ...PF.wrapped.demoRecords({ kind, year, month })];
    }
    try { return await PF.storage.loadAll(); } catch (_) { return []; }
  }

  async function start() {
    try { await PF.i18n.load(); } catch (_) { /* lingua del browser */ }
    if (PF.blocks) $('componentsCss').textContent = PF.blocks.CSS; // gli stessi blocchi del popup
    document.documentElement.lang = PF.i18n.lang();
    document.title = 'PromptFit · ' + T('wrap.title.' + kind, { month: monthName(month), year });
    $('demo').hidden = !demo;
    $('demo').textContent = T('wrap.demo');
    $('hint').textContent = T('wrap.hint');
    $('prev').setAttribute('aria-label', T('wrap.prev'));
    $('next').setAttribute('aria-label', T('wrap.next'));
    $('close').setAttribute('aria-label', T('wrap.close'));
    list = slides(PF.wrapped.summarize(await records(), { kind, year, month }));
    show(0);
  }

  $('prev').addEventListener('click', (e) => { e.stopPropagation(); show(index - 1); });
  $('next').addEventListener('click', (e) => { e.stopPropagation(); show(index + 1); });
  $('close').addEventListener('click', (e) => { e.stopPropagation(); window.close(); });
  // tocco sulla metà destra: avanti; sulla sinistra: indietro (come nelle storie)
  $('slide').addEventListener('click', (e) => { const r = $('story').getBoundingClientRect(); show(index + (e.clientX - r.left > r.width / 3 ? 1 : -1)); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === ' ') show(index + 1);
    else if (e.key === 'ArrowLeft') show(index - 1);
    else if (e.key === 'Escape') window.close();
  });
  start();
})();
