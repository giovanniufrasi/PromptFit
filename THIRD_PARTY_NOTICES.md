# Fonti e licenze

## EcoLogits.js

Codice del pacchetto @ecologits/ecologits.js, versione dichiarata 3.0.0, dallo ZIP ecologits.js-main.zip fornito dall'utente. SHA256 dell'archivio:
32c8b7f18101e4e74914b87ffff141a3588864e1e93b55e40f3802fc8fe414df

Repository indicato dal pacchetto: https://github.com/mlco2/ecologits.js
Licenza originale: MPL-2.0, inclusa integralmente in vendor/ecologits.js-3.0.0/LICENSE.

I sorgenti sono conservati invariati. Il bundle vendor/ecologits-3.0.0.js rimuove soltanto i tipi e collega i moduli; gli hash e la ricetta di generazione sono inclusi. Si usa il codice di quell'archivio, non un tarball scaricato dal registry npm. Non si afferma che PromptFit sia un prodotto ufficiale EcoLogits.

Il manifest del pacchetto dichiara un riferimento Python EcoLogits 0.11.2, commit c739e8d61f6a12a85864adb698ab85623fe70f3c. I vettori numerici ricevuti vengono riprodotti dai test di PromptFit. Non sono stati rigenerati con Python.

Le formule e i dati derivano da EcoLogits, mantenuto da CodeCarbon:
https://github.com/mlco2/ecologits
https://ecologits.ai/latest/methodology/llm_inference/

La scelta del riferimento per un modello assente e il punto medio visualizzato sono decisioni dell'integrazione PromptFit, documentate in docs/METODOLOGIA.md.

## Codice storico

Il port locale della 0.2.0 e gli esperimenti della 0.1.x restano nel progetto per riproducibilità, esclusi dal manifest. Le loro fixture erano etichettate EcoLogits 0.11.3; tale etichetta storica non è il riferimento della nuova libreria e non indica una verifica fisica di ChatGPT.

## js-tiktoken

Il tokenizer vendor/tiktoken-o200k.js deriva da js-tiktoken:
https://github.com/dqbd/tiktoken
Licenza MIT. Gli avvisi del bundle generato sono mantenuti.

## Strumenti di sviluppo

jsdom ed esbuild sono dichiarati nel package-lock.json per test e generazione del tokenizer. Non vengono caricati come script remoti dentro ChatGPT.
