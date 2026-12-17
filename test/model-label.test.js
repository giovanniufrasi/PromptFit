const test = require('node:test');
const assert = require('node:assert/strict');
const { parseModelLabel, resolveModel } = require('../src/estimator/models.js');

test('il nome visibile mantiene la famiglia e separa il livello di ragionamento', () => {
  assert.deepEqual(parseModelLabel('GPT-6.1 Sol Massimo'), {
    slug: 'gpt-6.1-sol', label: 'GPT-6.1 Sol', mode: null, effort: 'Massimo',
  });
});

test('trattini Unicode, spazi e versioni con trattino hanno una forma canonica', () => {
  for (const value of ['GPT‑6.1 Sol', 'gpt 6.1   sol', 'GPT-6-1 Sol', 'GPT-6.1SolMassimo'])
    assert.equal(parseModelLabel(value).slug, 'gpt-6.1-sol');
});

test('Thinking e Instant vengono separati dal nome della famiglia', () => {
  assert.deepEqual(parseModelLabel('GPT-6.1 Sol Thinking'), {
    slug: 'gpt-6.1-sol-thinking', label: 'GPT-6.1 Sol', mode: 'thinking', effort: null,
  });
  assert.equal(parseModelLabel('GPT-5.5 Instant').slug, 'gpt-5.5-instant');
});

test('vengono lette anche le etichette GPT-4o e o3-mini', () => {
  assert.equal(parseModelLabel('GPT-4o mini').slug, 'gpt-4o-mini');
  assert.equal(parseModelLabel('o3-mini').slug, 'o3-mini');
  assert.equal(parseModelLabel('o1').slug, 'o1');
});

test('il nome di un modello nuovo si legge anche senza parametri specifici', () => {
  const info = parseModelLabel('GPT-6.2 Sol');
  assert.equal(info.label, 'GPT-6.2 Sol');
  assert.equal(resolveModel(info.slug).matchedBy, 'unknown');
  assert.equal(resolveModel(info.slug).key, null);
});

test('la ricerca generica accetta solo controlli che iniziano con il modello', () => {
  assert.equal(parseModelLabel('Spiegami GPT-6.1 Sol', { strict: true }), null);
  assert.equal(parseModelLabel('Modello attuale: GPT-6.1 Sol', { strict: true }), null);
  assert.equal(parseModelLabel('Modello attuale: GPT-6.1 Sol').slug, 'gpt-6.1-sol');
});

test('Auto non viene trasformato nel nome di un modello', () => {
  assert.equal(parseModelLabel('Auto'), null);
  assert.deepEqual(parseModelLabel('Auto', { allowAuto: true }), {
    slug: null, label: 'Automatico', mode: 'auto', effort: null,
  });
});

test('testi arbitrari, livelli isolati ed etichette troppo lunghe vengono scartati', () => {
  for (const value of [null, '', 'Massimo', 'Cambia modello', 'ChatGPT', 'GPT-6.1 ' + 'x'.repeat(180)])
    assert.equal(parseModelLabel(value), null);
});

test('le etichette restituite non includono testo aggiuntivo del controllo', () => {
  const info = parseModelLabel('GPT-6.1 Sol TESTO_PRIVATO_DI_PROVA');
  assert.equal(info.label, 'GPT-6.1 Sol');
  assert.doesNotMatch(JSON.stringify(info), /TESTO_PRIVATO/);
});

test('etichette attaccate e livelli Light/Alto del selettore GPT-6', () => {
  assert.deepEqual(parseModelLabel('GPT-6LunaLight'), { slug: 'gpt-6-luna', label: 'GPT-6 Luna', mode: null, effort: 'Light' });
  assert.deepEqual(parseModelLabel('GPT-6 AstraAlto'), { slug: 'gpt-6-astra', label: 'GPT-6 Astra', mode: null, effort: 'Alto' });
  assert.equal(resolveModel('gpt-6-astra').key, 'gpt-6-astra');
});

test('una risposta che dice solo gpt-6 non cancella la famiglia scelta all’invio', () => {
  const { refines } = require('../src/estimator/models.js');
  assert.equal(refines('gpt-6-luna', 'gpt-6'), true);
  assert.equal(refines('gpt-6.1-sol', 'gpt-6'), false, 'versione diversa');
  assert.equal(refines('gpt-6-luna', 'gpt-6-sol'), false, 'famiglia diversa: vince la risposta');
  assert.equal(refines('gpt-6', 'gpt-6'), false);
});

// Testo reale del pulsante su chatgpt.com (26 novembre 2026): famiglia, livello scelto e menu nascosto attaccati.
const REAL_MENU = 'NessunoMinimoLightMedioAltoMolto altoMassimoUltraPersistente';

test('chatgpt.com reale: "GPT-6 LunaLight" seguito dal menu dei livelli', () => {
  assert.deepEqual(parseModelLabel('GPT-6 LunaLight' + REAL_MENU), { slug: 'gpt-6-luna', label: 'GPT-6 Luna', mode: null, effort: 'Light' });
});

test('chatgpt.com reale: i livelli Nessuno, Molto alto, Ultra e Persistente non fanno perdere la famiglia', () => {
  const read = (s) => parseModelLabel(s + REAL_MENU);
  assert.deepEqual([read('GPT-6 SolNessuno'), read('GPT-6 AstraMolto alto'), read('GPT-6 AstraUltra'), read('GPT-6 TerraPersistente')]
    .map((x) => [x.slug, x.effort]),
    [['gpt-6-sol', 'Nessuno'], ['gpt-6-astra', 'Molto alto'], ['gpt-6-astra', 'Ultra'], ['gpt-6-terra', 'Persistente']]);
  const { isHighEffort } = require('../src/estimator/models.js');
  assert.deepEqual(['Nessuno', 'Light', 'Medio', 'Alto', 'Molto alto', 'Massimo', 'Ultra', 'Persistente'].map(isHighEffort),
    [false, false, false, true, true, true, true, true]);
});

test('livelli di ragionamento letti nelle sei lingue dell’interfaccia di ChatGPT', () => {
  const { isHighEffort } = require('../src/estimator/models.js');
  const cases = [
    ['GPT-6 LunaAltoNessunoMinimo', 'Alto', true], ['GPT-6 LunaMolto altoNessuno', 'Molto alto', true],
    ['GPT-6 SolMáximoNinguno', 'Máximo', true], ['GPT-6 SolMuy altoNinguno', 'Muy alto', true],
    ['GPT-6 Sol Très élevé', 'Très élevé', true], ['GPT-6 SolÉlevéAucun', 'Élevé', true],
    ['GPT-6 AstraHochKeineMinimal', 'Hoch', true], ['GPT-6 AstraSehr hochKeine', 'Sehr hoch', true],
    ['GPT-6 TerraMuito altoNenhum', 'Muito alto', true],
    ['GPT-6 LunaMedioNessuno', 'Medio', false], ['GPT-6 LunaLeichtKeine', 'Leicht', false],
    ['GPT-6 SolMoyenAucun', 'Moyen', false], ['GPT-6 LunaMínimoNinguno', 'Mínimo', false],
  ];
  for (const [text, effort, high] of cases) {
    const parsed = parseModelLabel(text);
    assert.equal(parsed.effort, effort, text);
    assert.equal(isHighEffort(parsed.effort), high, text);
  }
  assert.equal(parseModelLabel('GPT-6 Sol Razonamiento').mode, 'thinking');
});
