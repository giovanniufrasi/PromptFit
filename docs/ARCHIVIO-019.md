# Archivio fino alla 0.1.9

Documento storico. Numeri, istruzioni e conteggi dei test descrivono versioni precedenti; per il comportamento corrente vedere README.md e METODOLOGIA.md.

# PromptFit — versione 0.1.9

Estensione per Chrome/Firefox che mostra **⚡ energia** e **💧 acqua** (più la CO₂e nei dettagli) sotto ogni risposta di ChatGPT, con stime e intervalli basati sulle ipotesi del motore.

Stato: prototipo locale. Gli indicatori sono stati provati dall’utente sul proprio layout ChatGPT nelle versioni precedenti. La 0.1.9 gestisce il collegamento invalidato dopo un aggiornamento e include la lettura del modello introdotta nella 0.1.8; richiede una nuova verifica sul sito. Le stime sono sperimentali e il notebook non documenta ancora una calibrazione eseguita.

---

## Versione 0.1.9 — collegamento invalidato dopo un aggiornamento

Gestisce l’errore `Extension context invalidated` anche quando Chrome lo solleva durante la registrazione del listener iniziale o le operazioni di storage. Quando il collegamento diventa invalido, il controller interrompe scansioni, observer e salvataggi e mostra un avviso con il pulsante **Ricarica pagina**. La ricarica parte soltanto al clic. Il gestore degli errori riusa l’URL dell’estensione già memorizzato, senza richiamare API invalidate.

Il popup distingue questo stato dagli errori di autorizzazione o del motore di stima. Se serve una ricarica, il pulsante **Ricollega pagina** viene disabilitato; il controllo periodico riconosce poi la pagina nuovamente collegata. Se Ricollega non riesce a creare un ricevitore, viene indicata la ricarica della scheda. Gli altri errori continuano a essere segnalati.

### Aggiornamento e prova della 0.1.9

1. Estrarre lo ZIP e sostituire i file della cartella caricata in Chrome, oppure disattivare la copia precedente e caricare la nuova cartella con `manifest.json`. Tenere attiva una sola copia di PromptFit.
2. Premere **Ricarica** sulla scheda dell’estensione in `chrome://extensions`.
3. Tornare alla scheda ChatGPT e premere **⌘R** su Mac oppure **Ctrl+R** su Windows/Linux. Ricaricare l’estensione e ricaricare la pagina sono due passaggi distinti.
4. Nella pagina **Errori** dell’estensione premere **Cancella tutto**, quindi inviare un nuovo messaggio su ChatGPT. Verificare nel popup **v0.1.9**, il modello selezionato e le icone sotto la risposta. Controllare se vengono registrati nuovi errori.

Lo ZIP non può modificare gli script della 0.1.8 rimasti in una scheda già aperta: il passaggio 3 è necessario anche dopo questa correzione. I record già salvati rimangono nel browser; i metadati ancora in coda al momento dell’invalidazione potrebbero andare persi. Non è stata introdotta una sincronizzazione delle scritture tra schede.

## Versione 0.1.8 — modello letto dalla pagina (inclusa nella 0.1.9)

Il nome del modello viene cercato nei controlli del compositore e nei selettori accessibili, anche senza il vecchio `data-testid`. Vengono normalizzati nomi come `GPT-6.1 Sol Massimo`, preservando separatamente famiglia, modalità e livello selezionato. Il lettore esclude messaggi, barre laterali, menu aperti e controlli nascosti.

Il modello associato a una risposta proviene, in ordine di precedenza, dai metadati della risposta, dalla selezione acquisita all’invio o dalla selezione osservata durante la generazione. La selezione globale non viene attribuita alle risposte storiche. La selezione acquisita non è una conferma del modello effettivamente usato da eventuali sistemi di routing.

Nei dettagli sono distinti **Modello della risposta**, **Origine** e **Profilo di stima**. Un nome nuovo può essere riconosciuto mentre i suoi parametri energetici rimangono generici. Nel popup compare **Selezione attuale**. I record e il CSV conservano nome e origine; le associazioni registrate con la 0.1.8 vengono ripristinate dopo una ricarica. I vecchi record privi di provenienza non vengono usati come conferma del modello di una risposta.

La cache considera anche modello, contesto e ragionamento: i metadati tardivi aggiornano i dettagli. Gli aggiornamenti di una risposta appena registrata riusano il suo ID e mantengono l’istante iniziale del record. Ricollega aggiorna il convertitore dei record preservando la coda esistente.

Le equazioni e i parametri numerici del motore restano quelli della 0.1.7. Questa versione non aggiunge profili energetici certificati per nuovi modelli, non migliora la rilevazione della durata del ragionamento e non risolve ancora il coordinamento delle scritture fra schede diverse.

### Prova del rilevamento del modello

1. Estrarre lo ZIP e aggiornare la cartella dell’estensione; premere **Ricarica** in `chrome://extensions`, poi ricaricare ChatGPT.
2. Aprire il popup: verificare **v0.1.9** e la riga **Selezione attuale**.
3. Inviare un nuovo messaggio. Aprire il fulmine o la goccia: verificare il nome e l’origine della selezione, separati dal profilo di stima.
4. Cambiare modello e inviare un secondo messaggio: la prima risposta deve conservare la selezione precedente.
5. Ricaricare la pagina: le associazioni dei nuovi record salvati devono essere ripristinate. Una risposta storica mai registrata può correttamente mostrare un modello non disponibile.
6. Per la prova offline aprire `demo/verifica.html`: contiene 14 controlli sintetici. È un controllo locale dell’interfaccia, non una prova del DOM reale del proprio account.

### Verifica della preparazione

La suite contiene 167 test: **135 eseguiti e superati** senza dipendenze DOM esterne; 32 test richiedono jsdom e non sono stati eseguiti in questo ambiente. Il browser Chromium presente nell’ambiente non è avviabile, quindi non è stata completata la verifica visuale automatica. Per la suite completa usare `npm ci` e `npm test` su una macchina con le dipendenze disponibili.


## Installare l'estensione

**Chrome:** `chrome://extensions` → attiva *Modalità sviluppatore* → *Carica estensione non pacchettizzata* → seleziona questa cartella (quella che contiene `manifest.json`).
**Firefox:** `about:debugging#/runtime/this-firefox` → *Carica componente aggiuntivo temporaneo* → scegli `manifest.json`.

Poi apri chatgpt.com, fai una domanda e guarda la barra sotto la risposta. Il popup dell'estensione (icona verde in alto) mostra i totali e permette di esportare un CSV.

**Demo senza internet:** apri `demo/index.html` con un doppio clic. Simula una conversazione e carica gli stessi script: serve per lavorare sulla grafica e come piano B per la presentazione.

## ✅ Prima cosa da fare (A): verificare i selettori su chatgpt.com

Tutti i selettori sono in **un solo oggetto**: `SELECTORS` in `src/adapters/chatgpt.js`. Apri chatgpt.com **con un account dell'università**, tasto destro sul bottone "Copia" sotto una risposta → *Ispeziona*, e controlla:

| # | Cosa cercare | Selettore attuale | Se non c'è |
|---|---|---|---|
| 1 | contenitore di ogni turno | `article[data-testid^="conversation-turn-"]` | cerca l'antenato comune di domanda e risposta |
| 2 | ruolo del messaggio | `[data-message-author-role="assistant"]` | — (è il più importante) |
| 3 | modello della risposta | attributo `data-message-model-slug` o `data-model-slug` | per una nuova richiesta si acquisisce il selettore all’invio; lo storico resta senza attribuzione se i metadati non sono disponibili |
| 4 | bottone copia | `[data-testid="copy-turn-action-button"]` | usa l'`aria-label`, ma attenzione: dipende dalla lingua |
| 5 | bottone stop durante lo streaming | `[data-testid="stop-button"]` | senza, la fine della risposta si capisce solo dal testo fermo |
| 6 | testo della risposta | `.markdown` | — |
| 7 | indicatore di ragionamento | testo tipo "Ragionato per 23s" | annotate il testo esatto in IT e in EN e aggiornate `THINKING_TRIGGER` |

Per vedere i log: in `src/content.js` metti `DEBUG: true` e ricarica l'estensione. I messaggi `[PromptFit]` compaiono nella console di DevTools di chatgpt.com.

**Poi:** salvate l'HTML vero di una conversazione (tasto destro su un `<article>` → *Copy* → *Copy outerHTML*) in `test/fixtures/` e fate usare quel file a `test/content.test.js` al posto del markup inventato. Così, quando ChatGPT cambia, ve ne accorgete dai test.

## Test

```bash
npm install
npm test          # 167 test: motore di stima + estensione su DOM simulato (jsdom)
```

Cosa verificano i test:
* il port JavaScript coincide con EcoLogits Python (`test/fixtures/ecologits_reference.json`, rigenerabile con `python -I tools/gen_ecologits_reference.py`);
* le stime contengono i valori pubblicati (Epoch, Altman, Jegham);
* più token / cronologia / ragionamento ⇒ più energia, e i numeri sono riproducibili;
* le icone compaiono una sola volta, tornano dopo un re-render di React, non compaiono durante lo streaming, e se la barra manca compare il badge di riserva;
* vengono misurati i token/s, letto "Ragionato per Ns" e calcolata la cronologia;
* il testo della pagina non può iniettare HTML nel popover.

## Notebook di calibrazione (B)

`notebook/calibrazione_promptfit.ipynb` → caricalo su Google Colab, *Runtime → Cambia tipo di runtime → T4 GPU*, *Esegui tutto* (20–40 minuti). Alla fine scarica `calibration.json` e i CSV.

* Senza GPU gira in `DRY_RUN` con dati sintetici: serve solo a provarlo, **i numeri non valgono**.
* Il valore più importante è `prefillToDecodeEnergyRatio.suggested_param`: copialo in `src/estimator/params.js` al posto dell'intervallo assunto e rilancia `npm test`.
* Il notebook si rigenera da `tools/make_notebook.py`: modificate quel file, non il JSON.

## Struttura

```
manifest.json
src/
  adapters/chatgpt.js     (A) selettori e lettura della pagina — l'unico file specifico di ChatGPT
  content.js              (A) ciclo scan → stima → icone, streaming, badge di riserva
  ui/widget.js, format.js (A) icone, popover, formattazione italiana
  storage/records.js      (A) record in chrome.storage.local (solo metadati)
  tokenizer/tokenizer.js  conteggio token (o200k_base esatto, ripiego caratteri/4)
  estimator/              (B) params.js (fonti!), models.js, estimator.js
popup/                    totali, ripartizione per modello, export CSV
vendor/tiktoken-o200k.js  generato da `npm run build:vendor` (js-tiktoken, MIT)
notebook/                 (B) calibrazione su GPU
docs/METODOLOGIA.md       formule, assunzioni, risultati di esempio
demo/index.html           pagina di prova offline
test/                     test node:test + jsdom
tools/                    script che generano vendor, notebook e valori di riferimento
```

## Limiti noti (da tenere d'occhio e, se interessanti, da mettere nel report)

* **Compatibilità DOM:** le fixture ricostruiscono i layout forniti dall’utente. Le versioni precedenti hanno ricevuto una prova manuale; la 0.1.9 non è stata provata qui su una sessione ChatGPT reale.
* **Chat lunghe:** se ChatGPT rimuove dal DOM i messaggi fuori schermo, la cronologia viene sottostimata.
* **Il tokenizer pesa 2,2 MB** e viene caricato a ogni apertura di chatgpt.com. Ottimizzazione possibile: spostarlo nel service worker.
* **Non stimati:** immagini, file caricati, ricerca web, strumenti.
* Il `PromptFitConfig` per la demo funziona solo nella pagina demo, non sul sito (il content script gira in un "isolated world").

## Prossimi passi (settimana 2)

* A: rilevamento del ragionamento sul sito vero, dashboard nel popup, versione distribuibile ai compagni per il test con studenti.
* B: esperimento su GPU vera, aggiornamento di `params.js`, regole del coach (`estimate()` con lo stesso `id` e un modello diverso dà già un confronto "cosa sarebbe successo se").

## Crediti

Metodologia di base e stime dei parametri dei modelli: [EcoLogits](https://ecologits.ai) (MPL-2.0), riscritta in JavaScript ed estesa. Tokenizer: [js-tiktoken](https://github.com/dqbd/tiktoken) (MIT).


## Correzione 0.1.1 — interfaccia virtualizzata

La struttura fornita dall'utente il 15 novembre 2026 non usa né
`conversation-turn-*` né `data-message-author-role`. Questa versione aggiunge
il supporto a `data-turn-key`, `data-content-search-turn-key`,
`data-talvt-turn-state` e alle barre `.turn-action-controls`.
Il ruolo viene riconosciuto dall'allineamento della barra azioni (`justify-start`
per la risposta, `justify-end` per la domanda), mantenendo i marcatori precedenti
come primo riferimento. Non si usano nomi di classe generati come `actionRow-...`.
Se alcuni turni non sono classificabili, i dettagli della stima segnalano che
il contesto potrebbe essere incompleto. I pulsanti e gli indicatori aggiunti
non entrano nel conteggio del testo del nuovo layout.

Per applicare l'aggiornamento, sostituire i file nella cartella dell'estensione
caricata, premere Ricarica in chrome://extensions e ricaricare anche ChatGPT.
In alternativa disattivare l'estensione precedente e caricare la nuova cartella
con manifest.json. Evitare di tenere attive entrambe le copie.

La fixture `test/fixtures/chatgpt_virtualized.html` è una ricostruzione della
gerarchia fornita dall'utente con testo sintetico: non è l'HTML completo del sito.
La prova dal vivo dell'aggiornamento resta da effettuare nel browser dell'utente.

Validazione dell'aggiornamento: controllo di sintassi JavaScript completato e
13 test del motore di stima superati. I test DOM (inclusi i cinque nuovi casi)
non sono stati eseguiti nell'ambiente di preparazione perché manca jsdom e
il download npm è bloccato. Eseguirli localmente con npm ci e npm test.


## Aggiornamento 0.1.2 — collegamento e diagnostica

Il popup mostra la versione installata e controlla la scheda ChatGPT attiva.
Distingue un content script assente, un modulo non caricato, una struttura di
messaggi non riconosciuta, una risposta in corso e gli indicatori già presenti.
Il report espone versione, stato e contatori, senza il testo della conversazione.
Il pulsante **Ricollega pagina** può inserire gli script nella scheda ChatGPT
aperta quando il caricamento automatico non è avvenuto. Per questo sono stati
aggiunti activeTab e scripting; il pulsante verifica l'URL prima di agire.

Installazione consigliata:
1. Estrarre il nuovo ZIP e disattivare le copie precedenti dell'estensione.
2. Caricare la nuova cartella promptfit da chrome://extensions.
3. Aprire ChatGPT e il popup di PromptFit; verificare la versione 0.1.2.
4. Premere Ricollega pagina se richiesto.
5. Se il problema persiste, aprire Diagnostica nel popup per identificare il
   punto di arresto; non è necessario copiare la conversazione.

Il nuovo adapter può partire direttamente dalle barre .turn-action-controls
anche quando un wrapper esterno contiene più risposte. Vengono osservati anche
i cambiamenti degli attributi usati per il riconoscimento, perché una barra
può diventare identificabile dopo il primo inserimento nella pagina.
Un avvio interrotto non imposta più definitivamente il flag di avvio riuscito.

### Verifica senza installare pacchetti

Aprire **demo/verifica.html** con Chrome dalla cartella estratta. La pagina
carica gli stessi script dell'estensione su quattro risposte sintetiche, con
la struttura precedente e quella virtualizzata, ed esegue sei controlli locali.
Questa verifica non dimostra il collegamento dell'estensione alla scheda reale.

### Validazione effettuata durante la preparazione

Superati **31 test automatici** con:

```bash
node --test test/diagnostics.test.js test/popup.test.js test/estimator.test.js
```

Verificati anche la sintassi JavaScript, i riferimenti dei file HTML e il manifest.
La suite completa comprende **48 test**, di cui **17 richiedono jsdom**.
Questi ultimi non sono stati eseguiti qui: jsdom non è disponibile e il download
delle dipendenze npm è bloccato nell'ambiente di preparazione. Per la suite
completa usare npm ci e npm test in locale. La pagina di verifica e il
funzionamento sulla scheda reale restano da eseguire nel browser dell'utente.
La causa residua dell'assenza degli indicatori non è ancora confermata sul sito.


## Aggiornamento 0.1.3 — ruolo dei messaggi e sostituzione dell'adapter

Un report reale della 0.1.2 mostra tutti i moduli caricati, quattro wrapper
virtualizzati e sei barre azioni, ma zero messaggi riconosciuti. Il collegamento
è quindi avvenuto; resta il riconoscimento dei turni. La causa precisa nella
scheda dell'utente non è ancora stata confermata.

Questa versione usa prima gli eventuali ruoli espliciti, poi i comandi della
barra (feedback e lettura per l'assistente, modifica del messaggio per l'utente),
infine lo stile effettivo e le classi di allineamento. Un pulsante Copia isolato
non basta ad assegnare il ruolo di assistente. La barra in esame viene passata
esplicitamente al riconoscimento, evitando di leggerne un'altra nel contenitore.

È stato inoltre corretto un difetto del ricollegamento: un controller già avviato
poteva mantenere il riferimento all'adapter precedente. Ora Ricollega pagina
ricarica gli script anche se esiste già un ricevitore, interrompe il vecchio
controller e avvia quello nuovo. La diagnostica espone adapterBuild,
activeAdapterBuild, contentBuild e sameAdapter, oltre a categorie dei comandi
delle barre. I messaggi di controllo distinguono le versioni del protocollo.

Per provare: caricare la nuova cartella, ricaricare ChatGPT, controllare
**v0.1.3** nel popup e premere **Ricollega pagina**. Nel report ci si aspetta
implementation.sameAdapter=true e i tre build a 0.1.3. Il numero di risposte
riconosciute e gli indicatori vanno ancora confermati nella scheda reale.

Superati **45 test automatici** con:

```bash
node --test test/role.test.js test/diagnostics.test.js test/popup.test.js test/estimator.test.js
```

Verificata la sintassi JavaScript. La suite completa contiene **64 test**,
di cui **19 richiedono jsdom** e non sono stati eseguiti nell'ambiente di
preparazione per la dipendenza non disponibile.


## Aggiornamento 0.1.4 — indicatori presenti ma non visibili

Lo screenshot dell'utente conferma quattro risposte riconosciute, quattro
contenitori di indicatori presenti nel DOM e un record di consumo salvato,
ma nessuna icona visibile sotto le risposte. La causa grafica esatta nella
scheda non è ancora confermata: la semplice presenza del contenitore non
verifica il suo contenuto, le dimensioni o la visibilità.

Gli indicatori sono ora DIV con Shadow DOM inseriti come riga immediatamente
DOPO la barra azioni. Non sono figli della barra, che potrebbe avere vincoli
di altezza, ritaglio o opacità. Lo stile del contenitore imposta esplicitamente
dimensioni minime, display, opacità e visibilità; i pulsanti hanno un contrasto
indipendente dai colori ereditati dalla pagina. Una copia del contenitore che
ha perso il contenuto dello Shadow DOM viene ricostruita anche se conserva
lo stesso identificativo. Le righe vengono riutilizzate senza duplicati.

Il popup distingue ora indicatori inseriti, con contenuto, renderizzati e
visibili nella finestra. Non dichiara più riuscita la visualizzazione sulla
base della sola presenza di data-promptfit. Il report aggiunge
widgetsRendered, widgetsInViewport, widgetsEmpty e widgetBuild.
Il controllo non verifica l'eventuale occlusione da altre finestre o overlay.

### Applicare l'aggiornamento mantenendo i totali

Estrarre lo ZIP e copiare il contenuto della nuova cartella promptfit nella
cartella dell'estensione già caricata, sostituendo i file. Ricaricare PromptFit
da chrome://extensions e poi ricaricare ChatGPT. Aprire il popup, verificare
v0.1.4 e premere Ricollega pagina. Mantenere lo stesso percorso della cartella
consente di aggiornare la stessa installazione. Non rimuovere o azzerare i dati.

Superati **55 test automatici** con:

```bash
node --test test/visibility.test.js test/role.test.js test/diagnostics.test.js test/popup.test.js test/estimator.test.js
```

Verificata la sintassi JavaScript. La suite completa comprende **76 test**,
di cui **21 richiedono jsdom** e restano non eseguiti nell'ambiente di
preparazione. La pagina demo/verifica.html include ora nove controlli nel
browser, compresi la riga esterna a una barra nascosta e il ripristino di
un contenitore senza contenuto. La verifica grafica resta da eseguire nel
browser dell'utente: i test dei contatori non sono una prova del rendering reale.


## Aggiornamento 0.1.5 — barra corretta nel turno condiviso

Il controllo eseguito dall'utente ha individuato la causa concreta: il
contenitore PromptFit era dentro i comandi hover del messaggio utente, con
un antenato a opacity:0. Il pulsante Copia della risposta era invece visibile.
Nel layout reale domanda e risposta condividono il turno esterno.
Il rilevamento classificava la risposta usando la barra corretta; getActionBar
eseguiva però una seconda ricerca e restituiva la prima barra, quella utente.

La versione 0.1.5 conserva la barra identificata durante la scansione, la
trasmette al content script e impedisce il ripiego sui controlli utente.
Il renderer rifiuta inoltre un inserimento nei gruppi group/user-message.
Gli indicatori precedenti vengono rimossi e ricreati presso la barra della
risposta. Non viene modificata l'opacità dei comandi originali della pagina.

I gruppi group/user-message vengono riconosciuti come domande e ordinati prima
della risposta. Il testo della domanda viene escluso dal conteggio dei token
di output. La fixture test/fixtures/chatgpt_shared_turn.html ricostruisce
la gerarchia osservata con testi e chiavi sintetici.

È stato verificato anche il selettore attraverso lo stesso contratto DOM di
due barre ordinate utente/assistente: il codice 0.1.4 sceglie quella utente,
il codice 0.1.5 sceglie quella assistente. Questo test non sostituisce la
verifica del rendering reale.

### Registrazione delle nuove risposte

Le barre possono comparire soltanto a generazione conclusa. Viene quindi
considerato anche l'invio osservato nel compositore, associato alla nuova
domanda nello stesso turno, per registrare risposte brevi anche quando il
bottone Stop non è stato intercettato. Il testo dell'intento rimane soltanto
in memoria temporanea, non viene inserito nei record o nella diagnostica.
La navigazione a un'altra conversazione annulla l'intento; le risposte
storiche non vengono importate automaticamente nei totali. Il ricollegamento
riutilizza il modulo storage per conservare eventuali salvataggi in coda.

### Applicazione e verifica

Copiare i file nella cartella dell'estensione già caricata, sostituendoli,
e premere Ricarica in chrome://extensions. Ricaricare ChatGPT, verificare
v0.1.5 nel popup e premere Ricollega pagina. Gli indicatori dovrebbero
comparire sotto la barra della risposta. Per verificare i nuovi totali,
inviare una nuova domanda dopo l'aggiornamento. Non azzerare i dati esistenti.

La diagnostica include widgetsInUserControls, che deve essere zero.
La pagina demo/verifica.html contiene undici controlli browser e riproduce
anche la coppia di barre con i controlli utente a opacità zero.

Superati **66 test automatici** con:

```bash
node --test test/action_bar.test.js test/recording.test.js test/visibility.test.js test/role.test.js test/diagnostics.test.js test/popup.test.js test/estimator.test.js
```

Verificati anche sintassi e riferimenti dei file. La suite completa contiene
**89 test**, di cui **23 richiedono jsdom** e non sono stati eseguiti
nell'ambiente di preparazione. La prova grafica sul browser dell'utente
resta da confermare.


## Aggiornamento 0.1.6 — icone compatte con valori nella barra

Su richiesta dell'utente, energia e acqua sono ora sulla stessa riga dei
comandi nativi di ChatGPT, alla fine della barra dell'assistente, con
un distacco iniziale di 12 px. Non ci sono più riquadri, bordi o sfondi.
Il fulmine è giallo e la goccia blu; accanto restano i valori numerici
con le unità Wh e mL, in caratteri piccoli. Il colore dei valori viene
ereditato dalla barra. Icone e numeri sono cliccabili per aprire i dettagli.

L'associazione alla barra dell'assistente e l'esclusione dei controlli
utente nascosti introdotte nella 0.1.5 rimangono attive. Le righe separate
vengono migrate nella barra e viene mantenuta una sola coppia per risposta.
Non vengono modificati il motore di calcolo o i record di consumo.

Aggiornare i file nella cartella già caricata, ricaricare l'estensione
da chrome://extensions e poi ricaricare ChatGPT. Verificare v0.1.6 nel
popup; se necessario premere Ricollega pagina.

Controllati la sintassi JavaScript e i riferimenti dei file; superati
**66 test automatici**. I test DOM esistenti e gli undici controlli di
demo/verifica.html sono stati adattati al posizionamento inline.
La suite completa resta di 89 test; i 23 che richiedono jsdom non sono
stati eseguiti nell'ambiente di preparazione. La resa sul sito reale
resta da verificare nel browser dell'utente.


## Aggiornamento 0.1.7 — dettagli separati per energia e acqua

Il clic sul fulmine apre Consumi energetici, con energia in Wh, intervallo
di stima, equivalenza e CO2e. Il clic sulla goccia apre Consumi idrici, con
acqua in loco nel data center e totale comprendente la produzione
dell'elettricità, ciascuno con il proprio intervallo. Modello, token,
metodologia e ipotesi rimangono disponibili in entrambi i pannelli.

Il passaggio da un'icona all'altra sostituisce direttamente i dettagli,
mantenendo un solo pannello aperto. Un secondo clic sulla stessa icona
chiude il relativo pannello; funzionano anche Esc e clic esterno.
Le icone mantengono numeri, colori, allineamento e spaziatura della 0.1.6.

Aggiornare i file nella cartella già caricata, ricaricare l'estensione
e ChatGPT, e verificare v0.1.7 nel popup dell'estensione.

Superati **75 test automatici**, inclusi nove test dei contenuti specifici
e delle interazioni dei pannelli, oltre ai controlli di sintassi.
La suite completa comprende **99 test**; i **24 test che richiedono jsdom**
restano non eseguiti nell'ambiente di preparazione. La pagina di verifica
locale controlla anche i due contenuti e il passaggio diretto; la resa nel
browser dell'utente resta da confermare.
