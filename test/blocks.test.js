const test = require('node:test');
const assert = require('node:assert/strict');
const format = require('../src/ui/format.js');
const icons = require('../src/ui/icons.js');
const blocks = require('../src/ui/blocks.js');

test('equivalente energia: lampadina LED da 10 W, unità scelta per grandezza', () => {
  assert.deepEqual(
    [0.05, 1, 7, 30].map((wh) => format.equivalent('energy', wh).text),
    ['18 s', '6 min', '42 min', '3 ore']);
  assert.equal(format.equivalent('energy', 10).text, '1 ora');
  assert.equal(format.equivalent('energy', 1).icon, 'bulb');
});

test('equivalente CO2: metri e chilometri in auto (96,7 g/km)', () => {
  assert.equal(format.equivalent('co2', 1.5).text, '16 m');
  assert.equal(format.equivalent('co2', 200).text, '2,1 km');
  assert.equal(format.equivalent('co2', 1).icon, 'car');
});

test('equivalente acqua: gocce, cucchiaini, sorsi, bicchieri', () => {
  assert.equal(format.equivalent('water', 0.05).text, '1 goccia');
  assert.equal(format.equivalent('water', 1).text, '20 gocce');
  assert.equal(format.equivalent('water', 12).text, '2,4 cucchiaini');
  assert.equal(format.equivalent('water', 50).text, '2 sorsi');
  assert.equal(format.equivalent('water', 500).text, '2 bicchieri');
});

test('nessun equivalente per valori mancanti, negativi o metriche sconosciute', () => {
  for (const value of [NaN, null, undefined, -1]) assert.equal(format.equivalent('energy', value), null);
  assert.equal(format.equivalent('altro', 1), null);
});

test('ogni icona è un SVG autonomo con gradienti prefissati', () => {
  assert.deepEqual(icons.names, ['bolt', 'cloud', 'drop', 'bulb', 'car', 'glass', 'leaf', 'leafWithered']);
  for (const name of icons.names) {
    const svg = icons.icon(name);
    assert.match(svg, /^<svg [^>]*viewBox="0 0 48 48"/);
    for (const [, id] of svg.matchAll(/id="([^"]+)"/g)) assert.match(id, /^pf-/);
  }
  assert.equal(icons.icon('inesistente'), '');
});

test('tre blocchi doppi nell’ordine energia, CO2, acqua con valore ed equivalente', () => {
  const html = blocks.render({ energyWh: 7, co2g: 1.5, waterMl: 1 });
  assert.deepEqual([...html.matchAll(/data-metric="(\w+)"/g)].map((m) => m[1]), ['energy', 'co2', 'water']);
  assert.match(html, /<b>7<\/b><span>Wh<\/span>/);
  assert.match(html, /<b>42 min<\/b><span>lampadina LED accesa<\/span>/);
  assert.match(html, /<b>16 m<\/b><span>percorsi in auto<\/span>/);
  assert.match(html, /<b>20 gocce<\/b>/);
  assert.match(html, /aria-label="Energia: 7 Wh, circa 42 min lampadina LED accesa"/);
});

test('stima di riferimento con ≈ e valori non disponibili senza zero', () => {
  const html = blocks.render({ energyWh: 0.3, co2g: NaN, waterMl: 0.5 }, { approx: true });
  assert.match(html, /<b><span class="pf-approx">≈<\/span>0,3<\/b>/);
  assert.match(html, /pf-unavailable" data-metric="co2"/);
  assert.match(html, /N\/D non significa zero/);
  assert.doesNotMatch(html, /<b>0<\/b>/);
});

test('confronto col periodo precedente: risparmio in verde, aumento in rosso', () => {
  const html = blocks.render({ energyWh: 7, co2g: 1.5, waterMl: 1 }, { deltas: { energyWh: -3, co2g: 0, waterMl: 1 } });
  assert.match(html, /pf-delta pf-down">▼ 3 Wh<span>risparmiati<\/span>/);
  assert.match(html, /pf-delta pf-same">=<span>come prima<\/span>/);
  assert.match(html, /pf-delta pf-up">▲ 1 mL<span>in più<\/span>/);
  assert.doesNotMatch(blocks.render({ energyWh: 1, co2g: 1, waterMl: 1 }), /pf-delta/);
});

test('un confronto mancante non produce testo', () => {
  assert.equal(blocks.deltaInfo(NaN, 'Wh'), null);
  const html = blocks.render({ energyWh: 1, co2g: 1, waterMl: 1 }, { deltas: { energyWh: -1 } });
  assert.equal((html.match(/pf-delta /g) || []).length, 1);
});

test('in inglese cambiano parole, plurali e formato dei numeri', () => {
  const i18n = require('../src/ui/i18n.js');
  try {
    assert.equal(i18n.setLang('en-GB'), 'en');
    assert.equal(format.num(0.42), '0.42');
    assert.equal(format.num(1300), '1,300');
    assert.equal(format.equivalent('water', 0.05).text, '1 drop');
    assert.equal(format.equivalent('energy', 30).text, '3 hours');
    const html = blocks.render({ energyWh: 7, co2g: 1.5, waterMl: 1 }, { deltas: { energyWh: -3 } });
    assert.match(html, /<b>42 min<\/b><span>of an LED bulb<\/span>/);
    assert.match(html, /aria-label="Energy: 7 Wh, about 42 min of an LED bulb"/);
    assert.match(html, /<span>saved<\/span>/);
    assert.match(blocks.render({ energyWh: NaN }), /N\/A does not mean zero/);
  } finally { i18n.setLang(null); }
  assert.equal(i18n.lang(), 'it');
  assert.equal(format.num(0.42), '0,42');
});

test('dizionario: sei lingue con le stesse chiavi; le lingue non tradotte usano l’italiano fuori da Chrome', () => {
  const i18n = require('../src/ui/i18n.js');
  assert.deepEqual(i18n.SUPPORTED, ['it', 'en', 'es', 'fr', 'de', 'pt']);
  const base = Object.keys(i18n.DICT.it).sort();
  for (const code of i18n.SUPPORTED) assert.deepEqual(Object.keys(i18n.DICT[code]).sort(), base, code);
  try {
    assert.equal(i18n.setLang('zh-CN'), 'it');
    assert.equal(i18n.t('chiave.inesistente'), 'chiave.inesistente');
    assert.equal(i18n.setLang('es-MX'), 'es');
    assert.equal(format.num(1300.5), '1301');
    assert.equal(format.equivalent('water', 50).text, '2 sorbos');
    assert.equal(i18n.setLang('auto'), 'it');
    assert.equal(i18n.choice(), 'auto');
  } finally { i18n.setLang(null); }
});

test('fuori da Chrome una lingua non tradotta torna all’inglese se Chrome è in quella lingua', () => {
  const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
  const root = { chrome: { i18n: { getUILanguage: () => 'zh-CN' } } };
  vm.createContext(root);
  for (const file of ['locales/it.js', 'locales/en.js', 'i18n.js'])
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/ui', file), 'utf8'), root);
  assert.equal(root.PromptFit.i18n.lang(), 'en');
  root.chrome.i18n.getUILanguage = () => 'it-IT';
  assert.equal(root.PromptFit.i18n.lang(), 'it');
});

test('contachilometri: lancetta ruotata di punteggio × 1,8 gradi e tacca del record', () => {
  const gauge = require('../src/ui/gauge.js');
  const svg = gauge.render(82, 90);
  assert.match(svg, /--pf-angle:147.6deg/);
  assert.match(svg, /<text class="pf-score"[^>]*>82<\/text>/);
  assert.match(svg, /stroke-dasharray="3 3"/);
  assert.match(svg, /aria-label="efficienza: 82, Record 90"/);
  assert.deepEqual(gauge.point(0, 10).map(Math.round), [90, 100]);
  assert.deepEqual(gauge.point(100, 10).map(Math.round), [110, 100]);
});

test('contachilometri senza dati: niente lancetta, niente numeri inventati', () => {
  const gauge = require('../src/ui/gauge.js');
  const svg = gauge.render(null, null);
  assert.doesNotMatch(svg, /pf-needle|Record|NaN|undefined/);
  assert.match(svg, />–<\/text>/);
  assert.match(gauge.render(150, -5), /--pf-angle:180deg/, 'valori fuori scala vengono limitati');
});

test('con only si disegna un solo blocco, più grande', () => {
  const html = blocks.render({ energyWh: 7, co2g: 1.5, waterMl: 1 }, { only: 'water' });
  assert.deepEqual([...html.matchAll(/data-metric="(\w+)"/g)].map((m) => m[1]), ['water']);
  assert.match(html, /pf-blocks pf-single/);
  assert.equal([...blocks.render({ energyWh: 1, co2g: 1, waterMl: 1 }, { only: 'boh' }).matchAll(/data-metric=/g)].length, 3);
});

test('sotto una goccia: "meno di 1 goccia" invece di una frazione', () => {
  assert.equal(format.equivalent('water', 0.03).text, 'meno di 1 goccia');
  assert.equal(format.equivalent('water', 0.05).text, '1 goccia');
});

test('ogni consiglio e abitudine esiste in tutte le lingue', () => {
  const i18n = require('../src/ui/i18n.js');
  const training = require('../src/storage/training.js');
  const keys = [...training.DAILY_TIPS, 'habit.long-chat', 'habit.oversized-model', 'habit.reasoning-short',
    'tip.longChat', 'tip.reasoning', 'tip.lighterModel', 'coach.chat', 'coach.habit', 'coach.daily'];
  for (const key of keys) for (const lang of i18n.SUPPORTED) assert.ok(i18n.DICT[lang][key], lang + ': ' + key);
  assert.equal(i18n.count('habit.long-chat', 5).startsWith('5 risposte in chat'), true);
});

test('CO₂ con "g di CO₂" e numeri lunghi rimpiccioliti per restare nel riquadro', () => {
  const html = blocks.render({ energyWh: 0.0031, co2g: 1.5, waterMl: 1 });
  assert.match(html, /<b>1,5<\/b><span>g di CO₂<\/span>/);
  assert.match(html, /pf-block pf-xs" data-metric="energy"|pf-block pf-sm" data-metric="energy"/);
  assert.match(blocks.render({ energyWh: 7, co2g: 1, waterMl: 1 }), /class="pf-block" data-metric="energy"/);
});

test('sotto il metro l’auto si misura in centimetri', () => {
  assert.equal(format.equivalent('co2', 0.0047).text, '4,9 cm');
  assert.equal(format.equivalent('co2', 0.2).text, '2,1 m');
});

test('cambiare lingua avvisa chi ascolta solo se la lingua cambia davvero', () => {
  const i18n = require('../src/ui/i18n.js');
  const seen = [];
  i18n.onChange((code) => seen.push(code));
  try {
    i18n.setLang('it'); i18n.setLang('de'); i18n.setLang('de-AT'); i18n.setLang('auto');
    assert.deepEqual(seen, ['de', 'it']);
  } finally { i18n.setLang(null); }
});
