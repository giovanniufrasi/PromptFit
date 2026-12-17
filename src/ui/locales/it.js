/* PromptFit — testi in Italiano. Per aggiungere una lingua: copiare questo file, tradurre i valori,
   aggiungerlo al manifest e al popup. Le forme [singolare, plurale] servono per i numeri. */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const strings = {
    "metric.energy": "Energia",
    "metric.co2": "CO₂",
    "metric.water": "Acqua",
    "na": "N/D",
    "lessThan": "meno di",
    "unavailable": "non disponibile",
    "naNotZero": "N/D non significa zero",
    "about": "circa",
    "delta.saved": "risparmiati",
    "delta.more": "in più",
    "delta.same": "come prima",
    "eq.energy": "lampadina LED accesa",
    "eq.co2": "percorsi in auto",
    "eq.water": "d’acqua",
    "unit.second": [
      "s",
      "s"
    ],
    "unit.minute": [
      "min",
      "min"
    ],
    "unit.hour": [
      "ora",
      "ore"
    ],
    "unit.meter": [
      "m",
      "m"
    ],
    "unit.km": [
      "km",
      "km"
    ],
    "unit.drop": [
      "goccia",
      "gocce"
    ],
    "unit.teaspoon": [
      "cucchiaino",
      "cucchiaini"
    ],
    "unit.sip": [
      "sorso",
      "sorsi"
    ],
    "unit.glass": [
      "bicchiere",
      "bicchieri"
    ],
    "card.thisResponse": "Questa risposta",
    "card.close": "Chiudi",
    "popup.training": "Allenamento",
    "popup.thisChat": "Questa chat",
    "popup.today": "Oggi",
    "popup.responses": [
      "{n} risposta registrata",
      "{n} risposte registrate"
    ],
    "popup.noChatData": "Nessuna risposta registrata in questa chat. Le risposte compaiono qui dopo l’invio.",
    "popup.noTodayData": "Nessuna risposta registrata oggi. Apri una chat su ChatGPT.",
    "popup.savingsCaption": "rispetto ai 7 giorni precedenti",
    "popup.noComparison": "Il confronto compare dopo una settimana di dati.",
    "popup.week": "Ultimi 7 giorni",
    "popup.streak": [
      "Serie: {n} giornata senza spreco",
      "Serie: {n} giornate senza spreco"
    ],
    "popup.streakZero": "Nessuna serie in corso",
    "day.good": "giornata buona",
    "day.waste": "giornata con spreco",
    "day.none": "nessun uso",
    "day.today": "oggi",
    "tip.longChat": "Questa chat è lunga: se cambi argomento aprine una nuova, così il modello non rilegge tutta la cronologia.",
    "tip.reasoning": "Per domande semplici scegli un modello senza ragionamento: risponde con meno lavoro.",
    "tip.lighterModel": "Per una risposta così breve bastava {model}: circa {ratio} volte meno energia.",
    "coach.chat": "Su questa chat",
    "coach.habit": "La tua abitudine della settimana",
    "coach.daily": "Consiglio del giorno",
    "habit.long-chat": [
      "{n} risposta in chat molto lunghe questa settimana. Quando cambi argomento apri una chat nuova: il modello non deve rileggere tutta la cronologia.",
      "{n} risposte in chat molto lunghe questa settimana. Quando cambi argomento apri una chat nuova: il modello non deve rileggere tutta la cronologia."
    ],
    "habit.oversized-model": [
      "{n} risposta breve con un modello più grande del necessario questa settimana. Per le domande semplici prova la variante leggera, come Luna.",
      "{n} risposte brevi con un modello più grande del necessario questa settimana. Per le domande semplici prova la variante leggera, come Luna."
    ],
    "habit.reasoning-short": [
      "{n} risposta breve con ragionamento Alto o Massimo questa settimana. Tieni il ragionamento alto per matematica, codice e problemi a più passaggi.",
      "{n} risposte brevi con ragionamento Alto o Massimo questa settimana. Tieni il ragionamento alto per matematica, codice e problemi a più passaggi."
    ],
    "tip.daily.context": "Metti tutto il contesto nel primo messaggio: obiettivo, dati e vincoli. Una domanda completa evita due o tre risposte per correggere il tiro.",
    "tip.daily.length": "Chiedi la lunghezza che ti serve, per esempio “in 5 righe” o “solo il codice”: il consumo stimato cresce con la lunghezza della risposta.",
    "tip.daily.lightModel": "Per tradurre, riassumere o fare domande veloci basta il modello più leggero. Tieni i modelli grandi per i problemi difficili.",
    "tip.daily.reasoning": "Attiva il ragionamento quando serve davvero: dimostrazioni, codice, problemi a più passaggi. Per il resto è lavoro in più.",
    "tip.daily.newChat": "Cambi argomento? Apri una chat nuova: a ogni risposta il modello rilegge tutta la conversazione.",
    "tip.daily.feedback": "Invece di rigenerare, scrivi cosa non va nella risposta: una correzione mirata arriva prima di tanti tentativi.",
    "tip.daily.excerpt": "Incolla solo la parte del documento che serve, non tutto il file: meno testo da leggere, risposta più precisa.",
    "tip.daily.example": "Mostra un esempio del risultato che vuoi: è il modo più rapido per ottenere il formato giusto al primo colpo.",
    "tip.daily.proofread": "Rileggi il prompt prima di inviarlo: un errore di battitura o un dato mancante costa un’altra risposta.",
    "popup.language": "Lingua",
    "popup.export": "Esporta CSV",
    "popup.clear": "Cancella i dati",
    "popup.reconnect": "Ricollega pagina",
    "popup.settings": "Impostazioni e dati",
    "popup.byModel": "Consumi per modello",
    "popup.tech": "Informazioni tecniche",
    "popup.estimatedAs": "stimato come {model}",
    "popup.summaryResponses": [
      "{n} risposta",
      "{n} risposte"
    ],
    "popup.privacy": "Salviamo solo numeri (token, modello, stime), mai il testo delle conversazioni.",
    "period.1": "Oggi",
    "period.7": "Ultimi 7 giorni",
    "period.30": "Ultimi 30 giorni",
    "period.0": "Tutto",
    "gauge.label": "efficienza",
    "gauge.record": "Record",
    "gauge.caption": "Risposte di oggi senza spreco evidente",
    "card.label": "Consumi stimati per questa risposta",
    "bar.label": "Consumi stimati della risposta",
    "bar.approx": "stima approssimata",
    "notice.text": "Il collegamento si è interrotto. Ricarica questa pagina per riattivarlo.",
    "notice.button": "Ricarica pagina",
    "problem.disconnected": "PromptFit non risponde in questa pagina. Premi Ricollega pagina o ricarica ChatGPT.",
    "problem.reload": "PromptFit è stato aggiornato: ricarica la pagina di ChatGPT e riapri questo popup.",
    "problem.error": "Qualcosa non ha funzionato in questa pagina. Premi Ricollega pagina; se non basta, ricarica ChatGPT.",
    "popup.noData": "Nessuna risposta registrata in questo periodo.",
    "popup.dataError": "Operazione sui dati non riuscita. Riprova.",
    "popup.reopen": "Riapri il popup dopo aver ricaricato ChatGPT.",
    "popup.confirmClear": "Cancellare tutti i dati di PromptFit salvati in questo browser?",
    "popup.period": "Periodo",
    "popup.archived": [
      "{n} risposta di una versione precedente: resta nel CSV, esclusa da questi totali.",
      "{n} risposte di versioni precedenti: restano nel CSV, escluse da questi totali."
    ],
    "lang.auto": "Automatica",
    "popup.unknownModel": "Modello non identificato",
    "unit.co2": "g di CO₂",
    "card.range": "Intervallo EcoLogits",
    "card.source": "Fonte: EcoLogits",
    "popup.source": "Stime calcolate con EcoLogits",
    "gauge.lastUp": [
      "▲ {n} punto con l’ultima risposta",
      "▲ {n} punti con l’ultima risposta"
    ],
    "gauge.lastDown": [
      "▼ {n} punto con l’ultima risposta",
      "▼ {n} punti con l’ultima risposta"
    ],
    "gauge.lastSame": "= l’ultima risposta non ha cambiato l’efficienza",
    "unit.cm": [
      "cm",
      "cm"
    ],
    "gauge.empty": "Ancora nessuna risposta oggi: la lancetta si muove dalla prima.",
    "tech.noResponse": "PromptFit non risponde nella scheda. Ricarica ChatGPT; se necessario premi Ricollega pagina.",
    "tech.needsReload": "Il collegamento a PromptFit non è più valido. Ricarica la pagina ChatGPT e riapri questo popup.",
    "tech.errorStage": "Errore durante {stage}: {message}",
    "tech.oldAdapter": "La scheda sta usando un adapter precedente. Premi Ricollega pagina.",
    "tech.incomplete": "Caricamento incompleto. Premi Ricollega pagina.",
    "tech.userControls": "Indicatori associati ai controlli utente. Premi Ricollega pagina.",
    "tech.emptyWidgets": "Alcuni indicatori sono vuoti. Premi Ricollega pagina.",
    "tech.visibilityPending": "Indicatori inseriti. Verifica della visibilità non ancora disponibile.",
    "tech.active": "Attiva: {responses} risposte caricate ora nella pagina, {visible} visibili sullo schermo. ChatGPT carica solo i messaggi vicini a dove ti trovi.",
    "tech.notVisible": "Indicatori inseriti, ma nessuno risulta visibile nella finestra. Scorri la conversazione o premi Ricollega pagina.",
    "tech.generating": "Risposta in corso: gli indicatori appariranno al termine.",
    "tech.waitingWidgets": "Risposte riconosciute. Attendo il completamento degli indicatori.",
    "tech.unrecognized": "La pagina è collegata, ma la struttura dei messaggi non è stata riconosciuta.",
    "tech.connected": "Pagina collegata. Apri una conversazione con almeno una risposta.",
    "tech.openChat": "Apri una conversazione su ChatGPT e poi riapri questo popup.",
    "tech.failed": "Collegamento non riuscito. Controlla che PromptFit possa accedere a questo sito e ricarica ChatGPT.",
    "tech.checking": "Controllo della pagina…",
    "tech.selection": "Selezione attuale: {model}",
    "tech.autoModel": "(modello non specificato)",
    "tech.noSelector": "Selettore del modello non individuato nella pagina.",
    "tech.diagnostics": "Diagnostica",
    "tech.pageStatus": "Stato nella pagina",
    "popup.allChats": "Tutte le chat",
    "popup.scopeLabel": "Ambito",
    "popup.periodLabel": "Periodo",
    "popup.answers": [
      "{n} risposta",
      "{n} risposte"
    ],
    "popup.chats": [
      "{n} chat",
      "{n} chat"
    ],
    "popup.allCount": "{responses} in {chats}",
    "world.title": "Su scala mondiale",
    "world.worse": "Le piccole abitudini si sommano: se ogni utente di ChatGPT ({users} a settimana) evitasse gli sprechi che hai avuto {period}, si risparmierebbero {energy}: {equivalent}.",
    "world.better": "Se ogni utente di ChatGPT ({users} a settimana) migliorasse quanto te {prev}, si risparmierebbero {energy}: {equivalent}.",
    "world.clean": "Nessuno spreco evidente {period}: se ogni utente di ChatGPT ({users} a settimana) facesse lo stesso, non ci sarebbe nulla da evitare.",
    "world.homesYear": [
      "l'elettricità di una famiglia per un anno",
      "l'elettricità di {n} famiglie per un anno"
    ],
    "world.homeDays": [
      "l'elettricità di una famiglia per un giorno",
      "l'elettricità di una famiglia per {n} giorni"
    ],
    "world.period.1": "oggi",
    "world.period.7": "negli ultimi 7 giorni",
    "world.period.30": "negli ultimi 30 giorni",
    "world.period.0": "finora",
    "world.prev.1": "rispetto a ieri",
    "world.prev.7": "rispetto ai 7 giorni precedenti",
    "world.prev.30": "rispetto ai 30 giorni precedenti",
    "world.prev.0": "",
    "world.source": "Utenti: OpenAI, settembre 2026. Famiglia tipo: 2.700 kWh l'anno (ARERA).",
    "wrap.title.month": "Il tuo {month} con PromptFit",
    "wrap.title.year": "Il tuo {year} con PromptFit",
    "wrap.in.month": "A {month}",
    "wrap.in.year": "Nel {year}",
    "wrap.days": [
      "{n} giorno di utilizzo",
      "{n} giorni di utilizzo"
    ],
    "wrap.demo": "Dati di esempio",
    "wrap.empty": "Nessuna risposta registrata in questo periodo.",
    "wrap.totalTitle": "In totale hai usato",
    "wrap.chartTitle.month": "Energia settimana per settimana",
    "wrap.chartTitle.year": "Energia mese per mese",
    "wrap.best.month": "La settimana più efficiente: {label}",
    "wrap.best.year": "Il mese più efficiente: {label}",
    "wrap.busiest.month": "La più intensa: {label}, {responses}",
    "wrap.busiest.year": "Il più intenso: {label}, {responses}",
    "wrap.effTitle": "La tua efficienza",
    "wrap.effCaption": "delle risposte senza spreco evidente",
    "wrap.streak": [
      "Serie più lunga: {n} giorno senza spreco",
      "Serie più lunga: {n} giorni senza spreco"
    ],
    "wrap.avoidable": "Energia evitabile: {energy}",
    "wrap.noAvoidable": "Nessuna energia evitabile stimata",
    "wrap.modelTitle.month": "Il tuo modello del mese",
    "wrap.modelTitle.year": "Il tuo modello dell'anno",
    "wrap.modelShare": "{pct}% delle risposte",
    "wrap.h.green": "{in} hai tenuto d'occhio ogni spreco: un periodo davvero green!",
    "wrap.h.improved": "{in} ogni risposta ti è costata il {pct}% di energia in meno rispetto a prima. Che progressi!",
    "wrap.h.heavy": "{in} ChatGPT è diventato il tuo coinquilino: {n} risposte!",
    "wrap.h.bigModels": "{in} hai fatto sollevare pesi massimi ai modelli grandi anche per domande leggere.",
    "wrap.h.overthink": "{in} hai fatto pensare a lungo i modelli anche per risposte brevi.",
    "wrap.h.light": "{in} pochi prompt, ma buoni.",
    "wrap.h.steady": "{in} un uso equilibrato: continua così!",
    "wrap.chip.green": "Periodo green",
    "wrap.chip.improved": "In miglioramento",
    "wrap.chip.heavy": "Uso intenso",
    "wrap.chip.bigModels": "Modelli grandi",
    "wrap.chip.overthink": "Ragionamenti lunghi",
    "wrap.chip.light": "Pochi prompt",
    "wrap.chip.steady": "Equilibrio",
    "wrap.next": "Avanti",
    "wrap.prev": "Indietro",
    "wrap.again": "Rivedi",
    "wrap.close": "Chiudi",
    "wrap.ready.month": "Il tuo {month} è pronto",
    "wrap.ready.year": "Il tuo {year} è pronto",
    "wrap.preview": "Anteprima del riepilogo",
    "wrap.hint": "Tocca o usa le frecce per andare avanti",
    "wrap.previewYear": "Anteprima dell'anno"
  };
  (PF.locales = PF.locales || {})["it"] = { name: "Italiano", locale: "it-IT", strings };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.locales["it"];
})(typeof globalThis !== 'undefined' ? globalThis : this);
