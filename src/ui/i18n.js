/**
 * PromptFit — lingua dell'interfaccia.
 *
 * I testi stanno in un file per lingua (src/ui/locales/*.js): aggiungere una
 * lingua significa aggiungere un file, elencarlo nel manifest e nel popup.
 * La lingua si sceglie così:
 *   1. scelta salvata dall'utente nel popup (salvo "Automatica");
 *   2. lingua dell'interfaccia di Chrome, se tradotta; se non lo è, inglese;
 *   3. fuori da Chrome (test, demo): italiano.
 * Una frase mancante in una lingua usa l'inglese, poi l'italiano: mai una chiave vuota.
 * Restano in italiano le informazioni tecniche del popup, che servono agli sviluppatori.
 */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const CODES = ['it', 'en', 'es', 'fr', 'de', 'pt'];

  /** Lingue caricate: nel browser dal manifest/popup, in Node con require. */
  function locales() {
    if (typeof module !== 'undefined' && module.exports && typeof require === 'function') {
      for (const code of CODES) if (!(PF.locales && PF.locales[code])) {
        try { require('./locales/' + code + '.js'); } catch (_) { /* assente */ }
      }
    }
    return PF.locales || {};
  }
  const supported = () => CODES.filter((code) => locales()[code]);
  const table = (code) => (locales()[code] || {}).strings || {};

  function normalize(code) {
    const short = String(code || '').toLowerCase().slice(0, 2);
    return supported().includes(short) ? short : null;
  }
  function browserLang() {
    try {
      const chromeApi = root.chrome;
      if (chromeApi && chromeApi.i18n && typeof chromeApi.i18n.getUILanguage === 'function') {
        return normalize(chromeApi.i18n.getUILanguage()) || 'en';
      }
    } catch (_) { /* contesto senza API dell'estensione */ }
    return null;
  }

  let chosen = null;
  const listeners = [];
  function lang() { return chosen || browserLang() || 'it'; }
  /** Scelta esplicita; null o 'auto' tornano alla lingua del browser. Avvisa chi ascolta se la lingua cambia. */
  function setLang(code) {
    const before = lang();
    chosen = code == null || code === 'auto' ? null : normalize(code);
    const after = lang();
    if (after !== before) for (const fn of listeners) { try { fn(after); } catch (_) { /* un ascoltatore non blocca gli altri */ } }
    return after;
  }
  /** Funzione chiamata quando cambia la lingua (es. per ridisegnare le icone nella pagina). */
  function onChange(fn) { if (typeof fn === 'function') listeners.push(fn); }
  /** La scelta così come va mostrata nel menu: una lingua oppure 'auto'. */
  function choice() { return chosen || 'auto'; }
  function locale() { return (locales()[lang()] || locales().it || { locale: 'it-IT' }).locale; }

  function raw(key) {
    for (const code of [lang(), 'en', 'it']) {
      const value = table(code)[key];
      if (value != null) return value;
    }
    return null;
  }
  /** Testo per chiave; {nome} viene sostituito dai parametri. */
  function t(key, params) {
    let value = raw(key);
    if (value == null) return key;
    if (Array.isArray(value)) value = value[1];
    return params ? String(value).replace(/\{(\w+)\}/g, (m, name) => (name in params && params[name] != null ? params[name] : m)) : value;
  }
  /** Forma singolare o plurale di una chiave con forme [uno, molti]. */
  function plural(key, n) {
    const forms = raw(key);
    if (!Array.isArray(forms)) return t(key);
    return Math.abs(n - 1) < 0.05 ? forms[0] : forms[1];
  }
  /** Frase con un numero: sceglie la forma e sostituisce {n}. */
  function count(key, n) { return plural(key, n).replace('{n}', String(n)); }

  /** Preferenza salvata (popup); nel browser si aggiorna anche quando cambia. */
  const STORAGE_KEY = 'pf_lang';
  function storageArea() {
    try { return root.chrome && root.chrome.storage && root.chrome.storage.local || null; } catch (_) { return null; }
  }
  function load() {
    const area = storageArea();
    if (!area || typeof area.get !== 'function') return Promise.resolve(lang());
    return Promise.resolve().then(() => area.get(STORAGE_KEY))
      .then((value) => { if (value && value[STORAGE_KEY]) setLang(value[STORAGE_KEY]); return lang(); })
      .catch(() => lang());
  }
  function save(code) {
    setLang(code);
    const area = storageArea();
    if (area && typeof area.set === 'function') return Promise.resolve(area.set({ [STORAGE_KEY]: choice() })).catch(() => {});
    return Promise.resolve();
  }
  try {
    const events = root.chrome && root.chrome.storage && root.chrome.storage.onChanged;
    if (events && typeof events.addListener === 'function') events.addListener((changes, area) => {
      if (area === 'local' && changes[STORAGE_KEY]) setLang(changes[STORAGE_KEY].newValue);
    });
  } catch (_) { /* contesto senza API dell'estensione */ }

  /** Nomi delle lingue per il menu, ciascuno scritto nella propria lingua. */
  function languages() { return supported().map((code) => ({ code, name: locales()[code].name })); }

  PF.i18n = {
    t, plural, count, lang, setLang, choice, locale, load, save, languages, onChange, STORAGE_KEY, CODES,
    get SUPPORTED() { return supported(); },
    get DICT() { return Object.fromEntries(supported().map((code) => [code, table(code)])); },
  };
  PF.i18n.ready = load();
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.i18n;
})(typeof globalThis !== 'undefined' ? globalThis : this);
