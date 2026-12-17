const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
/** Larghezza e altezza lette dall'intestazione PNG (byte 16–23). */
const pngSize = (file) => { const b = fs.readFileSync(file); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

test('icone dell’estensione e della barra: file presenti con le dimensioni dichiarate', () => {
  for (const icons of [manifest.icons, manifest.action.default_icon]) {
    assert.deepEqual(Object.keys(icons).sort((a, b) => a - b), ['16', '32', '48', '128']);
    for (const [size, file] of Object.entries(icons)) assert.deepEqual(pngSize(path.join(ROOT, file)), [+size, +size], file);
  }
});

test('ID dell’estensione fisso: la chiave nel manifest dà sempre lo stesso ID, quindi la stessa memoria locale', () => {
  const crypto = require('node:crypto');
  assert.ok(manifest.key, 'manifest.key presente');
  const hex = crypto.createHash('sha256').update(Buffer.from(manifest.key, 'base64')).digest('hex').slice(0, 32);
  const id = [...hex].map((c) => String.fromCharCode(97 + parseInt(c, 16))).join('');
  assert.equal(id, 'ibkmmnnpdojmdbgdckpedmfekolnfnif');
});

test('nome e descrizione dell’estensione tradotti: ogni __MSG_ del manifest esiste nelle sei lingue', () => {
  const keys = [...JSON.stringify(manifest).matchAll(/__MSG_(\w+)__/g)].map((m) => m[1]);
  assert.ok(keys.includes('extDescription'));
  assert.ok(fs.existsSync(path.join(ROOT, '_locales', manifest.default_locale, 'messages.json')));
  for (const lang of ['en', 'it', 'es', 'fr', 'de', 'pt']) {
    const messages = JSON.parse(fs.readFileSync(path.join(ROOT, '_locales', lang, 'messages.json'), 'utf8'));
    for (const key of keys) assert.ok(messages[key] && messages[key].message, lang + ' ' + key);
    assert.ok(messages.extDescription.message.length <= 132, 'Chrome limita la descrizione a 132 caratteri');
  }
});
