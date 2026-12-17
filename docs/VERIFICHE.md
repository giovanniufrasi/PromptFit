# Verifiche della 0.3.10

Ambiente di preparazione: Node.js 24.22.3.

## Esito corrente

**313/313 test della 0.3.10 superati con npm test nell’ambiente di preparazione**: 0 fallimenti, annullamenti, test saltati o todo. Durata riportata da Node: 21098,474244 ms. Il processo è terminato normalmente con codice 0, senza uscita forzata. Runtime: Node.js 24.22.3, Linux x64; jsdom 24.1.3 e dipendenze provengono dall’archivio node_modules fornito dall’utente. Il collegamento dei moduli usa NODE_PATH; l’archivio e i pacchetti non vengono modificati e le dipendenze non sono incluse nello ZIP del progetto.

La suite comprende 264 unitari/API e 49 DOM. Il checkpoint immediatamente precedente era già stato superato qui con 313/313 in 20792,54088 ms; dopo l’allineamento delle versioni alla 0.3.10 è stata eseguita di nuovo la suite completa. Il risultato non viene attribuito al Mac dell’utente. Il nuovo codice conserva la logica runtime della 0.3.9, con costanti di build allineate; le modifiche funzionali di questa versione riguardano le attese dei test.

La prova manuale con due schede nella versione finale resta da completare. I test sintetici non vengono presentati come verifica completa del sito reale.

## Riproduzione controllata della vecchia attesa

Una copia temporanea del caso Invio → click → submit di Nuova chat usa la stessa applicazione e frame sospesi, ma ripristina soltanto la pausa di 400 ms prima del controllo dei record. Il caso fallisce con 0 anziché 1, lo stesso tipo di asserzione riportato dal Mac. La versione con attesa del record passa nella suite completa. Questo dimostra che la pausa fissa è insufficiente in quel caso controllato; non ricostruisce ogni dettaglio dell’esecuzione originale sul Mac.

Tutte le righe con asserzioni del file content originale sono conservate. Rimangono il polling a 20 ms, gli intervalli della simulazione dello streaming e la cessione di un task per i listener asincroni. Il timeout include fase, errore, scheduling e stato delle scansioni. I casi negativi attendono che il nuovo DOM sia stato elaborato prima di controllare l’assenza di record.

## Prima esecuzione completa 0.3.9 e checkpoint dei test

L’utente ha inizialmente fornito un’esecuzione con 299/299 test; il conteggio non corrispondeva alla suite 0.3.9. La successiva esecuzione con 313 test ha terminato normalmente in 45443,423593 ms: 312 superati, 1 fallito, nessun annullamento, test saltato o todo. Il fallimento era nel test DOM: Invio attiva click e submit conservando la prima acquisizione di Nuova chat, records.length pari a 0 anziché 1, dopo una pausa fissa di 400 ms. Non è disponibile una diagnostica del controller in quell’istante: l’esito da solo non distingue ritardo e mancato salvataggio.

Il checkpoint corregge l’orchestrazione delle attese in tutta la suite content. Gli stati osservati sono: prima scansione, indicatori con Shadow DOM sano, domanda associata, attesa dell’ID della nuova chat, record salvati e vista attiva dopo scroll. I casi negativi aspettano che l’interfaccia abbia elaborato il nuovo DOM prima di verificare l’assenza di record. Le asserzioni finali sono conservate integralmente; non viene usata un’uscita forzata né viene modificato il codice runtime.

Il caso fallito usa ora frame sospesi e attende l’indicatore iniziale e il record. Le pause rimaste sono il polling a 20 ms, gli intervalli della simulazione dello streaming e due cessioni di task a 0 ms. In caso di timeout vengono inclusi anche i dati scheduling. Sintassi verificata; la suite aggiornata è stata poi superata integralmente.

## Evidenza della prova con due schede

Nella prima prova manuale della 0.3.8 il conteggio è rimasto a 12 e mancavano gli indicatori in entrambe le chat. Cambiando conversazione e tornando alla chat di prova nella prima scheda sono apparsi gli indicatori e il conteggio è passato a 13. Ripetendo la navigazione nella seconda scheda è arrivato a 14. La registrazione non era quindi automatica al termine delle risposte. Alla richiesta di ripetere la prova, l’utente ha riferito che funzionava: il difetto viene classificato come intermittente, non come risolto da quella ripetizione.

Non è stata raccolta la diagnostica nell’istante del blocco. I nuovi test riproducono separatamente due difetti del codice precedente, compatibili con sintomi simili: frame che non vengono eseguiti e Stop nascosti o senza layout. Non dimostrano quale dei due abbia causato l’episodio reale.

## Correzione e regressioni della 0.3.9

Prima della correzione, 8 dei 12 nuovi test unitari fallivano. I 12 casi ora verificano: progressione con frame sospeso; raggruppamento delle richieste; annullamento del timer quando arriva il frame; assenza di polling su pagine ferme; esecuzione senza API dei frame; callback tardivi che non consumano lavori nuovi; ripresa senza navigazione; pulizia allo stop; due controller indipendenti; Stop nascosti e senza geometria; Stop valido dopo una copia nascosta; fallback senza layout; generazione reale in una scheda nascosta. Alcuni test comprendono più asserzioni sullo stesso scenario.

Due nuovi test DOM integrano i moduli con frame sospesi e con uno Stop dentro un ramo hidden. Il precedente caso con frame ritardati ora verifica l’intervento del timer di riserva: non impone che la scansione aspetti il frame ritardato. Questi test DOM sono inclusi nella suite completa superata nell’ambiente di preparazione.

La riserva a 250 ms compete con il frame e viene annullata dal vincitore. Gli eventi di ripresa possono consumare il lavoro pendente e il vecchio callback viene ignorato tramite identità del lavoro. Lo stop cancella callback e listener. Il browser può rallentare o sospendere anche i timer: non viene promessa una scadenza reale di 250 ms in secondo piano. Riferimenti tecnici: MDN, Window.requestAnimationFrame e Page Visibility API, collegati in docs/ARCHITETTURA.md.

## Risultato completo precedente: 0.3.8

Sul Mac dell’utente: **299/299 test**, zero fallimenti, annullamenti, test saltati o todo, in 49348,970839 ms. Il Terminale è tornato spontaneamente al prompt, senza --test-force-exit. La suite comprendeva 252 unitari/API e 47 DOM. Il dato proviene dall’output di npm test fornito dall’utente e non viene esteso alla versione successiva.

Le prove manuali successive hanno confermato: icone e modello leggibile; origine acquisita all’invio nella risposta inviata col pulsante; pannelli distinti energia/acqua e chiusura con Esc; ricarica con 8 risposte e totali visualizzati invariati (1,8 Wh, 0,82 g CO2e e 0,86 mL); consultazione di una chat lunga con conteggio 11 invariato. La prima risposta della nuova chat aveva origine osservata durante la generazione. Il numero storico include anche la conversazione del progetto: per ogni nuova prova il riferimento N va letto dopo la stabilizzazione della risposta che contiene le istruzioni.

## Evidenza e correzione dell’attesa nella 0.3.7

Sul Mac dell’utente npm test della 0.3.7 ha terminato normalmente in 57666,968911 ms, restituendo il prompt: 298 test, 297 superati, 1 fallito, nessun annullamento, test saltato o todo. Il blocco della 0.3.6 non si è ripresentato. Il fallimento era records.length uguale a 0 anziché 1 nel test Invio su DOM legacy senza streaming né metadati, dopo una pausa fissa di 400 ms.

Il comando isolato, senza uscita forzata, ha poi superato entrambi i casi: Enter in 3984,548466 ms e Meta+Enter in 1718,049474 ms; 2/2 in 8174,386383 ms. L’esito è compatibile con un’attesa insufficiente sotto carico, ma il solo confronto tra esecuzioni non dimostra l’assenza di altri problemi. Non è stata raccolta la diagnostica del controller nell’istante del primo fallimento.

La 0.3.8 sostituisce le pause iniziali e finali di quei casi con l’attesa delle condizioni: indicatore iniziale e record nuovo effettivamente presente nello storage. Ogni condizione ha un limite di 5 secondi; un timeout riporta fase, errore e riepilogo delle scansioni. Le asserzioni finali rimangono: un solo record, ID della nuova risposta, modello previsto, origine selection-at-submit e vecchia risposta trattata come riferimento. Non vengono chiamati scan né noteSubmission dal test: eventi, osservatore e timer devono completare il flusso reale.

Un terzo caso dello stesso flusso introduce 450 ms di ritardo nei frame e verifica che il controller salvi comunque. Questo ritardo supera i 400 ms della precedente attesa. Il nuovo caso DOM è compreso nella suite superata sul Mac; non è stato eseguito nell’ambiente di preparazione. La 0.3.8 non modifica la logica del controller, del modello, del calcolo o dello storage rispetto alla 0.3.7; le costanti di build vengono allineate alla nuova versione.

## Controlli mantenuti della 0.3.7

Due nuovi test unitari riproducono il confine CSSOM: i valori letti possono differire dal testo scritto (0 diventa 0px). Prima della correzione, quattro richiami di ensureWidget portavano le scritture di stile da 22 a 34; anche dopo il ripristino di uno stile modificato esternamente continuavano le scritture superflue. Ora un widget sano non riscrive gli stili; una modifica esterna viene riparata e le scansioni successive restano stabili.

Un nuovo test DOM osserva le mutazioni style di un widget reale in jsdom e richiede zero mutazioni durante quattro scansioni esplicite della stessa risposta. Il teardown della suite content ferma il controller, chiude il popover, attende le scritture in corso e chiude ogni finestra simulata anche in caso di fallimento. I test che già eseguivano la propria chiusura non vengono chiusi una seconda volta. Non sono stati allungati i tempi di attesa né aggiunta un’uscita forzata al runner.

Restano inclusi i quattro test unitari/API e i tre test DOM della 0.3.6 sulla scelta delle barre renderizzate. Nei test DOM i rettangoli sono forniti esplicitamente: verificano la selezione del contenitore e il collegamento dei moduli, non il rendering di Chrome.

Due test unitari eseguono i replay dei vettori upstream: 596 scenari estimator e 361 high-level, con tolleranza relativa 1e-12. I 957 scenari sono inclusi nei 264 test tramite due loop. Non è stata rigenerata l’origine Python né eseguita la suite Vitest upstream completa. Sintassi JavaScript/Python, riferimenti locali, hash upstream e integrità/riproducibilità dello ZIP sono controllati nella preparazione. Il motore numerico resta quello già incluso.

## Evidenza del blocco 0.3.6

L’utente ha confermato il ripristino delle icone nella pagina reale. La successiva esecuzione completa di npm test sulla 0.3.6 è rimasta aperta, con due fallimenti visibili: rimontaggio React della barra e apertura/chiusura del popover. Non è stato ottenuto un riepilogo completo, quindi la suite non viene indicata come superata.

Sul medesimo Mac i due test isolati sono poi passati, 2/2, in 4417,671066 ms. Il comando diagnostico includeva --test-force-exit per ottenere il dettaglio dei fallimenti senza aspettare timer ancora aperti. Questo risultato esclude un fallimento sistematico di quei due casi eseguiti da soli, ma non provava la corretta chiusura della suite. Il ciclo di riscrittura CSS è stato riprodotto separatamente; la suite content lasciava inoltre aperte le finestre dei test precedenti. La 0.3.7 corregge entrambi i difetti. La suite completa 0.3.7 ha poi terminato normalmente; la 0.3.8 ha infine superato tutti i 299 test, come riportato sopra.

## Evidenza della regressione 0.3.5

Le immagini dell’utente mostravano le icone native sotto una risposta, senza fulmine e goccia, e il popup indicava indicatori inseriti ma nessuno visibile. Nella nuova chat di prova il report della Console mostrava due host PromptFit con rettangolo [0, 0, 0, 0], insieme alle rispettive barre e ai sette antenati misurati. Display, visibility e opacity locali non mostravano un nascondimento diretto.

Il pulsante Copia visibile misurava [355, 226, 32, 32]; la sua barra misurava [355, 226, 507, 32] e il contenitore della risposta aveva dimensioni 505 × 226. Questi dati dimostravano che gli indicatori presenti erano in rappresentazioni senza layout, differenti dalla barra renderizzata. Non veniva raccolto il testo dei messaggi. La 0.3.6 usa questa distinzione per scegliere il punto di inserimento e rivalutarlo dopo le variazioni della pagina.

## Evidenze precedenti sul modello

La diagnostica reale 0.3.4 mostrava due invii da keydown con modello acquisito, nuova domanda corrispondente al prompt e associazione annullata prima della risposta per un successivo cambio di ID della chat. Gli eventi duplicati erano zero: la precedente ipotesi del doppio evento non spiegava quelle prove. La 0.3.5 ha aggiunto la continuità basata sull’identità della domanda già riconosciuta, che resta presente nella 0.3.6.

Nella preparazione erano stati superati 246 test unitari/API della 0.3.5, 234 della 0.3.4 e 226 della 0.3.3. Non risulta fornito l’esito delle rispettive suite complete 288, 274 e 264: non vengono indicate come superate.

Un precedente risultato completo confermato dall’utente sul Mac riguarda la 0.3.2: npm test con Node.js 24.22.3 e npm 11.19.1, 245/245 test superati, nessun fallimento, annullamento, test saltato o todo, in 37534,464424 ms. Comprendeva 209 unitari/API e 36 DOM. Il risultato proviene dal terminale dell’utente. La suite completa 0.3.1 era stata superata sul Mac con 235/235 test; prove successive sul sito avevano evidenziato i problemi di integrazione descritti qui.

## Prossima prova

1. Estrarre la 0.3.10 nella cartella dell’estensione mantenendo il percorso. Uscire prima dalla vecchia directory del Terminale con cd ~, se la cartella viene sostituita.
2. Ricaricare PromptFit in chrome://extensions e tutte le schede ChatGPT. Controllare v0.3.10.
3. Quando gli indicatori della risposta con le istruzioni sono comparsi, leggere il conteggio N. Inviare una domanda in ciascuna di due nuove chat, passando subito alla seconda scheda.
4. A risposte concluse verificare indicatori e conteggio N+2 in entrambe, senza cambiare conversazione per sbloccare gli indicatori. Passare fra le schede è parte della prova.
5. Se ricapita il blocco, acquisire Diagnostica prima di Ricollega pagina o di una navigazione. scheduling e scan aiutano a distinguere scansione sospesa, generazione e associazione dell’invio.

Restano inoltre da completare persistenza dopo ricarica, cambio di modello, prompt su più righe, apertura di chat esistenti, Indietro/Avanti, totali senza duplicati, CSV, due schede e cancellazione. demo/verifica.html mantiene i 17 controlli sintetici già presenti.

Non sono state misurate l’energia reale di ChatGPT, l’accuratezza fisica dei profili o la riduzione dei consumi degli utenti. Le immagini personali non sono incluse nel pacchetto.
