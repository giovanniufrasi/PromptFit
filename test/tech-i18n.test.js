// Il pannello "Informazioni tecniche" parla la lingua dell'utente, come il resto del popup.
const test = require('node:test');
const assert = require('node:assert/strict');
for (const code of ['it', 'en', 'es', 'fr', 'de', 'pt']) require('../src/ui/locales/' + code + '.js');
const i18n = require('../src/ui/i18n.js');
globalThis.PromptFit.i18n = i18n;
const { statusOf } = require('../src/diagnostics/status.js');

const running = (extra = {}) => ({ ready: true, modules: { estimator: true, adapter: true, widget: true },
  scan: { responses: 2 }, page: { widgets: 2, widgetsInViewport: 2, widgetsEmpty: 0, widgetsInUserControls: 0 }, ...extra });

test('ogni chiave tech.* esiste in tutte e sei le lingue', () => {
  const keys = Object.keys(globalThis.PromptFit.locales.it.strings).filter((k) => k.startsWith('tech.'));
  assert.ok(keys.length >= 20);
  for (const code of ['en', 'es', 'fr', 'de', 'pt'])
    for (const key of keys) assert.ok(globalThis.PromptFit.locales[code].strings[key], code + ' ' + key);
});

test('lo stato della pagina è tradotto, con i numeri al loro posto', () => {
  try {
    i18n.setLang('en');
    assert.equal(statusOf(running()).text, 'Active: 2 responses currently loaded on the page, 2 visible on screen. ChatGPT only loads the messages near where you are.');
    i18n.setLang('de');
    assert.match(statusOf(null).text, /Seite neu verbinden/);
    i18n.setLang('it');
    assert.match(statusOf(running({ error: { stage: 'scan', message: 'x' } })).text, /^Errore durante scan: x$/);
  } finally { i18n.setLang('auto'); }
});
