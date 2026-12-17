// Icona della barra in allenamento: badge di Chrome; i percorsi del logo sono assoluti.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('l’icona usa il badge di Chrome, con il colore della zona, e rimette una volta il logo normale', async () => {
  const calls = [];
  globalThis.chrome = { action: {
    setBadgeText: async (v) => calls.push(['text', v.text]),
    setBadgeBackgroundColor: async (v) => calls.push(['color', v.color]),
    setIcon: async (v) => calls.push(['icon', v]),
  } };
  try {
    const icon = require('../src/ui/toolbar-icon.js');
    await icon.show(83.4);
    await icon.show(NaN);
    assert.deepEqual(calls, [['icon', { path: { 16: '/icons/icon16.png', 32: '/icons/icon32.png' } }],
      ['text', '83'], ['color', '#30A46C'], ['text', '']]);
    assert.equal(icon.color(60), '#C98A00');
    assert.equal(icon.color(10), '#E5484D');
  } finally { delete globalThis.chrome; }
});

test('i percorsi del logo sono assoluti: dal popup setIcon non cerca popup/icons/…', () => {
  const src = fs.readFileSync(path.join(__dirname, '../src/ui/toolbar-icon.js'), 'utf8');
  assert.match(src, /16: '\/icons\/icon16\.png', 32: '\/icons\/icon32\.png'/);
});
