/* PromptFit — testi in Français. Per aggiungere una lingua: copiare questo file, tradurre i valori,
   aggiungerlo al manifest e al popup. Le forme [singolare, plurale] servono per i numeri. */
(function (root) {
  const PF = (root.PromptFit = root.PromptFit || {});
  const strings = {
    "metric.energy": "Énergie",
    "metric.co2": "CO₂",
    "metric.water": "Eau",
    "na": "N/D",
    "lessThan": "moins de",
    "unavailable": "non disponible",
    "naNotZero": "N/D ne veut pas dire zéro",
    "about": "environ",
    "delta.saved": "économisés",
    "delta.more": "en plus",
    "delta.same": "comme avant",
    "eq.energy": "d’ampoule LED",
    "eq.co2": "en voiture",
    "eq.water": "d’eau",
    "unit.second": [
      "s",
      "s"
    ],
    "unit.minute": [
      "min",
      "min"
    ],
    "unit.hour": [
      "heure",
      "heures"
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
      "goutte",
      "gouttes"
    ],
    "unit.teaspoon": [
      "cuillère à café",
      "cuillères à café"
    ],
    "unit.sip": [
      "gorgée",
      "gorgées"
    ],
    "unit.glass": [
      "verre",
      "verres"
    ],
    "card.thisResponse": "Cette réponse",
    "card.close": "Fermer",
    "popup.training": "Entraînement",
    "popup.thisChat": "Cette conversation",
    "popup.today": "Aujourd’hui",
    "popup.responses": [
      "{n} réponse enregistrée",
      "{n} réponses enregistrées"
    ],
    "popup.noChatData": "Aucune réponse enregistrée dans cette conversation pour l’instant. Elles apparaissent ici après l’envoi d’un message.",
    "popup.noTodayData": "Aucune réponse enregistrée aujourd’hui. Ouvrez une conversation sur ChatGPT.",
    "popup.savingsCaption": "par rapport aux 7 jours précédents",
    "popup.noComparison": "La comparaison apparaît après une semaine de données.",
    "popup.week": "7 derniers jours",
    "popup.streak": [
      "Série : {n} jour sans gaspillage",
      "Série : {n} jours sans gaspillage"
    ],
    "popup.streakZero": "Pas encore de série",
    "day.good": "bonne journée",
    "day.waste": "journée avec gaspillage",
    "day.none": "aucune utilisation",
    "day.today": "aujourd’hui",
    "tip.longChat": "Cette conversation est longue : si vous changez de sujet, ouvrez-en une nouvelle pour que le modèle ne relise pas tout l’historique.",
    "tip.reasoning": "Pour les questions simples, choisissez un modèle sans raisonnement : il répond avec moins de travail.",
    "tip.lighterModel": "Pour une réponse aussi courte, {model} suffisait : environ {ratio} fois moins d’énergie.",
    "coach.chat": "Sur cette conversation",
    "coach.habit": "Votre habitude de la semaine",
    "coach.daily": "Conseil du jour",
    "habit.long-chat": [
      "{n} réponse dans des conversations très longues cette semaine. Quand vous changez de sujet, ouvrez une nouvelle conversation : le modèle n’aura pas à relire tout l’historique.",
      "{n} réponses dans des conversations très longues cette semaine. Quand vous changez de sujet, ouvrez une nouvelle conversation : le modèle n’aura pas à relire tout l’historique."
    ],
    "habit.oversized-model": [
      "{n} réponse courte avec un modèle plus grand que nécessaire cette semaine. Pour les questions simples, essayez la variante légère, comme Luna.",
      "{n} réponses courtes avec un modèle plus grand que nécessaire cette semaine. Pour les questions simples, essayez la variante légère, comme Luna."
    ],
    "habit.reasoning-short": [
      "{n} réponse courte avec un raisonnement Élevé ou Maximal cette semaine. Gardez le raisonnement élevé pour les maths, le code et les problèmes en plusieurs étapes.",
      "{n} réponses courtes avec un raisonnement Élevé ou Maximal cette semaine. Gardez le raisonnement élevé pour les maths, le code et les problèmes en plusieurs étapes."
    ],
    "tip.daily.context": "Mettez tout le contexte dans le premier message : objectif, données et contraintes. Une question complète évite deux ou trois réponses pour corriger le tir.",
    "tip.daily.length": "Demandez la longueur dont vous avez besoin, par exemple « en 5 lignes » ou « seulement le code » : l’empreinte estimée augmente avec la longueur de la réponse.",
    "tip.daily.lightModel": "Pour traduire, résumer ou poser des questions rapides, le modèle le plus léger suffit. Gardez les grands modèles pour les problèmes difficiles.",
    "tip.daily.reasoning": "Activez le raisonnement quand il aide vraiment : démonstrations, code, problèmes en plusieurs étapes. Sinon, c’est du travail en plus.",
    "tip.daily.newChat": "Vous changez de sujet ? Ouvrez une nouvelle conversation : à chaque réponse, le modèle relit toute la conversation.",
    "tip.daily.feedback": "Au lieu de régénérer, dites ce qui ne va pas dans la réponse : une correction ciblée arrive plus vite que de nombreux essais.",
    "tip.daily.excerpt": "Collez seulement la partie du document dont vous avez besoin, pas tout le fichier : moins de texte à lire, une réponse plus précise.",
    "tip.daily.example": "Montrez un exemple du résultat voulu : c’est le moyen le plus rapide d’obtenir le bon format du premier coup.",
    "tip.daily.proofread": "Relisez votre message avant de l’envoyer : une faute de frappe ou une information manquante coûte une réponse de plus.",
    "popup.language": "Langue",
    "popup.export": "Exporter en CSV",
    "popup.clear": "Effacer les données",
    "popup.reconnect": "Reconnecter la page",
    "popup.settings": "Réglages et données",
    "popup.byModel": "Empreinte par modèle",
    "popup.tech": "Informations techniques",
    "popup.estimatedAs": "estimé comme {model}",
    "popup.summaryResponses": [
      "{n} réponse",
      "{n} réponses"
    ],
    "popup.privacy": "Nous n’enregistrons que des nombres (tokens, modèle, estimations), jamais le texte de vos conversations.",
    "period.1": "Aujourd’hui",
    "period.7": "7 derniers jours",
    "period.30": "30 derniers jours",
    "period.0": "Tout",
    "gauge.label": "efficacité",
    "gauge.record": "Record",
    "gauge.caption": "Réponses du jour sans gaspillage évident",
    "card.label": "Empreinte estimée de cette réponse",
    "bar.label": "Empreinte estimée de la réponse",
    "bar.approx": "estimation approximative",
    "notice.text": "La connexion a été interrompue. Rechargez cette page pour la réactiver.",
    "notice.button": "Recharger la page",
    "problem.disconnected": "PromptFit ne répond pas sur cette page. Cliquez sur Reconnecter la page ou rechargez ChatGPT.",
    "problem.reload": "PromptFit a été mis à jour : rechargez la page de ChatGPT et rouvrez cette fenêtre.",
    "problem.error": "Un problème est survenu sur cette page. Cliquez sur Reconnecter la page ; si cela ne suffit pas, rechargez ChatGPT.",
    "popup.noData": "Aucune réponse enregistrée sur cette période.",
    "popup.dataError": "L’opération sur les données a échoué. Réessayez.",
    "popup.reopen": "Rouvrez cette fenêtre après avoir rechargé ChatGPT.",
    "popup.confirmClear": "Effacer toutes les données PromptFit enregistrées dans ce navigateur ?",
    "popup.period": "Période",
    "popup.archived": [
      "{n} réponse d’une version précédente : conservée dans le CSV, exclue de ces totaux.",
      "{n} réponses de versions précédentes : conservées dans le CSV, exclues de ces totaux."
    ],
    "lang.auto": "Automatique",
    "popup.unknownModel": "Modèle non identifié",
    "unit.co2": "g de CO₂",
    "card.range": "Intervalle EcoLogits",
    "card.source": "Source : EcoLogits",
    "popup.source": "Estimations calculées avec EcoLogits",
    "gauge.lastUp": [
      "▲ {n} point avec la dernière réponse",
      "▲ {n} points avec la dernière réponse"
    ],
    "gauge.lastDown": [
      "▼ {n} point avec la dernière réponse",
      "▼ {n} points avec la dernière réponse"
    ],
    "gauge.lastSame": "= la dernière réponse n’a pas changé votre efficacité",
    "unit.cm": [
      "cm",
      "cm"
    ],
    "gauge.empty": "Aucune réponse aujourd’hui pour l’instant : l’aiguille bouge dès la première.",
    "tech.noResponse": "PromptFit ne répond pas dans cet onglet. Rechargez ChatGPT ; si besoin, appuyez sur Reconnecter la page.",
    "tech.needsReload": "La connexion à PromptFit n’est plus valide. Rechargez la page ChatGPT et rouvrez cette fenêtre.",
    "tech.errorStage": "Erreur pendant {stage} : {message}",
    "tech.oldAdapter": "L’onglet utilise un ancien adaptateur. Appuyez sur Reconnecter la page.",
    "tech.incomplete": "Chargement incomplet. Appuyez sur Reconnecter la page.",
    "tech.userControls": "Indicateurs associés aux commandes de l’utilisateur. Appuyez sur Reconnecter la page.",
    "tech.emptyWidgets": "Certains indicateurs sont vides. Appuyez sur Reconnecter la page.",
    "tech.visibilityPending": "Indicateurs insérés. Vérification de la visibilité pas encore disponible.",
    "tech.active": "Active : {responses} réponses chargées dans la page, {visible} visibles à l’écran. ChatGPT ne charge que les messages proches de l’endroit où vous êtes.",
    "tech.notVisible": "Indicateurs insérés, mais aucun n’est visible dans la fenêtre. Faites défiler la conversation ou appuyez sur Reconnecter la page.",
    "tech.generating": "Réponse en cours : les indicateurs apparaîtront à la fin.",
    "tech.waitingWidgets": "Réponses reconnues. En attente des indicateurs.",
    "tech.unrecognized": "La page est connectée, mais la structure des messages n’a pas été reconnue.",
    "tech.connected": "Page connectée. Ouvrez une conversation avec au moins une réponse.",
    "tech.openChat": "Ouvrez une conversation sur ChatGPT, puis rouvrez cette fenêtre.",
    "tech.failed": "Connexion impossible. Vérifiez que PromptFit peut accéder à ce site et rechargez ChatGPT.",
    "tech.checking": "Vérification de la page…",
    "tech.selection": "Sélection actuelle : {model}",
    "tech.autoModel": "(modèle non précisé)",
    "tech.noSelector": "Sélecteur de modèle introuvable sur la page.",
    "tech.diagnostics": "Diagnostic",
    "tech.pageStatus": "État sur la page",
    "popup.allChats": "Toutes",
    "popup.scopeLabel": "Portée",
    "popup.periodLabel": "Période",
    "popup.answers": [
      "{n} réponse",
      "{n} réponses"
    ],
    "popup.chats": [
      "{n} conversation",
      "{n} conversations"
    ],
    "popup.allCount": "{responses} dans {chats}",
    "world.title": "À l’échelle mondiale",
    "world.worse": "Les petites habitudes comptent : si chaque utilisateur de ChatGPT ({users} par semaine) évitait le gaspillage que vous avez eu {period}, on économiserait {energy} : {equivalent}.",
    "world.better": "Si chaque utilisateur de ChatGPT ({users} par semaine) progressait autant que vous {prev}, on économiserait {energy} : {equivalent}.",
    "world.clean": "Aucun gaspillage évident {period} : si chaque utilisateur de ChatGPT ({users} par semaine) faisait de même, il n’y aurait rien à éviter.",
    "world.homesYear": [
      "l’électricité d’un foyer pendant un an",
      "l’électricité de {n} foyers pendant un an"
    ],
    "world.homeDays": [
      "l’électricité d’un foyer pendant un jour",
      "l’électricité d’un foyer pendant {n} jours"
    ],
    "world.period.1": "aujourd’hui",
    "world.period.7": "ces 7 derniers jours",
    "world.period.30": "ces 30 derniers jours",
    "world.period.0": "jusqu’ici",
    "world.prev.1": "par rapport à hier",
    "world.prev.7": "par rapport aux 7 jours précédents",
    "world.prev.30": "par rapport aux 30 jours précédents",
    "world.prev.0": "",
    "world.source": "Utilisateurs : OpenAI, septembre 2026. Foyer type italien : 2 700 kWh par an (ARERA).",
    "wrap.title.month": "Votre {month} avec PromptFit",
    "wrap.title.year": "Votre {year} avec PromptFit",
    "wrap.in.month": "En {month}",
    "wrap.in.year": "En {year}",
    "wrap.days": [
      "{n} jour d’utilisation",
      "{n} jours d’utilisation"
    ],
    "wrap.demo": "Données d’exemple",
    "wrap.empty": "Aucune réponse enregistrée sur cette période.",
    "wrap.totalTitle": "Au total, vous avez utilisé",
    "wrap.chartTitle.month": "L’énergie semaine par semaine",
    "wrap.chartTitle.year": "L’énergie mois par mois",
    "wrap.best.month": "La semaine la plus efficace : {label}",
    "wrap.best.year": "Le mois le plus efficace : {label}",
    "wrap.busiest.month": "La plus intense : {label}, {responses}",
    "wrap.busiest.year": "Le plus intense : {label}, {responses}",
    "wrap.effTitle": "Votre efficacité",
    "wrap.effCaption": "des réponses sans gaspillage évident",
    "wrap.streak": [
      "Plus longue série : {n} jour sans gaspillage",
      "Plus longue série : {n} jours sans gaspillage"
    ],
    "wrap.avoidable": "Énergie évitable : {energy}",
    "wrap.noAvoidable": "Aucune énergie évitable estimée",
    "wrap.modelTitle.month": "Votre modèle du mois",
    "wrap.modelTitle.year": "Votre modèle de l’année",
    "wrap.modelShare": "{pct} % des réponses",
    "wrap.h.green": "{in}, vous avez surveillé chaque gaspillage : une période vraiment green !",
    "wrap.h.improved": "{in}, chaque réponse vous a coûté {pct} % d’énergie en moins qu’avant. Quels progrès !",
    "wrap.h.heavy": "{in}, ChatGPT est devenu votre colocataire : {n} réponses !",
    "wrap.h.bigModels": "{in}, vous avez fait soulever des poids lourds aux grands modèles même pour des questions légères.",
    "wrap.h.overthink": "{in}, vous avez fait longuement réfléchir les modèles même pour des réponses courtes.",
    "wrap.h.light": "{in}, peu de prompts, mais de bons.",
    "wrap.h.steady": "{in}, un usage équilibré : continuez comme ça !",
    "wrap.chip.green": "Période green",
    "wrap.chip.improved": "En progrès",
    "wrap.chip.heavy": "Usage intense",
    "wrap.chip.bigModels": "Grands modèles",
    "wrap.chip.overthink": "Longues réflexions",
    "wrap.chip.light": "Peu de prompts",
    "wrap.chip.steady": "Équilibre",
    "wrap.next": "Suivant",
    "wrap.prev": "Retour",
    "wrap.again": "Revoir",
    "wrap.close": "Fermer",
    "wrap.ready.month": "Votre {month} est prêt",
    "wrap.ready.year": "Votre {year} est prêt",
    "wrap.preview": "Aperçu du récapitulatif",
    "wrap.hint": "Touchez ou utilisez les flèches pour avancer",
    "wrap.previewYear": "Aperçu de l’année"
  };
  (PF.locales = PF.locales || {})["fr"] = { name: "Français", locale: "fr-FR", strings };
  if (typeof module !== 'undefined' && module.exports) module.exports = PF.locales["fr"];
})(typeof globalThis !== 'undefined' ? globalThis : this);
