/* Riepilogo del mese e dell'anno, stile "Wrapped". Funzioni pure sui record già salvati: nessun dato
   nuovo, solo un altro modo di raccontarli. Usa le stesse regole di spreco dell'allenamento (training.js).
   Usabile nella pagina del riepilogo, nel popup e in Node per i test. */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const training = () => PF.training || (typeof require === 'function' ? require('./training.js') : null);
  const report = () => PF.recordsReport || (typeof require === 'function' ? require('./report.js') : null);

  // Soglie delle frasi, pensate per un uso da studente: ~5 risposte al giorno sono "tante".
  const RULES = {
    heavyPerMonth: 150,      // risposte in un mese oltre le quali ChatGPT è "il tuo coinquilino"
    lightPerMonth: 20,       // sotto: "pochi prompt ma buoni"
    improvedRatio: 0.8,      // energia per risposta ≤ 80% del periodo prima = miglioramento
    bigModelShare: 0.3,      // ≥ 30% di risposte con un modello sovradimensionato
    overthinkShare: 0.2,     // ≥ 20% di risposte con un ragionamento sprecato
  };

  /** Inizio (incluso) e fine (esclusa) di un mese (0–11) o di un anno, in ora locale. */
  function bounds(kind, year, month) {
    return kind === 'year'
      ? { from: new Date(year, 0, 1).getTime(), to: new Date(year + 1, 0, 1).getTime() }
      : { from: new Date(year, month, 1).getTime(), to: new Date(year, month + 1, 1).getTime() };
  }
  /** Periodo precedente dello stesso tipo. */
  const previous = (kind, year, month) => (kind === 'year' ? { year: year - 1, month: 0 }
    : month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 });

  /** Barre: per il mese le settimane 1–7, 8–14, 15–21, 22–28 e 29–fine; per l'anno i 12 mesi. */
  function buckets(kind, year, month) {
    if (kind === 'year') return Array.from({ length: 12 }, (_, m) => ({ index: m, month: m, ...bounds('month', year, m) }));
    const last = new Date(year, month + 1, 0).getDate();
    const out = [];
    for (let start = 1; start <= last; start += 7) {
      const end = Math.min(start + 6, last);
      out.push({ index: out.length, firstDay: start, lastDay: end,
        from: new Date(year, month, start).getTime(), to: new Date(year, month, end + 1).getTime() });
    }
    return out;
  }

  /** Giorni consecutivi senza spreco evidente nel periodo; i giorni senza uso non interrompono la serie. */
  function longestStreak(rs, from, to, T) {
    let best = 0, run = 0;
    for (let d = new Date(from); d.getTime() < to; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
      const start = d.getTime(), end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
      const day = rs.filter((r) => r.ts >= start && r.ts < end);
      if (!day.length) continue;
      if (T.score(day) >= T.THRESHOLDS.goodDayScore) { run++; best = Math.max(best, run); } else run = 0;
    }
    return best;
  }

  const perResponse = (rs, T) => { const t = T.totals(rs); return t && rs.length ? t.energyWh / rs.length : null; };

  /**
   * Riepilogo di un mese (month 0–11) o di un anno.
   * @returns {{kind, year, month, empty, responses, chats, daysUsed, totals, score, avoidableWh,
   *   bars, best, busiest, topModel, streak, change, headlines}}
   */
  function summarize(all, { kind = 'month', year, month = 0 } = {}) {
    const T = training(), R = report();
    const records = (all || []).filter((r) => r && r.methodId === R.METHOD && Number.isFinite(r.ts));
    const { from, to } = bounds(kind, year, month);
    const rs = records.filter((r) => r.ts >= from && r.ts < to);
    const base = { kind, year, month, empty: !rs.length, responses: rs.length };
    if (!rs.length) return { ...base, bars: buckets(kind, year, month).map((b) => ({ ...b, responses: 0, energyWh: 0, score: null })), headlines: [] };

    const bars = buckets(kind, year, month).map((b) => {
      const part = rs.filter((r) => r.ts >= b.from && r.ts < b.to);
      const t = T.totals(part);
      return { ...b, responses: part.length, energyWh: t ? t.energyWh : 0, score: T.score(part) };
    });
    const used = bars.filter((b) => b.responses);
    // Periodo migliore: efficienza più alta, a parità meno energia per risposta.
    const best = used.slice().sort((a, b) => (b.score - a.score) || (a.energyWh / a.responses - b.energyWh / b.responses))[0];
    const busiest = used.slice().sort((a, b) => b.responses - a.responses)[0];

    const counts = new Map();
    for (const r of rs) {
      const known = r.modelKey && PF.models && PF.models.MODELS && PF.models.MODELS[r.modelKey];
      const label = r.modelLabel || (known && known.label) || r.modelKey || null;
      if (label) counts.set(label, (counts.get(label) || 0) + 1);
    }
    const [topLabel, topCount] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0] || [null, 0];

    const reasons = rs.map((r) => T.wasteReasons(r));
    const share = (reason) => reasons.filter((list) => list.includes(reason)).length / rs.length;
    const score = T.score(rs);
    const prev = previous(kind, year, month);
    const pb = bounds(kind, prev.year, prev.month);
    const prevRs = records.filter((r) => r.ts >= pb.from && r.ts < pb.to);
    const now = perResponse(rs, T), before = prevRs.length ? perResponse(prevRs, T) : null;
    const change = now != null && before ? { ratio: now / before, prevYear: prev.year, prevMonth: prev.month } : null;

    // Frasi, in ordine di priorità: la prima è il titolo, le altre diventano etichette.
    const months = kind === 'year' ? 12 : 1;
    const headlines = [];
    if (score >= T.THRESHOLDS.goodDayScore) headlines.push({ key: 'green', emoji: '🌱😄' });
    if (change && change.ratio <= RULES.improvedRatio) headlines.push({ key: 'improved', emoji: '📉🎉', pct: Math.round(100 * (1 - change.ratio)) });
    if (rs.length >= RULES.heavyPerMonth * months) headlines.push({ key: 'heavy', emoji: '🥵💬', n: rs.length });
    if (share('oversized-model') >= RULES.bigModelShare) headlines.push({ key: 'bigModels', emoji: '🏋️🧠' });
    if (share('reasoning-short') >= RULES.overthinkShare) headlines.push({ key: 'overthink', emoji: '🤔⏳' });
    if (rs.length < RULES.lightPerMonth * months) headlines.push({ key: 'light', emoji: '🍃✨' });
    if (!headlines.length) headlines.push({ key: 'steady', emoji: '🙂👍' });

    return {
      ...base,
      chats: new Set(rs.map((r) => r.conversationKey).filter(Boolean)).size,
      daysUsed: new Set(rs.map((r) => { const d = new Date(r.ts); return d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(); })).size,
      totals: T.totals(rs),
      score,
      avoidableWh: rs.reduce((s, r) => s + T.avoidableWh(r), 0),
      bars, best, busiest,
      topModel: topLabel ? { label: topLabel, share: topCount / rs.length } : null,
      streak: longestStreak(rs, from, to, T),
      change,
      headlines,
    };
  }

  /**
   * Riepiloghi da proporre nel popup: il mese negli ultimi 3 giorni e nei primi 7 del mese dopo,
   * l'anno dal 24 dicembre al 14 gennaio. I più recenti prima.
   */
  function available(now = Date.now()) {
    const d = new Date(now), y = d.getFullYear(), m = d.getMonth(), day = d.getDate();
    const last = new Date(y, m + 1, 0).getDate();
    const out = [];
    if (m === 11 && day >= 24) out.push({ kind: 'year', year: y, month: 0 });
    if (m === 0 && day <= 14) out.push({ kind: 'year', year: y - 1, month: 0 });
    if (day >= last - 2) out.push({ kind: 'month', year: y, month: m });
    if (day <= 7) out.push({ kind: 'month', ...previous('month', y, m) });
    return out;
  }

  /** Dati di esempio per l'anteprima: risposte plausibili stimate con EcoLogits, dichiarate come esempio. */
  function demoRecords({ kind = 'month', year, month = 0, seed = 7, worse = false } = {}) {
    const est = PF.estimator, R = report();
    if (!est) return [];
    let s = seed;
    const rand = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
    const models = [['gpt-6-luna', 'GPT-6 Luna'], ['gpt-6-sol', 'GPT-6 Sol'], ['gpt-6-astra', 'GPT-6 Astra']];
    const { from, to: end } = bounds(kind, year, month);
    const to = Math.min(end, Date.now());   // niente risposte "dal futuro"
    const out = [];
    for (let t = from; t < to; t += 86400000) {
      const d = new Date(t);
      // nel mese la prima settimana spreca di più, poi si migliora: una storia da raccontare
      const progress = worse ? 0 : (t - from) / (end - from);
      const n = Math.floor(rand() * (d.getDay() === 0 ? 2 : 7));
      for (let i = 0; i < n; i++) {
        const pick = rand() < 0.45 - 0.3 * progress ? 2 : rand() < 0.5 ? 1 : 0;
        const tokens = rand() < 0.4 ? 40 + Math.floor(rand() * 120) : 250 + Math.floor(rand() * 700);
        const [slug, label] = models[pick];
        const e = est.estimate({ modelSlug: slug, visibleOutputTokens: tokens });
        if (!e || !e.energyWh) continue;
        out.push({ id: 'demo-' + out.length, ts: t + (9 + i) * 3600000, methodId: R.METHOD, estimateStatus: 'available',
          conversationKey: '/c/demo-' + Math.floor(rand() * 12), modelKey: slug, modelLabel: label, modelMatchedBy: 'selection',
          visibleOutputTokens: tokens, inputTokensVisible: 300 + Math.floor(rand() * 3000), promptTokensVisible: 120,
          thinkingSeconds: pick > 0 && rand() < 0.25 ? 20 + Math.floor(rand() * 40) : null,
          energyWh: e.energyWh, co2g: e.co2g, waterMlOnsite: e.waterMlOnsite });
      }
    }
    return out;
  }

  PF.wrapped = { RULES, bounds, buckets, summarize, available, demoRecords };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.wrapped;
})(typeof globalThis !== 'undefined' ? globalThis : this);
