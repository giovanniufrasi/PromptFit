// Entry per esbuild: espone il tokenizer o200k_base (GPT-4o / GPT-5.x) come globale.
import { Tiktoken } from 'js-tiktoken/lite';
import o200k_base from 'js-tiktoken/ranks/o200k_base';
const enc = new Tiktoken(o200k_base);
globalThis.PromptFitTiktoken = { countTokens: (text) => enc.encode(text).length };
