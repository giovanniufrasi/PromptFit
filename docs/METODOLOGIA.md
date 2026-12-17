# Metodo della 0.3.0

## Origine e responsabilità

PromptFit usa il codice di @ecologits/ecologits.js contenuto nello ZIP fornito dall'utente. Il pacchetto si identifica come versione 3.0.0; il manifest del suo contratto dichiara EcoLogits Python 0.11.2, commit c739e8d61f6a12a85864adb698ab85623fe70f3c.

SHA256 dello ZIP ricevuto:
32c8b7f18101e4e74914b87ffff141a3588864e1e93b55e40f3802fc8fe414df

I sorgenti originali sono conservati in vendor/ecologits.js-3.0.0/. PROMPTFIT_SOURCE.json registra gli hash dei 67 file ricevuti. Lo script di build rifiuta modifiche a quei file, rimuove i tipi TypeScript e collega i 16 moduli in un bundle browser. Non modifica le equazioni.

Il modulo di adattamento di PromptFit chiama llmImpacts della libreria. Restano a nostro carico conteggio dei token, identificazione del modello, eventuale scelta di un riferimento, conversioni di unità e presentazione.

## Dati utilizzati

Il motore riceve provider openai, nome del profilo e numero di token dell'output visibile. La latenza effettiva della richiesta non viene misurata: requestLatency è impostata a Infinity per non imporre un limite inventato. EcoLogits usa TPS e TTFT del proprio catalogo quando presenti e altrimenti la sua regressione.

Prompt, cronologia e ragionamento interno non vengono passati al motore come token. Il TTFT è quello del profilo, non una misura del prefill della specifica domanda. Non si introducono moltiplicatori per token nascosti, cache o system prompt.

Questo metodo non misura il consumo reale dell'intera conversazione e non quantifica immagini, file o strumenti.

## Profili dal catalogo e riferimenti

Il catalogo è quello compilato nel pacchetto, letto attraverso la sua API. Contiene già gpt-6.1-sol; non è necessario sostituirlo con un modello precedente.

Per un modello trovato esattamente, o normalizzato soltanto togliendo il suffisso di modalità Thinking/Instant, si usa il suo profilo. La modalità resta nei metadati, senza moltiplicatori energetici aggiunti.

Per un modello assente:
1. si identifica, se presente, il suffisso nominale Sol, Terra, Luna, Astra, mini, nano o Pro;
2. fra le voci GPT di quella famiglia si sceglie il numero di versione più alto;
3. in assenza di una famiglia adatta si usa GPT-6.1 Sol, riferimento predefinito.

Esempi di comportamento:

| Modello letto | Profilo usato | Tipo |
| --- | --- | --- |
| GPT-6.1 Sol | GPT-6.1 Sol | Da catalogo |
| GPT-6.1 Sol Thinking | GPT-6.1 Sol | Da catalogo, modalità separata |
| GPT-99 Sol, esempio fittizio | GPT-6.1 Sol | Riferimento nominale |
| GPT-99 Terra, esempio fittizio | GPT-5.6 Terra | Riferimento nominale |
| Modello non identificato | GPT-6.1 Sol | Riferimento predefinito |

Questa è una regola di sostituzione trasparente, non una misura della somiglianza fisica fra modelli. Non vengono cambiati i parametri del modello scelto per simulare un modello nuovo. L'identità osservata rimane invariata e separata dal riferimento.

## Risultati e intervalli

Energia: uscita energy della libreria, da kWh a Wh.
CO2e: uscita gwp della libreria, da kgCO2eq a g; include uso e quota hardware.
Acqua totale: uscita wcf della libreria, da L a mL.

La sola acqua in loco viene scorporata dagli stessi fattori del provider:
acqua_in_loco = energia / PUE * WUE_datacenter.
Si usano le operazioni su intervalli e la configurazione del provider esportate dalla libreria.

Gli estremi min/max sono quelli restituiti da EcoLogits dopo le conversioni. Per mostrare un numero compatto si usa il punto medio dell'intervallo, registrato come central. Non è una mediana. L'intervallo non è una garanzia che il consumo reale della specifica richiesta ricada entro quegli estremi.

Le avvertenze della libreria vengono conservate. Per i modelli proprietari il catalogo segnala architettura non pubblicata e possibili limiti per modelli multimodali. La presenza nel catalogo non equivale a una misura certificata di OpenAI.

## Persistenza e interpretazione

Metodo: ecologits-js-3.0.0-output-reference-1, versione dell'adattamento 1.0.0.
Ambito degli input: visible-output-count.

Ogni record distingue:
- modelSlug/modelLabel/modelSource: identità letta o acquisita all'invio;
- profileModel/profileLabel: profilo realmente usato dal motore;
- estimateKind: catalog, reference oppure unavailable;
- referenceRule/referenceReason: motivo della sostituzione;
- versione del riferimento e hash dell'archivio del codice.

Per lo storico ignoto il profilo di riferimento non diventa un'identità confermata. I totali del metodo corrente comprendono riferimenti e stime da catalogo, ma il riepilogo indica quanti riferimenti sono inclusi. I metodi precedenti restano separati.

## Verifica

Il bundle è stato confrontato con tutti i 596 casi estimator e 361 casi high-level inclusi nel pacchetto, con tolleranza relativa 1e-12, seguendo la serializzazione originale. Non è stata rieseguita la libreria Python: il confronto usa i vettori ricevuti, con la provenienza dichiarata dal loro manifest.

Sono inoltre testati riferimenti, unità, dati mancanti, separazione fra identità e profilo, CSV e conservazione delle avvertenze. Questi controlli verificano l'integrazione software, non l'accuratezza fisica di una richiesta ChatGPT.

Fonti del pacchetto: README.md, docs/parity.md, spec/manifest.json e spec/data/ nel repository vendorizzato. La licenza originale MPL-2.0 è inclusa.
