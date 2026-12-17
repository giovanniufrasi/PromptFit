# PromptFit — punto di ripartenza

Versione di lavoro: **0.3.10**. Suite completa superata nell’ambiente di preparazione: 313/313. L’ultima suite senza errori fornita dal Mac è quella della 0.3.8; l’esito Mac della 0.3.9 era 312/313.

## Da dove riprendere

Le dipendenze sono arrivate e la verifica locale completa è terminata: 313/313 con npm test sulla 0.3.10. Il prossimo passo è la prova M8 in Chrome con il pacchetto aggiornato. Le attese dei test del controller sono basate sul risultato, con timeout; il vecchio errore è stato riprodotto ripristinando la sola pausa fissa di 400 ms in un caso controllato.

1. Aggiornare la cartella dell’estensione con la 0.3.10, mantenendone il percorso; uscire prima dalla vecchia directory del Terminale con cd ~ se viene sostituita.
2. Ricaricare PromptFit in chrome://extensions e tutte le schede ChatGPT; controllare v0.3.10 nel popup.
3. Dopo la comparsa degli indicatori nelle istruzioni, leggere il conteggio N. Aprire due nuove chat in due schede e inviare una domanda in ciascuna, passando subito alla seconda.
4. A risposte concluse verificare indicatori automatici e conteggio N+2 in entrambi i popup, con lo stesso periodo selezionato. Acquisire la diagnostica prima di cambiare conversazione se manca un indicatore.

Poi proseguire con la checklist sotto, un caso alla volta. Il modello letto dal selettore è una selezione osservata: la provenienza del dato deve rimanere esplicita.

## Cosa è verificato

| Evidenza | Esito |
| --- | --- |
| Suite completa 0.3.8 sul Mac | **299/299 superati**, 0 falliti, annullati, saltati o todo |
| Durata e chiusura | 49348,970839 ms; ritorno normale al prompt del Terminale |
| Composizione della suite | 252 test unitari/API e 47 test DOM con jsdom |
| Scenari numerici della libreria | 957 casi verificati all’interno di due test, già inclusi nei conteggi sopra |
| Test sul blocco e sui tempi | Scansioni senza riscritture CSS superflue, chiusura delle finestre simulate, invio con frame ritardati |
| Prova visiva precedente | Ripristino delle icone confermato sulla 0.3.6 |
| Suite completa 0.3.10 in preparazione | **313/313 superati**: 264 unitari/API e 49 DOM, Linux x64, Node 24.22.3 |
| Prova con due schede 0.3.8 | Intermittente: 12 → 14 soltanto dopo navigazione; una ripetizione è riuscita |
| Prova manuale completa su Chrome 0.3.10 | **Da completare** |

Il risultato automatico arriva dal Terminale dell’utente. I test DOM usano pagine sintetiche e geometria simulata; la prova su ChatGPT installato rimane una verifica distinta. I test numerici controllano l’integrazione con la libreria, non misurano i consumi dei server di ChatGPT.

## Checklist manuale

Per ogni caso annotare versione, risultato e un’eventuale anomalia riproducibile. La colonna Esito viene compilata durante la prova.

| ID | Prova | Risultato atteso | Esito |
| --- | --- | --- | --- |
| M1 | Nuova chat, invio con Invio | Una coppia di indicatori sotto la risposta; modello e origine leggibili; un nuovo record | Modello letto; fonte durante la generazione |
| M2 | Seconda domanda con il pulsante di invio | Nuova risposta associata al proprio invio; nessun doppio conteggio | Fonte acquisita all’invio confermata sulla 0.3.8 |
| M3 | Aprire fulmine e goccia; chiudere con Esc | Dettagli energetici e idrici distinti, apertura e chiusura corrette | Verificato sulla 0.3.8 |
| M4 | Ricaricare e riaprire la stessa chat | Indicatori ripristinati; record e totali non aumentano per la sola apertura | Verificato: 8 → 8 e totali visualizzati invariati |
| M5 | Risposta lunga e scroll | Gli indicatori seguono la rappresentazione visibile; una sola coppia nella stessa barra | Consultazione confermata: conteggio 11 → 11 |
| M6 | Cambiare modello fra due invii, se disponibile | Ogni risposta conserva la selezione osservata per il proprio invio | Da provare; N/A se manca un secondo modello |
| M7 | Aprire un’altra chat e usare Indietro/Avanti | Il selettore corrente non viene attribuito retroattivamente a risposte storiche ignote | Apertura di chat esistenti verificata; Indietro/Avanti da provare |
| M8 | Usare due schede e inviare una domanda in ciascuna | Entrambi i record compaiono una volta, senza perdita di scritture | Intermittente sulla 0.3.8; ripetere sulla 0.3.10 |
| M9 | Filtri del popup ed Esporta CSV | Conteggi coerenti; modello osservato, profilo, metodo e riferimenti restano distinguibili | Da provare |
| M10 | Dopo l’esportazione, Azzera; poi un nuovo invio | Lo storico si svuota e non riappare; il nuovo invio può essere registrato | Da provare |

Per un modello assente dal catalogo, il risultato previsto è una stima dichiarata di riferimento, con ≈. Per una risposta storica senza origine acquisita, il modello può restare non identificato. Questi casi vanno distinti da un errore di lettura di un nuovo invio.

## Capire il software prima della presentazione

Usare docs/ARCHITETTURA.md e seguire una singola risposta attraverso questi passaggi:

| Domanda da saper spiegare | Dove guardare |
| --- | --- |
| Chi avvia l’estensione e con quali permessi? | manifest.json e src/diagnostics/bootstrap.js |
| Come troviamo domanda, risposta e barra visibile? | src/adapters/chatgpt.js |
| Come colleghiamo un invio alla risposta e capiamo quando è stabile? | src/content.js |
| Da dove arrivano token e numeri? | src/tokenizer/, src/estimator/, docs/METODOLOGIA.md |
| Come inseriamo le icone e i due dettagli? | src/ui/widget.js |
| Come evitiamo record duplicati o scritture perse? | src/storage/, popup/, docs/ARCHITETTURA.md |

I problemi software da raccontare con esempi concreti sono: copie virtualizzate della stessa risposta, associazione del modello durante i cambi di URL, isolamento e stabilità degli stili, scritture concorrenti e cancellazione, test asincroni sensibili ai tempi.

## Decisioni da mantenere chiare

- Il prodotto attuale si concentra su ChatGPT in Chrome.
- Il calcolo usa la libreria EcoLogits.js inclusa. PromptFit integra lettura della pagina, presentazione e registrazione locale delle stime.
- Il motore riceve i token del testo della risposta visibile. Prompt, cronologia, ragionamento nascosto e contenuti non testuali non sono quantificati dal numero principale.
- Modello osservato e profilo usato per il calcolo sono dati distinti. La scelta di un riferimento per un modello assente è una convenzione dichiarata, non una somiglianza energetica dimostrata.
- I numeri sono stime. I test di correttezza del software non dimostrano accuratezza fisica o un aumento della consapevolezza degli utenti.

Prima della consegna conviene chiudere le verifiche e chiarire questi limiti. Estendere piattaforme, riscrivere le formule o stimare il ragionamento nascosto sono possibili sviluppi successivi.

## Materiale per la consegna

Le guidelines del corso fornite indicano: codice come archivio o collegamento al repository, report di circa una pagina e materiale pertinente se presente. Scadenza indicata: **venerdì 27 novembre 2026, ore 23:59**. La presentazione deve durare circa 10 minuti; le slide sono facoltative. Lo slot assegnato al gruppo va ancora annotato.

È pronta una **bozza da rivedere** in docs/BOZZA-REPORT.md. Il report mette al centro scopo, contesto e problemi tecnici affrontati. Istruzioni d’installazione e spiegazione dei singoli moduli rimangono nella documentazione separata.

Ordine proposto per il lavoro rimanente:

1. Completare M1–M10 e correggere soltanto problemi riproducibili emersi dalle prove.
2. Fare insieme il percorso del codice e verificare che entrambi sappiamo spiegare le decisioni principali.
3. Rivedere la bozza del report con i risultati reali, completare il cognome di Giulia e la ripartizione del lavoro se richiesta.
4. Preparare una demo di circa 10 minuti: bisogno dell’utente, uso dell’estensione, due problemi tecnici, evidenze e limiti.
5. Verificare lo ZIP finale, istruzioni, fonti e licenze; effettuare l’upload su Blackboard entro la scadenza.

La consegna su Blackboard resta un’attività del gruppo, dopo la verifica del pacchetto finale.
