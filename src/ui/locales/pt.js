/* PromptFit — testi in Português. Per aggiungere una lingua: copiare questo file, tradurre i valori,
   aggiungerlo al manifest e al popup. Le forme [singolare, plurale] servono per i numeri. */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const strings = {
    "metric.energy": "Energia",
    "metric.co2": "CO₂",
    "metric.water": "Água",
    "na": "N/D",
    "lessThan": "menos de",
    "unavailable": "indisponível",
    "naNotZero": "N/D não significa zero",
    "about": "cerca de",
    "delta.saved": "poupados",
    "delta.more": "a mais",
    "delta.same": "igual a antes",
    "eq.energy": "de uma lâmpada LED",
    "eq.co2": "de carro",
    "eq.water": "de água",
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
      "colher de chá",
      "colheres de chá"
    ],
    "unit.sip": [
      "gole",
      "goles"
    ],
    "unit.glass": [
      "copo",
      "copos"
    ],
    "card.thisResponse": "Esta resposta",
    "card.close": "Fechar",
    "popup.training": "Treino",
    "popup.thisChat": "Esta conversa",
    "popup.today": "Hoje",
    "popup.responses": [
      "{n} resposta registada",
      "{n} respostas registadas"
    ],
    "popup.noChatData": "Ainda não há respostas registadas nesta conversa. Aparecem aqui depois de enviar uma mensagem.",
    "popup.noTodayData": "Hoje não há respostas registadas. Abra uma conversa no ChatGPT.",
    "popup.savingsCaption": "em relação aos 7 dias anteriores",
    "popup.noComparison": "A comparação aparece após uma semana de dados.",
    "popup.week": "Últimos 7 dias",
    "popup.streak": [
      "Sequência: {n} dia sem desperdício",
      "Sequência: {n} dias sem desperdício"
    ],
    "popup.streakZero": "Ainda sem sequência",
    "day.good": "bom dia",
    "day.waste": "dia com desperdício",
    "day.none": "sem utilização",
    "day.today": "hoje",
    "tip.longChat": "Esta conversa é longa: se mudar de assunto, abra uma nova para que o modelo não releia todo o histórico.",
    "tip.reasoning": "Para perguntas simples escolha um modelo sem raciocínio: responde com menos trabalho.",
    "tip.lighterModel": "Para uma resposta tão curta bastava {model}: cerca de {ratio} vezes menos energia.",
    "coach.chat": "Nesta conversa",
    "coach.habit": "O seu hábito da semana",
    "coach.daily": "Dica do dia",
    "habit.long-chat": [
      "{n} resposta em conversas muito longas esta semana. Quando mudar de assunto, abra uma nova conversa: o modelo não terá de reler todo o histórico.",
      "{n} respostas em conversas muito longas esta semana. Quando mudar de assunto, abra uma nova conversa: o modelo não terá de reler todo o histórico."
    ],
    "habit.oversized-model": [
      "{n} resposta curta com um modelo maior do que o necessário esta semana. Para perguntas simples experimente a variante leve, como a Luna.",
      "{n} respostas curtas com um modelo maior do que o necessário esta semana. Para perguntas simples experimente a variante leve, como a Luna."
    ],
    "habit.reasoning-short": [
      "{n} resposta curta com raciocínio Alto ou Máximo esta semana. Guarde o raciocínio alto para matemática, código e problemas com vários passos.",
      "{n} respostas curtas com raciocínio Alto ou Máximo esta semana. Guarde o raciocínio alto para matemática, código e problemas com vários passos."
    ],
    "tip.daily.context": "Ponha todo o contexto na primeira mensagem: objetivo, dados e restrições. Uma pergunta completa evita duas ou três respostas para corrigir o rumo.",
    "tip.daily.length": "Peça o tamanho de que precisa, por exemplo «em 5 linhas» ou «só o código»: o consumo estimado cresce com o tamanho da resposta.",
    "tip.daily.lightModel": "Para traduzir, resumir ou fazer perguntas rápidas basta o modelo mais leve. Guarde os modelos grandes para os problemas difíceis.",
    "tip.daily.reasoning": "Ative o raciocínio quando ajuda mesmo: demonstrações, código, problemas com vários passos. No resto é trabalho extra.",
    "tip.daily.newChat": "Vai mudar de assunto? Abra uma nova conversa: a cada resposta o modelo relê toda a conversa.",
    "tip.daily.feedback": "Em vez de gerar de novo, diga o que está mal na resposta: uma correção concreta chega mais depressa do que muitas tentativas.",
    "tip.daily.excerpt": "Cole só a parte do documento de que precisa, não o ficheiro inteiro: menos texto para ler e uma resposta mais precisa.",
    "tip.daily.example": "Mostre um exemplo do resultado que quer: é a forma mais rápida de obter o formato certo à primeira.",
    "tip.daily.proofread": "Releia a mensagem antes de a enviar: um erro de escrita ou um dado em falta custa outra resposta.",
    "popup.language": "Idioma",
    "popup.export": "Exportar CSV",
    "popup.clear": "Apagar os dados",
    "popup.reconnect": "Voltar a ligar a página",
    "popup.settings": "Definições e dados",
    "popup.byModel": "Consumo por modelo",
    "popup.tech": "Informações técnicas",
    "popup.estimatedAs": "estimado como {model}",
    "popup.summaryResponses": [
      "{n} resposta",
      "{n} respostas"
    ],
    "popup.privacy": "Guardamos apenas números (tokens, modelo, estimativas), nunca o texto das suas conversas.",
    "period.1": "Hoje",
    "period.7": "Últimos 7 dias",
    "period.30": "Últimos 30 dias",
    "period.0": "Tudo",
    "gauge.label": "eficiência",
    "gauge.record": "Recorde",
    "gauge.caption": "Respostas de hoje sem desperdício evidente",
    "card.label": "Consumo estimado desta resposta",
    "bar.label": "Consumo estimado da resposta",
    "bar.approx": "estimativa aproximada",
    "notice.text": "A ligação foi interrompida. Recarregue esta página para a reativar.",
    "notice.button": "Recarregar página",
    "problem.disconnected": "O PromptFit não responde nesta página. Carregue em Voltar a ligar a página ou recarregue o ChatGPT.",
    "problem.reload": "O PromptFit foi atualizado: recarregue a página do ChatGPT e volte a abrir esta janela.",
    "problem.error": "Algo correu mal nesta página. Carregue em Voltar a ligar a página; se não chegar, recarregue o ChatGPT.",
    "popup.noData": "Não há respostas registadas neste período.",
    "popup.dataError": "A operação com os dados falhou. Tente novamente.",
    "popup.reopen": "Volte a abrir esta janela depois de recarregar o ChatGPT.",
    "popup.confirmClear": "Apagar todos os dados do PromptFit guardados neste navegador?",
    "popup.period": "Período",
    "popup.archived": [
      "{n} resposta de uma versão anterior: fica no CSV, fora destes totais.",
      "{n} respostas de versões anteriores: ficam no CSV, fora destes totais."
    ],
    "lang.auto": "Automático",
    "popup.unknownModel": "Modelo não identificado",
    "unit.co2": "g de CO₂",
    "card.range": "Intervalo EcoLogits",
    "card.source": "Fonte: EcoLogits",
    "popup.source": "Estimativas calculadas com o EcoLogits",
    "gauge.lastUp": [
      "▲ {n} ponto com a última resposta",
      "▲ {n} pontos com a última resposta"
    ],
    "gauge.lastDown": [
      "▼ {n} ponto com a última resposta",
      "▼ {n} pontos com a última resposta"
    ],
    "gauge.lastSame": "= a última resposta não mudou a sua eficiência",
    "unit.cm": [
      "cm",
      "cm"
    ],
    "gauge.empty": "Ainda sem respostas hoje: o ponteiro mexe-se a partir da primeira.",
    "tech.noResponse": "O PromptFit não responde neste separador. Recarregue o ChatGPT; se necessário, prima Voltar a ligar a página.",
    "tech.needsReload": "A ligação ao PromptFit já não é válida. Recarregue a página do ChatGPT e volte a abrir esta janela.",
    "tech.errorStage": "Erro durante {stage}: {message}",
    "tech.oldAdapter": "O separador está a usar um adaptador anterior. Prima Religar página.",
    "tech.incomplete": "Carregamento incompleto. Prima Religar página.",
    "tech.userControls": "Indicadores associados aos controlos do utilizador. Prima Religar página.",
    "tech.emptyWidgets": "Alguns indicadores estão vazios. Prima Religar página.",
    "tech.visibilityPending": "Indicadores inseridos. Verificação da visibilidade ainda indisponível.",
    "tech.active": "Ativa: {responses} respostas carregadas agora na página, {visible} visíveis no ecrã. O ChatGPT só carrega as mensagens perto de onde está.",
    "tech.notVisible": "Indicadores inseridos, mas nenhum está visível na janela. Percorra a conversa ou prima Voltar a ligar a página.",
    "tech.generating": "Resposta em curso: os indicadores aparecem no fim.",
    "tech.waitingWidgets": "Respostas reconhecidas. À espera dos indicadores.",
    "tech.unrecognized": "A página está ligada, mas a estrutura das mensagens não foi reconhecida.",
    "tech.connected": "Página ligada. Abra uma conversa com pelo menos uma resposta.",
    "tech.openChat": "Abra uma conversa no ChatGPT e volte a abrir esta janela.",
    "tech.failed": "A ligação falhou. Verifique se o PromptFit pode aceder a este site e recarregue o ChatGPT.",
    "tech.checking": "A verificar a página…",
    "tech.selection": "Seleção atual: {model}",
    "tech.autoModel": "(modelo não especificado)",
    "tech.noSelector": "Seletor do modelo não encontrado na página.",
    "tech.diagnostics": "Diagnóstico",
    "tech.pageStatus": "Estado na página",
    "popup.allChats": "Todas as conversas",
    "popup.scopeLabel": "Âmbito",
    "popup.periodLabel": "Período",
    "popup.answers": [
      "{n} resposta",
      "{n} respostas"
    ],
    "popup.chats": [
      "{n} conversa",
      "{n} conversas"
    ],
    "popup.allCount": "{responses} em {chats}",
    "world.title": "À escala mundial",
    "world.worse": "Pequenos hábitos somam: se cada utilizador do ChatGPT ({users} por semana) evitasse o desperdício que teve {period}, poupar-se-iam {energy}: {equivalent}.",
    "world.better": "Se cada utilizador do ChatGPT ({users} por semana) melhorasse tanto como você {prev}, poupar-se-iam {energy}: {equivalent}.",
    "world.clean": "Nenhum desperdício evidente {period}: se cada utilizador do ChatGPT ({users} por semana) fizesse o mesmo, não haveria nada a evitar.",
    "world.homesYear": [
      "a eletricidade de uma casa durante um ano",
      "a eletricidade de {n} casas durante um ano"
    ],
    "world.homeDays": [
      "a eletricidade de uma casa durante um dia",
      "a eletricidade de uma casa durante {n} dias"
    ],
    "world.period.1": "hoje",
    "world.period.7": "nos últimos 7 dias",
    "world.period.30": "nos últimos 30 dias",
    "world.period.0": "até agora",
    "world.prev.1": "em relação a ontem",
    "world.prev.7": "em relação aos 7 dias anteriores",
    "world.prev.30": "em relação aos 30 dias anteriores",
    "world.prev.0": "",
    "world.source": "Utilizadores: OpenAI, setembro de 2026. Casa típica italiana: 2700 kWh por ano (ARERA).",
    "wrap.title.month": "O seu {month} com o PromptFit",
    "wrap.title.year": "O seu {year} com o PromptFit",
    "wrap.in.month": "Em {month}",
    "wrap.in.year": "Em {year}",
    "wrap.days": [
      "{n} dia de utilização",
      "{n} dias de utilização"
    ],
    "wrap.demo": "Dados de exemplo",
    "wrap.empty": "Nenhuma resposta registada neste período.",
    "wrap.totalTitle": "No total usou",
    "wrap.chartTitle.month": "Energia semana a semana",
    "wrap.chartTitle.year": "Energia mês a mês",
    "wrap.best.month": "A semana mais eficiente: {label}",
    "wrap.best.year": "O mês mais eficiente: {label}",
    "wrap.busiest.month": "A mais intensa: {label}, {responses}",
    "wrap.busiest.year": "O mais intenso: {label}, {responses}",
    "wrap.effTitle": "A sua eficiência",
    "wrap.effCaption": "das respostas sem desperdício evidente",
    "wrap.streak": [
      "Maior série: {n} dia sem desperdício",
      "Maior série: {n} dias sem desperdício"
    ],
    "wrap.avoidable": "Energia evitável: {energy}",
    "wrap.noAvoidable": "Nenhuma energia evitável estimada",
    "wrap.modelTitle.month": "O seu modelo do mês",
    "wrap.modelTitle.year": "O seu modelo do ano",
    "wrap.modelShare": "{pct}% das respostas",
    "wrap.h.green": "{in} esteve atento a cada desperdício: um período mesmo green!",
    "wrap.h.improved": "{in} cada resposta custou-lhe menos {pct}% de energia do que antes. Que progresso!",
    "wrap.h.heavy": "{in} o ChatGPT tornou-se o seu colega de casa: {n} respostas!",
    "wrap.h.bigModels": "{in} pôs os modelos grandes a levantar pesos pesados até para perguntas leves.",
    "wrap.h.overthink": "{in} fez os modelos pensar muito até para respostas curtas.",
    "wrap.h.light": "{in} poucos prompts, mas bons.",
    "wrap.h.steady": "{in} um uso equilibrado: continue assim!",
    "wrap.chip.green": "Período green",
    "wrap.chip.improved": "A melhorar",
    "wrap.chip.heavy": "Uso intenso",
    "wrap.chip.bigModels": "Modelos grandes",
    "wrap.chip.overthink": "Raciocínios longos",
    "wrap.chip.light": "Poucos prompts",
    "wrap.chip.steady": "Equilíbrio",
    "wrap.next": "Seguinte",
    "wrap.prev": "Anterior",
    "wrap.again": "Ver de novo",
    "wrap.close": "Fechar",
    "wrap.ready.month": "O seu {month} está pronto",
    "wrap.ready.year": "O seu {year} está pronto",
    "wrap.preview": "Pré-visualizar o resumo",
    "wrap.hint": "Toque ou use as setas para avançar",
    "wrap.previewYear": "Pré-visualizar o ano"
  };
  (PF.locales = PF.locales || {})["pt"] = { name: "Português", locale: "pt-PT", strings };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.locales["pt"];
})(typeof globalThis !== 'undefined' ? globalThis : this);
