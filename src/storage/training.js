/**
 * PromptFit — logica dell'allenamento: funzioni pure sui record salvati.
 *
 * Il metodo principale stima i consumi solo dai token della risposta visibile,
 * quindi l'efficienza non è calcolata in Wh "evitabili": conta le risposte con
 * uno spreco evidente e osservabile nei metadati del record.
 *   - chat lunga: la cronologia visibile prima della domanda supera la soglia (un solo testo
 *     lungo incollato in una chat nuova non è una chat lunga);
 *   - ragionamento sprecato: per una risposta breve, il ragionamento (secondi letti nella pagina,
 *     convertiti in energia con EcoLogits per quel modello) costa almeno quanto la risposta;
 *     senza secondi, il livello Alto/Massimo scelto nel selettore;
 *   - modello sovradimensionato: per una risposta breve, un modello della stessa versione
 *     (es. GPT-6 Luna invece di GPT-6 Astra) avrebbe consumato meno della metà secondo EcoLogits.
 * Efficienza = percentuale di risposte senza spreco evidente (0–100).
 * La lancetta mostra l'efficienza di oggi; il record è la migliore giornata.
 *
 * I giorni sono giorni di calendario locali, costruiti con new Date(a, m, g)
 * e non sottraendo 24 h: così il cambio dell'ora legale non sposta i confini.
 */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const report = () => PF.recordsReport || (typeof require === 'function' ? require('./report.js') : null);
  const optional = (name, file) => PF[name] || (typeof module !== 'undefined' && module.exports && typeof require === 'function'
    ? (() => { try { return require(file); } catch (_) { return null; } })() : null);
  const estimator = () => optional('estimator', '../estimator/estimator.js');
  const models = () => optional('models', '../estimator/models.js');
  const ecologits = () => optional('ecologits', '../../vendor/ecologits-3.0.0.js');

  const THRESHOLDS = {
    longChatTokens: 8000,     // cronologia visibile oltre la quale conviene una chat nuova
    reasoningSeconds: 20,     // ripiego per modelli fuori catalogo: ragionamento lungo...
    shortAnswerTokens: 200,   // ...se la risposta ha meno token di così
    minAvoidableWh: 0.05,     // sotto questa energia evitabile non si segnala nulla (≈ 18 s di LED)
    goodDayScore: 80,         // efficienza minima di una giornata buona
    oversizedRatio: 2,        // modello sovradimensionato: consuma almeno il doppio del più leggero
  };
  const DAYS = 7;

  const current = (records) => (records || []).filter((r) => r && r.methodId === report().METHOD && Number.isFinite(r.ts));

  // Livelli Alto/Massimo nelle sei lingue: l'elenco è in models.js, qui un ripiego per i test isolati.
  const HIGH_EFFORT = /^(massimo|alto|molto alto|ultra|persistente|esteso|heavy|high|maximum|extended)$/i;
  const isHighEffort = (effort) => models() && models().isHighEffort ? models().isHighEffort(effort)
    : HIGH_EFFORT.test(String(effort || '').trim());
  /** Token della cronologia prima della domanda; per i record senza la lunghezza della domanda, tutto il contesto. */
  const historyTokens = (record) => {
    const input = Number(record.inputTokensVisible), prompt = record.promptTokensVisible;
    return typeof prompt === 'number' && Number.isFinite(prompt) ? Math.max(0, input - prompt) : input;
  };
  const FAMILY = /-(sol|terra|luna|astra|mini|nano)$/;
  const isShort = (record) => typeof record.visibleOutputTokens === 'number' && Number.isFinite(record.visibleOutputTokens)
    && record.visibleOutputTokens < THRESHOLDS.shortAnswerTokens;

  /**
   * Secondi per token secondo EcoLogits: alpha·parametri attivi (miliardi, punto medio)
   * + beta·batch + gamma. Le costanti vengono dalla libreria, non sono ricopiate qui.
   */
  function secondsPerToken(modelKey) {
    const eco = ecologits(), tools = models();
    const entry = tools && tools.MODELS[modelKey];
    const active = entry && entry.architecture && entry.architecture.parameters && entry.architecture.parameters.active;
    const params = typeof active === 'number' ? active : active && Number.isFinite(active.min) && Number.isFinite(active.max)
      ? (active.min + active.max) / 2 : NaN;
    if (!eco || !Number.isFinite(params) || !Number.isFinite(eco.LATENCY_ALPHA)) return NaN;
    return eco.LATENCY_ALPHA * params + eco.LATENCY_BETA * eco.BATCH_SIZE + eco.LATENCY_GAMMA;
  }
  const energyFor = (modelKey, tokens) => {
    const est = estimator();
    if (!est || !(tokens > 0)) return NaN;
    try { const e = est.estimate({ modelSlug: modelKey, visibleOutputTokens: Math.round(tokens) });
      return e && e.status !== 'unavailable' && e.energyWh ? e.energyWh.central : NaN; } catch (_) { return NaN; }
  };
  const inCatalog = (record) => !!(record.modelKey && record.modelMatchedBy !== 'reference' && models()
    && models().MODELS[record.modelKey]);

  /**
   * Ragionamento letto nella pagina ("Ragionato per 30 s") tradotto in energia con EcoLogits
   * per il modello usato: secondi → token nascosti → Wh, confrontati con la risposta visibile.
   * @returns {{seconds:number, tokens:number, wh:number, visibleWh:number}|null}
   */
  function reasoningEnergy(record) {
    const seconds = Number(record.thinkingSeconds);
    if (!(seconds > 0) || !inCatalog(record) || !(record.visibleOutputTokens > 0)) return null;
    const spt = secondsPerToken(record.modelKey);
    if (!(spt > 0)) return null;
    const tokens = seconds / spt;
    const wh = energyFor(record.modelKey, tokens), visibleWh = energyFor(record.modelKey, record.visibleOutputTokens);
    return Number.isFinite(wh) && Number.isFinite(visibleWh) ? { seconds, tokens, wh, visibleWh } : null;
  }

  const lighterCache = new Map();
  /**
   * Alternativa più leggera della stessa versione (es. GPT-6 Luna per GPT-6 Astra),
   * con lo stesso numero di token, calcolata con EcoLogits. Solo per profili del
   * catalogo, non per i riferimenti: se il modello è ignoto non si giudica la scelta.
   * @returns {{key:string, label:string, ratio:number}|null}
   */
  function lighterAlternative(record) {
    const est = estimator(), tools = models();
    const key = record.modelKey;
    if (!est || !tools || !key || record.modelMatchedBy === 'reference' || !FAMILY.test(key)) return null;
    const tokens = record.visibleOutputTokens;
    if (typeof tokens !== 'number' || !(tokens > 0)) return null;
    const cacheKey = key + '|' + tokens;
    if (lighterCache.has(cacheKey)) return lighterCache.get(cacheKey);
    const base = key.replace(FAMILY, '');
    const energy = (slug) => { try { const e = est.estimate({ modelSlug: slug, visibleOutputTokens: tokens });
      return e && e.status !== 'unavailable' && e.energyWh ? e.energyWh.central : NaN; } catch (_) { return NaN; } };
    const used = energy(key);
    let best = null;
    for (const name of Object.keys(tools.MODELS)) {
      if (name === key || name.replace(FAMILY, '') !== base || !FAMILY.test(name)) continue;
      const wh = energy(name);
      if (Number.isFinite(wh) && wh > 0 && (!best || wh < best.wh)) best = { key: name, label: tools.MODELS[name].label, wh };
    }
    // Almeno il doppio dell'energia e un risparmio non trascurabile.
    const result = best && Number.isFinite(used) && used / best.wh >= THRESHOLDS.oversizedRatio
      && used - best.wh >= THRESHOLDS.minAvoidableWh
      ? { key: best.key, label: best.label, ratio: used / best.wh, savedWh: used - best.wh } : null;
    lighterCache.set(cacheKey, result);
    return result;
  }

  /** Motivi di spreco evidente di una risposta (vuoto = nessuno spreco). */
  function wasteReasons(record) {
    const reasons = [];
    if (historyTokens(record) > THRESHOLDS.longChatTokens) reasons.push('long-chat');
    const short = isShort(record);
    // Ragionamento sprecato, per una risposta breve:
    //  - con i secondi letti nella pagina e un modello del catalogo: in energia EcoLogits, se il
    //    ragionamento costa almeno quanto la risposta visibile e almeno minAvoidableWh;
    //  - con i secondi ma un modello fuori catalogo: almeno reasoningSeconds;
    //  - senza secondi: livello Alto/Massimo scelto nel selettore.
    if (short) {
      const energy = reasoningEnergy(record);
      const wasteful = energy ? energy.wh >= energy.visibleWh && energy.wh >= THRESHOLDS.minAvoidableWh
        : Number(record.thinkingSeconds) > 0 ? Number(record.thinkingSeconds) >= THRESHOLDS.reasoningSeconds
          : isHighEffort(record.modelEffort);
      if (wasteful) reasons.push('reasoning-short');
    }
    // Modello sovradimensionato: per una risposta breve un modello più leggero della stessa versione bastava.
    if (short && lighterAlternative(record)) reasons.push('oversized-model');
    return reasons;
  }

  /** Mezzanotte locale di `offset` giorni prima di `now` (offset negativo = giorni dopo). */
  function dayStart(now, offset = 0) {
    const d = new Date(now);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() - offset).getTime();
  }
  const between = (records, from, to) => records.filter((r) => r.ts >= from && r.ts < to);

  function score(records) {
    if (!records.length) return null;
    const wasteful = records.filter((r) => wasteReasons(r).length).length;
    return Math.round(100 * (1 - wasteful / records.length));
  }

  function totals(records) {
    const ok = records.filter((r) => r.estimateStatus === 'available'
      && ['energyWh', 'co2g', 'waterMlOnsite'].every((k) => r[k] && Number.isFinite(r[k].central)));
    if (!ok.length) return null;
    const sum = (k) => ok.reduce((s, r) => s + r[k].central, 0);
    return { energyWh: sum('energyWh'), co2g: sum('co2g'), waterMl: sum('waterMlOnsite') };
  }

  /** Gli ultimi 7 giorni, dal più vecchio a oggi. */
  function days(all, now = Date.now()) {
    const records = current(all), out = [];
    for (let i = DAYS - 1; i >= 0; i--) {
      const start = dayStart(now, i), end = dayStart(now, i - 1);
      const rs = between(records, start, end);
      const s = score(rs);
      out.push({ start, today: i === 0, responses: rs.length, score: s,
        state: !rs.length ? 'none' : s >= THRESHOLDS.goodDayScore ? 'good' : 'waste' });
    }
    return out;
  }

  /** Efficienza dei 7 giorni che terminano con il giorno di `now`. */
  function weekScore(all, now = Date.now()) {
    return score(between(current(all), dayStart(now, DAYS - 1), dayStart(now, -1)));
  }

  /** Efficienza della giornata di `now`: è il valore della lancetta. */
  function dayScore(all, now = Date.now()) {
    return score(between(current(all), dayStart(now), dayStart(now, -1)));
  }

  /** Record: la migliore giornata tra i dati salvati, fino a oggi compreso. */
  function bestDayScore(all, now = Date.now()) {
    const records = current(all).filter((r) => r.ts < dayStart(now, -1));
    let best = null;
    for (const start of new Set(records.map((r) => dayStart(r.ts)))) {
      const s = dayScore(records, start);
      if (s != null && (best == null || s > best)) best = s;
    }
    return best;
  }

  /** Migliore efficienza su 7 giorni tra i dati salvati (non mostrata, utile per il report). */
  function bestWeekScore(all, now = Date.now()) {
    const records = current(all).filter((r) => r.ts < dayStart(now, -1));
    const ends = new Set(records.map((r) => dayStart(r.ts)));
    let best = null;
    for (const end of ends) {
      const s = weekScore(records, end);
      if (s != null && (best == null || s > best)) best = s;
    }
    return best;
  }

  /** Giornate buone consecutive fino a oggi; i giorni senza uso non interrompono la serie. */
  function streak(dayList) {
    let n = 0;
    for (let i = dayList.length - 1; i >= 0; i--) {
      const d = dayList[i];
      if (d.state === 'none') continue;
      if (d.state === 'waste') { if (d.today) continue; break; } // oggi non è ancora finito
      n++;
    }
    return n;
  }

  /** Totali degli ultimi 7 giorni e differenza rispetto ai 7 precedenti (negativa = risparmio). */
  function comparison(all, now = Date.now()) {
    const records = current(all);
    const prev = totals(between(records, dayStart(now, 2 * DAYS - 1), dayStart(now, DAYS - 1)));
    // Settimana senza uso dopo una settimana con uso: tutto risparmiato, non "dati insufficienti".
    const cur = totals(between(records, dayStart(now, DAYS - 1), dayStart(now, -1)))
      || (prev ? { energyWh: 0, co2g: 0, waterMl: 0 } : null);
    const deltas = cur && prev ? { energyWh: cur.energyWh - prev.energyWh, co2g: cur.co2g - prev.co2g,
      waterMl: cur.waterMl - prev.waterMl } : null;
    return { current: cur, previous: prev, deltas };
  }

  function chat(all, conversationKey) {
    const rs = conversationKey ? current(all).filter((r) => r.conversationKey === conversationKey) : [];
    return { responses: rs.length, totals: totals(rs) };
  }
  function today(all, now = Date.now()) {
    const rs = between(current(all), dayStart(now), dayStart(now, -1));
    return { responses: rs.length, totals: totals(rs) };
  }

  /** Consiglio legato all'ultima risposta della chat aperta: { key, params } o null. */
  function tip(all, conversationKey) {
    const rs = conversationKey ? current(all).filter((r) => r.conversationKey === conversationKey) : [];
    if (!rs.length) return null;
    const last = rs.reduce((a, b) => (b.ts > a.ts ? b : a));
    const reasons = wasteReasons(last);
    if (reasons.includes('long-chat')) return { key: 'tip.longChat' };
    if (reasons.includes('oversized-model')) {
      const alt = lighterAlternative(last);
      return { key: 'tip.lighterModel', params: { model: alt.label, ratio: alt.ratio } };
    }
    if (reasons.includes('reasoning-short')) return { key: 'tip.reasoning' };
    return null;
  }

  /**
   * Effetto dell'ultima risposta di oggi sull'efficienza: punteggio prima e dopo.
   * @returns {{before:number, after:number, delta:number}|null} null con meno di 2 risposte oggi.
   */
  function lastChange(all, now = Date.now()) {
    const rs = between(current(all), dayStart(now), dayStart(now, -1)).sort((a, b) => a.ts - b.ts);
    if (rs.length < 2) return null;
    const before = score(rs.slice(0, -1)), after = score(rs);
    return { before, after, delta: after - before };
  }

  /** Buone pratiche di prompting, una al giorno a rotazione. */
  const DAILY_TIPS = ['context', 'length', 'lightModel', 'reasoning', 'newChat', 'feedback', 'excerpt', 'example', 'proofread']
    .map((name) => 'tip.daily.' + name);
  /** Numero del giorno di calendario locale: stabile per tutta la giornata, anche col cambio d'ora. */
  function dayNumber(now) {
    const d = new Date(now);
    return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }
  function dailyTip(now = Date.now()) {
    return { key: DAILY_TIPS[((dayNumber(now) % DAILY_TIPS.length) + DAILY_TIPS.length) % DAILY_TIPS.length] };
  }

  /** Lo spreco più frequente degli ultimi 7 giorni, se si è ripetuto almeno 2 volte. */
  function habit(all, now = Date.now()) {
    const counts = {};
    for (const r of between(current(all), dayStart(now, DAYS - 1), dayStart(now, -1)))
      for (const reason of wasteReasons(r)) counts[reason] = (counts[reason] || 0) + 1;
    const order = ['long-chat', 'oversized-model', 'reasoning-short'];
    let best = null;
    for (const reason of order) if (counts[reason] >= 2 && (!best || counts[reason] > best.n)) best = { reason, n: counts[reason] };
    return best ? { key: 'habit.' + best.reason, params: { n: best.n } } : null;
  }

  /**
   * Il coach: un consiglio alla volta. Prima l'ultima risposta della chat aperta,
   * poi l'abitudine della settimana, altrimenti il consiglio del giorno.
   * @returns {{kind:'chat'|'habit'|'daily', key:string, params?:object}}
   */
  function coach(all, { now = Date.now(), conversationKey = null } = {}) {
    const onChat = tip(all, conversationKey);
    if (onChat) return { kind: 'chat', ...onChat };
    const weekly = habit(all, now);
    if (weekly) return { kind: 'habit', ...weekly };
    return { kind: 'daily', ...dailyTip(now) };
  }

  /** Tutto ciò che serve al popup, in una chiamata. */
  function summary(all, { now = Date.now(), conversationKey = null } = {}) {
    const dayList = days(all, now);
    return {
      chat: chat(all, conversationKey), today: today(all, now),
      score: dayScore(all, now), best: bestDayScore(all, now), weekScore: weekScore(all, now), lastChange: lastChange(all, now),
      days: dayList, streak: streak(dayList), comparison: comparison(all, now), tip: tip(all, conversationKey),
      coach: coach(all, { now, conversationKey }),
    };
  }

  /** Periodo di `days` giorni che finisce oggi (0 = tutto lo storico): [from, to). */
  function period(days, now) {
    return days > 0 ? { from: dayStart(now, days - 1), to: dayStart(now, -1) } : { from: -Infinity, to: Infinity };
  }

  /** Tutte le chat insieme nel periodo: risposte, numero di chat diverse e totali. */
  function allChats(all, { days: n = 7, now = Date.now() } = {}) {
    const { from, to } = period(n, now);
    const rs = between(current(all), from, to);
    return { responses: rs.length, chats: new Set(rs.map((r) => r.conversationKey).filter(Boolean)).size, totals: totals(rs) };
  }

  /**
   * Energia evitabile di una risposta, in Wh, con le stesse regole dello spreco: per un modello
   * sovradimensionato la differenza con la variante leggera, per un ragionamento sprecato l'energia
   * del ragionamento stimata da EcoLogits. Se valgono entrambe conta la maggiore, per non contare due volte.
   * Chat lunga e livello alto senza secondi restano spreco ma senza un numero: 0.
   */
  function avoidableWh(record) {
    const reasons = wasteReasons(record);
    let wh = 0;
    if (reasons.includes('oversized-model')) { const alt = lighterAlternative(record); if (alt) wh = Math.max(wh, alt.savedWh); }
    if (reasons.includes('reasoning-short')) { const r = reasoningEnergy(record); if (r) wh = Math.max(wh, r.wh); }
    return wh;
  }

  /** Utenti settimanali di ChatGPT (OpenAI, DevDay settembre 2026) e famiglia tipo ARERA. */
  const WORLD = { users: 1.2e9, householdWhPerYear: 2.7e6 };

  /**
   * "Su scala mondiale" (prima "Se tutti facessero come te"): lo spreco (o il miglioramento) del periodo moltiplicato per
   * gli utenti di ChatGPT, come se ognuno usasse l'AI come l'utente.
   *  - better: rispetto al periodo precedente l'utente spreca meno energia per risposta; il
   *    risparmio è calcolato a parità di risposte (non premia chi usa semplicemente meno l'AI);
   *  - worse: c'è spreco evitabile con un'energia stimata;
   *  - clean: risposte senza alcuno spreco evidente.
   * null se non ci sono risposte, o se gli sprechi del periodo non hanno un'energia stimabile.
   */
  function world(all, { days: n = 7, now = Date.now(), users = WORLD.users } = {}) {
    const records = current(all);
    const { from, to } = period(n, now);
    const cur = between(records, from, to);
    if (!cur.length) return null;
    const waste = cur.reduce((s, r) => s + avoidableWh(r), 0);
    const flagged = cur.filter((r) => wasteReasons(r).length).length;
    const scale = (wh) => ({ wh: wh * users, households: wh * users / WORLD.householdWhPerYear });
    if (n > 0) {
      const prev = between(records, dayStart(now, 2 * n - 1), from);
      if (prev.length) {
        const prevPer = prev.reduce((s, r) => s + avoidableWh(r), 0) / prev.length;
        const improvement = (prevPer - waste / cur.length) * cur.length;
        if (improvement >= THRESHOLDS.minAvoidableWh / 10) return { kind: 'better', users, days: n, ...scale(improvement) };
      }
    }
    if (waste > 0) return { kind: 'worse', users, days: n, ...scale(waste) };
    return flagged ? null : { kind: 'clean', users, days: n };
  }

  /** Chat aperta da un URL di ChatGPT: lo stesso percorso salvato come conversationKey (la home non è una chat). */
  function conversationKeyFromUrl(url) {
    try { const path = new URL(url).pathname; return path && path !== '/' ? path : null; } catch (_) { return null; }
  }

  const api = { THRESHOLDS, wasteReasons, historyTokens, lighterAlternative, reasoningEnergy, secondsPerToken, dayStart, score, totals, days, dayScore, bestDayScore, weekScore, bestWeekScore, streak,
    comparison, chat, today, allChats, avoidableWh, world, WORLD, tip, lastChange, habit, dailyTip, coach, DAILY_TIPS, summary, conversationKeyFromUrl };
  PF.training = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
