/**
 * PromptFit — contachilometri dell'efficienza (SVG).
 *
 * Semicerchio dal rosso (0) al verde (100), lancetta sul punteggio e tacca
 * tratteggiata sul record. La lancetta è disegnata verso lo 0 e ruotata di
 * punteggio × 1,8 gradi; l'animazione CSS parte da 0 all'apertura.
 */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const T = (key) => (PF.i18n ? PF.i18n.t(key) : key);
  const CX = 100, CY = 100, R = 78;

  const clamp = (v) => Math.max(0, Math.min(100, v));
  /** Punto sull'arco: 0 = estremo sinistro, 100 = estremo destro. */
  function point(value, radius) {
    const a = Math.PI * (1 - clamp(value) / 100);
    return [CX + radius * Math.cos(a), CY - radius * Math.sin(a)];
  }
  const fmt = (n) => Math.round(n * 10) / 10;

  const CSS = `
    .pf-gauge { display: block; width: 100%; max-width: 260px; margin: 0 auto; }
    .pf-gauge.pf-compact { max-width: none; }
    .pf-gauge .pf-needle { transform-origin: ${CX}px ${CY}px; transform: rotate(var(--pf-angle));
      animation: pf-sweep 900ms cubic-bezier(.2,.8,.2,1); }
    @keyframes pf-sweep { from { transform: rotate(0deg); } to { transform: rotate(var(--pf-angle)); } }
    @media (prefers-reduced-motion: reduce) { .pf-gauge .pf-needle { animation: none; } }
    .pf-gauge .pf-score { font: 700 30px system-ui, -apple-system, "Segoe UI", sans-serif; fill: currentColor; }
    .pf-gauge .pf-caption { font: 500 11px system-ui, -apple-system, "Segoe UI", sans-serif; fill: currentColor; opacity: .65; }
    .pf-gauge .pf-record { font: 600 9px system-ui, -apple-system, "Segoe UI", sans-serif; fill: currentColor; opacity: .7; }
    .pf-gauge .pf-track { stroke: rgba(127,127,127,.18); }
  `;

  /**
   * @param {number|null} score  efficienza 0–100, null se non ci sono dati
   * @param {number|null} best   record, null se assente
   * @param {{compact?:boolean}} [opts]  compact: solo arco, lancetta e foglie (numero e didascalia
   *   li mostra il popup accanto alla lancetta, così il popup resta sotto i 600 px di Chrome)
   */
  function render(score, best, opts = {}) {
    const compact = !!opts.compact;
    const has = Number.isFinite(score);
    const angle = has ? fmt(clamp(score) * 1.8) : 0;
    const [x0, y0] = point(0, R), [x1, y1] = point(100, R);
    const arc = 'M' + fmt(x0) + ' ' + fmt(y0) + ' A' + R + ' ' + R + ' 0 0 1 ' + fmt(x1) + ' ' + fmt(y1);
    let record = '';
    if (Number.isFinite(best)) {
      const [ax, ay] = point(best, R - 16), [bx, by] = point(best, R + 13), [lx, ly] = point(best, R + 21);
      record = '<line x1="' + fmt(ax) + '" y1="' + fmt(ay) + '" x2="' + fmt(bx) + '" y2="' + fmt(by)
        + '" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 3" opacity=".7"/>'
        + '<text class="pf-record" x="' + fmt(Math.max(2, Math.min(198, lx))) + '" y="' + fmt(ly - 4)
        + '" text-anchor="' + (lx > 160 ? 'end' : lx < 40 ? 'start' : 'middle') + '">' + T('gauge.record') + '</text>';
    }
    const icons = PF.icons;
    const leaf = (name, x) => icons ? '<g transform="translate(' + x + ' 104) scale(.42)">' + icons.icon(name) + '</g>' : '';
    const label = T('gauge.label') + ': ' + (has ? Math.round(score) : T('na'))
      + (Number.isFinite(best) ? ', ' + T('gauge.record') + ' ' + Math.round(best) : '');
    return '<svg class="pf-gauge' + (compact ? ' pf-compact' : '') + '" viewBox="0 0 200 ' + (compact ? 132 : 154) + '" role="img" aria-label="' + label + '">'
      + '<defs><linearGradient id="pf-gauge-g" x1="0" y1="0" x2="1" y2="0">'
      + '<stop offset="0" stop-color="#E5484D"/><stop offset=".5" stop-color="#F5B400"/><stop offset="1" stop-color="#30A46C"/>'
      + '</linearGradient></defs>'
      + '<path class="pf-track" d="' + arc + '" fill="none" stroke-width="18" stroke-linecap="round"/>'
      + '<path d="' + arc + '" fill="none" stroke="url(#pf-gauge-g)" stroke-width="14" stroke-linecap="round"/>'
      + record
      + (has ? '<g class="pf-needle" style="--pf-angle:' + angle + 'deg">'
        + '<path d="M' + CX + ' ' + (CY - 3.2) + ' L' + (CX - R + 14) + ' ' + CY + ' L' + CX + ' ' + (CY + 3.2) + 'z" fill="currentColor"/>'
        + '</g><circle cx="' + CX + '" cy="' + CY + '" r="7" fill="currentColor"/><circle cx="' + CX + '" cy="' + CY + '" r="2.6" fill="#fff"/>' : '')
      + (compact ? '' : '<text class="pf-score" x="' + CX + '" y="' + (CY + 36) + '" text-anchor="middle">' + (has ? Math.round(score) : '–') + '</text>'
        + '<text class="pf-caption" x="' + CX + '" y="' + (CY + 51) + '" text-anchor="middle">' + T('gauge.label') + '</text>')
      + leaf('leafWithered', 4) + leaf('leaf', 176)
      + '</svg>';
  }

  PF.gauge = { CSS, render, point };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.gauge;
})(typeof globalThis !== 'undefined' ? globalThis : this);
