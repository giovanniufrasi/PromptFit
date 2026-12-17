# Decisioni della 0.3.0

## 1. Usare il motore ricevuto

Lo ZIP dell'utente sblocca l'integrazione che era rimasta aperta nella 0.2.0. Il codice della libreria viene incluso, compilato localmente e chiamato come componente separato. Non è più usato come motore principale il port numerico scritto per PromptFit.

La build usa Node 24 per rimuovere i tipi e collegare i moduli. I sorgenti upstream sono invariati e verificati per hash; non vengono modificate configurazioni o comandi di Turborepo. Il bundle viene verificato contro tutti i 957 scenari originali. Non è stata eseguita l'intera suite Vitest del progetto upstream.

## 2. Correggere la lettura incompleta del catalogo

La 0.2.0 conteneva otto profili revisionati manualmente. La verifica precedente non aveva confermato Sol 6.1, perciò lo mostrava come N/D. Il catalogo completo nello ZIP contiene già gpt-6.1-sol.

La 0.3.0 usa il catalogo della libreria attraverso la sua API, evitando una seconda tabella incompleta mantenuta a mano.

## 3. Rendere utile l'interfaccia quando il profilo manca

L'utente ha osservato che N/D sotto tutte le risposte non era funzionale e ha richiesto comunque una stima basata su un modello documentato.

La scelta implementata è un riferimento automatico, separato dall'identità osservata. Quando possibile si conserva la famiglia nominale e si sceglie la versione GPT documentata più recente; altrimenti si usa il riferimento predefinito GPT-6.1 Sol.

La regola non afferma una somiglianza scientificamente verificata. Non si applicano coefficienti arbitrari per compensare differenze fra versioni. Il numero ha il segno ≈ e nei dettagli compare Stima di riferimento.

Per Sol 6.1 la sostituzione non serve: si usa il suo profilo presente.

## 4. Conservare la provenienza nei dati

Modello osservato e profilo del motore sono campi diversi, anche nel CSV. Lo storico senza identità non viene attribuito al modello di riferimento. Il riepilogo conta esplicitamente i riferimenti.

Il metodo cambia identificativo rispetto a 0.2.0 e 0.1.x, così i risultati numericamente diversi non vengono mescolati silenziosamente.

## 5. Mantenere il coordinamento dei record

Il writer unico e la epoch persistente rimangono. È stata aggiunta la notifica di reset ai controller: dopo Azzera gli aggiornamenti tardivi di una risposta già registrata non generano un nuovo salvataggio. Gli snapshot vecchi consegnati dopo una cancellazione vengono scartati o riletti.

L'identificativo del protocollo di messaggistica dei record rimane 0.2.0 perché il contratto resta compatibile; è distinto dalla versione dell'estensione.

## 6. Limiti ancora aperti

Restano da fare la suite completa con jsdom, la prova installata su Chrome e un controllo della comprensibilità delle indicazioni per gli utenti. Non sono state eseguite misure di energia sui server OpenAI o una calibrazione del notebook.

La scelta di un riferimento è una decisione di prodotto controllabile e documentata. L'attendibilità delle assunzioni fisiche dei profili resta un limite del metodo adottato.

# Decisioni della 0.4.0 — nuova interfaccia

## 1. Un solo componente per tre punti dell'interfaccia

I "tre blocchi doppi" (src/ui/blocks.js) mostrano sopra il consumo misurato e sotto un equivalente quotidiano. Lo stesso componente serve la scheda della risposta e, nel passo successivo, il popup con il totale della chat: cambiano solo i numeri passati. `render()` è una funzione pura che restituisce HTML, quindi si verifica con test unitari senza browser.

## 2. Una scheda unica per la risposta

Fulmine, nuvola e goccia aprono la stessa scheda "Questa risposta" con i tre blocchi. I dettagli tecnici della metrica cliccata (intervallo EcoLogits, modello, origine, profilo, metodo) restano sotto, in una sezione richiusa: la trasparenza della 0.3 non si perde. La nuvola usa i dettagli energetici, che contengono già le emissioni. La scheda si apre anche al passaggio del cursore, dopo 250 ms; si chiude uscendo da icona e scheda; un clic la fissa.

## 3. Equivalenti con una sola unità di misura per grandezza

| Grandezza | Equivalente | Valore |
| --- | --- | --- |
| Energia | lampadina LED accesa | 10 W, come nella 0.3 |
| CO₂e | metri o km in auto | 96,7 g CO₂/km: media delle auto nuove UE nel 2025, EEA, dato provvisorio WLTP |
| Acqua | gocce, cucchiaini, sorsi, bicchieri | 0,05 · 5 · 25 · 250 mL |

L'unità si sceglie in base alla grandezza, per evitare numeri difficili da immaginare (240 gocce diventano 2,4 cucchiaini). Fonte auto: https://www.eea.europa.eu/en/newsroom/news/average-co2-emissions-from-new-cars-and-vans-significantly-decreased-in-2025

## 4. Testi in italiano e in inglese

I testi nuovi stanno in un dizionario (src/ui/i18n.js): aggiungere una lingua significa aggiungere una colonna. Ordine di scelta: preferenza salvata, lingua di Chrome, italiano. Anche il formato dei numeri segue la lingua (0,42 / 0.42). I dettagli tecnici e la diagnostica restano in italiano per ora; i test girano in italiano perché fuori da Chrome non c'è una lingua del browser.

## 5. Icone disegnate per PromptFit

Le otto icone (src/ui/icons.js) sono SVG con sfumature e riflessi, ispirate allo stile illustrato delle app recenti ma disegnate da zero. Nella barra di ChatGPT restano icone semplici a contorno, per non stonare con i comandi nativi.

## 6. Il popup: "Questa chat" e l'allenamento

Il popup mostra in alto l'interruttore **Allenamento**, in stile Apple: pallino a sinistra e pista grigia = spento, pallino a destra e pista verde = acceso. È un pulsante con ruolo `switch` e `aria-checked`, usabile da tastiera; la scelta resta salvata (`pf_training_enabled`). Sotto ci sono i tre blocchi di **Questa chat**: la somma delle risposte registrate nella chat aperta, riconosciuta dal percorso dell'URL, lo stesso salvato in `conversationKey`. Fuori da una chat il popup mostra **Oggi**. Collegamento, diagnostica, riepilogo per modello, CSV e Azzera restano nella sezione richiusa "Dati e diagnostica".

Ad allenamento acceso compaiono il contachilometri, i risparmi, la fila dei 7 giorni e un consiglio. La logica sta in src/storage/training.js, fatto di funzioni pure.

**Perché l'efficienza non è in Wh.** Il metodo principale stima i consumi solo dai token della risposta visibile, quindi non può dire quanta energia era "evitabile". L'efficienza conta invece le risposte con uno spreco evidente nei metadati del record:

| Spreco | Regola | Soglia |
| --- | --- | --- |
| Chat lunga | contesto visibile (domanda + cronologia) troppo grande | più di 8.000 token |
| Ragionamento sprecato | ragionamento lungo per una risposta breve | almeno 20 s e meno di 200 token |

- **Efficienza** = percentuale di risposte senza spreco evidente. La lancetta mostra quella **di oggi** e si muove a ogni risposta. Il contachilometri va dal rosso (0) al verde (100).
- **Record** = la migliore giornata tra i dati salvati, ricalcolata dai record e quindi mai incoerente con essi.
- **Giornata buona** = efficienza del giorno almeno 80: foglia verde. Sotto 80: foglia appassita. Nessun uso: cerchio vuoto, che non interrompe la serie, così l'app non spinge a fare prompt per non perderla.
- **Risparmi** = totali degli ultimi 7 giorni meno quelli dei 7 precedenti.
- **Consiglio** = legato all'ultima risposta della chat aperta.

I giorni sono giorni di calendario locali, costruiti con `new Date(anno, mese, giorno)` e non sottraendo 24 ore: il 25 ottobre 2026 in Italia dura 25 ore, e un test verifica che una risposta delle 00:30 resti in quel giorno.

Con l'allenamento acceso l'icona dell'estensione mostra l'efficienza di oggi, su sfondo verde, giallo o rosso. La aggiornano il popup e il service worker dopo ogni salvataggio. Le soglie sono provvisorie e stanno tutte in `THRESHOLDS`.

## 7. Correzioni dopo la prova su chatgpt.com (25 novembre)

- **Modello di riferimento sempre "Sol".** ChatGPT scrive nella risposta solo la versione (`gpt-6`), mentre il selettore all'invio indica anche la famiglia (`GPT-6 Luna Light`). La risposta aveva la precedenza, e per `gpt-6` mancava un profilo, quindi si usava il riferimento GPT-6.1 Sol. Ora, se la risposta riporta la stessa versione senza famiglia, si tiene la selezione più precisa (`models.refines`). Se la risposta indica un modello diverso, vince ancora la risposta. Il catalogo EcoLogits contiene già GPT-6 Astra, Luna e Sol, che ora vengono usati.
- **Etichette del selettore attaccate.** Il testo del pulsante può arrivare come `GPT-6LunaLight`: ora si riconoscono anche i livelli Light, Alto, Medio, Basso e Minimo.
- **Spreco da livello di ragionamento.** Oltre ai secondi di ragionamento letti nella pagina, conta come spreco il livello Alto, Massimo o Esteso scelto per una risposta sotto i 200 token (es. "ciao come stai" con GPT-6 Astra Massimo).
- **Scheda della risposta con un solo blocco.** Passando sul fulmine si vede solo l'energia, sulla nuvola solo la CO₂e, sulla goccia solo l'acqua, in un blocco più grande. Il suggerimento nativo (`title`) è stato tolto perché copriva la scheda; i dati del riferimento restano nella scheda e nell'etichetta accessibile.
- **Valori che non entrano.** I blocchi vanno a capo invece di tagliare il numero; sotto una goccia d'acqua si legge "meno di 1 goccia".

## 8. Modello sovradimensionato e scheda semplificata (0.4.2)

- **Modello sovradimensionato.** Per una risposta breve (meno di 200 token) PromptFit calcola con EcoLogits quanto avrebbe consumato, con lo stesso numero di token, la variante più leggera **della stessa versione**: le alternative del selettore, per esempio GPT-6 Luna invece di GPT-6 Astra o Sol. Se il modello usato consuma almeno il doppio, la risposta conta come spreco evidente e il consiglio indica il modello che bastava e di quante volte consuma meno. Per 100 token EcoLogits stima circa 2,1 Wh per GPT-6 Astra, 0,21 per Sol e 0,016 per Luna. Limiti dichiarati: non possiamo sapere se la risposta del modello leggero sarebbe stata identica, quindi la regola vale solo per le risposte brevi; non si confrontano versioni diverse (GPT-6 con GPT-5.5) e non si giudicano i profili di riferimento, cioè i modelli assenti dal catalogo.
- **Lettura del modello dal pulsante più preciso.** Il pulsante in alto può dire solo "GPT-6" e quello del compositore "GPT-6 Luna Light": a parità di versione vince il nome più preciso, con il livello di ragionamento.
- **Scheda della risposta semplificata.** Al posto della sezione tecnica, poche righe: intervallo EcoLogits, totale idrico con l'elettricità (solo per l'acqua), modello con livello, stima approssimata se il profilo è di riferimento, numero di token su cui si basa il calcolo, e la nota che il calcolo avviene nel browser. I dettagli completi restano nel CSV esportato e in questa documentazione.

## 9. Il coach dell'allenamento (0.4.3)

Nell'allenamento c'è sempre **un solo consiglio**, scelto in quest'ordine (`training.coach`):

| Tipo | Quando | Esempio |
| --- | --- | --- |
| Su questa chat | l'ultima risposta della chat aperta ha uno spreco evidente | "Per una risposta così breve bastava GPT-6 Luna…" |
| La tua abitudine della settimana | negli ultimi 7 giorni uno spreco si è ripetuto almeno 2 volte | "5 risposte in chat molto lunghe questa settimana…" |
| Consiglio del giorno | altrimenti | una buona pratica di prompting, a rotazione |

È la struttura delle app di allenamento: riscontro sulla singola azione, quadro della settimana, abitudine da costruire. I consigli del giorno sono nove (contesto completo nel primo messaggio, lunghezza richiesta, modello leggero per compiti semplici, ragionamento solo quando serve, chat nuova quando cambia argomento, correggere invece di rigenerare, incollare solo l'estratto utile, mostrare un esempio, rileggere il prompt). Cambiano a ogni giorno di calendario locale e restano uguali per tutta la giornata, anche in quella da 25 ore del cambio d'ora. Un solo spreco nella settimana non diventa un'abitudine. Tutti i testi esistono in italiano e in inglese, e un test verifica che non ne manchi nessuno.

## 10. Popup più semplice e lettura del modello dal contesto (0.4.4)

- **Avviso solo quando serve.** Lo stato del collegamento compare in alto, in rosso e con il pulsante "Ricollega pagina", solo se PromptFit non risponde o la pagina va ricaricata. Quando tutto funziona resta nelle informazioni tecniche.
- **"Impostazioni e dati"** al posto di "Dati e diagnostica": lingua, consumi per modello nel periodo scelto, Esporta CSV, Cancella i dati e la nota sulla privacy. La freccia "GPT-6 → GPT-6.1 Sol" diventa "GPT-6, stimato come GPT-6.1 Sol". Versione, stato, modello selezionato e diagnostica sono in "Informazioni tecniche", richiusa.
- **Modello letto anche dal testo accanto al pulsante.** Su chatgpt.com il pulsante può contenere solo "GPT-6", con "Luna Light" in elementi vicini. Se il pulsante dà solo la versione, si legge il testo breve (al massimo 80 caratteri) dei contenitori immediati, accettandolo solo se precisa la stessa versione e mai dentro messaggi, menu o barra laterale.
- **Diagnostica dei controlli del modello.** `modelControls` elenca le etichette brevi dei pulsanti del modello e del loro contenitore, solo se brevi per intero: un test verifica che il testo dei messaggi non compaia mai.

## 11. Scheda essenziale e sei lingue (0.4.5)

- **La scheda della risposta mostra solo il titolo, il modello e il blocco** dell'icona scelta. Le righe tecniche (intervallo, profilo, token) sono state tolte perché poco chiare per chi usa l'estensione: restano nel CSV. Quando la stima usa un profilo di riferimento, il valore ha davanti il simbolo ≈.
- **La lingua segue l'utente.** I testi stanno in un file per lingua (`src/ui/locales/`: italiano, inglese, spagnolo, francese, tedesco, portoghese), tutti con le stesse 91 frasi; un test verifica che nessuna lingua ne perda una. Con "Automatica", l'opzione predefinita, PromptFit usa la lingua dell'interfaccia di Chrome; una lingua non ancora tradotta passa all'inglese. Numeri, plurali e giorni della settimana seguono la lingua (0,42 / 0.42; "2 sorsi" / "2 sorbos"). Nel menu ogni lingua è scritta nella propria lingua. Per aggiungerne una basta copiare un file di `locales/`, tradurlo e aggiungerlo al manifest e al popup.
- **Avvisi tradotti.** L'avviso rosso del popup e l'avviso di ricarica nella pagina usano frasi semplici nella lingua dell'utente; il testo tecnico dello stato resta in italiano nelle "Informazioni tecniche", che servono agli sviluppatori.

## 12. Ritocchi dopo la prova del 26 novembre (0.4.6)

- **"g di CO₂"** accanto alla nuvola, nella barra in chat, nei blocchi e nei risparmi, nella lingua dell'utente ("g of CO₂", "g de CO₂"…).
- **Niente record** sul contachilometri: la lancetta mostra solo l'efficienza di oggi.
- **Freccia dell'ultima risposta** sotto la lancetta: confronta l'efficienza di oggi prima e dopo l'ultima risposta registrata ("▼ 25 punti con l'ultima risposta" in rosso, "▲ 8 punti…" in verde). Con meno di due risposte oggi non compare, perché non esiste un "prima". I risparmi rispetto alla settimana precedente restano sotto.
- **Intervallo EcoLogits e fonte.** Sotto il blocco della scheda: "Intervallo EcoLogits: 0,026–0,032 g di CO₂" e il collegamento "Fonte: EcoLogits" alla metodologia (https://ecologits.ai/latest/methodology/llm_inference/). Nel popup, sotto i blocchi, "Stime calcolate con EcoLogits" con lo stesso collegamento. Non lo chiamiamo intervallo di confidenza: EcoLogits restituisce un minimo e un massimo che derivano dall'incertezza sui parametri (es. GPU usate, efficienza), non una probabilità statistica.
- **Numeri lunghi dentro i riquadri.** Con 5–6 caratteri (0,013) o 7 e più (0,0047) il numero si rimpicciolisce, e l'unità va a capo invece di uscire dal riquadro. Sotto il metro, l'auto si misura in centimetri.

## 13. Ragionamento misurato in energia e correzioni (0.4.7)

**Ragionamento sprecato, specifico per modello.** I secondi di ragionamento letti nella pagina ("Ragionato per 18 s") si traducono in energia con i dati di EcoLogits per il modello usato:

1. tempo per token = α · parametri attivi + β · batch + γ. Le costanti vengono dalla libreria EcoLogits.js (`LATENCY_ALPHA`, `LATENCY_BETA`, `LATENCY_GAMMA`, `BATCH_SIZE`), con il punto medio dei parametri attivi del catalogo;
2. token nascosti = secondi / tempo per token;
3. energia del ragionamento = EcoLogits sugli stessi token.

Per una risposta breve, il ragionamento è spreco evidente se costa almeno quanto la risposta visibile **e** almeno 0,05 Wh (circa 18 secondi di una lampadina LED). Gli stessi secondi pesano in modo molto diverso: con i parametri di EcoLogits, 20 s sono circa 450 token e 0,06 Wh su GPT-6 Luna, circa 80 token e 1,65 Wh su GPT-6 Astra. Su Luna serve quindi un ragionamento di circa 16 s per superare la soglia, su Sol circa 2 s e su Astra meno di 1 s. Il ripiego è a due livelli: per i modelli fuori catalogo restano i 20 s; se la pagina non mostra i secondi, conta il livello Alto o Massimo scelto nel selettore. Limite dichiarato: il tempo per token è il modello di EcoLogits, non la velocità reale di ChatGPT.

**Modello sovradimensionato:** oltre a consumare almeno il doppio, serve un risparmio di almeno 0,05 Wh. Così non si segnalano differenze trascurabili, per esempio GPT-6 Sol invece di Luna per una risposta di 5 token.

**Difetti corretti:**
- Cambiando lingua dal popup, le icone già presenti nella pagina restavano nella lingua precedente fino al ricaricamento. Ora ogni icona registra la propria lingua (`data-pf-lang`), e al cambio viene ridisegnata.
- "Questa chat" mostrava "2 risposte registrate" e insieme "Nessuna risposta registrata" quando le risposte c'erano ma senza stima. Ora mostra i blocchi con N/D.
- Una settimana senza uso, dopo una settimana con uso, faceva comparire "Il confronto compare dopo una settimana di dati". Ora conta come tutto risparmiato.
- Nei tre blocchi del popup, "g di CO₂" andava a capo e "Wh"/"mL" no: ora l'unità sta sempre sotto il numero.

**Verifiche fatte senza trovare difetti:** analisi statica del codice (nessuna variabile non definita); nessun errore nella console nelle pagine demo, di verifica e nel popup, in tema chiaro e scuro, con clic, passaggio del cursore, Esc, cambio di lingua, periodo e interruttore; nessun testo fuori dai riquadri nelle sei lingue, con valori minuscoli, enormi o mancanti; scheda sempre dentro lo schermo anche in una finestra di 420 px; calcolo del popup sotto 0,1 s con 1.500 risposte salvate.

## 14. Pulsante "Ricollega pagina" stabile (0.4.8)

Il popup ricontrolla la pagina ogni 1,5 s. A ogni controllo il pulsante veniva disattivato e riattivato, quindi diventava semitrasparente per un istante e sembrava lampeggiare. Ora si disattiva solo durante un ricollegamento chiesto con un clic, o quando serve ricaricare la pagina. Un test verifica che i controlli periodici non lo tocchino.

## 15. Livello di ragionamento letto dal pulsante reale (0.4.9)

La diagnostica su chatgpt.com ha mostrato il testo reale del pulsante del modello: `GPT-6 LunaLightNessunoMinimoLightMedioAltoMolto altoMassimoUltraPersistente`. Contiene il modello, il livello scelto ("Light") e subito dopo tutto il menu nascosto dei livelli, senza spazi. Da qui due difetti:
- il livello non veniva letto, perché senza spazi non si trovava dove finisce la parola;
- con livelli che PromptFit non conosceva (Nessuno, Molto alto, Ultra, Persistente) si perdeva anche la famiglia, e restava solo "GPT-6".

Ora il livello è la prima parola che segue la famiglia, e i livelli riconosciuti sono tutti quelli del menu. Alto, Molto alto, Massimo, Ultra e Persistente contano come ragionamento alto per l'allenamento. Il testo reale è nei test (`test/model-label.test.js`, `test/model-dom.test.js`), così il difetto non può tornare.
- (0.4.10) La diagnostica mostrava `modelControls: []` con "GPT-6 Astra Molto alto", perché il testo del pulsante, menu nascosto compreso, superava di poco gli 80 caratteri. Il limite per i pulsanti è ora di 160 caratteri: il testo di un pulsante non contiene le conversazioni.

## 16. Strumenti secondari come collegamenti (0.4.11)

Esporta CSV, Cancella i dati e Informazioni tecniche stanno in fondo a "Impostazioni e dati", come piccoli collegamenti grigi sottolineati su una riga, nello stile di "Stime calcolate con EcoLogits". Restano raggiungibili (il CSV serve per l'analisi e la verifica dei numeri, Cancella i dati è un controllo di privacy, la diagnostica serve a trovare i difetti su chatgpt.com) senza competere con i contenuti principali. "Informazioni tecniche" apre e chiude il riquadro con versione, stato della pagina, "Ricollega pagina" e diagnostica (`aria-expanded` per gli screen reader). Sono veri pulsanti, quindi funzionano anche da tastiera.

## 17. Revisione completa: casi reali di un prompt, tema e popup (0.4.12)

Abbiamo ripercorso le situazioni che capitano mentre si scrive un prompt e le abbiamo trasformate in test end-to-end (`test/scenarios.test.js`): Stop a metà risposta, Rigenera, frecce 1/2 ↔ 2/2, modifica della domanda, cambio di modello a metà chat, testo lungo incollato, risposta solo immagine, nuova chat dalla home, etichetta del ragionamento che arriva dopo, cambio chat durante la generazione, tema di ChatGPT. Ne sono usciti quattro difetti, ora corretti:

- **Lingua di ChatGPT.** L'etichetta "Ragionato per…" e i livelli del selettore (Alto, Massimo…) erano riconosciuti solo in italiano e in inglese: con ChatGPT in tedesco, spagnolo, francese o portoghese il ragionamento non veniva visto e il consiglio sul ragionamento non scattava. Ora le parole sono nelle sei lingue dell'estensione, e la durata somma ore, minuti e secondi scritti in qualsiasi forma ("1 minuto e 5 secondi", "1 Min. 5 Sek.", "2 minutos").
- **Chat lunga.** La regola guardava tutto il contesto (domanda + cronologia): un documento lungo incollato come primo messaggio di una chat nuova faceva dire "questa chat è lunga, aprine una nuova", un consiglio sbagliato. Il record salva ora anche la lunghezza della domanda (`promptTokensVisible`, anche nel CSV) e la regola conta solo la cronologia. Il consiglio dice "se cambi argomento", perché se si continua a lavorare sullo stesso documento la cronologia serve.
- **Cambio chat durante la generazione.** Se si apriva un'altra chat mentre la risposta veniva generata, al ritorno la risposta completa non veniva contata. Ora PromptFit ricorda le risposte viste in streaming e le salva quando le ritrova finite.
- **Tema.** Icone e scheda seguivano il tema del sistema operativo e non quello scelto in ChatGPT: con il Mac chiaro e ChatGPT scuro la scheda era bianca su pagina scura. Ora i colori usano `light-dark()` e seguono la classe `dark`/`light` della pagina; cambiando tema le icone si ridisegnano.

**Popup entro i 600 px di Chrome.** Chrome taglia i popup a 600 px di altezza: con l'allenamento attivo il nostro arrivava a 851 px, e foglie e consiglio si vedevano solo scorrendo. La lancetta è ora in una riga "cruscotto" (lancetta a sinistra; numero, didascalia e freccia dell'ultima risposta a destra), i blocchi del popup sono un po' più compatti e il popup è largo 392 px. Il numero prende il colore della zona dell'arco (verde da 80, la soglia della giornata buona; giallo da 50; rosso sotto). Il confronto con i 7 giorni precedenti sta sotto le foglie, nella sezione "Ultimi 7 giorni" a cui si riferisce. Senza risposte oggi, al posto del numero c'è una frase che spiega quando la lancetta si muove.

Limite noto: una risposta interrotta con Stop è breve e può far scattare "modello sovradimensionato", perché la pagina non dice se la risposta è stata interrotta.

## 18. Icone e versione 1.0.0

PromptFit passa alla 1.0.0 con le icone disegnate da noi: una bolla di chat con una goccia, cioè il prompt e il suo consumo. Il manifest dichiara le quattro dimensioni che Chrome usa: 16 px (barra degli strumenti), 32 px (barra su schermi ad alta densità, ricavata dalla 128 px), 48 px (pagina delle estensioni) e 128 px (installazione). Le stesse icone sono assegnate anche al pulsante della barra (`action.default_icon`). La goccia è vuota (trasparente), come nel disegno originale: si vede il colore della barra attraverso la bolla. Nella 1.0.0 l'avevamo riempita di bianco per uniformare i due temi, ma l'idea grafica è la goccia vuota, e dalla 1.1.0 le icone sono di nuovo i file originali. Un test controlla che ogni icona dichiarata esista e abbia la dimensione giusta.
- **Informazioni tecniche.** Con l'allenamento attivo il popup è già alto 600 px, il massimo di Chrome: il riquadro si apriva sotto il bordo visibile e sembrava che il pulsante non funzionasse. Ora il riquadro aperto (e la sezione "Impostazioni e dati") viene portato in vista con uno scorrimento. Il riquadro era inoltre tutto in italiano anche con l'interfaccia in un'altra lingua: lo stato della pagina, "Selezione attuale" e "Diagnostica" sono ora tradotti nelle sei lingue (chiavi `tech.*`).

## 19. Totali di tutte le chat e "Se tutti facessero come te" (1.1.0)

Fino alla 1.0.0 il popup mostrava i consumi della chat aperta (o di oggi, fuori da una chat); il totale di tutte le chat compariva solo in "Impostazioni e dati", e solo in Wh. Ora sopra i tre blocchi c'è un selettore **Questa chat / Tutte le chat**: con "Tutte le chat" i blocchi sommano energia, CO₂ e acqua di tutte le chat nel periodo scelto (oggi, 7 giorni, 30 giorni, tutto) e la riga sotto dice quante risposte e in quante chat. La scelta resta salvata alla riapertura del popup.

Sotto i totali c'è il messaggio **"Se tutti facessero come te"**: il comportamento dell'utente nel periodo moltiplicato per gli utenti settimanali di ChatGPT (1,2 miliardi, dato annunciato da OpenAI al DevDay di settembre 2026), tradotto in famiglie italiane (famiglia tipo ARERA, 2.700 kWh l'anno). Tre casi:
- **migliorato**: rispetto al periodo precedente l'energia sprecata per risposta è scesa; il risparmio è calcolato a parità di risposte, così usare meno l'AI non conta come "migliorare";
- **spreco**: nel periodo c'è energia evitabile; per ogni risposta è la differenza con la variante leggera del modello (modello sovradimensionato) o l'energia del ragionamento stimata con EcoLogits (ragionamento sprecato), la maggiore delle due per non contare due volte;
- **nessuno spreco**: tutte le risposte del periodo sono senza spreco evidente.

La chat lunga resta uno spreco per la lancetta ma non entra nel numero, perché EcoLogits non stima l'energia dei token in ingresso. È una proiezione volutamente semplice (tutti × come te), da leggere come ordine di grandezza: è dichiarata nella fonte sotto il messaggio.

Limite noto: con l'allenamento attivo e "Tutte le chat" selezionato il popup supera i 600 px e scorre; la vista predefinita ("Questa chat") resta entro il limite.

## 20. Icona di allenamento, ID fisso e un solo periodo (1.1.1)

- **Icona della barra.** Il badge di Chrome (`setBadgeText`) ha dimensione e carattere fissi e copriva più di metà del logo. In allenamento disegniamo noi l'icona (`src/ui/toolbar-icon.js`, OffscreenCanvas): il logo intero e, nell'angolo in basso a destra, una pastiglia alta circa il 40% del logo con l'efficienza di oggi, colorata come l'arco della lancetta (verde da 80, giallo da 50, rosso sotto) e con un bordo bianco che la stacca dal blu. Ad allenamento spento torna il logo normale. Se il canvas non è disponibile si usa ancora il badge di Chrome. I percorsi del logo sono assoluti: `setIcon` chiamato dal popup risolve i percorsi relativi rispetto a `popup/`, e l'icona non si caricava (il test nel Chromium reale l'ha mostrato).
- **ID fisso dell'estensione.** Un'estensione caricata da cartella prende un ID calcolato dal percorso della cartella: estraendo ogni versione in una cartella nuova, Chrome la trattava come un'estensione diversa, con una memoria locale vuota, e lo storico ripartiva da zero ("1 risposta in 1 chat" anche con "Tutto"). Il campo `key` del manifest fissa l'ID (`ibkmmnnpdojmdbgdckpedmfekolnfnif`) da qualunque cartella; un test controlla che la chiave dia proprio quell'ID. La chiave privata non serve per caricare l'estensione e non è nel progetto.
- **Un solo periodo.** Il periodo di "Tutte le chat" e quello di "Consumi per modello" in Impostazioni si muovono insieme e restano salvati: due scelte diverse nello stesso popup davano numeri che sembravano in contraddizione.

## 21. Torna il badge di Chrome (1.1.2)

La pastiglia piccola disegnata da noi (§20) lasciava vedere più logo, ma a 16 px il numero non era leggibile. Siamo tornati al badge di Chrome, che ha un carattere più grande: copre più logo, ma il numero si legge, e il numero è ciò che conta in allenamento. Alla prima esecuzione la 1.1.2 rimette il logo normale, nel caso la 1.1.1 avesse lasciato l'icona disegnata.

## 22. Descrizione dell'estensione tradotta (1.1.3)

Nome, descrizione e testo al passaggio del mouse sull'icona vengono dal manifest, che Chrome mostra nella pagina delle estensioni prima ancora di aprire il popup. Erano scritti solo in italiano. Ora il manifest usa i messaggi `__MSG_…__` con le cartelle `_locales/{en,it,es,fr,de,pt}`: Chrome sceglie da solo la lingua della propria interfaccia, e per le lingue non previste usa l'inglese (`default_locale`). La scelta di lingua fatta nel popup non può cambiare questi testi: è Chrome a leggerli. Un test controlla che ogni messaggio esista nelle sei lingue e che la descrizione resti entro i 132 caratteri ammessi da Chrome.

## 23. "Su scala mondiale": un'opportunità, non un rimprovero (1.1.4)

La prima versione del messaggio diceva "se tutti sprecassero come te…" su sfondo arancione: suonava come un'accusa all'utente, il contrario dello spirito da app di allenamento. Gli stessi numeri sono ora detti come un'opportunità: "Le piccole abitudini si sommano: se ogni utente di ChatGPT evitasse gli sprechi che hai avuto negli ultimi 7 giorni, si risparmierebbero 918 MWh…". Il titolo è "Su scala mondiale" e il riquadro usa il blu dei consigli; resta verde quando l'utente è migliorato o non ha sprechi. Il calcolo non cambia (§19).

## 24. Riepilogo del mese e dell'anno, stile "Wrapped" (1.2.0)

L'allenamento racconta la giornata e la settimana; mancava il racconto lungo che nelle app di fitness (e in Spotify Wrapped) fa tornare le persone. Il riepilogo è una pagina dell'estensione (`wrapped/wrapped.html`) a schermate, come una storia: barre di avanzamento in alto, avanti e indietro con un tocco o con le frecce, avanzamento automatico ogni 7 secondi (fermo se il sistema chiede meno animazioni).

- **Quando compare.** Nel popup, in alto, un invito "🎁 Il tuo novembre è pronto" negli ultimi 3 giorni del mese e nella prima settimana del mese dopo; "Il tuo 2026" dal 24 dicembre al 14 gennaio. In "Impostazioni e dati" il link "Anteprima del riepilogo" apre il mese in corso con **dati di esempio**, dichiarati in alto in ogni schermata: lo storico vero parte dall'installazione e per la presentazione sarebbe quasi vuoto.
- **Le schermate.** Risposte, chat e giorni di utilizzo; i tre blocchi del popup con il totale del periodo; un grafico con una barra per settimana (mese: 1–7, 8–14, 15–21, 22–28, 29–fine) o per mese (anno), con la barra più efficiente in verde; efficienza del periodo, serie più lunga ed energia evitabile; il modello più usato; una frase finale con le emoji.
- **Le frasi.** Scelte da regole semplici, in ordine di priorità (`src/storage/wrapped.js`, `RULES`): periodo green (efficienza ≥ 80) 🌱😄, miglioramento (energia per risposta ≤ 80% del periodo precedente) 📉🎉, uso intenso (≥ 150 risposte al mese) 🥵💬, modelli grandi per domande brevi (≥ 30% delle risposte) 🏋️🧠, ragionamenti lunghi (≥ 20%) 🤔⏳, pochi prompt (< 20 al mese) 🍃✨, altrimenti equilibrio 🙂👍. La prima è il titolo, le altre diventano etichette. Il tono è ironico ma mai di rimprovero, come per "Su scala mondiale".
- **Il calcolo.** Funzioni pure sui record già salvati e sulle stesse regole di spreco dell'allenamento: nessun dato nuovo, nessun invio. I dati di esempio sono risposte plausibili stimate con EcoLogits, senza date future.

## 25. Revisione delle ultime modifiche (1.2.1)

Abbiamo ricontrollato nel Chromium reale le novità dalla 1.1.0 alla 1.2.0: riepilogo con dati veri salvati dal service worker (non solo di esempio), chiusura della scheda con ✕, popup nei giorni dell'invito, intestazione nelle sei lingue, passaggio da una versione all'altra con l'ID fisso. Correzioni:

- **Invito nell'intestazione.** L'invito "Il tuo novembre è pronto" come riga sopra i blocchi spingeva il consiglio dell'allenamento oltre i 600 px del popup (fondo a 653 px). Ora è una pastiglia "🎁 novembre" accanto al nome, con la frase intera come suggerimento e per i lettori di schermo; anche il mese più lungo (settembre/septembre/September) entra nelle sei lingue.
- **Un solo invito.** Tra il 24 dicembre e il 7 gennaio valgono sia l'anno sia dicembre: due pastiglie venivano tagliate ("🎁 2…"). Si mostra l'anno, e dall'ultima schermata del riepilogo dell'anno si passa a dicembre.
- **Niente riepiloghi vuoti.** L'invito compare solo se nel periodo c'è almeno una risposta.
- **Popup entro 600 px.** Il selettore "Questa chat / Tutte le chat" (1.1.0) aveva aggiunto una riga: il consiglio finiva a 613 px. Qualche spaziatura più stretta lo riporta a 599 px.
- **Nome del modello.** Nel riepilogo, i record senza nome leggibile mostravano lo slug ("gpt-6-luna"): ora si usa il nome del catalogo ("GPT-6 Luna").

- **Riepilogo in modalità scura (1.2.2).** Col sistema in modalità scura i blocchi del riepilogo prendevano i colori scuri, ma sugli sfondi colorati il testo restava illeggibile: nel riepilogo i blocchi sono ora sempre nella versione chiara (`color-scheme: light`).
