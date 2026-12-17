/* PromptFit — testi in English. Per aggiungere una lingua: copiare questo file, tradurre i valori,
   aggiungerlo al manifest e al popup. Le forme [singolare, plurale] servono per i numeri. */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const strings = {
    "metric.energy": "Energy",
    "metric.co2": "CO₂",
    "metric.water": "Water",
    "na": "N/A",
    "lessThan": "less than",
    "unavailable": "not available",
    "naNotZero": "N/A does not mean zero",
    "about": "about",
    "delta.saved": "saved",
    "delta.more": "more",
    "delta.same": "same as before",
    "eq.energy": "of an LED bulb",
    "eq.co2": "by car",
    "eq.water": "of water",
    "unit.second": [
      "s",
      "s"
    ],
    "unit.minute": [
      "min",
      "min"
    ],
    "unit.hour": [
      "hour",
      "hours"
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
      "drop",
      "drops"
    ],
    "unit.teaspoon": [
      "teaspoon",
      "teaspoons"
    ],
    "unit.sip": [
      "sip",
      "sips"
    ],
    "unit.glass": [
      "glass",
      "glasses"
    ],
    "card.thisResponse": "This response",
    "card.close": "Close",
    "popup.training": "Training",
    "popup.thisChat": "This chat",
    "popup.today": "Today",
    "popup.responses": [
      "{n} recorded response",
      "{n} recorded responses"
    ],
    "popup.noChatData": "No responses recorded in this chat yet. They appear here after you send a prompt.",
    "popup.noTodayData": "No responses recorded today. Open a chat on ChatGPT.",
    "popup.savingsCaption": "compared with the previous 7 days",
    "popup.noComparison": "The comparison appears after a week of data.",
    "popup.week": "Last 7 days",
    "popup.streak": [
      "Streak: {n} day without waste",
      "Streak: {n} days without waste"
    ],
    "popup.streakZero": "No streak yet",
    "day.good": "good day",
    "day.waste": "day with waste",
    "day.none": "no use",
    "day.today": "today",
    "tip.longChat": "This chat is long: if you change topic, start a new one so the model does not reread the whole history.",
    "tip.reasoning": "For simple questions pick a model without reasoning: it answers with less work.",
    "tip.lighterModel": "For such a short answer {model} was enough: about {ratio} times less energy.",
    "coach.chat": "On this chat",
    "coach.habit": "Your habit this week",
    "coach.daily": "Tip of the day",
    "habit.long-chat": [
      "{n} response in very long chats this week. When you change topic, start a new chat: the model does not have to reread the whole history.",
      "{n} responses in very long chats this week. When you change topic, start a new chat: the model does not have to reread the whole history."
    ],
    "habit.oversized-model": [
      "{n} short response with a bigger model than needed this week. For simple questions try the light variant, such as Luna.",
      "{n} short responses with a bigger model than needed this week. For simple questions try the light variant, such as Luna."
    ],
    "habit.reasoning-short": [
      "{n} short response with High or Maximum reasoning this week. Keep high reasoning for maths, code and multi-step problems.",
      "{n} short responses with High or Maximum reasoning this week. Keep high reasoning for maths, code and multi-step problems."
    ],
    "tip.daily.context": "Put all the context in the first message: goal, data and constraints. A complete question saves two or three corrective replies.",
    "tip.daily.length": "Ask for the length you need, for example “in 5 lines” or “code only”: the estimated footprint grows with the length of the answer.",
    "tip.daily.lightModel": "To translate, summarise or ask quick questions the lightest model is enough. Keep big models for hard problems.",
    "tip.daily.reasoning": "Turn reasoning on when it really helps: proofs, code, multi-step problems. Otherwise it is extra work.",
    "tip.daily.newChat": "Changing topic? Start a new chat: with every answer the model rereads the whole conversation.",
    "tip.daily.feedback": "Instead of regenerating, say what is wrong with the answer: a targeted correction gets there faster than many attempts.",
    "tip.daily.excerpt": "Paste only the part of the document you need, not the whole file: less text to read, a more precise answer.",
    "tip.daily.example": "Show an example of the result you want: it is the fastest way to get the right format at the first try.",
    "tip.daily.proofread": "Reread your prompt before sending it: a typo or a missing detail costs another answer.",
    "popup.language": "Language",
    "popup.export": "Export CSV",
    "popup.clear": "Delete data",
    "popup.reconnect": "Reconnect page",
    "popup.settings": "Settings and data",
    "popup.byModel": "Footprint by model",
    "popup.tech": "Technical information",
    "popup.estimatedAs": "estimated as {model}",
    "popup.summaryResponses": [
      "{n} response",
      "{n} responses"
    ],
    "popup.privacy": "We only store numbers (tokens, model, estimates), never the text of your conversations.",
    "period.1": "Today",
    "period.7": "Last 7 days",
    "period.30": "Last 30 days",
    "period.0": "All time",
    "gauge.label": "efficiency",
    "gauge.record": "Record",
    "gauge.caption": "Today’s responses without evident waste",
    "card.label": "Estimated footprint of this response",
    "bar.label": "Estimated footprint of the response",
    "bar.approx": "approximate estimate",
    "notice.text": "The connection was interrupted. Reload this page to turn it back on.",
    "notice.button": "Reload page",
    "problem.disconnected": "PromptFit is not responding on this page. Press Reconnect page or reload ChatGPT.",
    "problem.reload": "PromptFit has been updated: reload the ChatGPT page and open this popup again.",
    "problem.error": "Something went wrong on this page. Press Reconnect page; if that does not help, reload ChatGPT.",
    "popup.noData": "No responses recorded in this period.",
    "popup.dataError": "The data operation failed. Please try again.",
    "popup.reopen": "Open the popup again after reloading ChatGPT.",
    "popup.confirmClear": "Delete all PromptFit data saved in this browser?",
    "popup.period": "Period",
    "popup.archived": [
      "{n} response from an earlier version: kept in the CSV, left out of these totals.",
      "{n} responses from earlier versions: kept in the CSV, left out of these totals."
    ],
    "lang.auto": "Automatic",
    "popup.unknownModel": "Unidentified model",
    "unit.co2": "g of CO₂",
    "card.range": "EcoLogits range",
    "card.source": "Source: EcoLogits",
    "popup.source": "Estimates computed with EcoLogits",
    "gauge.lastUp": [
      "▲ {n} point with the last response",
      "▲ {n} points with the last response"
    ],
    "gauge.lastDown": [
      "▼ {n} point with the last response",
      "▼ {n} points with the last response"
    ],
    "gauge.lastSame": "= the last response did not change your efficiency",
    "unit.cm": [
      "cm",
      "cm"
    ],
    "gauge.empty": "No responses yet today: the needle moves from the first one.",
    "tech.noResponse": "PromptFit is not responding in this tab. Reload ChatGPT; if needed, press Reconnect page.",
    "tech.needsReload": "The connection to PromptFit is no longer valid. Reload the ChatGPT page and open this popup again.",
    "tech.errorStage": "Error during {stage}: {message}",
    "tech.oldAdapter": "The tab is using an older adapter. Press Reconnect page.",
    "tech.incomplete": "Loading incomplete. Press Reconnect page.",
    "tech.userControls": "Indicators attached to the user controls. Press Reconnect page.",
    "tech.emptyWidgets": "Some indicators are empty. Press Reconnect page.",
    "tech.visibilityPending": "Indicators added. Visibility check not available yet.",
    "tech.active": "Active: {responses} responses currently loaded on the page, {visible} visible on screen. ChatGPT only loads the messages near where you are.",
    "tech.notVisible": "Indicators added, but none is visible in the window. Scroll the conversation or press Reconnect page.",
    "tech.generating": "Response in progress: the indicators will appear when it ends.",
    "tech.waitingWidgets": "Responses recognised. Waiting for the indicators to finish.",
    "tech.unrecognized": "The page is connected, but the message structure was not recognised.",
    "tech.connected": "Page connected. Open a conversation with at least one response.",
    "tech.openChat": "Open a conversation on ChatGPT, then open this popup again.",
    "tech.failed": "Connection failed. Check that PromptFit can access this site and reload ChatGPT.",
    "tech.checking": "Checking the page…",
    "tech.selection": "Current selection: {model}",
    "tech.autoModel": "(model not specified)",
    "tech.noSelector": "Model selector not found on the page.",
    "tech.diagnostics": "Diagnostics",
    "tech.pageStatus": "Status on the page",
    "popup.allChats": "All chats",
    "popup.scopeLabel": "Scope",
    "popup.periodLabel": "Period",
    "popup.answers": [
      "{n} response",
      "{n} responses"
    ],
    "popup.chats": [
      "{n} chat",
      "{n} chats"
    ],
    "popup.allCount": "{responses} in {chats}",
    "world.title": "At world scale",
    "world.worse": "Small habits add up: if every ChatGPT user ({users} a week) avoided the waste you had {period}, it would save {energy}: {equivalent}.",
    "world.better": "If every ChatGPT user ({users} a week) improved as much as you {prev}, it would save {energy}: {equivalent}.",
    "world.clean": "No evident waste {period}: if every ChatGPT user ({users} a week) did the same, there would be nothing to avoid.",
    "world.homesYear": [
      "the electricity of one household for a year",
      "the electricity of {n} households for a year"
    ],
    "world.homeDays": [
      "the electricity of one household for a day",
      "the electricity of one household for {n} days"
    ],
    "world.period.1": "today",
    "world.period.7": "in the last 7 days",
    "world.period.30": "in the last 30 days",
    "world.period.0": "so far",
    "world.prev.1": "compared with yesterday",
    "world.prev.7": "compared with the previous 7 days",
    "world.prev.30": "compared with the previous 30 days",
    "world.prev.0": "",
    "world.source": "Users: OpenAI, September 2026. Typical Italian household: 2,700 kWh a year (ARERA).",
    "wrap.title.month": "Your {month} with PromptFit",
    "wrap.title.year": "Your {year} with PromptFit",
    "wrap.in.month": "In {month}",
    "wrap.in.year": "In {year}",
    "wrap.days": [
      "{n} day of use",
      "{n} days of use"
    ],
    "wrap.demo": "Sample data",
    "wrap.empty": "No responses recorded in this period.",
    "wrap.totalTitle": "In total you used",
    "wrap.chartTitle.month": "Energy week by week",
    "wrap.chartTitle.year": "Energy month by month",
    "wrap.best.month": "Most efficient week: {label}",
    "wrap.best.year": "Most efficient month: {label}",
    "wrap.busiest.month": "Busiest: {label}, {responses}",
    "wrap.busiest.year": "Busiest: {label}, {responses}",
    "wrap.effTitle": "Your efficiency",
    "wrap.effCaption": "of responses without evident waste",
    "wrap.streak": [
      "Longest streak: {n} day without waste",
      "Longest streak: {n} days without waste"
    ],
    "wrap.avoidable": "Avoidable energy: {energy}",
    "wrap.noAvoidable": "No avoidable energy estimated",
    "wrap.modelTitle.month": "Your model of the month",
    "wrap.modelTitle.year": "Your model of the year",
    "wrap.modelShare": "{pct}% of responses",
    "wrap.h.green": "{in} you kept an eye on every bit of waste: a truly green stretch!",
    "wrap.h.improved": "{in} each response cost you {pct}% less energy than before. Great progress!",
    "wrap.h.heavy": "{in} ChatGPT became your roommate: {n} responses!",
    "wrap.h.bigModels": "{in} you had the big models lift heavy weights even for light questions.",
    "wrap.h.overthink": "{in} you let the models think for a long time even for short answers.",
    "wrap.h.light": "{in} few prompts, but good ones.",
    "wrap.h.steady": "{in} a balanced use: keep it up!",
    "wrap.chip.green": "Green stretch",
    "wrap.chip.improved": "Improving",
    "wrap.chip.heavy": "Heavy use",
    "wrap.chip.bigModels": "Big models",
    "wrap.chip.overthink": "Long reasoning",
    "wrap.chip.light": "Few prompts",
    "wrap.chip.steady": "Balance",
    "wrap.next": "Next",
    "wrap.prev": "Back",
    "wrap.again": "Watch again",
    "wrap.close": "Close",
    "wrap.ready.month": "Your {month} is ready",
    "wrap.ready.year": "Your {year} is ready",
    "wrap.preview": "Preview the recap",
    "wrap.hint": "Tap or use the arrows to continue",
    "wrap.previewYear": "Preview the year"
  };
  (PF.locales = PF.locales || {})["en"] = { name: "English", locale: "en-US", strings };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.locales["en"];
})(typeof globalThis !== 'undefined' ? globalThis : this);
