# Esperimenti della 0.1.x

Documento storico, fuori dalla modalità principale. Le ipotesi e i confronti riportati non costituiscono una calibrazione o una validazione del consumo reale di ChatGPT.

# PromptFit — metodologia di stima (v0.1)

Questo documento spiega come l'estensione passa da "ciò che si vede nella pagina" a "Wh, g CO₂e, mL d'acqua". Ogni numero usato nel codice sta in `src/estimator/params.js`, con la sua fonte oppure marcato come assunzione.

## 1. Il problema

Per i modelli chiusi (ChatGPT, Claude) non sappiamo né quanti parametri hanno, né su quali GPU girano, né quanti utenti servono insieme. L'unica misura pubblicata da chi gestisce un servizio è quella di Google per Gemini (mediana 0,24 Wh per prompt di testo). Per OpenAI ci sono una dichiarazione (0,34 Wh, Altman) e stime esterne (Epoch AI ~0,3 Wh; Jegham et al. 0,42 Wh per GPT-4o), tutte relative a modelli che ChatGPT non usa più.

**Scelta di progetto:** non mostriamo un numero singolo, ma un **intervallo** (5°–95° percentile), ottenuto propagando l'incertezza di ogni input con un Monte Carlo.

## 2. Il modello

Base: **EcoLogits 0.11.3** (open source, MPL-2.0), riscritto in JavaScript. Il port è verificato contro la libreria Python originale (`test/estimator.test.js`: differenza relativa < 1e-9 su 5 casi, valori generati da `tools/gen_ecologits_reference.py`).

Per un'inferenza con `n` token generati, `P` parametri attivi e batch `B`:

```
energia GPU per token   e(P,B) = α·exp(β·B)·P + γ                      [Wh, per GPU]
GPU necessarie          N = 2^ceil(log2(ceil(1,2 · P_tot · bit/8 / memoria_GPU)))
latenza                 t = n / token_al_secondo
energia server (no GPU) E_srv = t/3600 · 1,2 kW · N/8 · 1/B
energia IT              E_IT = E_srv + N · n · e(P,B)
energia totale          E = PUE · E_IT
CO₂e                    E · intensità_rete  +  quota di fabbricazione dell'hardware
acqua in loco           E_IT · WUE_datacenter
acqua totale            E_IT · (WUE_datacenter + PUE · WUE_produzione_elettricità)
```

### Estensioni di PromptFit rispetto a EcoLogits

| Cosa | EcoLogits | PromptFit | Perché |
|---|---|---|---|
| Token in input (cronologia, system prompt) | ignorati | `n_eq = n_out + r · n_in · (1 − quota_cache)` | a ogni messaggio il modello rilegge tutta la chat |
| Token di ragionamento nascosti | non distinti | `secondi_di_ragionamento × token/s`, oppure moltiplicatore 1–15× | i modelli "thinking" generano molti token invisibili |
| Velocità | regressione (~10 token/s) | **misurata dal browser** durante lo streaming, altrimenti intervallo per modello | la regressione sovrastima la latenza e quindi l'energia del server |
| Batch, bit, memoria GPU | fissi (64, 16 bit, 80 GB) | campionati (32–128; 8/16 bit; 80/141/192 GB) | in produzione variano e cambiano il risultato di 2–4× |
| Intensità della rete | USA 0,384 | uniforme 0,30–0,46 kg/kWh | la regione del data center è ignota |

## 3. Parametri incerti (le assunzioni)

| Parametro | Distribuzione | Come restringerlo |
|---|---|---|
| `prefillToDecodeEnergyRatio` (r) | log-uniforme 0,02–0,2 | **notebook di calibrazione, sezione 6** |
| `cachedInputFraction` | uniforme 0–0,8 | non osservabile dal browser |
| `batchSize` | uniforme 32–128 | il notebook mostra quanto pesa (sezione 5) |
| `quantBits`, `gpuMemoryGB` | {8,16}, {80,141,192} | letteratura sul serving in produzione |
| `hiddenPromptTokens` | uniforme 500–3000 | provare a stimare il system prompt dalla differenza tra token fatturati e visibili, usando l'API |
| `hiddenToVisibleRatio` | log-uniforme 1–15 | usato solo se l'interfaccia non mostra la durata del ragionamento |
| parametri dei modelli OpenAI | intervalli EcoLogits (`models.js`) | non pubblici |

## 4. Risultati di esempio (v0.1, 500 token di risposta, prompt di 30 token)

| Scenario (500 token di risposta) | Energia Wh p50 (p5–p95) | CO₂e g p50 | Acqua in loco mL p50 | Acqua totale mL p50 |
|---|---|---|---|---|
| GPT-4o (riferimento storico) | 0,44 (0,19–1,1) | 0,18 | 0,21 | 1,6 |
| GPT-5.6 Luna | 0,16 (0,073–0,38) | 0,063 | 0,076 | 0,58 |
| GPT-5.5 | 1,4 (0,55–3,7) | 0,54 | 0,65 | 4,9 |
| GPT-5.5, cronologia di 20.000 token | 3,2 (0,99–11) | 1,2 | 1,5 | 11 |
| GPT-5.5, "Ragionato per 30s" | 6,7 (2,6–19) | 2,6 | 3,2 | 24 |
| Modello sconosciuto (routing) | 1,1 (0,41–3,3) | 0,45 | 0,54 | 4,1 |

**Controllo con i valori di riferimento** (`test/estimator.test.js`): per GPT-4o l'intervallo 0,19–1,1 Wh contiene 0,30 (Epoch AI), 0,34 (Altman) e 0,42 Wh (Jegham et al.). L'acqua in loco (0,21 mL) è nello stesso ordine di grandezza del dato Google (0,26 mL).

## 5. Una prima scoperta da riportare

Con le impostazioni predefinite di EcoLogits (batch 64, 16 bit, GPU da 80 GB, latenza da regressione), GPT-4o con 500 token dà **0,72–1,2 Wh**: 2–4 volte i valori pubblicati. Le cause principali sono due:

1. **numero di GPU:** a 16 bit su schede da 80 GB servono 16 GPU, in FP8 su H200 ne bastano 4;
2. **latenza:** la regressione implica ~10 token/s, mentre i servizi reali ne generano 50–100, e l'energia del "server" scala con il tempo.

Trattando questi due aspetti come incerti, e misurando la velocità dal browser, il valore centrale scende a ~0,44 Wh. È coerente con l'osservazione di Microsoft Research che le stime fatte fuori dalla produzione sovrastimano l'energia di 4–20×.

## 6. Cosa NON stimiamo (dichiararlo nel report)

* immagini generate, file caricati, ricerca web, strumenti (code interpreter);
* addestramento del modello (solo inferenza);
* rete e dispositivo dell'utente;
* emissioni market-based (certificati di energia rinnovabile): usiamo la rete fisica (location-based).

## Fonti

* EcoLogits — Rincé & Banse, JOSS 2025; codice e dati: https://ecologits.ai (v0.11.3)
* Google — *Measuring the environmental impact of delivering AI at Google Scale*, arXiv, ago 2025
* Epoch AI — *How much energy does ChatGPT use?*, feb 2025
* Jegham et al. — *How Hungry is AI?*, arXiv:2505.09598
* Oviedo et al. — *Energy Use of AI Inference: Efficiency Pathways and Test-Time Compute*, Microsoft Research
* Chung et al. — *Where Do the Joules Go?* (ML.ENERGY), arXiv:2601.22076
