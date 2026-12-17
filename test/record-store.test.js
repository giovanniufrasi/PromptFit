const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const { createStore, KEY, EPOCH_KEY } = require('../src/storage/store.js');
const record = (id, extra = {}) => ({ id, site: 'chatgpt', conversationKey: '/c/test', methodId: 'method-a', ts: 1, ...extra });
function area() {
  const memory = {};
  return { memory, async get(key) { return structuredClone({ [key]: memory[key] }); },
    async set(value) { Object.assign(memory, structuredClone(value)); } };
}
test('due salvataggi simultanei conservano entrambi i record', async () => {
  const a = area(), writer = createStore(a);
  await Promise.all([writer.save(record('one'), 0), writer.save(record('two'), 0)]);
  assert.equal((await writer.snapshot()).records.length, 2);
});
test('salvataggi ripetuti sono idempotenti e conservano il primo istante', async () => {
  const writer = createStore(area());
  await writer.save(record('same', { ts: 10 }), 0);
  await writer.save(record('same', { ts: 20, modelLabel: 'Nuovo metadato' }), 0);
  const rows = (await writer.snapshot()).records;
  assert.equal(rows.length, 1); assert.equal(rows[0].ts, 10);
  assert.equal(rows[0].modelLabel, 'Nuovo metadato');
});
test('ID uguali in conversazioni o metodi diversi non si sovrascrivono', async () => {
  const writer = createStore(area());
  await Promise.all([writer.save(record('same'), 0),
    writer.save(record('same', { conversationKey: '/c/other' }), 0),
    writer.save(record('same', { methodId: 'method-b' }), 0)]);
  assert.equal((await writer.snapshot()).records.length, 3);
});
test('clear serializzato dopo una scrittura non fa riapparire il record', async () => {
  const a = area(), writer = createStore(a);
  const work = writer.save(record('before-clear'), 0);
  const clearing = writer.clear();
  await Promise.all([work, clearing]);
  const value = await writer.snapshot();
  assert.equal(value.records.length, 0); assert.equal(value.epoch, 1);
});
test('un messaggio ritardato con epoch vecchia viene rifiutato dopo clear', async () => {
  const writer = createStore(area());
  await writer.clear();
  const late = await writer.save(record('old'), 0);
  assert.equal(late.accepted, false); assert.equal(late.stale, true);
  assert.equal((await writer.snapshot()).records.length, 0);
  assert.equal((await writer.save(record('new'), 1)).accepted, true);
});
test('epoch e record sopravvivono al riavvio del service worker', async () => {
  const a = area(), first = createStore(a);
  await first.clear();
  await first.save(record('new'), 1);
  const restarted = createStore(a);
  assert.equal((await restarted.snapshot()).epoch, 1);
  assert.equal((await restarted.snapshot()).records[0].id, 'new');
  assert.equal((await restarted.save(record('stale'), 0)).stale, true);
});
test('il writer conserva i record precedenti e rimuove campi di testo non ammessi', async () => {
  const a = area();
  a.memory[KEY] = { legacy: { id: 'legacy', ts: 0 } };
  const writer = createStore(a);
  await writer.save(record('new', { prompt: 'TESTO_PRIVATO', text: 'TESTO_PRIVATO', response: 'TESTO_PRIVATO' }), 0);
  assert.equal((await writer.snapshot()).records.length, 2);
  assert.doesNotMatch(JSON.stringify(a.memory), /TESTO_PRIVATO/);
});
test('un errore di scrittura non blocca le operazioni successive', async () => {
  const a = area(), original = a.set;
  let broken = true;
  a.set = async (value) => { if (broken) throw new Error('errore di prova'); return original(value); };
  const writer = createStore(a);
  await assert.rejects(writer.save(record('first'), 0), /prova/);
  broken = false;
  await writer.save(record('second'), 0);
  assert.equal((await writer.snapshot()).records[0].id, 'second');
});
test('il service worker accetta soltanto protocollo e mittente dell’estensione', async () => {
  const a = area(); let listener;
  const root = { chrome: { storage: { local: a }, runtime: { id: 'own',
    onMessage: { addListener(fn) { listener = fn; } } } } };
  vm.createContext(root);
  root.importScripts = (...names) => names.forEach((name) =>
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/storage', name),'utf8'), root));
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/storage/background.js'),'utf8'), root);
  const message = { type: 'promptfit:records:0.2.0', operation: 'snapshot' };
  let count = 0;
  assert.equal(listener(message, { id: 'other' }, () => count++), false);
  assert.equal(listener({ type: 'other', operation: 'clear' }, { id: 'own' }, () => count++), false);
  assert.equal(count, 0);
  const result = await new Promise((resolve) => { assert.equal(listener(message, { id: 'own' }, resolve), true); });
  assert.equal(result.ok, true); assert.equal(result.epoch, 0);
});
test('clear usa un solo aggiornamento per records ed epoch', async () => {
  const a = area(), writes = [], original = a.set;
  a.set = async (value) => { writes.push(value); return original(value); };
  await createStore(a).clear();
  assert.equal(writes.length, 1);
  assert.equal(writes[0][EPOCH_KEY], 1); assert.deepEqual(writes[0][KEY], {});
});


test('in allenamento il service worker mette l’efficienza sull’icona dopo un salvataggio', async () => {
  const a = area(); let listener; const badges = [];
  const report = require('../src/storage/report.js');
  const root = { chrome: { storage: { local: a }, runtime: { id: 'own', onMessage: { addListener(fn) { listener = fn; } } },
    action: { setBadgeText: async (v) => badges.push(v.text), setBadgeBackgroundColor: async () => {} } } };
  vm.createContext(root);
  root.importScripts = (...names) => names.forEach((name) =>
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/storage', name),'utf8'), root));
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/storage/background.js'),'utf8'), root);
  await a.set({ pf_training_enabled: true });
  const send = (message) => new Promise((resolve) => listener(message, { id: 'own' }, resolve));
  const saved = await send({ type: 'promptfit:records:0.2.0', operation: 'save', epoch: 0,
    record: { id: 'x', ts: Date.now(), methodId: report.METHOD, inputTokensVisible: 100 } });
  assert.equal(saved.ok, true);
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(badges.at(-1), '100');
});
