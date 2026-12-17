// Solo la pagina di verifica carica questo file: dati e storage sono di prova.
window.PromptFitConfig = { FORCE_ADAPTER: 'chatgpt', SAMPLES: 300 };
window.chrome = window.chrome || {};
if (!window.chrome.storage) {
  const memory = {};
  window.chrome.storage = { local: {
    get: async (key) => ({ [key]: memory[key] }),
    set: async (value) => Object.assign(memory, value),
    remove: async (key) => { delete memory[key]; },
  } };
}
