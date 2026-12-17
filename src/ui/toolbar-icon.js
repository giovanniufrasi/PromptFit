/* Icona della barra in allenamento: l'efficienza di oggi nel badge di Chrome, colorata come l'arco
   della lancetta. Abbiamo provato a disegnare noi un numero più piccolo sull'icona (1.1.1), per lasciare
   più logo visibile, ma a 16 px non era leggibile: il badge di Chrome ha il carattere più grande.
   Usabile nel service worker e nel popup. */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  // Percorsi assoluti: setIcon li risolve rispetto alla pagina che chiama (dal popup sarebbe popup/icons/...).
  const BASE = { 16: '/icons/icon16.png', 32: '/icons/icon32.png' };
  // Stessi colori dell'arco della lancetta: verde da 80 (giornata buona), giallo da 50, rosso sotto.
  const color = (score) => (score >= 80 ? '#30A46C' : score >= 50 ? '#C98A00' : '#E5484D');
  let logoRestored = false;

  /** Badge con il punteggio; senza punteggio (allenamento spento o nessuna risposta oggi) nessun badge. */
  async function show(score) {
    const action = root.chrome && root.chrome.action;
    if (!action || !action.setBadgeText) return;
    // La 1.1.1 poteva lasciare un'icona disegnata: la prima volta si rimette il logo normale.
    if (!logoRestored && action.setIcon) {
      logoRestored = true;
      try { await action.setIcon({ path: BASE }); } catch (_) { /* logo del manifest */ }
    }
    const has = Number.isFinite(score);
    await action.setBadgeText({ text: has ? String(Math.round(score)) : '' });
    if (has && action.setBadgeBackgroundColor) await action.setBadgeBackgroundColor({ color: color(score) });
  }

  PF.toolbarIcon = { show, color };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.toolbarIcon;
})(typeof globalThis !== 'undefined' ? globalThis : this);
