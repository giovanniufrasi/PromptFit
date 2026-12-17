/* Il service worker riceve tutti gli accessi allo storage, anche dal popup.
   In allenamento aggiorna anche il numero sull'icona dell'estensione. */
importScripts('store.js', 'report.js', '../../vendor/ecologits-3.0.0.js', '../estimator/models.js',
  '../estimator/estimator.js', 'training.js', '../ui/toolbar-icon.js');
const PF_RECORD_PROTOCOL = 'promptfit:records:0.2.0';
const PF_TRAINING_KEY = 'pf_training_enabled';
const recordStore = globalThis.PromptFit.recordStore.createStore(chrome.storage.local);

/** Numero sull'icona: efficienza di oggi, solo ad allenamento acceso (src/ui/toolbar-icon.js). */
async function refreshBadge() {
  const PF = globalThis.PromptFit;
  if (!chrome.action || !PF.training || !PF.toolbarIcon) return;
  const saved = await chrome.storage.local.get(PF_TRAINING_KEY);
  if (!saved || !saved[PF_TRAINING_KEY]) { await PF.toolbarIcon.show(NaN); return; }
  const { records } = await recordStore.snapshot();
  await PF.toolbarIcon.show(PF.training.dayScore(records));
}
const refreshBadgeQuietly = () => refreshBadge().catch(() => {});

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (!message || message.type !== PF_RECORD_PROTOCOL || !sender || sender.id !== chrome.runtime.id) return false;
  const operation = message.operation;
  if (!['snapshot', 'save', 'clear'].includes(operation)) return false;
  const work = operation === 'save' ? recordStore.save(message.record, message.epoch)
    : operation === 'clear' ? recordStore.clear() : recordStore.snapshot();
  work.then((value) => {
    reply({ ok: true, ...value });
    if (operation !== 'snapshot') refreshBadgeQuietly();
  }, (err) => reply({ ok: false, error: String(err && err.message || err).slice(0, 250) }));
  return true;
});
if (chrome.storage.onChanged && chrome.storage.onChanged.addListener) {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[PF_TRAINING_KEY]) refreshBadgeQuietly();
  });
}
refreshBadgeQuietly();
