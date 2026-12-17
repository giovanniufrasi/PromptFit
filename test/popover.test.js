const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const format = require('../src/ui/format.js');
const widget = require('../src/ui/widget.js');
const source = fs.readFileSync(path.join(__dirname, '../src/ui/widget.js'), 'utf8');
const baseline = require('../src/estimator/estimator.js');
// La scheda mostra soltanto il titolo con il modello e il blocco dell'icona scelta.
test('la scheda ha titolo, modello e un solo blocco, senza righe tecniche', () => {
  const est = baseline.estimate({ modelSlug: 'gpt-4o', visibleOutputTokens: 50 });
  const html = widget.popoverHTML(est, { modelSlug: 'gpt-4o', modelLabel: 'GPT-4o', tokensExact: true }, 'energy');
  assert.match(html, /<h3>Questa risposta<\/h3><span>GPT-4o<\/span>/);
  assert.equal((html.match(/class="pf-block[" ]/g) || []).length, 1);
  assert.doesNotMatch(html, /<dl|pf-facts|<details|5°–95°|simulazioni|NaN|undefined|\{\w+\}/);
});

test('il modello non supportato resta segnato come stima approssimata', () => {
  const est = baseline.estimate({ modelSlug: 'gpt-99-sol', visibleOutputTokens: 50 });
  const html = widget.popoverHTML(est, { modelLabel: 'GPT-99 Sol' }, 'energy');
  assert.match(html, /<span>GPT-99 Sol<\/span>/);
  assert.match(html, /pf-approx">≈/);
  assert.doesNotMatch(html, /N\/D|NaN|undefined/);
});

test('energia, CO₂ e acqua restano separate: ogni scheda ha la sua unità', () => {
  const est = baseline.estimate({ modelSlug: 'gpt-4o', visibleOutputTokens: 50 });
  const energy = widget.popoverHTML(est, {}, 'energy');
  const co2 = widget.popoverHTML(est, {}, 'co2');
  const water = widget.popoverHTML(est, {}, 'water');
  assert.match(energy, /Wh/); assert.doesNotMatch(energy, /mL|CO₂/);
  assert.match(co2, /<span>g di CO₂<\/span>/); assert.doesNotMatch(co2, /mL|Wh/);
  assert.match(water, /mL/); assert.doesNotMatch(water, /Wh|CO₂/);
});

test('sotto il blocco: intervallo EcoLogits e collegamento alla fonte', () => {
  const est = baseline.estimate({ modelSlug: 'gpt-4o', visibleOutputTokens: 50 });
  const html = widget.popoverHTML(est, {}, 'co2');
  assert.match(html, /Intervallo EcoLogits: <span class="pf-nowrap">[0-9,]+–[0-9,]+ g di CO₂<\/span>/, "valore su una sola riga");
  assert.match(html, /<a href="https:\/\/ecologits\.ai\/latest\/methodology\/llm_inference\/" target="_blank" rel="noopener noreferrer">Fonte: EcoLogits<\/a>/);
  const none = widget.popoverHTML(baseline.estimate({ modelSlug: 'gpt-4o', visibleOutputTokens: NaN }), {}, 'energy');
  assert.doesNotMatch(none, /Intervallo/, 'nessun intervallo per una stima non disponibile');
});

const estimate = {
  model: { label: 'Modello di prova' }, samples: 2000, assumptions: ['Ipotesi di prova'],
  energyWh: { p5: .1, p50: .19, p95: .4 },
  co2g: { p5: .01, p50: .073, p95: .15 },
  waterMlOnsite: { p5: .03, p50: .09, p95: .2 },
  waterMlTotal: { p5: .3, p50: .7, p95: 1.5 },
  breakdown: { visibleOutputTokens: 100, inputTokensVisible: 20,
    hiddenReasoningTokens: { p5: 0, p50: 0, p95: 0 }, observedTps: 50 },
};
const meta = { key: 'test', modelSlug: 'model-test', tokensExact: true };

test('le stime storiche (Monte Carlo) mostrano il valore centrale senza errori', () => {
  assert.match(widget.popoverHTML(estimate, meta, 'energy'), /<b>0,19<\/b><span>Wh<\/span>/);
  assert.match(widget.popoverHTML(estimate, meta, 'water'), /<b>0,09<\/b><span>mL<\/span>/);
});

test('i valori letti dalla pagina restano escapati in tutte le schede', () => {
  for (const metric of ['energy', 'co2', 'water']) {
    const html = widget.popoverHTML(estimate, { ...meta, modelSlug: '<img src=x>' }, metric);
    assert.doesNotMatch(html, /<img/);
    assert.match(html, /&lt;img/);
  }
});

// Contratto delle API DOM usate dal controller del popover. La resa HTML/CSS
// viene verificata separatamente nella pagina di prova e nei test jsdom.
function environment() {
  const children = [], events = {}, timers = new Map();
  let reloads = 0;
  let timerId = 0;
  const document = {
    body: { appendChild(host) { children.push(host); } },
    querySelectorAll: () => children.filter((host) => 'data-promptfit-reload-notice' in host.attributes),
    addEventListener(type, callback) { events[type] = callback; },
    removeEventListener(type) { delete events[type]; },
    createElement() {
      const host = {
        attributes: {}, removed: false, style: {},
        setAttribute(name, value) { this.attributes[name] = value; },
        attachShadow() {
          const panel = { offsetHeight: 350, style: {} };
          const close = { addEventListener(type, callback) { this[type] = callback; } };
          this.shadowRoot = { innerHTML: '', querySelector: (selector) => selector === '.pop' ? panel : close };
          return this.shadowRoot;
        },
        remove() { this.removed = true; const at = children.indexOf(this); if (at >= 0) children.splice(at, 1); },
      };
      return host;
    },
  };
  const root = {
    document, innerWidth: 1280, innerHeight: 800, PromptFit: { format },
    location: { reload() { reloads++; } },
    setTimeout(callback) { const id = ++timerId; timers.set(id, callback); return id; },
    clearTimeout(id) { timers.delete(id); },
  };
  vm.createContext(root);
  for (const file of ['locales/it.js','locales/en.js','locales/es.js','locales/fr.js','locales/de.js','locales/pt.js','i18n.js'])
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/ui', file), 'utf8'), root);
  vm.runInContext(source, root);
  function anchor() {
    return { attributes: {}, setAttribute(name, value) { this.attributes[name] = value; },
      getBoundingClientRect: () => ({ left: 100, top: 500, bottom: 532 }),
    };
  }
  return { widget: root.PromptFit.widget, children, events, timers, anchor,
    get reloads() { return reloads; },
    flushTimers() { for (const [id, callback] of [...timers]) { timers.delete(id); callback(); } },
  };
}

test('l’avviso di ricarica è unico e ricarica la pagina soltanto al clic', () => {
  const env = environment();
  env.widget.showReloadNotice(); env.widget.showReloadNotice();
  assert.equal(env.children.length, 1);
  assert.equal(env.reloads, 0);
  assert.match(env.children[0].shadowRoot.innerHTML, /Ricarica pagina/);
  env.children[0].shadowRoot.querySelector('button').click();
  assert.equal(env.reloads, 1);
  env.widget.hideReloadNotice();
  assert.equal(env.children.length, 0);
});

test('passare da fulmine a goccia sostituisce il pannello senza un clic intermedio', () => {
  const env = environment(), energy = env.anchor(), water = env.anchor();
  env.widget.togglePopover(energy, estimate, meta, 'energy');
  const first = env.children[0];
  env.widget.togglePopover(water, estimate, meta, 'water');
  assert.equal(env.children.length, 1);
  assert.equal(first.removed, true);
  assert.equal(env.children[0].attributes['data-pf-metric'], 'water');
  assert.equal(energy.attributes['aria-expanded'], 'false');
  assert.equal(water.attributes['aria-expanded'], 'true');
});

test('cliccare di nuovo la stessa icona chiude il suo pannello', () => {
  const env = environment(), anchor = env.anchor();
  env.widget.togglePopover(anchor, estimate, meta, 'water');
  env.flushTimers();
  env.events.mousedown({ composedPath: () => [anchor] });
  assert.equal(env.children.length, 1, 'mousedown sulla stessa icona non deve anticipare la chiusura');
  env.widget.togglePopover(anchor, estimate, meta, 'water');
  assert.equal(env.children.length, 0);
  assert.equal(anchor.attributes['aria-expanded'], 'false');
});

test('la stessa metrica su un\'altra risposta apre il pannello della nuova risposta', () => {
  const env = environment();
  env.widget.togglePopover(env.anchor(), estimate, meta, 'energy');
  const first = env.children[0];
  env.widget.togglePopover(env.anchor(), estimate, { ...meta, key: 'second' }, 'energy');
  assert.equal(first.removed, true);
  assert.equal(env.children.length, 1);
  assert.equal(env.children[0].attributes['data-pf-metric'], 'energy');
});

test('Esc e clic esterno chiudono il pannello', () => {
  const env = environment(), anchor = env.anchor();
  env.widget.openPopover(anchor, estimate, meta, 'water'); env.flushTimers();
  env.events.keydown({ key: 'Escape' });
  assert.equal(env.children.length, 0);
  env.widget.openPopover(anchor, estimate, meta, 'energy'); env.flushTimers();
  env.events.mousedown({ composedPath: () => [] });
  assert.equal(env.children.length, 0);
});

test('chiudere prima del ritardo dei listener non lascia handler pendenti', () => {
  const env = environment(), anchor = env.anchor();
  env.widget.togglePopover(anchor, estimate, meta, 'energy');
  env.widget.togglePopover(anchor, estimate, meta, 'energy');
  assert.equal(env.timers.size, 0);
  env.flushTimers();
  assert.deepEqual(Object.keys(env.events), []);
});

test('il cursore apre la scheda dopo un attimo e uscendo la chiude', () => {
  const env = environment(), anchor = env.anchor();
  env.widget.hoverEnter(anchor, estimate, meta, 'co2');
  assert.equal(env.children.length, 0, 'nessuna apertura immediata');
  env.flushTimers();
  assert.equal(env.children.length, 1);
  assert.equal(env.children[0].attributes['data-pf-metric'], 'co2');
  env.widget.hoverLeave();
  env.flushTimers();
  assert.equal(env.children.length, 0);
});

test('un passaggio rapido del cursore non apre nulla', () => {
  const env = environment(), anchor = env.anchor();
  env.widget.hoverEnter(anchor, estimate, meta, 'energy');
  env.widget.hoverLeave();
  env.flushTimers();
  assert.equal(env.children.length, 0);
});

test('il clic fissa la scheda aperta col cursore, e il cursore non sostituisce una scheda fissata', () => {
  const env = environment(), first = env.anchor(), other = env.anchor();
  env.widget.hoverEnter(first, estimate, meta, 'water'); env.flushTimers();
  env.widget.togglePopover(first, estimate, meta, 'water');
  assert.equal(env.children.length, 1, 'il clic fissa, non chiude');
  env.widget.hoverLeave(); env.flushTimers();
  assert.equal(env.children.length, 1, 'fissata: resta aperta uscendo');
  const pinned = env.children[0];
  env.widget.hoverEnter(other, estimate, meta, 'energy'); env.flushTimers();
  assert.equal(env.children[0], pinned);
  env.widget.togglePopover(first, estimate, meta, 'water');
  assert.equal(env.children.length, 0, 'secondo clic chiude');
});
