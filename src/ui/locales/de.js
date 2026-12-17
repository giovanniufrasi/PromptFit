/* PromptFit — testi in Deutsch. Per aggiungere una lingua: copiare questo file, tradurre i valori,
   aggiungerlo al manifest e al popup. Le forme [singolare, plurale] servono per i numeri. */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const strings = {
    "metric.energy": "Energie",
    "metric.co2": "CO₂",
    "metric.water": "Wasser",
    "na": "k. A.",
    "lessThan": "weniger als",
    "unavailable": "nicht verfügbar",
    "naNotZero": "k. A. heißt nicht null",
    "about": "etwa",
    "delta.saved": "gespart",
    "delta.more": "mehr",
    "delta.same": "wie vorher",
    "eq.energy": "einer LED-Lampe",
    "eq.co2": "mit dem Auto",
    "eq.water": "Wasser",
    "unit.second": [
      "s",
      "s"
    ],
    "unit.minute": [
      "Min.",
      "Min."
    ],
    "unit.hour": [
      "Stunde",
      "Stunden"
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
      "Tropfen",
      "Tropfen"
    ],
    "unit.teaspoon": [
      "Teelöffel",
      "Teelöffel"
    ],
    "unit.sip": [
      "Schluck",
      "Schlucke"
    ],
    "unit.glass": [
      "Glas",
      "Gläser"
    ],
    "card.thisResponse": "Diese Antwort",
    "card.close": "Schließen",
    "popup.training": "Training",
    "popup.thisChat": "Dieser Chat",
    "popup.today": "Heute",
    "popup.responses": [
      "{n} erfasste Antwort",
      "{n} erfasste Antworten"
    ],
    "popup.noChatData": "In diesem Chat wurden noch keine Antworten erfasst. Sie erscheinen hier, nachdem du eine Nachricht gesendet hast.",
    "popup.noTodayData": "Heute wurden keine Antworten erfasst. Öffne einen Chat in ChatGPT.",
    "popup.savingsCaption": "im Vergleich zu den 7 Tagen davor",
    "popup.noComparison": "Der Vergleich erscheint nach einer Woche mit Daten.",
    "popup.week": "Letzte 7 Tage",
    "popup.streak": [
      "Serie: {n} Tag ohne Verschwendung",
      "Serie: {n} Tage ohne Verschwendung"
    ],
    "popup.streakZero": "Noch keine Serie",
    "day.good": "guter Tag",
    "day.waste": "Tag mit Verschwendung",
    "day.none": "keine Nutzung",
    "day.today": "heute",
    "tip.longChat": "Dieser Chat ist lang: Wenn du das Thema wechselst, starte einen neuen, damit das Modell nicht den ganzen Verlauf erneut liest.",
    "tip.reasoning": "Wähle für einfache Fragen ein Modell ohne Reasoning: Es antwortet mit weniger Aufwand.",
    "tip.lighterModel": "Für eine so kurze Antwort hätte {model} gereicht: etwa {ratio}-mal weniger Energie.",
    "coach.chat": "In diesem Chat",
    "coach.habit": "Deine Gewohnheit dieser Woche",
    "coach.daily": "Tipp des Tages",
    "habit.long-chat": [
      "{n} Antwort in sehr langen Chats diese Woche. Wenn du das Thema wechselst, starte einen neuen Chat: Das Modell muss dann nicht den ganzen Verlauf erneut lesen.",
      "{n} Antworten in sehr langen Chats diese Woche. Wenn du das Thema wechselst, starte einen neuen Chat: Das Modell muss dann nicht den ganzen Verlauf erneut lesen."
    ],
    "habit.oversized-model": [
      "{n} kurze Antwort mit einem größeren Modell als nötig diese Woche. Probiere für einfache Fragen die leichte Variante, zum Beispiel Luna.",
      "{n} kurze Antworten mit einem größeren Modell als nötig diese Woche. Probiere für einfache Fragen die leichte Variante, zum Beispiel Luna."
    ],
    "habit.reasoning-short": [
      "{n} kurze Antwort mit hohem oder maximalem Reasoning diese Woche. Nutze hohes Reasoning für Mathematik, Code und mehrstufige Probleme.",
      "{n} kurze Antworten mit hohem oder maximalem Reasoning diese Woche. Nutze hohes Reasoning für Mathematik, Code und mehrstufige Probleme."
    ],
    "tip.daily.context": "Gib den ganzen Kontext in der ersten Nachricht an: Ziel, Daten und Vorgaben. Eine vollständige Frage spart zwei oder drei Antworten zum Nachbessern.",
    "tip.daily.length": "Gib die gewünschte Länge an, zum Beispiel „in 5 Zeilen“ oder „nur den Code“: Der geschätzte Verbrauch wächst mit der Länge der Antwort.",
    "tip.daily.lightModel": "Zum Übersetzen, Zusammenfassen oder für schnelle Fragen reicht das leichteste Modell. Nutze große Modelle für schwierige Probleme.",
    "tip.daily.reasoning": "Schalte Reasoning ein, wenn es wirklich hilft: Beweise, Code, mehrstufige Probleme. Sonst ist es zusätzliche Arbeit.",
    "tip.daily.newChat": "Neues Thema? Starte einen neuen Chat: Bei jeder Antwort liest das Modell das ganze Gespräch erneut.",
    "tip.daily.feedback": "Statt neu zu generieren, sag, was an der Antwort nicht stimmt: Eine gezielte Korrektur ist schneller als viele Versuche.",
    "tip.daily.excerpt": "Füge nur den Teil des Dokuments ein, den du brauchst, nicht die ganze Datei: weniger Text zum Lesen, eine genauere Antwort.",
    "tip.daily.example": "Zeig ein Beispiel für das gewünschte Ergebnis: So bekommst du am schnellsten gleich beim ersten Mal das richtige Format.",
    "tip.daily.proofread": "Lies deine Nachricht vor dem Senden noch einmal: Ein Tippfehler oder eine fehlende Angabe kostet eine weitere Antwort.",
    "popup.language": "Sprache",
    "popup.export": "CSV exportieren",
    "popup.clear": "Daten löschen",
    "popup.reconnect": "Seite neu verbinden",
    "popup.settings": "Einstellungen und Daten",
    "popup.byModel": "Verbrauch nach Modell",
    "popup.tech": "Technische Informationen",
    "popup.estimatedAs": "geschätzt als {model}",
    "popup.summaryResponses": [
      "{n} Antwort",
      "{n} Antworten"
    ],
    "popup.privacy": "Wir speichern nur Zahlen (Tokens, Modell, Schätzungen), nie den Text deiner Gespräche.",
    "period.1": "Heute",
    "period.7": "Letzte 7 Tage",
    "period.30": "Letzte 30 Tage",
    "period.0": "Gesamt",
    "gauge.label": "Effizienz",
    "gauge.record": "Rekord",
    "gauge.caption": "Heutige Antworten ohne offensichtliche Verschwendung",
    "card.label": "Geschätzter Verbrauch dieser Antwort",
    "bar.label": "Geschätzter Verbrauch der Antwort",
    "bar.approx": "ungefähre Schätzung",
    "notice.text": "Die Verbindung wurde unterbrochen. Lade diese Seite neu, um sie wieder zu aktivieren.",
    "notice.button": "Seite neu laden",
    "problem.disconnected": "PromptFit reagiert auf dieser Seite nicht. Klicke auf „Seite neu verbinden“ oder lade ChatGPT neu.",
    "problem.reload": "PromptFit wurde aktualisiert: Lade die ChatGPT-Seite neu und öffne dieses Fenster erneut.",
    "problem.error": "Auf dieser Seite ist etwas schiefgelaufen. Klicke auf „Seite neu verbinden“; wenn das nicht hilft, lade ChatGPT neu.",
    "popup.noData": "In diesem Zeitraum wurden keine Antworten erfasst.",
    "popup.dataError": "Der Vorgang mit den Daten ist fehlgeschlagen. Bitte versuche es erneut.",
    "popup.reopen": "Öffne dieses Fenster erneut, nachdem du ChatGPT neu geladen hast.",
    "popup.confirmClear": "Alle in diesem Browser gespeicherten PromptFit-Daten löschen?",
    "popup.period": "Zeitraum",
    "popup.archived": [
      "{n} Antwort aus einer früheren Version: bleibt in der CSV, ist nicht in diesen Summen enthalten.",
      "{n} Antworten aus früheren Versionen: bleiben in der CSV, sind nicht in diesen Summen enthalten."
    ],
    "lang.auto": "Automatisch",
    "popup.unknownModel": "Nicht erkanntes Modell",
    "unit.co2": "g CO₂",
    "card.range": "EcoLogits-Spanne",
    "card.source": "Quelle: EcoLogits",
    "popup.source": "Mit EcoLogits berechnete Schätzungen",
    "gauge.lastUp": [
      "▲ {n} Punkt durch die letzte Antwort",
      "▲ {n} Punkte durch die letzte Antwort"
    ],
    "gauge.lastDown": [
      "▼ {n} Punkt durch die letzte Antwort",
      "▼ {n} Punkte durch die letzte Antwort"
    ],
    "gauge.lastSame": "= die letzte Antwort hat deine Effizienz nicht verändert",
    "unit.cm": [
      "cm",
      "cm"
    ],
    "gauge.empty": "Heute noch keine Antworten: Die Nadel bewegt sich ab der ersten.",
    "tech.noResponse": "PromptFit antwortet in diesem Tab nicht. Lade ChatGPT neu; falls nötig, drücke Seite neu verbinden.",
    "tech.needsReload": "Die Verbindung zu PromptFit ist nicht mehr gültig. Lade die ChatGPT-Seite neu und öffne dieses Fenster erneut.",
    "tech.errorStage": "Fehler während {stage}: {message}",
    "tech.oldAdapter": "Der Tab verwendet einen älteren Adapter. Drücke Seite neu verbinden.",
    "tech.incomplete": "Laden unvollständig. Drücke Seite neu verbinden.",
    "tech.userControls": "Anzeigen hängen an den Bedienelementen des Nutzers. Drücke Seite neu verbinden.",
    "tech.emptyWidgets": "Einige Anzeigen sind leer. Drücke Seite neu verbinden.",
    "tech.visibilityPending": "Anzeigen eingefügt. Sichtbarkeitsprüfung noch nicht verfügbar.",
    "tech.active": "Aktiv: {responses} Antworten gerade auf der Seite geladen, {visible} auf dem Bildschirm sichtbar. ChatGPT lädt nur die Nachrichten in deiner Nähe.",
    "tech.notVisible": "Anzeigen eingefügt, aber keine ist im Fenster sichtbar. Scrolle im Chat oder drücke Seite neu verbinden.",
    "tech.generating": "Antwort läuft: Die Anzeigen erscheinen am Ende.",
    "tech.waitingWidgets": "Antworten erkannt. Warte auf die Anzeigen.",
    "tech.unrecognized": "Die Seite ist verbunden, aber die Struktur der Nachrichten wurde nicht erkannt.",
    "tech.connected": "Seite verbunden. Öffne einen Chat mit mindestens einer Antwort.",
    "tech.openChat": "Öffne einen Chat in ChatGPT und dann erneut dieses Fenster.",
    "tech.failed": "Verbindung fehlgeschlagen. Prüfe, ob PromptFit auf diese Website zugreifen darf, und lade ChatGPT neu.",
    "tech.checking": "Seite wird geprüft…",
    "tech.selection": "Aktuelle Auswahl: {model}",
    "tech.autoModel": "(Modell nicht angegeben)",
    "tech.noSelector": "Modellauswahl auf der Seite nicht gefunden.",
    "tech.diagnostics": "Diagnose",
    "tech.pageStatus": "Status auf der Seite",
    "popup.allChats": "Alle Chats",
    "popup.scopeLabel": "Bereich",
    "popup.periodLabel": "Zeitraum",
    "popup.answers": [
      "{n} Antwort",
      "{n} Antworten"
    ],
    "popup.chats": [
      "{n} Chat",
      "{n} Chats"
    ],
    "popup.allCount": "{responses} in {chats}",
    "world.title": "Weltweit gerechnet",
    "world.worse": "Kleine Gewohnheiten summieren sich: Würde jeder ChatGPT-Nutzer ({users} pro Woche) die Verschwendung vermeiden, die du {period} hattest, ließen sich {energy} sparen: {equivalent}.",
    "world.better": "Würde sich jeder ChatGPT-Nutzer ({users} pro Woche) {prev} so stark verbessern wie du, ließen sich {energy} sparen: {equivalent}.",
    "world.clean": "Keine offensichtliche Verschwendung {period}: Würden alle ChatGPT-Nutzer ({users} pro Woche) es genauso machen, gäbe es nichts zu vermeiden.",
    "world.homesYear": [
      "so viel Strom wie ein Haushalt in einem Jahr",
      "so viel Strom wie {n} Haushalte in einem Jahr"
    ],
    "world.homeDays": [
      "so viel Strom wie ein Haushalt an einem Tag",
      "so viel Strom wie ein Haushalt in {n} Tagen"
    ],
    "world.period.1": "heute",
    "world.period.7": "in den letzten 7 Tagen",
    "world.period.30": "in den letzten 30 Tagen",
    "world.period.0": "bisher",
    "world.prev.1": "im Vergleich zu gestern",
    "world.prev.7": "im Vergleich zu den 7 Tagen davor",
    "world.prev.30": "im Vergleich zu den 30 Tagen davor",
    "world.prev.0": "",
    "world.source": "Nutzer: OpenAI, September 2026. Typischer italienischer Haushalt: 2.700 kWh pro Jahr (ARERA).",
    "wrap.title.month": "Dein {month} mit PromptFit",
    "wrap.title.year": "Dein {year} mit PromptFit",
    "wrap.in.month": "Im {month}",
    "wrap.in.year": "{year}",
    "wrap.days": [
      "{n} Nutzungstag",
      "{n} Nutzungstage"
    ],
    "wrap.demo": "Beispieldaten",
    "wrap.empty": "In diesem Zeitraum wurden keine Antworten erfasst.",
    "wrap.totalTitle": "Insgesamt hast du verbraucht",
    "wrap.chartTitle.month": "Energie Woche für Woche",
    "wrap.chartTitle.year": "Energie Monat für Monat",
    "wrap.best.month": "Effizienteste Woche: {label}",
    "wrap.best.year": "Effizientester Monat: {label}",
    "wrap.busiest.month": "Am intensivsten: {label}, {responses}",
    "wrap.busiest.year": "Am intensivsten: {label}, {responses}",
    "wrap.effTitle": "Deine Effizienz",
    "wrap.effCaption": "der Antworten ohne offensichtliche Verschwendung",
    "wrap.streak": [
      "Längste Serie: {n} Tag ohne Verschwendung",
      "Längste Serie: {n} Tage ohne Verschwendung"
    ],
    "wrap.avoidable": "Vermeidbare Energie: {energy}",
    "wrap.noAvoidable": "Keine vermeidbare Energie geschätzt",
    "wrap.modelTitle.month": "Dein Modell des Monats",
    "wrap.modelTitle.year": "Dein Modell des Jahres",
    "wrap.modelShare": "{pct} % der Antworten",
    "wrap.h.green": "{in} hast du jede Verschwendung im Blick behalten: richtig grün!",
    "wrap.h.improved": "{in} hat dich jede Antwort {pct} % weniger Energie gekostet als vorher. Starker Fortschritt!",
    "wrap.h.heavy": "{in} wurde ChatGPT dein Mitbewohner: {n} Antworten!",
    "wrap.h.bigModels": "{in} haben die großen Modelle auch für leichte Fragen Gewichte gestemmt.",
    "wrap.h.overthink": "{in} hast du die Modelle auch für kurze Antworten lange nachdenken lassen.",
    "wrap.h.light": "{in} wenige Prompts, aber gute.",
    "wrap.h.steady": "{in} eine ausgewogene Nutzung: weiter so!",
    "wrap.chip.green": "Grüne Phase",
    "wrap.chip.improved": "Im Aufwind",
    "wrap.chip.heavy": "Viel genutzt",
    "wrap.chip.bigModels": "Große Modelle",
    "wrap.chip.overthink": "Langes Nachdenken",
    "wrap.chip.light": "Wenige Prompts",
    "wrap.chip.steady": "Ausgewogen",
    "wrap.next": "Weiter",
    "wrap.prev": "Zurück",
    "wrap.again": "Nochmal ansehen",
    "wrap.close": "Schließen",
    "wrap.ready.month": "Dein {month} ist fertig",
    "wrap.ready.year": "Dein {year} ist fertig",
    "wrap.preview": "Vorschau des Rückblicks",
    "wrap.hint": "Tippe oder nutze die Pfeile, um weiterzugehen",
    "wrap.previewYear": "Vorschau des Jahres"
  };
  (PF.locales = PF.locales || {})["de"] = { name: "Deutsch", locale: "de-DE", strings };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.locales["de"];
})(typeof globalThis !== 'undefined' ? globalThis : this);
