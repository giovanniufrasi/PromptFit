/**
 * PromptFit — icone illustrate in stile 3D morbido (sfumature, riflesso, ombra).
 *
 * Disegnate per PromptFit: lo stile si ispira alle icone illustrate delle app
 * di viaggio recenti, ma nessuna forma è copiata. Ogni icona è un SVG 48×48
 * autonomo; gli id dei gradienti hanno il prefisso pf- e il nome dell'icona,
 * così più copie della stessa icona nella pagina usano definizioni identiche.
 */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});

  const svg = (name, body, label) => '<svg class="pf-icon pf-icon-' + name + '" viewBox="0 0 48 48" width="48" height="48"'
    + (label ? ' role="img" aria-label="' + label + '"' : ' aria-hidden="true"') + '>' + body + '</svg>';
  const shadow = '<ellipse cx="24" cy="44" rx="13" ry="2.6" fill="#000" opacity=".12"/>';
  const lin = (id, a, b, x2 = 0, y2 = 1) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + x2 + '" y2="' + y2 + '">'
    + '<stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>';

  const ICONS = {
    bolt: () => svg('bolt', '<defs>' + lin('pf-bolt-g', '#FFE27A', '#F4A100') + '</defs>' + shadow
      + '<path d="M27.5 4 10 26.5h11.2L18.5 43 38 19.2H26.4L31 4z" fill="url(#pf-bolt-g)" stroke="#D88400" stroke-width="1.4" stroke-linejoin="round"/>'
      + '<path d="M26.6 7.5 15.2 22.4h4.2" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>'),

    cloud: () => svg('cloud', '<defs>' + lin('pf-cloud-g', '#FFFFFF', '#BFCCDB') + '</defs>' + shadow
      + '<path d="M13.5 37C8.3 37 5 33.4 5 29.3c0-4 3.1-7.3 7.2-7.6C13.3 15.6 18.4 11 24.6 11c5.5 0 10.1 3.6 11.6 8.6 4.2.4 7.8 3.9 7.8 8.5 0 4.9-3.9 8.9-8.8 8.9z" fill="url(#pf-cloud-g)" stroke="#94A8BE" stroke-width="1.4"/>'
      + '<path d="M15.5 21.5c1.6-4.6 5.3-7 9.4-7" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>'),

    drop: () => svg('drop', '<defs>' + lin('pf-drop-g', '#8FDAFF', '#1F78E0') + '</defs>' + shadow
      + '<path d="M24 4.5S10 20.8 10 29.6A14 14 0 0 0 38 29.6C38 20.8 24 4.5 24 4.5z" fill="url(#pf-drop-g)" stroke="#1863BE" stroke-width="1.4"/>'
      + '<path d="M16.5 29c0-3.3 2.2-7.4 4.6-10.6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".65"/>'),

    bulb: () => svg('bulb', '<defs>' + lin('pf-bulb-g', '#FFF7C9', '#FFCE3A') + lin('pf-bulb-b', '#E3E7EC', '#8D96A1') + '</defs>' + shadow
      + '<g stroke="#F6B800" stroke-width="2" stroke-linecap="round" opacity=".8"><path d="M6 17h3.5M39.5 17H43M10.5 6.5l2.4 2.4M37.5 6.5l-2.4 2.4"/></g>'
      + '<path d="M24 5.5a12.5 12.5 0 0 0-7.3 22.6c1.4 1 2.3 2.6 2.3 4.3V33h10v-.6c0-1.7.9-3.3 2.3-4.3A12.5 12.5 0 0 0 24 5.5z" fill="url(#pf-bulb-g)" stroke="#E0A800" stroke-width="1.4"/>'
      + '<path d="M18 13.5c1.4-2.3 3.6-3.7 6.1-3.9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>'
      + '<rect x="18.5" y="33" width="11" height="7" rx="2.2" fill="url(#pf-bulb-b)" stroke="#7A838E" stroke-width="1.2"/>'
      + '<path d="M19 36.5h10" stroke="#7A838E" stroke-width="1.2"/>'),

    car: () => svg('car', '<defs>' + lin('pf-car-g', '#FF9C8A', '#E0473A') + lin('pf-car-w', '#EAF6FF', '#A9D3F5') + '</defs>' + shadow
      + '<path d="M7 32.5v-6.3c0-1.8 1.1-3.3 2.8-3.9l3.6-1.2 3.7-6.4c.8-1.4 2.3-2.2 3.9-2.2h9.6c1.5 0 2.9.7 3.7 2l3.9 6 2.6.9c1.8.6 3.2 2.3 3.2 4.3v6.8c0 1.1-.9 2-2 2H9c-1.1 0-2-.9-2-2z" fill="url(#pf-car-g)" stroke="#BF3328" stroke-width="1.4"/>'
      + '<path d="M17.2 21.4l2.6-4.7c.4-.7 1.1-1.1 1.9-1.1h3.6v5.8zm10.4 0v-5.8h2.5c.7 0 1.4.4 1.8 1l3.1 4.8z" fill="url(#pf-car-w)" stroke="#BF3328" stroke-width="1"/>'
      + '<path d="M11 25.5h3.5M33.5 25.5H37" stroke="#FFE7A8" stroke-width="2.4" stroke-linecap="round"/>'
      + '<g stroke="#2B2F36" stroke-width="1.2"><circle cx="15" cy="35" r="4.6" fill="#3A3F47"/><circle cx="33" cy="35" r="4.6" fill="#3A3F47"/></g>'
      + '<circle cx="15" cy="35" r="1.8" fill="#C9CED6"/><circle cx="33" cy="35" r="1.8" fill="#C9CED6"/>'),

    glass: () => svg('glass', '<defs>' + lin('pf-glass-w', '#A9E2FF', '#2F8BE6') + lin('pf-glass-g', '#FFFFFF', '#DDEBF7', 1, 0) + '</defs>' + shadow
      + '<path d="M12 7h24l-3.2 32.2c-.2 1.6-1.5 2.8-3.1 2.8H18.3c-1.6 0-2.9-1.2-3.1-2.8z" fill="url(#pf-glass-g)" fill-opacity=".75" stroke="#9DBBD6" stroke-width="1.4"/>'
      + '<path d="M13.9 19.5h20.2l-2 20c-.1.9-.9 1.5-1.8 1.5H17.7c-.9 0-1.7-.6-1.8-1.5z" fill="url(#pf-glass-w)"/>'
      + '<path d="M14.2 19.6c3.3-1.6 6.6 1.4 10 0 3.3-1.4 6.6-1.4 9.8 0" fill="none" stroke="#E6F6FF" stroke-width="1.6" stroke-linecap="round"/>'
      + '<path d="M16.4 11.5l2 26" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>'),

    leaf: () => svg('leaf', '<defs>' + lin('pf-leaf-g', '#A6E86A', '#2F9E4E', 1, 1) + '</defs>' + shadow
      + '<path d="M9 39C8 22 18 9 40 7c1.5 21-10 32-27 32z" fill="url(#pf-leaf-g)" stroke="#23813E" stroke-width="1.4" stroke-linejoin="round"/>'
      + '<path d="M11 39C17 29 25 21 34 14M20 29.5l-1-6M26 23.5l5 .5" fill="none" stroke="#E9FFD6" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>'
      + '<path d="M14.5 26c2.5-6.5 8.5-12.5 17-14.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45"/>', 'Giornata buona'),

    leafWithered: () => svg('leaf-withered', '<defs>' + lin('pf-leafw-g', '#E3C48E', '#9A6A38', 1, 1) + '</defs>' + shadow
      + '<path d="M10 40c-1-9 2-16 8-21 5-4 11-5 15-9 3 6 2 13-3 19-4 5-10 6-13 7-3 1-5 2-7 4z" fill="url(#pf-leafw-g)" stroke="#7C5226" stroke-width="1.4" stroke-linejoin="round"/>'
      + '<path d="M11 40c4-7 9-12 18-21M18 31l-1.5-4.5M23 26.5l4 .5" fill="none" stroke="#F6E4C2" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>'
      + '<path d="M29 15c1.5 1 2.5 2.5 3 4.5M15 37.5l-3 3.5" fill="none" stroke="#7C5226" stroke-width="1.4" stroke-linecap="round"/>', 'Giornata con spreco'),
  };

  function icon(name) { return ICONS[name] ? ICONS[name]() : ''; }

  PF.icons = { icon, names: Object.keys(ICONS) };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.icons;
})(typeof globalThis !== 'undefined' ? globalThis : this);
