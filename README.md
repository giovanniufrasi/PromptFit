# PromptFit 0.3.10

Estensione per Chrome che mostra energia e acqua stimate nella barra sotto le risposte testuali di ChatGPT. Fulmine e goccia aprono dettagli distinti; il popup contiene totali locali e CSV.

## Correzione della 0.3.10: attese dei test basate sul risultato

La prima esecuzione completa della 0.3.9 sul Mac aveva ottenuto 312/313: il caso Invio → click → submit di Nuova chat controllava il record dopo una pausa fissa di 400 ms. La 0.3.10 aggiorna le attese nell’intera suite del controller, preservando tutte le asserzioni. Attende scansione iniziale, indicatori sani, associazione della domanda e record salvati, con limite di 5 secondi e diagnostica in caso di timeout. Il caso interessato usa frame sospesi e verifica anche il timer di riserva.

Con le dipendenze fornite dall’utente, npm test della 0.3.10 è stato eseguito nell’ambiente Linux di preparazione: **313/313 superati**, nessun fallimento o test saltato e uscita normale, in 21098,474244 ms. Una prova controllata che ripristina soltanto la pausa di 400 ms riproduce l’errore zero record anziché uno. La verifica manuale finale delle due schede in Chrome resta da completare.

## Correzione della 0.3.9: completamento nelle due schede

Durante la prova manuale con due schede, indicatori e salvataggi della 0.3.8 sono arrivati soltanto dopo aver cambiato conversazione e riaperto la chat: conteggio 12, poi 13 e 14. Una ripetizione è riuscita. Mancando la diagnostica durante il blocco, la causa di quell’episodio rimane da confermare.

I test hanno riprodotto due difetti del codice: una scansione dipendeva interamente da un frame che poteva rimanere sospeso, e uno Stop nascosto poteva far risultare ancora in corso una risposta conclusa. Ora il frame compete con un timer di riserva; visibilitychange, focus e pageshow riprendono il lavoro. Ogni lavoro ha un’identità: un callback tardivo non può consumare una scansione successiva. Il controller annulla frame, timer e listener quando viene fermato. Una pagina ferma non viene interrogata continuamente.

Lo stato di generazione considera gli Stop visibili e, quando il documento ha geometria, renderizzati. Nei DOM sintetici senza layout resta il riconoscimento semantico. La diagnostica include scheduling con visibilità, lavoro pendente, età della coda e origine delle scansioni. I timer possono essere rallentati o congelati dal browser: i 250 ms di riserva non sono una garanzia di aggiornamento delle schede sospese.

## Correzione della 0.3.8: attendere il risultato nei test asincroni

La suite completa 0.3.7 ha terminato normalmente sul Mac, con 297 test superati e un fallimento nel caso Invio su DOM legacy. I due casi Invio e Cmd+Invio sono poi passati isolati. Quel test aspettava 400 ms prima di verificare il record, mentre il controller deve prima osservare la risposta, attenderne la stabilità e completare la scrittura. Una pausa fissa non garantisce questa sequenza sotto carico.

Il test ora attende l’indicatore iniziale e poi il record effettivamente scritto, con un limite di 5 secondi per ogni condizione. Se scade, mostra fase, errore e stato delle scansioni; le asserzioni su identità, modello, origine e numero di record restano obbligatorie. Un nuovo caso ritarda i frame di 450 ms, oltre la precedente pausa fissa, e verifica il salvataggio automatico. Il test non forza le scansioni. Il comportamento dell’estensione resta quello della 0.3.7.

## Correzione della 0.3.7: scansioni stabili e chiusura dei test

Nella suite completa della 0.3.6 due test DOM fallivano e il processo restava aperto. Ripetuti da soli sul Mac, entrambi passavano. L’osservazione degli stili aggiunta nella 0.3.6 rendeva visibile un ciclo: il browser serializza alcuni valori CSS, per esempio 0 come 0px, mentre il widget confrontava il valore letto con il testo originale. Ogni scansione poteva così riscrivere gli stessi stili e avviare un’altra scansione.

La 0.3.7 confronta valori serializzati dallo stesso CSSOM del documento, conservando il ripristino degli stili modificati dalla pagina. I test del controller chiudono inoltre ogni finestra jsdom dopo il test, anche se un’asserzione fallisce. Due test unitari e un test DOM coprono la stabilità delle scansioni. Il runner continua a usare l’uscita normale di Node: non nasconde timer aperti con un’uscita forzata.

## Correzione della 0.3.6: scegliere la vista renderizzata

La misura fornita dal browser dell’utente mostrava due indicatori in rami con rettangoli tutti nulli, mentre la barra Copia visibile misurava 507 × 32 pixel. I selettori potevano scegliere rappresentazioni inattive presenti nello stesso DOM.

La 0.3.6 dà precedenza alle barre renderizzate e a quelle nella finestra. Quando è disponibile una rappresentazione con layout, le copie senza geometria vengono escluse dall’elenco dei messaggi attivi. La barra già associata viene rivalutata quando la vista cambia. Se il DOM non fornisce geometria, il percorso semantico rimane disponibile.

Il controller osserva anche stile, visibilità, scroll e ridimensionamento. La diagnostica delle barre include rendered e dimensions. I colori, le icone, i valori e i dettagli mantengono il formato già richiesto; il motore dei consumi non cambia.

## Correzione della 0.3.5: seguire il messaggio durante i cambi di URL

La diagnostica reale 0.3.4 mostrava una nuova domanda corrispondente al prompt, nessun evento duplicato e associazione annullata prima della risposta per un altro cambio di ID della chat. La conservazione basata sui percorsi e sul comando Nuova chat era ancora troppo restrittiva.

La 0.3.5 conserva la selezione quando il DOM contiene la domanda già riconosciuta con la stessa identità, anche se l’URL cambia più volte. L’adapter legge anche i metadati data-chatgpt-search-message-ids, indipendenti dal contenitore del turno. Un rimontaggio del DOM può quindi mantenere l’associazione. Se l’ID viene assegnato più tardi, il controller può seguire lo stesso nodo finché non emerge un’identità stabile diversa.

Lo stesso testo con un altro ID non basta a trasferire il modello. L’apertura esplicita di un’altra conversazione continua ad annullare la richiesta; una domanda già associata non viene sostituita da un’altra con testo uguale. In diagnostica la continuazione può avere evidence: matched-user oppure matched-response, senza esporre l’ID effettivo.

## Correzioni della 0.3.4: eventi di invio e menu

Un invio da tastiera può produrre keydown, un click attivato dalla tastiera o dallo script della pagina e submit. La 0.3.3 raggruppava keydown/submit ma non il click intermedio: una seconda acquisizione poteva consumare e perdere l’intenzione Nuova chat. La 0.3.4 conserva la prima acquisizione per questi eventi collegati. Due nuove pressioni reali di Invio restano due richieste distinte, anche se il prompt è identico.

I controlli con href frammento, per esempio #model, o href vuoto non sono classificati come apertura della conversazione indicata da pathname. Un comando esplicito Nuova chat rimane riconosciuto anche se usa un frammento.

scan.modelDetection include duplicateSubmissionEvents e recentSubmissions, limitato agli ultimi quattro invii. La cronologia contiene origine, modello acquisito, stato ed esiti booleani del confronto con la nuova domanda. Non contiene testo, URL o ID di conversazione e non è salvata nei record. Aiuta a distinguere l’invio sotto esame da navigazioni e invii successivi. Il motore dei consumi non cambia.

## Correzione della 0.3.3: intenzione Nuova chat

Nella prova reale 0.3.2 il modello veniva riconosciuto tramite il recupero durante la generazione. La diagnostica della nuova chat indicava che l’invio era stato annullato nel passaggio tra due ID di conversazione, con 12 messaggi presenti al momento dell’acquisizione. La sola analisi dell’URL non distingue la creazione di una chat mentre il percorso precedente è ancora visibile dall’apertura di una conversazione esistente.

La 0.3.3 riconosce il comando Nuova chat/New chat e il collegamento alla home. Questa azione annulla l’eventuale invio della vecchia chat e prepara un’intenzione utilizzabile soltanto dall’invio successivo. Quel nuovo invio conserva il modello anche se l’URL passa direttamente dal vecchio ID al nuovo. Aprire una conversazione esistente o usare Indietro/Avanti annulla l’intenzione; il titolo arbitrario di una chat non prevale sul suo collegamento.

Il salvataggio aspetta il nuovo ID se la risposta finisce prima dell’aggiornamento dell’URL. Un submit emesso dopo lo stesso keydown/click conserva la prima acquisizione. In diagnostica, newChatIntents, lastSubmissionForNewChat e lastNavigation.evidence distinguono questo percorso dal recupero durante la generazione. Il testo dei messaggi e gli URL non sono inclusi nel report.

## Correzione della 0.3.2: modello perso al cambio di URL

La diagnostica della prova reale 0.3.1 mostrava il modello acquisito all’invio e poi perso con lastBinding: cancelled-navigation. Il controllo del percorso accettava soltanto la creazione da / o /new con una pagina senza messaggi. Questa regola poteva annullare un invio valido.

La 0.3.2 mantiene la selezione durante il passaggio da un percorso senza ID di conversazione a uno con ID, anche se React mostra ancora il thread precedente. Riconosce inoltre lo stesso ID di chat in percorsi diversi. Il passaggio tra due ID differenti annulla la richiesta pendente. Per associare la risposta rimane obbligatoria la comparsa della nuova domanda corrispondente al prompt acquisito.

La diagnostica scan.modelDetection.lastNavigation riporta la decisione e le categorie dei percorsi, senza salvare URL, ID della conversazione o testo dei messaggi. Il calcolo dei consumi non cambia.

## Correzioni della 0.3.1

L’associazione tra invio e risposta funziona anche quando il sito assegna chiavi diverse alla domanda e alla risposta, oppure espone soltanto gli ID dei messaggi. Non dipende più da una chiave di turno condivisa o dall’osservazione dello streaming.

Il testo del compositore conserva la separazione tra i paragrafi. Sono acquisiti anche Cmd+Invio e Ctrl+Invio; la registrazione richiede comunque una nuova domanda corrispondente nella conversazione. Il modello selezionato dopo l’invio non modifica quello già associato alla risposta.

Nel popup, Diagnostica distingue modelSelection (lettura attuale del selettore) da scan.modelDetection (acquisizione all’invio e associazione alla risposta). Quest’ultimo contiene soltanto contatori, lo slug del modello e lo stato dell’associazione, senza il testo del prompt o della risposta. Se una nuova risposta resta senza modello, annotare entrambi i campi.

## Sol 6.1 e modelli non documentati

Il catalogo completo dello ZIP EcoLogits.js fornito dall'utente contiene già gpt-6.1-sol. La 0.3.0 usa direttamente quel profilo. Gli N/D della 0.2.0 derivavano dal catalogo locale limitato a otto profili.

Per i modelli assenti dal catalogo viene prodotta una stima di riferimento:
- si cerca la versione GPT documentata più recente della stessa famiglia nominale, se riconoscibile;
- se non c'è una famiglia corrispondente, oppure il modello è ignoto, si usa il riferimento predefinito GPT-6.1 Sol;
- il numero è preceduto da ≈, il tooltip indica il riferimento e i dettagli mostrano il profilo sostitutivo;
- l'identità osservata della risposta rimane distinta dal profilo di calcolo.

La regola di scelta è una convenzione di PromptFit, non una dimostrazione che i due modelli abbiano lo stesso consumo.

## Motore ufficiale incluso

Il codice del pacchetto @ecologits/ecologits.js, versione dichiarata 3.0.0, viene dallo ZIP ricevuto ed è incluso senza modifiche ai sorgenti in vendor/ecologits.js-3.0.0/. Il relativo manifest dichiara un riferimento Python EcoLogits 0.11.2.

Il bundle browser vendor/ecologits-3.0.0.js viene generato localmente dai sorgenti TypeScript. Il calcolo chiama llmImpacts della libreria: le equazioni non sono riscritte da PromptFit. Non servono API key né un servizio remoto.

L'input numerico osservato è il numero di token della risposta visibile. La latenza proviene dal catalogo e dalle stime del motore. Prompt reale, cronologia e ragionamento nascosto non sono passati come token al motore. I numeri rimangono stime, non misure dei server OpenAI.

## Aggiornamento

1. Estrarre lo ZIP e aggiornare la cartella dell'estensione già caricata, mantenendone il percorso se si vogliono conservare i dati locali.
2. Premere Ricarica sulla scheda di PromptFit in chrome://extensions. Tenere attiva una sola copia.
3. Ricaricare tutte le schede ChatGPT già aperte con Cmd+R su Mac o Ctrl+R su Windows/Linux.
4. Aprire il popup e verificare v0.3.10.

Gli indicatori delle risposte già aperte vengono ricalcolati, ma lo storico non viene importato automaticamente nei totali. Inviare una nuova domanda per verificare una nuova registrazione.

I vecchi record sono conservati ed esportabili; il popup non li somma al metodo corrente. Il CSV mantiene distinti modello osservato, profilo usato, tipo di stima e metodo. Le stime di riferimento sono conteggiate esplicitamente nel riepilogo.

## Verifica rapida

Su Sol 6.1 aspettarsi numeri, con “Modello presente nel catalogo” nei dettagli. Per una risposta con modello ignoto aspettarsi ≈ e “Stima di riferimento”, senza attribuirle retroattivamente Sol 6.1 come identità.

Aprire demo/verifica.html per 17 controlli sintetici. La demo comprende anche un modello fittizio assente dal catalogo, usato soltanto per verificare il riferimento automatico.

Provare inoltre due schede, nessun duplicato dopo scansioni o ricariche e Azzera. La cancellazione resetta anche lo stato di registrazione dei controller, così un metadato tardivo non fa riapparire un vecchio record.

## Test e build

Node.js 24.22.3 è la versione usata nella preparazione.

- npm run test:unit esegue la suite senza dipendenze esterne.
- npm ci e npm test eseguono anche i test DOM con jsdom.
- npm run build:ecologits rigenera il bundle dal codice incluso, usando la rimozione dei tipi di Node 24; non usa npm o Turborepo per compilare upstream.
- npm run check:ecologits verifica hash dei sorgenti e corrispondenza del bundle.
- npm run build:zip crea l'archivio completo e riproducibile.

Suite completa 0.3.10 superata: **313 test**, di cui 264 unitari/API e 49 DOM con jsdom. Eseguita con npm test, Node.js 24.22.3, Linux x64 e jsdom 24.1.3 dalle dipendenze inviate dall’utente. I 957 scenari numerici upstream sono inclusi in due test. L’ultimo esito senza errori fornito dal Mac riguarda la 0.3.8 (299/299); sulla 0.3.9 il Mac aveva riportato 312/313. Fonte dei risultati, riproduzione del vecchio errore e limiti della verifica sono in docs/VERIFICHE.md.

## Documentazione

Il punto di ripartenza, la checklist manuale e l’ordine del lavoro rimanente sono in docs/RIPARTENZA.md. La bozza da rivedere del report è in docs/BOZZA-REPORT.md.

docs/ARCHITETTURA.md spiega il software e il percorso di una risposta.
docs/METODOLOGIA.md spiega calcoli, riferimenti, unità e limiti.
docs/DECISIONI.md documenta la scelta del motore e la regola dei riferimenti.

Il codice dei metodi precedenti e gli esperimenti restano disponibili per riproducibilità, ma non sono caricati dal manifest. Gli archivi 0.1.9/0.2.0 e gli esperimenti sono documenti storici. Il notebook non documenta una calibrazione eseguita.

Fonti e licenze sono in THIRD_PARTY_NOTICES.md. Il testo viene letto in memoria per il conteggio ma non viene salvato nei record, nel CSV o inviato a servizi di calcolo.
