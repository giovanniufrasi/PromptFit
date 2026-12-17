const test = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const adapter = require('../src/adapters/chatgpt.js');
const doc = (html) => new JSDOM(html).window.document;

test('HTML: il modello si legge vicino al compositore senza i vecchi selettori', () => {
  const document = doc('<form><div id="prompt-textarea" contenteditable="true"></div><button><span>GPT-6.1 Sol</span> <span>Massimo</span></button></form>');
  assert.equal(adapter.getSelectedModel(document).slug, 'gpt-6.1-sol');
});

test('HTML: i nomi nei messaggi, nella barra laterale e nei menu aperti sono esclusi', () => {
  const document = doc('<aside><button>GPT-4o</button></aside><article><button>GPT-5.5</button></article><div class="markdown"><button>GPT-5.4</button></div><div role="menu"><button role="menuitemradio">GPT-6.1 Luna</button></div><form><textarea></textarea><button>GPT-6.1 Sol</button></form>');
  assert.equal(adapter.getSelectedModel(document).slug, 'gpt-6.1-sol');
});

test('HTML: il CSS di un controllo o di un suo antenato ne impedisce il riconoscimento', () => {
  const document = doc('<div style="display:none"><button>GPT-4o</button></div><button style="visibility:hidden">GPT-5.5</button><button>GPT-6.1 Sol</button>');
  assert.equal(adapter.getSelectedModel(document).slug, 'gpt-6.1-sol');
});

test('HTML: un selettore esplicito usa il nome contenuto nell’etichetta accessibile', () => {
  const document = doc('<button aria-label="Cambia modello, selezionato GPT-6.1 Sol"><svg></svg></button>');
  assert.equal(adapter.getSelectedModel(document).slug, 'gpt-6.1-sol');
});

test('HTML: un header generico ChatGPT non nasconde il nome vicino alla casella di scrittura', () => {
  const document = doc('<button data-testid="model-switcher-dropdown-button">ChatGPT</button><form><textarea></textarea><button>GPT-6.1 Sol</button></form>');
  assert.equal(adapter.getSelectedModel(document).slug, 'gpt-6.1-sol');
});

test('HTML: i metadati della risposta non richiedono data-message-author-role', () => {
  const document = doc('<div data-turn-key="x"><div data-talvt-turn-state="complete" data-message-model-slug="gpt-6.1-sol"><p>Risposta</p></div></div>');
  assert.equal(adapter.getResponseModel(document.querySelector('[data-turn-key]')).slug, 'gpt-6.1-sol');
});

test('HTML: uno slug riprodotto dentro il testo della risposta viene ignorato', () => {
  const document = doc('<article><div class="markdown"><span data-model-slug="gpt-4o">Esempio</span></div></article>');
  assert.equal(adapter.getResponseModel(document.querySelector('article')), null);
});

test('HTML: cambiare il selettore non attribuisce un modello a un messaggio storico', () => {
  const document = doc('<button data-testid="model-switcher-dropdown-button">GPT-6.1 Sol</button><article><p>Risposta preesistente</p></article>');
  assert.equal(adapter.getModelSlug(document.querySelector('article'), document), null);
});

test('HTML: "GPT-6" in alto e "GPT-6 Luna Light" nel compositore: vince il nome più preciso', () => {
  const document = doc('<button data-testid="model-switcher-dropdown-button">GPT-6</button><form><div id="prompt-textarea" contenteditable="true"></div><button><span>GPT-6</span><span>Luna</span><span>Light</span></button></form>');
  const info = adapter.getSelectedModel(document);
  assert.equal(info.slug, 'gpt-6-luna');
  assert.equal(info.effort, 'Light');
});

test('HTML: modelli di versioni diverse non si mescolano', () => {
  const document = doc('<button data-testid="model-switcher-dropdown-button">GPT-6.1 Sol</button><form><textarea></textarea><button>GPT-6 Luna</button></form>');
  assert.equal(adapter.getSelectedModel(document).slug, 'gpt-6.1-sol');
});

test('HTML: "GPT-6" nel pulsante e "Luna Light" in un elemento accanto', () => {
  const document = doc('<form><textarea></textarea><div class="pill"><button>GPT-6</button><span>Luna</span> <span>Light</span></div></form>');
  const info = adapter.getSelectedModel(document);
  assert.equal(info.slug, 'gpt-6-luna');
  assert.equal(info.effort, 'Light');
});

test('HTML: il testo intorno non cambia versione e non legge i messaggi', () => {
  const document = doc('<form><textarea></textarea><div><button>GPT-6</button><span>GPT-5.6 Luna</span></div></form>');
  assert.equal(adapter.getSelectedModel(document).slug, 'gpt-6');
  const inside = doc('<article><div><button>GPT-6</button> Luna</div></article><form><textarea></textarea><button>GPT-6</button></form>');
  assert.equal(adapter.getSelectedModel(inside).slug, 'gpt-6');
});

test('HTML: la diagnostica elenca solo le etichette dei controlli del modello', () => {
  const document = doc('<button data-testid="model-switcher-dropdown-button">GPT-6</button><form><textarea></textarea><div><button>GPT-6</button><span>Astra Massimo</span></div><button>Invia</button></form><article><p>testo privato GPT-6</p></article>');
  const controls = adapter.inspectModelControls(document);
  assert.deepEqual(controls.map((c) => c.text), ['GPT-6', 'GPT-6']);
  assert.equal(controls[1].parent, 'GPT-6Astra Massimo');
  assert.doesNotMatch(JSON.stringify(controls), /privato|Invia/);
});

test('HTML reale: pulsante "Seleziona il modello ChatGPT" con il menu dei livelli dentro', () => {
  const document = doc('<form><textarea></textarea><button aria-label="Seleziona il modello ChatGPT"><span>GPT-6</span> <span>Astra</span><span>Ultra</span><div hidden><span>Nessuno</span><span>Minimo</span><span>Light</span><span>Medio</span><span>Alto</span><span>Molto alto</span><span>Massimo</span><span>Ultra</span><span>Persistente</span></div></button></form>');
  const info = adapter.getSelectedModel(document);
  assert.equal(info.slug, 'gpt-6-astra');
  assert.equal(info.effort, 'Ultra');
});

test('HTML reale: "GPT-6 Astra Molto alto" (oltre 80 caratteri) letto e mostrato in diagnostica', () => {
  const menu = '<span>Nessuno</span><span>Minimo</span><span>Light</span><span>Medio</span><span>Alto</span><span>Molto alto</span><span>Massimo</span><span>Ultra</span><span>Persistente</span>';
  const document = doc('<form><textarea></textarea><button aria-label="Seleziona il modello ChatGPT"><span>GPT-6</span> <span>Astra</span><span>Molto alto</span>' + menu + '</button></form>');
  const info = adapter.getSelectedModel(document);
  assert.equal(info.slug, 'gpt-6-astra');
  assert.equal(info.effort, 'Molto alto');
  const controls = adapter.inspectModelControls(document);
  assert.equal(controls.length, 1);
  assert.match(controls[0].text, /^GPT-6 AstraMolto alto/);
});
