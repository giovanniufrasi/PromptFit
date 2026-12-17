/**
 * PromptFit — componente "tre blocchi doppi".
 *
 * Ogni blocco ha sopra il consumo misurato (fulmine, nuvola, goccia) e sotto lo
 * stesso consumo tradotto in un oggetto quotidiano. Lo stesso componente serve
 * la scheda della singola risposta e il popup (totale della chat o della
 * settimana): cambiano solo i numeri passati.
 *
 * render() è una funzione pura che restituisce HTML: si usa dentro uno Shadow
 * DOM (scheda della risposta) o nel popup, insieme a CSS.
 */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const F = () => PF.format;
  const I = () => PF.icons;
  const T = (key) => (PF.i18n ? PF.i18n.t(key) : key);

  const METRICS = [
    { key: 'energy', field: 'energyWh', unit: 'Wh', icon: 'bolt' },
    { key: 'co2', field: 'co2g', unit: 'g CO₂e', shortUnit: 'g', icon: 'cloud' },
    { key: 'water', field: 'waterMl', unit: 'mL', icon: 'drop' },
  ];

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const CSS = `
    .pf-blocks { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px;
      font: 13px/1.3 system-ui, -apple-system, "Segoe UI", sans-serif; color: light-dark(#1f2328, #ececec); }
    /* Colori chiaro/scuro con light-dark(): seguono il color-scheme dell'elemento che contiene i blocchi
       (il tema di ChatGPT nella pagina, quello del sistema nel popup). */
    .pf-block { display: flex; flex-direction: column; border-radius: 16px; overflow: hidden;
      background: light-dark(#fff, #2a2a2a); border: 1px solid light-dark(rgba(0,0,0,.07), rgba(255,255,255,.08));
      box-shadow: 0 1px 2px light-dark(rgba(0,0,0,.05), rgba(0,0,0,.2)), 0 4px 14px light-dark(rgba(0,0,0,.06), rgba(0,0,0,.35)); }
    .pf-top { display: flex; align-items: center; gap: 4px; padding: 10px 10px 8px; }
    .pf-top .pf-icon { width: 30px; height: 30px; flex: 0 0 30px; }
    .pf-val { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 3px; min-width: 0; overflow-wrap: anywhere; }
    .pf-top { min-width: 0; }
    .pf-sm .pf-val b { font-size: 16px; }
    .pf-xs .pf-val b { font-size: 14px; }
    .pf-eq { min-width: 0; overflow-wrap: anywhere; }
    .pf-val b { font-size: 18px; font-weight: 700; letter-spacing: -.02em; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .pf-approx { font-size: 13px; font-weight: 600; opacity: .6; margin-right: 1px; }
    /* Nei tre blocchi affiancati l'unità sta sempre sotto il numero, così i tre blocchi restano allineati. */
    .pf-blocks:not(.pf-single) .pf-val { flex-direction: column; align-items: flex-start; row-gap: 1px; }
    .pf-blocks:not(.pf-single) .pf-val span { line-height: 1.1; }
    .pf-blocks.pf-single { grid-template-columns: minmax(0, 1fr); }
    .pf-single .pf-top { justify-content: center; padding: 12px 12px 10px; }
    .pf-single .pf-top .pf-icon { width: 34px; height: 34px; flex-basis: 34px; }
    .pf-single .pf-val b { font-size: 24px; }
    .pf-single .pf-bottom .pf-icon { width: 56px; height: 56px; }
    .pf-single .pf-eq b { font-size: 16px; }
    .pf-val span { font-size: 11px; opacity: .65; white-space: nowrap; }
    .pf-bottom { flex: 1; display: flex; flex-direction: column; align-items: center; text-align: center;
      gap: 2px; padding: 10px 8px 12px; border-radius: 14px 14px 0 0; }
    .pf-bottom .pf-icon { width: 46px; height: 46px; margin-bottom: 2px; }
    .pf-eq b { display: block; font-size: 14px; font-weight: 700; font-variant-numeric: tabular-nums; }
    .pf-eq span { display: block; font-size: 11px; opacity: .7; }
    .pf-block[data-metric="energy"] .pf-bottom { background: linear-gradient(180deg, light-dark(#FFF7D6, #3b3424), light-dark(#FFEFB8, #463c22)); }
    .pf-block[data-metric="co2"] .pf-bottom { background: linear-gradient(180deg, light-dark(#F1F4F8, #30343a), light-dark(#E2E8F0, #383d45)); }
    .pf-block[data-metric="water"] .pf-bottom { background: linear-gradient(180deg, light-dark(#E7F4FF, #23323f), light-dark(#D2EAFF, #233a4d)); }
    .pf-delta { margin-top: 6px; text-align: center; font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; }
    .pf-delta span { display: block; font-size: 11px; font-weight: 500; }
    .pf-delta.pf-down { color: light-dark(#1E8E4A, #5DD38C); }
    .pf-delta.pf-up { color: light-dark(#C2412D, #FF8A73); }
    .pf-delta.pf-same { opacity: .6; font-weight: 500; }
    .pf-cell { display: flex; flex-direction: column; min-width: 0; }
    .pf-cell > .pf-block { flex: 1; }
    .pf-unavailable .pf-val b { opacity: .5; }
  `;

  /** Testo del confronto: negativo = consumato meno = risparmio. */
  function deltaInfo(delta, unit) {
    if (!Number.isFinite(delta)) return null;
    const f = F();
    if (Math.abs(delta) < 1e-9) return { cls: 'pf-same', text: '=', note: T('delta.same') };
    if (delta < 0) return { cls: 'pf-down', text: '▼ ' + f.num(-delta) + ' ' + unit, note: T('delta.saved') };
    return { cls: 'pf-up', text: '▲ ' + f.num(delta) + ' ' + unit, note: T('delta.more') };
  }

  /**
   * @param {{energyWh:number, co2g:number, waterMl:number}} values
   * @param {{approx?:boolean, only?:'energy'|'co2'|'water', deltas?:{energyWh?:number, co2g?:number, waterMl?:number}}} [opts]
   *   approx: aggiunge ≈ (stima di riferimento); only: un solo blocco (scheda della
   *   singola icona); deltas: confronto col periodo precedente.
   */
  function render(values, opts = {}) {
    const f = F(), icons = I();
    const prefix = opts.approx ? '≈ ' : '';
    const chosen = opts.only ? METRICS.filter((m) => m.key === opts.only) : [];
    const list = chosen.length ? chosen : METRICS;
    const cells = list.map((m) => {
      const value = values ? values[m.field] : NaN;
      const ok = Number.isFinite(value);
      const eq = ok ? f.equivalent(m.key, value) : null;
      const shown = ok ? prefix + f.num(value) : T('na');
      const unit = m.key === 'co2' ? T('unit.co2') : (m.shortUnit || m.unit);
      const label = T('metric.' + m.key) + ': ' + (ok ? shown + ' ' + m.unit
        + (eq ? ', ' + T('about') + ' ' + eq.text + ' ' + eq.label : '') : T('unavailable'));
      const delta = opts.deltas ? deltaInfo(opts.deltas[m.field], unit) : null;
      // Numeri lunghi (es. 0,0031) più piccoli, così restano dentro il riquadro.
      const size = shown.length >= 7 ? ' pf-xs' : shown.length >= 5 ? ' pf-sm' : '';
      return '<div class="pf-cell" role="listitem">'
        + '<div class="pf-block' + (ok ? '' : ' pf-unavailable') + size + '" data-metric="' + m.key + '" aria-label="' + esc(label) + '">'
        + '<div class="pf-top">' + icons.icon(m.icon) + '<div class="pf-val"><b>'
        + (ok && opts.approx ? '<span class="pf-approx">≈</span>' + esc(f.num(value)) : esc(shown)) + '</b>'
        + (ok ? '<span>' + esc(unit) + '</span>' : '') + '</div></div>'
        + '<div class="pf-bottom" aria-hidden="true">' + (eq ? icons.icon(eq.icon) + '<div class="pf-eq"><b>' + esc(eq.text)
          + '</b><span>' + esc(eq.label) + '</span></div>' : '<div class="pf-eq"><span>' + esc(T('naNotZero')) + '</span></div>') + '</div>'
        + '</div>'
        + (delta ? '<div class="pf-delta ' + delta.cls + '">' + esc(delta.text) + '<span>' + esc(delta.note) + '</span></div>' : '')
        + '</div>';
    });
    return '<div class="pf-blocks' + (list.length === 1 ? ' pf-single' : '') + '" role="list">' + cells.join('') + '</div>';
  }

  PF.blocks = { CSS, render, METRICS, deltaInfo };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.blocks;
})(typeof globalThis !== 'undefined' ? globalThis : this);
