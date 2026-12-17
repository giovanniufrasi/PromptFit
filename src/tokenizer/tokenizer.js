/**
 * PromptFit — conteggio token.
 * Su ChatGPT usa il tokenizer ufficiale o200k_base (vendor/tiktoken-o200k.js, generato con
 * `npm run build:vendor`). Se non è caricato, ripiega su caratteri/4 e lo segnala.
 */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});

  function countTokens(text) {
    if (!text) return 0;
    const tk = root.PromptFitTiktoken;
    if (tk && typeof tk.countTokens === 'function') {
      try { return tk.countTokens(text); } catch (_) { /* ripiego sotto */ }
    }
    return Math.ceil(text.length / 4);
  }

  function isExact() {
    return !!(root.PromptFitTiktoken && root.PromptFitTiktoken.countTokens);
  }

  PF.tokenizer = { countTokens, isExact };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.tokenizer;
})(typeof globalThis !== 'undefined' ? globalThis : this);
