/**
 * PromptFit — formattazione dei numeri nella lingua scelta ed equivalenze comprensibili.
 */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  // Il dizionario è facoltativo: senza i18n.js (vecchie pagine di prova) vale l'italiano.
  function i18n() {
    if (PF.i18n) return PF.i18n;
    if (typeof module !== 'undefined' && module.exports && typeof require === 'function') {
      try { return require('./i18n.js'); } catch (_) { /* nessun dizionario */ }
    }
    return null;
  }
  const locale = () => (i18n() ? i18n().locale() : 'it-IT');

  /** 2 cifre significative: 0,0034 · 0,45 · 12 · 1.300 (in inglese 0.45 · 1,300) */
  function num(x) {
    if (!Number.isFinite(x)) return '–';
    if (x === 0) return '0';
    const digits = x >= 100 ? 0 : undefined;
    return x.toLocaleString(locale(), digits === 0
      ? { maximumFractionDigits: 0 }
      : { maximumSignificantDigits: 2 });
  }

  /** "0,19–1,1" */
  function range(s) { return !s ? 'N/D' : 'central' in s
    ? `${num(s.min)}–${num(s.max)}` : `${num(s.p5)}–${num(s.p95)}`; }
  function central(s) { return !s ? NaN : 'central' in s ? s.central : s.p50; }

  /** Equivalenze per il popover (una sola riga leggibile per grandezza). */
  function energyEquivalent(wh) {
    const ledMinutes = (wh / 10) * 60; // lampadina LED da 10 W
    if (ledMinutes < 1) return `≈ ${num(ledMinutes * 60)} s di una lampadina LED da 10 W`;
    return `≈ ${num(ledMinutes)} min di una lampadina LED da 10 W`;
  }
  function waterEquivalent(ml) {
    if (ml < 10) return `≈ ${num(ml / 0.05)} gocce`;             // una goccia ≈ 0,05 mL
    if (ml < 75) return `≈ ${num(ml / 5)} cucchiaini`;           // un cucchiaino ≈ 5 mL
    return `≈ ${num(ml / 250)} bicchieri da 250 mL`;
  }

  /**
   * Equivalenti per i blocchi doppi: un solo oggetto quotidiano per grandezza,
   * con l'unità scelta in base alla quantità. Valori indicativi, fonti in docs/.
   */
  const EQUIVALENTS = {
    ledWatt: 10,          // lampadina LED da 10 W (come energyEquivalent)
    carGramsPerKm: 96.7,  // media auto nuove UE 2025, EEA (dato provvisorio, ciclo WLTP)
    dropMl: 0.05,
    teaspoonMl: 5,
    sipMl: 25,
    glassMl: 250,
  };

  const word = (key, n) => (i18n() ? i18n().plural(key, n) : key);
  const text = (key) => (i18n() ? i18n().t(key) : key);
  const make = (icon, amount, unitKey, labelKey) => ({
    icon, amount, text: num(amount) + ' ' + word(unitKey, amount), label: text(labelKey),
  });

  /**
   * @param {'energy'|'co2'|'water'} metric
   * @param {number} value  Wh, g CO2e oppure mL
   * @returns {{icon:string, amount:number, text:string, label:string}|null}
   */
  function equivalent(metric, value) {
    if (!Number.isFinite(value) || value < 0) return null;
    const E = EQUIVALENTS;
    if (metric === 'energy') {
      const minutes = (value / E.ledWatt) * 60;
      if (minutes < 1) return make('bulb', minutes * 60, 'unit.second', 'eq.energy');
      if (minutes < 60) return make('bulb', minutes, 'unit.minute', 'eq.energy');
      return make('bulb', minutes / 60, 'unit.hour', 'eq.energy');
    }
    if (metric === 'co2') {
      const meters = (value / E.carGramsPerKm) * 1000;
      if (meters < 1) return make('car', meters * 100, 'unit.cm', 'eq.co2');
      if (meters < 1000) return make('car', meters, 'unit.meter', 'eq.co2');
      return make('car', meters / 1000, 'unit.km', 'eq.co2');
    }
    if (metric === 'water') {
      if (value < E.dropMl) return { ...make('glass', 1, 'unit.drop', 'eq.water'), amount: value / E.dropMl,
        text: (i18n() ? i18n().t('lessThan') : 'meno di') + ' 1 ' + word('unit.drop', 1) };
      if (value < E.teaspoonMl) return make('glass', value / E.dropMl, 'unit.drop', 'eq.water');
      if (value < E.sipMl) return make('glass', value / E.teaspoonMl, 'unit.teaspoon', 'eq.water');
      if (value < E.glassMl) return make('glass', value / E.sipMl, 'unit.sip', 'eq.water');
      return make('glass', value / E.glassMl, 'unit.glass', 'eq.water');
    }
    return null;
  }

  PF.format = { num, range, central, energyEquivalent, waterEquivalent, equivalent, EQUIVALENTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.format;
})(typeof globalThis !== 'undefined' ? globalThis : this);
