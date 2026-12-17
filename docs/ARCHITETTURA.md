# Come funziona PromptFit

## I tre lavori distinti

PromptFit osserva una pagina, calcola una stima e presenta/salva il risultato. Tenere separati questi lavori permette di cambiare il metodo numerico senza riscrivere il lettore di ChatGPT o le icone.

| Parte | File principali | Responsabilità |
| --- | --- | --- |
| Avvio | manifest.json, diagnostics/bootstrap.js | Caricare gli script e rendere diagnosticabile lo stato |
| Lettura della pagina | adapters/chatgpt.js | Individuare messaggi, ruoli, barre azioni e controlli del modello |
| Coordinamento | content.js | Riconoscere streaming/completamento, evitare duplicati e collegare i moduli |
| Token | tokenizer/tokenizer.js | Convertire il testo visibile in conteggi |
| Numeri | estimator/estimator.js, models.js, vendor/ecologits-3.0.0.js | Chiamare EcoLogits e scegliere un riferimento trasparente se il modello manca |
| Interfaccia | ui/widget.js, ui/format.js | Mostrare fulmine, goccia e dettagli, isolando gli stili |
| Record | storage/records.js | Inviare solo metadati al writer |
| Writer | storage/background.js, storage/store.js | Serializzare lettura, salvataggio e cancellazione |
| Riepilogo | popup/, storage/report.js | Aggregare un solo metodo ed esportare anche lo storico |
| Esperimenti | experimental-*, notebook/, tools/ | Confronti e strumenti di sviluppo, fuori dal runtime principale |

I percorsi della tabella, salvo manifest.json, popup e strumenti di sviluppo, sono sotto src/.

## Quale rappresentazione della risposta leggiamo

ChatGPT può mantenere più rappresentazioni dello stesso contenuto nel DOM. La presenza di una barra azioni non garantisce che sia quella renderizzata. L’adapter valuta rettangoli e visibilità dei candidati, preferisce le barre nella finestra e, quando esiste layout utilizzabile, esclude le rappresentazioni inattive senza geometria. Un wrapper può avere rettangolo nullo e contenere figli renderizzati: vengono considerati anche i controlli e i contenitori del messaggio.

La barra associata viene rivalutata quando la pagina cambia. Scroll, ridimensionamento e mutazioni di stile/visibilità fanno ripetere la scansione. Nei DOM privi di geometria resta il riconoscimento semantico usato dai test sintetici e nelle fasi iniziali del rendering. Questo fallback va distinto dalla prova visiva sul sito reale.

Gli stili protettivi del widget vengono confrontati con i valori serializzati dallo stesso CSSOM del documento. Valori equivalenti come 0 e 0px non devono produrre nuove scritture: altrimenti l’osservatore degli stili riattiverebbe continuamente il controller. Una modifica esterna viene comunque ripristinata. La cache dei valori usa una WeakMap per documento.

La suite DOM crea pagine simulate con timer e osservatori propri. Il teardown ferma il controller e chiude ogni finestra al termine del test, anche quando fallisce. Questo evita che le pagine dei casi precedenti continuino a lavorare durante i test successivi e impediscano l’uscita normale del processo.

I test asincroni dell’invio legacy attendono il risultato osservabile, con un limite di tempo, anziché presumere che una pausa fissa equivalga al completamento del salvataggio. Una prova con frame ritardati verifica il funzionamento del controller automatico; in caso di timeout la diagnostica aiuta a distinguere avvio, associazione e scrittura del record.

## Scansioni e ciclo di vita delle schede

Il controller raggruppa le mutazioni in un solo lavoro pendente. In una pagina visibile richiede un frame e prepara un timer di riserva a 250 ms; il primo che arriva esegue la scansione e annulla l’altro. Ogni callback porta il riferimento al proprio lavoro: un vecchio frame arrivato tardi non può consumare un lavoro nuovo. Una pagina ferma non genera un ciclo periodico di scansioni; i ricontrolli restano collegati a risposte non stabili, barre mancanti o invii in attesa.

Al ritorno sulla pagina, visibilitychange, focus e pageshow riprendono la scansione senza richiedere una navigazione nella chat. Un documento ancora hidden non viene trattato come appena riattivato. Il browser può rallentare i timer o congelare l’intera pagina: la riserva non promette aggiornamenti ogni 250 ms in una scheda sospesa. I callback pendenti vengono annullati quando il controller si ferma.

Lo Stop della generazione deve essere un controllo visibile e, quando il documento offre geometria, renderizzato. La sola presenza di una copia inattiva nel DOM non prolunga la generazione. Una scheda in secondo piano può comunque avere una generazione reale; il suo stato hidden non basta a dichiarare conclusa una risposta. Nei DOM privi di layout viene mantenuto il fallback semantico.

La diagnostica scheduling mostra visibilità, coda pendente, età del lavoro, ricontrollo pendente e conteggi di scansioni avviate da frame, timer o ripresa. Non contiene prompt, testo, URL o ID dei messaggi.

Riferimenti: [MDN — requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) e [MDN — Page Visibility API](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API).

## Il percorso di una risposta

1. Il browser carica gli script elencati nel manifest nelle pagine ChatGPT.
2. L'adattatore legge gli elementi HTML. Non usa un'API di OpenAI e non intercetta il traffico di rete.
3. Un MutationObserver avvisa il controller quando la pagina cambia. Il controller attende che la risposta sia stabile e non sia più in generazione.
4. Il tokenizer conta i token del testo. Il nome del modello viene associato alla risposta, distinguendo metadati e selezione osservata.
5. Il motore restituisce una stima da catalogo oppure una stima di riferimento; unavailable rimane per input invalidi o errori del motore. L'interfaccia mette una coppia di indicatori nella barra dell'assistente.
6. Per una nuova risposta registrabile, il client invia un record al writer. Il popup legge gli stessi record.

Leggere il testo per contare i token non significa salvarlo. I record contengono numeri, identificativi e provenienza del modello. Il contenuto dei messaggi non viene incluso.

## Come associamo il modello alla risposta

Il nome nel selettore è una scelta osservata nell’interfaccia. I metadati della singola risposta, quando presenti, hanno precedenza. Il controller acquisisce la scelta all’invio e può recuperarla durante la generazione quando l’invio non è stato associato. Queste origini sono mostrate separatamente e non provano quale modello sia stato eseguito sul server. Cambiare selettore dopo l’invio non modifica la scelta già acquisita.

All’invio il controller conserva in memoria il prompt normalizzato, la selezione e gli ID dei messaggi già presenti. Mantiene i separatori dei paragrafi del compositore e raggruppa keydown, click attivati dalla tastiera e submit riferiti allo stesso invio. Una nuova pressione reale di Invio avvia una richiesta distinta.

La comparsa di una nuova domanda deve corrispondere al prompt e avere un’identità nuova rispetto alla fotografia iniziale. L’adapter legge anche data-chatgpt-search-message-ids, che identifica il messaggio indipendentemente dal contenitore del turno. Il controller conserva il riferimento al nodo per l’assegnazione tardiva dell’ID, ma due identità stabili diverse prevalgono sul riutilizzo del nodo. Dopo l’associazione, un’altra domanda con lo stesso testo non può sostituire quella riconosciuta. La prima nuova risposta che la segue può ricevere la selezione acquisita, anche se è troppo breve per osservare lo streaming.

Il percorso del browser può cambiare mentre la domanda e la risposta restano le stesse. Il controller conserva l’invio quando riconosce la domanda già associata, con identità e testo corrispondenti; se la domanda è virtualizzata, può usare la risposta già associata. Il comando Nuova chat prepara inoltre un’intenzione per l’invio successivo e permette di aspettare il nuovo ID prima di salvare una risposta conclusa molto presto. Aprire esplicitamente un’altra conversazione o usare Indietro/Avanti annulla l’invio pendente. I frammenti dei menu, come href="#model", non sono classificati come apertura della chat indicata da pathname.

La diagnostica distingue selezione corrente e stati dell’associazione. Gli ultimi quattro riepiloghi degli invii contengono soltanto stato, origine, contatori ed esiti booleani del confronto. Le scansioni ne producono copie, così un invio successivo non cambia un report precedente. Prompt, testo delle risposte, URL e ID effettivi non sono inclusi nei riepiloghi. Il prompt per il confronto e i riferimenti ai nodi restano in memoria; la cronologia diagnostica non viene salvata nei record ed è cancellata da Azzera.

Un nome riconosciuto non implica parametri energetici disponibili. Il catalogo incluso contiene GPT-6.1 Sol. Per i nomi assenti si può produrre una stima di riferimento dichiarata. Modello della risposta, origine e profilo usato per il calcolo rimangono campi distinti, anche nel CSV.

## Perché abbiamo introdotto un writer

Nella 0.1.9 ogni scheda poteva leggere l'insieme dei record e riscriverlo. Se A e B leggevano lo stesso stato, una delle due scritture poteva cancellare la modifica dell'altra.

Ora il service worker dell'estensione possiede una coda: ogni operazione inizia dopo la precedente. Non è un server remoto; è un componente di Chrome, che usa lo storage locale dell'estensione.

La cancellazione incrementa inoltre un contatore persistente, chiamato epoch. Esempio:
- una scheda prepara un salvataggio con epoch 0;
- Azzera svuota i record e passa a epoch 1;
- quel salvataggio, se arriva in ritardo con epoch 0, viene rifiutato;
- i nuovi salvataggi con epoch 1 possono essere accettati.

Le schede ricevono gli aggiornamenti del contatore. Il contatore e i record sopravvivono al riavvio del worker. La chiave logica di un record comprende metodo, sito, conversazione e ID della risposta: una riscrittura dello stesso record aggiorna i metadati senza incrementare il conteggio.

La demo senza runtime Chrome usa lo stesso modulo writer in memoria. I test simulano le API; la verifica del worker installato in Chrome resta distinta.

## Perché gli esperimenti sono separati

Prima il numero includeva ipotesi su input, cache e ragionamento nascosto. Ora il manifest non carica quei moduli. La modalità principale ha un ambito più limitato, dichiarato nei dettagli.

I file degli esperimenti restano disponibili per capire e riprodurre il lavoro precedente. Non sono una dipendenza del numero principale.

## Come spiegarlo alla presentazione

Seguire una risposta concreta e rispondere a cinque domande: dove è stato letto il testo, quando la risposta è stata considerata conclusa, da dove arriva il modello, quale metodo produce il numero e come si evita di contare due volte il record.

Poi mostrare una stima di riferimento e un aggiornamento dell'estensione. Sono limiti e problemi software reali, non dettagli da nascondere.



## Come entra il codice ufficiale

Il bundle vendor/ecologits-3.0.0.js contiene i 16 moduli della libreria ricevuta, collegati per poter essere caricati come un normale content script. Non fa richieste alla rete. I sorgenti originali, la licenza e i vettori sono nella cartella vendor/ecologits.js-3.0.0/.

Il modulo estimator.js prepara gli input e chiama llmImpacts. Le equazioni e i parametri del catalogo appartengono alla libreria. Il modulo models.js distingue una ricerca esatta da una scelta di riferimento. La regola di riferimento appartiene a PromptFit e deve restare visibile.

Il CSV conserva il modello letto in modelSlug e il profilo calcolato in profileModel. Per esempio un modello fittizio GPT-99 Sol rimane GPT-99 Sol come identità, mentre il profilo di riferimento può essere GPT-6.1 Sol.

Dopo Azzera il client notifica anche il controller, che smette di considerare registrabili le risposte precedenti. Questo evita che un aggiornamento tardivo dei metadati ricrei un record cancellato. Uno snapshot con epoch precedente viene scartato o riletto.
