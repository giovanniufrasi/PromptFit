/* PromptFit — testi in Español. Per aggiungere una lingua: copiare questo file, tradurre i valori,
   aggiungerlo al manifest e al popup. Le forme [singolare, plurale] servono per i numeri. */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const strings = {
    "metric.energy": "Energía",
    "metric.co2": "CO₂",
    "metric.water": "Agua",
    "na": "N/D",
    "lessThan": "menos de",
    "unavailable": "no disponible",
    "naNotZero": "N/D no significa cero",
    "about": "unos",
    "delta.saved": "ahorrados",
    "delta.more": "de más",
    "delta.same": "igual que antes",
    "eq.energy": "de una bombilla LED",
    "eq.co2": "en coche",
    "eq.water": "de agua",
    "unit.second": [
      "s",
      "s"
    ],
    "unit.minute": [
      "min",
      "min"
    ],
    "unit.hour": [
      "hora",
      "horas"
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
      "gota",
      "gotas"
    ],
    "unit.teaspoon": [
      "cucharadita",
      "cucharaditas"
    ],
    "unit.sip": [
      "sorbo",
      "sorbos"
    ],
    "unit.glass": [
      "vaso",
      "vasos"
    ],
    "card.thisResponse": "Esta respuesta",
    "card.close": "Cerrar",
    "popup.training": "Entrenamiento",
    "popup.thisChat": "Este chat",
    "popup.today": "Hoy",
    "popup.responses": [
      "{n} respuesta registrada",
      "{n} respuestas registradas"
    ],
    "popup.noChatData": "Todavía no hay respuestas registradas en este chat. Aparecen aquí después de enviar un mensaje.",
    "popup.noTodayData": "Hoy no hay respuestas registradas. Abre un chat en ChatGPT.",
    "popup.savingsCaption": "frente a los 7 días anteriores",
    "popup.noComparison": "La comparación aparece tras una semana de datos.",
    "popup.week": "Últimos 7 días",
    "popup.streak": [
      "Racha: {n} día sin desperdicio",
      "Racha: {n} días sin desperdicio"
    ],
    "popup.streakZero": "Todavía no hay racha",
    "day.good": "buen día",
    "day.waste": "día con desperdicio",
    "day.none": "sin uso",
    "day.today": "hoy",
    "tip.longChat": "Este chat es largo: si cambias de tema, abre uno nuevo para que el modelo no vuelva a leer todo el historial.",
    "tip.reasoning": "Para preguntas sencillas elige un modelo sin razonamiento: responde con menos trabajo.",
    "tip.lighterModel": "Para una respuesta tan breve bastaba {model}: unas {ratio} veces menos energía.",
    "coach.chat": "En este chat",
    "coach.habit": "Tu hábito de la semana",
    "coach.daily": "Consejo del día",
    "habit.long-chat": [
      "{n} respuesta en chats muy largos esta semana. Cuando cambies de tema, abre un chat nuevo: el modelo no tendrá que releer todo el historial.",
      "{n} respuestas en chats muy largos esta semana. Cuando cambies de tema, abre un chat nuevo: el modelo no tendrá que releer todo el historial."
    ],
    "habit.oversized-model": [
      "{n} respuesta breve con un modelo más grande de lo necesario esta semana. Para preguntas sencillas prueba la variante ligera, como Luna.",
      "{n} respuestas breves con un modelo más grande de lo necesario esta semana. Para preguntas sencillas prueba la variante ligera, como Luna."
    ],
    "habit.reasoning-short": [
      "{n} respuesta breve con razonamiento Alto o Máximo esta semana. Reserva el razonamiento alto para matemáticas, código y problemas de varios pasos.",
      "{n} respuestas breves con razonamiento Alto o Máximo esta semana. Reserva el razonamiento alto para matemáticas, código y problemas de varios pasos."
    ],
    "tip.daily.context": "Pon todo el contexto en el primer mensaje: objetivo, datos y restricciones. Una pregunta completa evita dos o tres respuestas para corregir el rumbo.",
    "tip.daily.length": "Pide la extensión que necesitas, por ejemplo «en 5 líneas» o «solo el código»: el consumo estimado crece con la longitud de la respuesta.",
    "tip.daily.lightModel": "Para traducir, resumir o hacer preguntas rápidas basta el modelo más ligero. Reserva los modelos grandes para los problemas difíciles.",
    "tip.daily.reasoning": "Activa el razonamiento cuando de verdad ayuda: demostraciones, código, problemas de varios pasos. En lo demás es trabajo extra.",
    "tip.daily.newChat": "¿Cambias de tema? Abre un chat nuevo: con cada respuesta el modelo relee toda la conversación.",
    "tip.daily.feedback": "En lugar de regenerar, di qué falla en la respuesta: una corrección concreta llega antes que muchos intentos.",
    "tip.daily.excerpt": "Pega solo la parte del documento que necesitas, no el archivo entero: menos texto que leer y una respuesta más precisa.",
    "tip.daily.example": "Muestra un ejemplo del resultado que quieres: es la forma más rápida de obtener el formato correcto a la primera.",
    "tip.daily.proofread": "Relee tu mensaje antes de enviarlo: una errata o un dato que falta cuesta otra respuesta.",
    "popup.language": "Idioma",
    "popup.export": "Exportar CSV",
    "popup.clear": "Borrar los datos",
    "popup.reconnect": "Reconectar página",
    "popup.settings": "Ajustes y datos",
    "popup.byModel": "Consumo por modelo",
    "popup.tech": "Información técnica",
    "popup.estimatedAs": "estimado como {model}",
    "popup.summaryResponses": [
      "{n} respuesta",
      "{n} respuestas"
    ],
    "popup.privacy": "Solo guardamos números (tokens, modelo, estimaciones), nunca el texto de tus conversaciones.",
    "period.1": "Hoy",
    "period.7": "Últimos 7 días",
    "period.30": "Últimos 30 días",
    "period.0": "Todo",
    "gauge.label": "eficiencia",
    "gauge.record": "Récord",
    "gauge.caption": "Respuestas de hoy sin desperdicio evidente",
    "card.label": "Consumo estimado de esta respuesta",
    "bar.label": "Consumo estimado de la respuesta",
    "bar.approx": "estimación aproximada",
    "notice.text": "La conexión se ha interrumpido. Recarga esta página para reactivarla.",
    "notice.button": "Recargar página",
    "problem.disconnected": "PromptFit no responde en esta página. Pulsa Reconectar página o recarga ChatGPT.",
    "problem.reload": "PromptFit se ha actualizado: recarga la página de ChatGPT y vuelve a abrir esta ventana.",
    "problem.error": "Algo ha fallado en esta página. Pulsa Reconectar página; si no basta, recarga ChatGPT.",
    "popup.noData": "No hay respuestas registradas en este periodo.",
    "popup.dataError": "La operación con los datos ha fallado. Inténtalo de nuevo.",
    "popup.reopen": "Vuelve a abrir esta ventana después de recargar ChatGPT.",
    "popup.confirmClear": "¿Borrar todos los datos de PromptFit guardados en este navegador?",
    "popup.period": "Periodo",
    "popup.archived": [
      "{n} respuesta de una versión anterior: se conserva en el CSV, fuera de estos totales.",
      "{n} respuestas de versiones anteriores: se conservan en el CSV, fuera de estos totales."
    ],
    "lang.auto": "Automático",
    "popup.unknownModel": "Modelo no identificado",
    "unit.co2": "g de CO₂",
    "card.range": "Intervalo EcoLogits",
    "card.source": "Fuente: EcoLogits",
    "popup.source": "Estimaciones calculadas con EcoLogits",
    "gauge.lastUp": [
      "▲ {n} punto con la última respuesta",
      "▲ {n} puntos con la última respuesta"
    ],
    "gauge.lastDown": [
      "▼ {n} punto con la última respuesta",
      "▼ {n} puntos con la última respuesta"
    ],
    "gauge.lastSame": "= la última respuesta no ha cambiado tu eficiencia",
    "unit.cm": [
      "cm",
      "cm"
    ],
    "gauge.empty": "Todavía no hay respuestas hoy: la aguja se mueve desde la primera.",
    "tech.noResponse": "PromptFit no responde en esta pestaña. Recarga ChatGPT; si hace falta, pulsa Reconectar página.",
    "tech.needsReload": "La conexión con PromptFit ya no es válida. Recarga la página de ChatGPT y vuelve a abrir esta ventana.",
    "tech.errorStage": "Error durante {stage}: {message}",
    "tech.oldAdapter": "La pestaña usa un adaptador anterior. Pulsa Reconectar página.",
    "tech.incomplete": "Carga incompleta. Pulsa Reconectar página.",
    "tech.userControls": "Indicadores asociados a los controles del usuario. Pulsa Reconectar página.",
    "tech.emptyWidgets": "Algunos indicadores están vacíos. Pulsa Reconectar página.",
    "tech.visibilityPending": "Indicadores insertados. La comprobación de visibilidad aún no está disponible.",
    "tech.active": "Activa: {responses} respuestas cargadas ahora en la página, {visible} visibles en pantalla. ChatGPT solo carga los mensajes cercanos a donde estás.",
    "tech.notVisible": "Indicadores insertados, pero ninguno es visible en la ventana. Desplaza la conversación o pulsa Reconectar página.",
    "tech.generating": "Respuesta en curso: los indicadores aparecerán al terminar.",
    "tech.waitingWidgets": "Respuestas reconocidas. Esperando a que se completen los indicadores.",
    "tech.unrecognized": "La página está conectada, pero no se ha reconocido la estructura de los mensajes.",
    "tech.connected": "Página conectada. Abre una conversación con al menos una respuesta.",
    "tech.openChat": "Abre una conversación en ChatGPT y vuelve a abrir esta ventana.",
    "tech.failed": "No se pudo conectar. Comprueba que PromptFit pueda acceder a este sitio y recarga ChatGPT.",
    "tech.checking": "Comprobando la página…",
    "tech.selection": "Selección actual: {model}",
    "tech.autoModel": "(modelo no especificado)",
    "tech.noSelector": "No se ha encontrado el selector del modelo en la página.",
    "tech.diagnostics": "Diagnóstico",
    "tech.pageStatus": "Estado en la página",
    "popup.allChats": "Todos los chats",
    "popup.scopeLabel": "Ámbito",
    "popup.periodLabel": "Periodo",
    "popup.answers": [
      "{n} respuesta",
      "{n} respuestas"
    ],
    "popup.chats": [
      "{n} chat",
      "{n} chats"
    ],
    "popup.allCount": "{responses} en {chats}",
    "world.title": "A escala mundial",
    "world.worse": "Los pequeños hábitos suman: si cada usuario de ChatGPT ({users} por semana) evitara el desperdicio que tuviste {period}, se ahorrarían {energy}: {equivalent}.",
    "world.better": "Si cada usuario de ChatGPT ({users} por semana) mejorara tanto como tú {prev}, se ahorrarían {energy}: {equivalent}.",
    "world.clean": "Ningún desperdicio evidente {period}: si cada usuario de ChatGPT ({users} por semana) hiciera lo mismo, no habría nada que evitar.",
    "world.homesYear": [
      "la electricidad de un hogar durante un año",
      "la electricidad de {n} hogares durante un año"
    ],
    "world.homeDays": [
      "la electricidad de un hogar durante un día",
      "la electricidad de un hogar durante {n} días"
    ],
    "world.period.1": "hoy",
    "world.period.7": "en los últimos 7 días",
    "world.period.30": "en los últimos 30 días",
    "world.period.0": "hasta ahora",
    "world.prev.1": "respecto a ayer",
    "world.prev.7": "respecto a los 7 días anteriores",
    "world.prev.30": "respecto a los 30 días anteriores",
    "world.prev.0": "",
    "world.source": "Usuarios: OpenAI, septiembre de 2026. Hogar tipo italiano: 2.700 kWh al año (ARERA).",
    "wrap.title.month": "Tu {month} con PromptFit",
    "wrap.title.year": "Tu {year} con PromptFit",
    "wrap.in.month": "En {month}",
    "wrap.in.year": "En {year}",
    "wrap.days": [
      "{n} día de uso",
      "{n} días de uso"
    ],
    "wrap.demo": "Datos de ejemplo",
    "wrap.empty": "No hay respuestas registradas en este periodo.",
    "wrap.totalTitle": "En total usaste",
    "wrap.chartTitle.month": "Energía semana a semana",
    "wrap.chartTitle.year": "Energía mes a mes",
    "wrap.best.month": "La semana más eficiente: {label}",
    "wrap.best.year": "El mes más eficiente: {label}",
    "wrap.busiest.month": "La más intensa: {label}, {responses}",
    "wrap.busiest.year": "El más intenso: {label}, {responses}",
    "wrap.effTitle": "Tu eficiencia",
    "wrap.effCaption": "de las respuestas sin desperdicio evidente",
    "wrap.streak": [
      "Racha más larga: {n} día sin desperdicio",
      "Racha más larga: {n} días sin desperdicio"
    ],
    "wrap.avoidable": "Energía evitable: {energy}",
    "wrap.noAvoidable": "Ninguna energía evitable estimada",
    "wrap.modelTitle.month": "Tu modelo del mes",
    "wrap.modelTitle.year": "Tu modelo del año",
    "wrap.modelShare": "{pct}% de las respuestas",
    "wrap.h.green": "{in} vigilaste cada desperdicio: ¡un periodo de lo más green!",
    "wrap.h.improved": "{in} cada respuesta te costó un {pct}% menos de energía que antes. ¡Qué progreso!",
    "wrap.h.heavy": "{in} ChatGPT se convirtió en tu compañero de piso: ¡{n} respuestas!",
    "wrap.h.bigModels": "{in} pusiste a los modelos grandes a levantar pesas incluso para preguntas ligeras.",
    "wrap.h.overthink": "{in} hiciste pensar mucho a los modelos incluso para respuestas cortas.",
    "wrap.h.light": "{in} pocos prompts, pero buenos.",
    "wrap.h.steady": "{in} un uso equilibrado: ¡sigue así!",
    "wrap.chip.green": "Periodo green",
    "wrap.chip.improved": "Mejorando",
    "wrap.chip.heavy": "Uso intenso",
    "wrap.chip.bigModels": "Modelos grandes",
    "wrap.chip.overthink": "Razonamientos largos",
    "wrap.chip.light": "Pocos prompts",
    "wrap.chip.steady": "Equilibrio",
    "wrap.next": "Siguiente",
    "wrap.prev": "Atrás",
    "wrap.again": "Ver de nuevo",
    "wrap.close": "Cerrar",
    "wrap.ready.month": "Tu {month} está listo",
    "wrap.ready.year": "Tu {year} está listo",
    "wrap.preview": "Vista previa del resumen",
    "wrap.hint": "Toca o usa las flechas para avanzar",
    "wrap.previewYear": "Vista previa del año"
  };
  (PF.locales = PF.locales || {})["es"] = { name: "Español", locale: "es-ES", strings };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.locales["es"];
})(typeof globalThis !== 'undefined' ? globalThis : this);
