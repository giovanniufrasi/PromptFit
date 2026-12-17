# Archivio 0.2.0

Documento storico. Nella 0.2.0 il catalogo locale era limitato a otto profili: gli N/D per Sol 6.1 riflettevano quel limite. Lo ZIP upstream ricevuto successivamente contiene già gpt-6.1-sol; la 0.3.0 usa il codice e il catalogo completi del pacchetto.



---

# PromptFit 0.2.0

Estensione per Chrome che mostra energia e acqua stimate nella barra sotto una risposta testuale di ChatGPT. Cliccando sul fulmine o sulla goccia si aprono pannelli distinti. Il popup contiene totali locali e un'esportazione CSV.

È un prototipo per il progetto di Software Engineering. I valori sono stime per l'output testuale visibile, non misure della singola richiesta sui server di OpenAI.

## Cosa cambia rispetto alla 0.1.9

- La modalità principale usa il nucleo locale derivato da EcoLogits con configurazione fissa. Le estensioni sperimentali di PromptFit sono conservate in file separati e non vengono caricate dal manifest.
- Non si aggiungono token ipotizzati per ragionamento, system prompt, input o cache.
- Per un modello senza profilo verificato compare N/D, con spiegazione nei dettagli. Il nome può essere riconosciuto anche se il profilo di calcolo manca.
- Gli intervalli indicano scenari dei parametri del profilo; non sono percentili o intervalli di confidenza del consumo reale.
- Un service worker coordina tutte le operazioni sui record. Le scritture delle diverse schede vengono serializzate; una richiesta obsoleta dopo Azzera viene rifiutata.
- I totali comprendono solo il metodo corrente. I record precedenti sono conservati ed esportabili, senza essere sommati ai nuovi.
- Identificativi uguali di conversazioni o metodi diversi non si sovrascrivono.

Il pacchetto ufficiale EcoLogits.js non è installato: il download npm è bloccato nell'ambiente di preparazione. Questa versione usa un port locale esplicitamente dichiarato. La prova della libreria ufficiale rimane aperta; vedere docs/DECISIONI.md.

## Profili inclusi

GPT-4o, GPT-4o mini, GPT-5.4, GPT-5.5, GPT-5.5 Pro, GPT-5.6 Sol, GPT-5.6 Terra e GPT-5.6 Luna.

È un sottoinsieme verificato del catalogo pubblico EcoLogits, congelato il 22 novembre 2026; non è l'intero catalogo di una release della libreria. Gli alias con data sono ammessi soltanto se elencati esplicitamente nel codice. GPT-6.1 Sol non ha un profilo confermato in questo pacchetto e mostra N/D.

«Profilo documentato» significa che EcoLogits pubblica quei parametri di stima. L'architettura reale dei modelli proprietari non è pubblicata da OpenAI.

## Installazione e aggiornamento su Chrome

1. Estrarre lo ZIP.
2. Aprire chrome://extensions e attivare Modalità sviluppatore.
3. Selezionare Carica estensione non pacchettizzata e scegliere la cartella promptfit, quella con manifest.json. In alternativa sostituire i file nella cartella già caricata e premere Ricarica.
4. Tenere attiva una sola copia dell'estensione.
5. Ricaricare tutte le schede ChatGPT già aperte: su Mac premere Cmd+R. Ricaricare l'estensione e ricaricare la pagina sono due operazioni distinte.
6. Aprire il popup e verificare v0.2.0, poi inviare una nuova domanda.

Un messaggio già presente nella pagina può ricevere un indicatore ma non viene importato automaticamente nei totali delle nuove risposte. Il selettore corrente non viene attribuito allo storico. Le associazioni già registrate vengono ripristinate quando hanno una provenienza esplicita.

I vecchi errori nell'elenco di Chrome non vengono cancellati dall'aggiornamento. Per la prova usare Cancella tutto nella pagina Errori e controllare se ne compaiono di nuovi.

## Demo e verifica manuale

Aprire demo/index.html per vedere una conversazione sintetica con profili supportati.
Aprire demo/verifica.html per eseguire 16 controlli locali dell'interfaccia, inclusi modello non supportato, due layout della pagina e separazione dei pannelli.

Queste pagine non sono una prova della compatibilità con il DOM reale del proprio account. La demo usa memoria temporanea e non il service worker di Chrome.

Su ChatGPT verificare: una coppia di icone per risposta, nessun record parziale durante lo streaming, modello conservato dopo cambio del selettore, N/D spiegato, totali senza duplicati, due schede e cancellazione.

## Test e creazione dello ZIP

Node.js 24.22.3 è la versione usata per i test di preparazione.

- npm run test:unit esegue i test unitari e i contratti delle API senza dipendenze esterne.
- npm ci seguito da npm test esegue la suite completa, includendo jsdom.
- npm run build:zip crea uno ZIP completo e riproducibile nella cartella output accanto al progetto.

In questa preparazione: 171 test eseguiti e superati; 32 test DOM richiedono jsdom e non sono stati eseguiti. Chromium non può avviarsi nell'ambiente, quindi la verifica visuale e quella dell'estensione installata restano da fare. Vedere docs/VERIFICHE.md.

## Come orientarsi

- docs/ARCHITETTURA.md spiega il percorso dal testo della pagina al numero e ai record.
- docs/METODOLOGIA.md documenta formule, profili, unità, ambito e limiti.
- docs/DECISIONI.md raccoglie le scelte e il punto aperto sulla libreria ufficiale.
- docs/VERIFICHE.md distingue test eseguiti e controlli ancora necessari.
- docs/ESPERIMENTI-STORICI.md e i file experimental-* conservano il lavoro precedente; non governano i numeri principali.
- docs/ARCHIVIO-019.md conserva le note delle versioni precedenti.

Il notebook è uno strumento sperimentale e non documenta una calibrazione eseguita. Non è necessario per utilizzare l'estensione.

Fonti e attribuzioni sono in THIRD_PARTY_NOTICES.md. Il testo delle conversazioni viene letto in memoria per il conteggio; non viene salvato nei record, inviato a un server o incluso nel CSV.


---

# Metodo principale della 0.2.0

## Ambito

La stima usa soltanto i token del testo visibile della risposta. Prompt, cronologia, istruzioni interne, ragionamento nascosto, immagini, file, strumenti e ricerca web non vengono quantificati dal motore principale. I token di input possono essere contati per informazione ma non modificano il risultato.

Una stima parziale dell'output non va presentata come il consumo completo della richiesta ChatGPT.

## Implementazione e riferimento

L'identificativo del metodo è ecologits-local-baseline-1, versione 1.0.0. È un'implementazione locale di PromptFit derivata dal nucleo EcoLogits, non una chiamata al pacchetto ufficiale.

Il download del pacchetto npm ufficiale è stato rifiutato con HTTP 403 nell'ambiente di preparazione. Nessuna conversazione è stata inviata a servizi di calcolo esterni.

Il nucleo viene confrontato con cinque casi già presenti nel progetto, le cui fixture sono etichettate EcoLogits 0.11.3. Questa etichetta proviene dall'importazione precedente; i valori non sono stati rigenerati con la libreria Python in questa preparazione. Il repository ufficiale JavaScript consultato documenta un riferimento Python 0.11.2: non viene dichiarata una parità completa con quel pacchetto.

Le equazioni generali e i coefficienti sono consultabili nella metodologia ufficiale:
https://ecologits.ai/latest/methodology/llm_inference/

## Formule e unità

Si mantiene il nucleo deterministico nel modulo ecologits-core.js.

Per n token di output, P parametri attivi in miliardi e batch B:
- energia GPU per token: e = alpha * exp(beta * B) * P + gamma, in Wh per GPU;
- memoria del modello: 1,2 * parametri_totali * bit / 8, in GB;
- numero GPU: arrotondamento del rapporto memoria/memoria_GPU alla potenza di due superiore;
- latenza: n * (a * P + b * B + c), in secondi;
- energia server senza GPU: latenza / 3600 * potenza_server * (GPU / GPU_installate) / B, in kWh;
- energia IT: energia_server + GPU * n * e / 1000;
- energia totale della stima: PUE * energia_IT.

Il risultato dell'energia viene convertito da kWh a Wh. Per acqua in loco si usa energia_IT * WUE_datacenter, convertendo L in mL. Il totale idrico include il fattore per la produzione dell'elettricità. La CO2e include la fase d'uso e la quota hardware del nucleo.

Non si inserisce la velocità di streaming osservata nel browser: non è automaticamente una misura del tempo di calcolo del server. La baseline mantiene la regressione di latenza del nucleo locale.

## Configurazione e scenari

Sono fissi batch 64, quantizzazione 16 bit, memoria GPU 80 GB, PUE 1,2, WUE in loco 0,569 L/kWh, intensità elettrica 0,3844 kgCO2e/kWh e WUE dell'elettricità 3,1321 L/kWh. Sono condizioni di riferimento; la collocazione reale della richiesta non viene osservata.

Il catalogo proviene dal sottoinsieme verificato del file pubblico:
https://github.com/mlco2/ecologits/blob/main/ecologits/data/models.json

Snapshot del 22 novembre 2026, conservato in test/fixtures/reviewed-models.json. Sono inclusi:

| Modello | Parametri attivi, miliardi | Parametri totali, miliardi |
| --- | --- | --- |
| GPT-4o | 44-132 | 440 |
| GPT-4o mini | 8-28 | Modello denso: uguali agli attivi |
| GPT-5.4 | 45-150 | 450 |
| GPT-5.5 | 90-300 | 900 |
| GPT-5.5 Pro | 540-1800 | 5400 |
| GPT-5.6 Sol | 90-300 | 900 |
| GPT-5.6 Terra | 45-150 | 450 |
| GPT-5.6 Luna | 18-60 | 180 |

Per ciascun profilo si esegue il nucleo all'estremo inferiore, al punto medio e all'estremo superiore dei parametri attivi. I campi sono min, central e max. Sono scenari condizionati alle altre ipotesi fisse, non una distribuzione statistica del consumo reale. Il valore centrale non viene chiamato mediana.

Il nome selezionato può essere riconosciuto senza che esista un profilo. Un nome non supportato non viene associato a una fascia «frontier», «mini» o «Pro» per analogia. Il risultato è unavailable e le metriche sono null, mai zero. Questa versione non applica automaticamente un altro modello come riferimento.

## Dati salvati e compatibilità

Ogni record conserva metodo, versione, ambito, stato e motivo dell'eventuale indisponibilità. I risultati correnti usano oggetti con min/central/max; i record precedenti mantengono le loro triple di percentili. Il CSV ha colonne distinte per i due formati.

Il popup somma soltanto i valori centrali dei record disponibili del metodo corrente. I vecchi record restano esportabili e sono segnalati come esclusi. Un aggiornamento futuro che cambi formule, catalogo o ipotesi deve aggiornare l'identificativo del metodo o introdurre una migrazione esplicita.

## Cosa dimostrano i test

Verificano corrispondenza con le fixture incluse, determinismo, unità e comportamento del software. Non verificano l'energia realmente consumata da OpenAI. La provenienza delle architetture è quella di EcoLogits, che le marca come non pubblicate dal provider.

Le precedenti ipotesi Monte Carlo e di ragionamento sono conservate in ESPERIMENTI-STORICI.md e nei moduli experimental-*. Non vengono caricate dal manifest.


---

# Decisioni della 0.2.0

Data: 22 novembre 2026. Questa release attua una parte del piano di lavoro, non dichiara conclusa la verifica sul sito reale.

## 1. Metodo esistente e contributo di integrazione

Il valore del progetto è l'integrazione con ChatGPT, l'affidabilità dei dati e la spiegazione delle stime. Il lavoro non viene presentato come un nuovo modello fisico dell'energia.

La prima scelta da provare era @ecologits/ecologits.js. Il tentativo npm di leggere il pacchetto ha ricevuto HTTP 403; anche l'accesso diretto al registry ha ricevuto 403. Non è stato possibile acquisire/installare il pacchetto o eseguirne la prova di integrazione.

È stata applicata l'alternativa prevista nel piano: consolidare il port locale e dichiararlo come tale. Non abbiamo trasferito il calcolo al pacchetto ufficiale. I dati della chat non vengono inviati a un'API remota.

Punto aperto: acquisire una versione effettiva del pacchetto, esaminarne dati e interfaccia, confrontare risultati equivalenti e verificare il bundle nel browser. Il repository JavaScript consultato dichiara un riferimento Python 0.11.2, diverso dall'etichetta 0.11.3 delle fixture preesistenti: la provenienza va verificata prima di sostituire il motore.

Fonti: https://github.com/mlco2/ecologits.js e https://github.com/mlco2/ecologits.js/blob/main/docs/parity.md

## 2. Ridurre le ipotesi della modalità principale

Le correzioni per input e ragionamento nascosto non sono sufficientemente verificate per costituire il risultato principale. Vengono conservate in moduli sperimentali separati. La baseline considera soltanto output visibile e una configurazione dichiarata.

Gli estremi e il punto medio dei parametri diventano scenari min/central/max. Chiamarli percentili sarebbe scorretto.

## 3. Profili verificati e N/D

Sono stati verificati otto profili nel catalogo pubblico di EcoLogits. Il sottoinsieme è congelato nei file del progetto, con fonte e data di revisione. Non si assegnano profili generici ai nuovi nomi.

N/D è il comportamento predefinito. La possibilità di uno scenario di riferimento facoltativo è stata discussa ma non è stata implementata: non è stata ricevuta una scelta esplicita su quel comportamento. In particolare GPT-6.1 Sol non viene equiparato a GPT-5.6 Sol.

## 4. Provenienza dei risultati e totali

Cambiare metodo cambia il significato dei numeri. Ogni record ora lo dichiara. I record storici sono conservati ed esportati con colonne proprie; il popup non li somma ai valori della baseline.

Non si tratta di una calibrazione dei dati vecchi. Non vengono ricalcolati silenziosamente i consumi del passato.

## 5. Un solo writer e cancellazione ordinata

Tutte le schede e il popup usano il service worker come writer. La coda serializza le operazioni; un contatore persistente rifiuta messaggi obsoleti dopo Azzera. La stessa risposta aggiorna un record identificato da metodo, conversazione e ID.

Questa scelta affronta un problema specifico di concorrenza senza introdurre un servizio remoto.

## 6. Verifiche e prossimi passi

La suite senza dipendenze è passata. I test DOM e la prova del browser reale non sono stati eseguiti in questa preparazione, come dettagliato in VERIFICHE.md.

Restano da chiudere: integrazione ufficiale quando il pacchetto sarà disponibile, suite completa con jsdom, prova installata su Chrome/ChatGPT, verifica di usabilità e materiale finale per il corso. Prima della consegna è necessaria una prova con entrambi i componenti del gruppo.

