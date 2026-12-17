"""Genera notebook/calibrazione_promptfit.ipynb.

Il notebook è scritto qui come lista di celle per poterlo versionare e rigenerare
(il JSON di un .ipynb è scomodo da modificare a mano e da revisionare con git).
Uso:  python -I tools/make_notebook.py
"""
import pathlib
import nbformat as nbf

md = nbf.v4.new_markdown_cell
code = nbf.v4.new_code_cell
cells = []

cells += [md(r"""# PromptFit — esperimento di calibrazione su GPU

**Obiettivo.** Il motore di stima dell'estensione usa la metodologia EcoLogits più alcune *assunzioni* (vedi `src/estimator/params.js`, voci con `assumption: true`). Questo notebook **misura** sul serio l'energia consumata da modelli open di dimensioni diverse, per:

1. ricavare l'energia per token generato (*decode*) in funzione del numero di parametri e confrontarla con la regressione di EcoLogits;
2. misurare il rapporto **prefill / decode** (quanto costa un token *letto* rispetto a uno *generato*): sostituisce l'assunzione `prefillToDecodeEnergyRatio`;
3. mostrare l'effetto del **batch size** (perché le stime "fatte in casa" con una richiesta alla volta sono molto più alte dei dati di produzione);
4. confrontare l'energia **per risposta** tra tipi di richiesta (domanda breve, scrittura, codice, ragionamento);
5. esportare `calibration.json` da riportare nell'estensione.

**Prima di iniziare (Colab):** *Runtime → Cambia tipo di runtime → GPU (T4)*. Senza GPU il notebook gira in modalità `DRY_RUN` con dati sintetici: serve solo a provare l'analisi, **i numeri non valgono**.

**Come si misura.** Leggiamo il contatore di energia della GPU tramite NVML (`nvmlDeviceGetTotalEnergyConsumption`, in millijoule). Misuriamo **solo la GPU**: CPU, RAM, rete e raffreddamento del data center sono esclusi (nel motore li aggiungono il termine "server" di EcoLogits e il PUE)."""),

code(r"""# Setup (su Colab torch, transformers e accelerate sono già installati)
import importlib, shutil, subprocess, sys
needed = ["pandas", "scipy", "matplotlib"]
if shutil.which("nvidia-smi"):            # pacchetti di misura solo se c'è una GPU NVIDIA
    needed += ["transformers", "accelerate", "pynvml"]
for pkg in needed:
    if importlib.util.find_spec(pkg) is None:
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", pkg], check=False)

import json, math, time, threading, datetime, random
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from scipy.optimize import curve_fit

try:
    import torch
    HAS_CUDA = torch.cuda.is_available()
except ImportError:
    torch, HAS_CUDA = None, False

DRY_RUN = not HAS_CUDA
print("GPU:", torch.cuda.get_device_name(0) if HAS_CUDA else "nessuna")
print("DRY_RUN =", DRY_RUN, "(dati sintetici: non usare questi numeri nel report!)" if DRY_RUN else "")"""),

md(r"""## 1. Configurazione

Modelli della stessa famiglia (Qwen2.5 Instruct) così che cambi soprattutto la dimensione. Su una T4 (16 GB) in float16 entrano comodamente fino a 3B; il 7B si attiva solo se la GPU ha almeno 24 GB. Il numero di parametri viene **contato dal modello caricato**, non scritto a mano."""),

code(r"""MODELS = [
    "Qwen/Qwen2.5-0.5B-Instruct",
    "Qwen/Qwen2.5-1.5B-Instruct",
    "Qwen/Qwen2.5-3B-Instruct",
]
if HAS_CUDA and torch.cuda.get_device_properties(0).total_memory / 1e9 >= 24:
    MODELS.append("Qwen/Qwen2.5-7B-Instruct")

BATCH_SIZES = [1, 8, 32]          # effetto del batch (in produzione si servono molti utenti insieme)
DECODE_TOKENS = 256               # token generati per sequenza nell'esperimento di decode
PREFILL_LENGTHS = [256, 1024, 2048]
PREFILL_BATCHES = [1, 8]
REPEATS = 3                       # ripetizioni per ogni configurazione (si usa la mediana)
IDLE_SECONDS = 10

PROMPTS_BY_CATEGORY = {
    "domanda breve": [
        "Qual è la capitale dell'Australia?",
        "Quanti giorni ha un anno bisestile?",
        "Chi ha scritto I promessi sposi?",
        "Converti 30 gradi Celsius in Fahrenheit.",
    ],
    "scrittura": [
        "Scrivi una mail cortese al professore per chiedere un ricevimento la prossima settimana.",
        "Scrivi un breve paragrafo che presenti un'app per ridurre lo spreco alimentare.",
        "Riassumi in un paragrafo i vantaggi e gli svantaggi del lavoro da remoto.",
        "Scrivi una breve descrizione per un evento universitario sull'intelligenza artificiale.",
    ],
    "codice": [
        "Scrivi una funzione Python che restituisca i numeri primi minori di n.",
        "Scrivi in C una funzione che inverta una stringa in place.",
        "Spiega e correggi: for i in range(10) print(i)",
        "Scrivi una query SQL che trovi i 5 clienti con la spesa totale più alta.",
    ],
    "ragionamento": [
        "Ragiona passo per passo: un treno parte alle 14:10 e viaggia a 90 km/h per 225 km. A che ora arriva?",
        "Ragiona passo per passo: dimostra che la somma di due numeri dispari è pari.",
        "Ragiona passo per passo: se 3 macchine fanno 3 pezzi in 3 minuti, quanto tempo servono a 100 macchine per 100 pezzi?",
        "Ragiona passo per passo: quanti modi ci sono di ordinare le lettere della parola ROMA?",
    ],
}"""),

md(r"""## 2. Misuratore di energia (NVML)

`EnergyMeter` legge il contatore cumulativo della GPU prima e dopo un blocco di codice. Se la GPU non espone il contatore, campiona la potenza ogni 50 ms e la integra nel tempo. Misuriamo anche la **potenza a riposo** della GPU, per poter riportare sia l'energia *lorda* sia quella *al netto del riposo*."""),

code(r"""class EnergyMeter:
    # Uso:  with EnergyMeter() as m: ...   →  m.joules, m.seconds
    def __init__(self):
        self.joules = self.seconds = None
        if DRY_RUN:
            return
        import pynvml
        pynvml.nvmlInit()
        self.nvml = pynvml
        self.h = pynvml.nvmlDeviceGetHandleByIndex(0)
        try:
            pynvml.nvmlDeviceGetTotalEnergyConsumption(self.h)
            self.mode = "counter"
        except pynvml.NVMLError:
            self.mode = "sampling"

    def _sample_loop(self):
        last = time.perf_counter()
        while not self._stop.is_set():
            time.sleep(0.05)
            now = time.perf_counter()
            watts = self.nvml.nvmlDeviceGetPowerUsage(self.h) / 1000
            self._j += watts * (now - last)
            last = now

    def __enter__(self):
        if DRY_RUN:
            self.t0 = time.perf_counter(); return self
        torch.cuda.synchronize()
        self.t0 = time.perf_counter()
        if self.mode == "counter":
            self.e0 = self.nvml.nvmlDeviceGetTotalEnergyConsumption(self.h)
        else:
            self._j, self._stop = 0.0, threading.Event()
            self._th = threading.Thread(target=self._sample_loop, daemon=True); self._th.start()
        return self

    def __exit__(self, *exc):
        if DRY_RUN:
            self.seconds = time.perf_counter() - self.t0; return False
        torch.cuda.synchronize()
        self.seconds = time.perf_counter() - self.t0
        if self.mode == "counter":
            self.joules = (self.nvml.nvmlDeviceGetTotalEnergyConsumption(self.h) - self.e0) / 1000
        else:
            self._stop.set(); self._th.join(); self.joules = self._j
        return False

def idle_power_watts(seconds=IDLE_SECONDS):
    if DRY_RUN:
        return 28.0
    torch.cuda.synchronize(); torch.cuda.empty_cache()
    with EnergyMeter() as m:
        time.sleep(seconds)
    return m.joules / m.seconds

IDLE_W = idle_power_watts()
print(f"Potenza GPU a riposo: {IDLE_W:.1f} W")"""),

md(r"""## 3. Funzioni di misura

* **decode**: prompt corto, generazione forzata a esattamente `DECODE_TOKENS` token (`min_new_tokens`), greedy. Energia per token = energia / (batch × token).
* **prefill**: prompt lungo `L` token e un solo token generato. Energia per token letto = energia / (batch × L).
* **risposta naturale**: il modello si ferma da solo (come in una chat vera); serve per confrontare le categorie di richiesta.

In `DRY_RUN` le stesse funzioni restituiscono numeri sintetici con la forma di EcoLogits più rumore."""),

code(r"""ECO_A, ECO_B, ECO_G = 1.1665273170451914e-06, -0.011205921025579175, 4.052928146734005e-05  # EcoLogits 0.11.3 (Wh/token per GPU)
rng = np.random.default_rng(0)

def _synthetic_wh_per_token(params_b, batch, prefill=False):
    # SOLO DRY_RUN: forma EcoLogits × fattore "GPU consumer" + rumore
    e = (ECO_A * math.exp(ECO_B * batch) * params_b + ECO_G) * 0.6 * (1 + 0.6 / batch)
    if prefill:
        e *= rng.uniform(0.03, 0.08)
    return e * rng.lognormal(0, 0.08)

def load_model(name):
    if DRY_RUN:
        size = float(name.split("-")[-2].rstrip("B"))
        return None, None, size
    from transformers import AutoModelForCausalLM, AutoTokenizer
    tok = AutoTokenizer.from_pretrained(name, padding_side="left")
    model = AutoModelForCausalLM.from_pretrained(name, torch_dtype=torch.float16, device_map="cuda")
    model.eval()
    params_b = sum(p.numel() for p in model.parameters()) / 1e9
    return model, tok, params_b

def chat_inputs(tok, prompts):
    texts = [tok.apply_chat_template([{"role": "user", "content": p}], tokenize=False, add_generation_prompt=True) for p in prompts]
    return tok(texts, return_tensors="pt", padding=True).to("cuda")

@torch.inference_mode() if torch else (lambda f: f)
def run_generate(model, tok, inputs, max_new, min_new=None):
    out = model.generate(**inputs, max_new_tokens=max_new, min_new_tokens=min_new, do_sample=False,
                         pad_token_id=tok.eos_token_id)
    return out[:, inputs["input_ids"].shape[1]:]

def measure_decode(model, tok, params_b, batch):
    if DRY_RUN:
        e = _synthetic_wh_per_token(params_b, batch)
        return dict(wh=e * batch * DECODE_TOKENS, seconds=DECODE_TOKENS / 40, tokens=batch * DECODE_TOKENS)
    prompts = [random.choice(PROMPTS_BY_CATEGORY["scrittura"]) for _ in range(batch)]
    inputs = chat_inputs(tok, prompts)
    with EnergyMeter() as m:
        run_generate(model, tok, inputs, DECODE_TOKENS, DECODE_TOKENS)
    return dict(wh=m.joules / 3600, seconds=m.seconds, tokens=batch * DECODE_TOKENS)

FILLER = ("La storia dell'informatica attraversa molte tappe, dalle macchine calcolatrici meccaniche "
          "ai moderni sistemi distribuiti, passando per i transistor e i circuiti integrati. ") * 400

def measure_prefill(model, tok, params_b, batch, length):
    if DRY_RUN:
        e = _synthetic_wh_per_token(params_b, batch, prefill=True)
        return dict(wh=e * batch * length, seconds=0.2, tokens=batch * length)
    ids = tok(FILLER, return_tensors="pt")["input_ids"][:, :length].repeat(batch, 1).to("cuda")
    inputs = {"input_ids": ids, "attention_mask": torch.ones_like(ids)}
    with EnergyMeter() as m:
        run_generate(model, tok, inputs, 1, 1)
    return dict(wh=m.joules / 3600, seconds=m.seconds, tokens=batch * length)

def measure_natural(model, tok, params_b, category, batch=8):
    prompts = (PROMPTS_BY_CATEGORY[category] * batch)[:batch]
    if DRY_RUN:
        n = {"domanda breve": 40, "scrittura": 250, "codice": 320, "ragionamento": 600}[category]
        out_tokens = rng.integers(int(n * 0.6), int(n * 1.4), size=batch)
        e = _synthetic_wh_per_token(params_b, batch)
        return dict(wh=float(e * out_tokens.sum()), seconds=float(out_tokens.max() / 40), out_tokens=out_tokens.tolist())
    inputs = chat_inputs(tok, prompts)
    with EnergyMeter() as m:
        gen = run_generate(model, tok, inputs, 1024)
    out_tokens = [(g != tok.pad_token_id).sum().item() for g in gen]
    return dict(wh=m.joules / 3600, seconds=m.seconds, out_tokens=out_tokens)"""),

md(r"""## 4. Esecuzione degli esperimenti

Per ogni modello: un giro di riscaldamento (il primo `generate` include compilazioni e allocazioni), poi decode, prefill e risposte naturali. Su una T4 l'intero ciclo con 3 modelli richiede circa 20–40 minuti. I risultati grezzi finiscono in `misure_promptfit.csv`."""),

code(r"""rows, natural_rows = [], []
gpu_name = torch.cuda.get_device_name(0) if HAS_CUDA else "DRY_RUN"

for name in MODELS:
    model, tok, params_b = load_model(name)
    print(f"\n== {name}: {params_b:.2f} B parametri")
    if not DRY_RUN:
        run_generate(model, tok, chat_inputs(tok, ["ciao"]), 16)  # riscaldamento

    for batch in BATCH_SIZES:
        for r in range(REPEATS):
            d = measure_decode(model, tok, params_b, batch)
            rows.append(dict(model=name, params_b=params_b, phase="decode", batch=batch, length=DECODE_TOKENS, rep=r, **d))
        print(f"  decode  batch={batch:>3}: {np.median([x['wh']/x['tokens'] for x in rows if x['model']==name and x['phase']=='decode' and x['batch']==batch])*1e6:.2f} µWh/token")

    for batch in PREFILL_BATCHES:
        for L in PREFILL_LENGTHS:
            for r in range(REPEATS):
                d = measure_prefill(model, tok, params_b, batch, L)
                rows.append(dict(model=name, params_b=params_b, phase="prefill", batch=batch, length=L, rep=r, **d))

    for cat in PROMPTS_BY_CATEGORY:
        d = measure_natural(model, tok, params_b, cat)
        for t in d["out_tokens"]:
            natural_rows.append(dict(model=name, params_b=params_b, category=cat, out_tokens=t,
                                     wh_per_response=d["wh"] * t / max(1, sum(d["out_tokens"]))))

    if not DRY_RUN:
        del model; torch.cuda.empty_cache()

df = pd.DataFrame(rows)
df["wh_per_token"] = df["wh"] / df["tokens"]
df["wh_per_token_net"] = (df["wh"] - IDLE_W * df["seconds"] / 3600).clip(lower=0) / df["tokens"]
nat = pd.DataFrame(natural_rows)
df.to_csv("misure_promptfit.csv", index=False)
nat.to_csv("risposte_naturali_promptfit.csv", index=False)
df.groupby(["model", "phase", "batch"])["wh_per_token"].median().mul(1e6).round(3).rename("µWh/token").to_frame()"""),

md(r"""## 5. Analisi A — energia per token generato vs dimensione del modello

Grafico log-log: una linea per batch size. Poi adattiamo ai dati la **stessa forma funzionale di EcoLogits**, `e(P, B) = α·exp(β·B)·P + γ`, e confrontiamo i coefficienti. Attenzione: EcoLogits è stato stimato su GPU da data center (A100/H100); su una T4 ci aspettiamo valori diversi. Il confronto interessante è la **forma** (quanto pesano i parametri, quanto aiuta il batch), più dei valori assoluti.

⚠️ Con modelli tra 0,5 e 7B il termine costante γ pesa molto più di α·P, quindi α (l'effetto dei parametri) è difficile da stimare: il notebook avvisa se il fit non è affidabile."""),

code(r"""dec = df[df.phase == "decode"].groupby(["model", "params_b", "batch"], as_index=False)["wh_per_token"].median()

fig, ax = plt.subplots(figsize=(6.5, 4.2))
for b, g in dec.groupby("batch"):
    g = g.sort_values("params_b")
    ax.plot(g.params_b, g.wh_per_token * 1e6, marker="o", label=f"batch {b}")
ax.set_xscale("log"); ax.set_yscale("log")
ax.set_xlabel("parametri (miliardi)"); ax.set_ylabel("µWh per token generato (solo GPU)")
ax.set_title("Decode: energia per token" + ("  [DRY_RUN]" if DRY_RUN else ""))
ax.legend(); ax.grid(True, which="both", alpha=.3); plt.tight_layout(); plt.show()

def eco_form(X, a, b, g):
    P, B = X
    return a * np.exp(b * B) * P + g

# limiti fisici: α, γ ≥ 0 e β ≤ 0 (il batch non può far CRESCERE l'energia per token)
# il fit si fa in µWh: con valori ~1e-5 Wh l'ottimizzatore si fermerebbe subito (problema di scala)
(au, b, gu), cov = curve_fit(eco_form, (dec.params_b.values, dec.batch.values), dec.wh_per_token.values * 1e6,
                             p0=(ECO_A * 1e6, ECO_B, ECO_G * 1e6), bounds=([0, -0.2, 0], [1e3, 0, 1e4]), maxfev=20000)
a, g = au / 1e6, gu / 1e6
rel_err = np.sqrt(np.diag(cov)) / np.maximum(np.abs([au, b, gu]), 1e-30)
if rel_err[0] > 0.5 or rel_err[1] > 0.5:
    print("⚠️  α o β poco determinati (errore relativo > 50%): con modelli piccoli domina γ. "
          "Nel report usate soprattutto il confronto per batch e i valori di γ, non α.")
fit = dict(alpha=a, beta=b, gamma=g)
print("Fit sui nostri dati :", {k: f"{v:.3e}" for k, v in fit.items()})
print("EcoLogits 0.11.3    :", {"alpha": f"{ECO_A:.3e}", "beta": f"{ECO_B:.3e}", "gamma": f"{ECO_G:.3e}"})
for P in (1.5, 3.0):
    ours, eco = eco_form((P, 32), a, b, g), eco_form((P, 32), ECO_A, ECO_B, ECO_G)
    print(f"P={P}B, batch 32: nostri {ours*1e6:.2f} µWh/token · EcoLogits {eco*1e6:.2f} µWh/token · rapporto {ours/eco:.2f}×")"""),

md(r"""## 6. Analisi B — quanto costa un token *letto* rispetto a uno *generato*

È il parametro più importante per le **conversazioni lunghe**: a ogni messaggio il modello rilegge tutta la cronologia. EcoLogits lo ignora; l'estensione lo campiona in `[0.02, 0.2]` (assunzione). Qui lo misuriamo a parità di modello e batch."""),

code(r"""pre = df[df.phase == "prefill"].groupby(["model", "params_b", "batch", "length"], as_index=False)["wh_per_token"].median()
dec_b = df[df.phase == "decode"].groupby(["model", "batch"], as_index=False)["wh_per_token"].median().rename(columns={"wh_per_token": "decode"})
ratio = pre.merge(dec_b, on=["model", "batch"])
ratio["r"] = ratio["wh_per_token"] / ratio["decode"]

fig, ax = plt.subplots(figsize=(6.5, 3.8))
for (m, b), g in ratio.groupby(["model", "batch"]):
    ax.plot(g.length, g.r, marker="o", label=f"{m.split('/')[-1]} · batch {b}")
ax.set_xlabel("lunghezza del prompt (token)"); ax.set_ylabel("r = energia prefill / decode per token")
ax.set_title("Rapporto prefill/decode" + ("  [DRY_RUN]" if DRY_RUN else "")); ax.grid(alpha=.3)
ax.legend(fontsize=7); plt.tight_layout(); plt.show()

r_p10, r_p50, r_p90 = np.percentile(ratio.r, [10, 50, 90])
print(f"r misurato: p10={r_p10:.3f}  mediana={r_p50:.3f}  p90={r_p90:.3f}   (assunzione attuale nell'estensione: 0.02–0.2)")"""),

md(r"""## 7. Analisi C — energia per risposta, per tipo di richiesta

Qui il modello si ferma da solo, come in una chat vera. Questo è il confronto "per ambito" del progetto: a parità di modello, quanto cambia il costo tra una domanda breve e un problema di ragionamento? (ML.ENERGY trova circa 25× tra problem solving e conversazione, con modelli di ragionamento veri: qui usiamo modelli normali a cui chiediamo di ragionare, quindi l'effetto sarà minore.)"""),

code(r"""by_cat = nat.groupby(["category", "model"], as_index=False).agg(
    out_tokens=("out_tokens", "median"), wh=("wh_per_response", "median"))
pivot = by_cat.pivot(index="category", columns="model", values="wh").reindex(list(PROMPTS_BY_CATEGORY))
ax = (pivot * 1000).plot.bar(figsize=(6.5, 3.8), rot=0)
ax.set_ylabel("mWh per risposta (solo GPU, batch 8)"); ax.set_xlabel("")
ax.set_title("Energia per risposta per tipo di richiesta" + ("  [DRY_RUN]" if DRY_RUN else ""))
ax.legend([c.split("/")[-1] for c in pivot.columns], fontsize=8); plt.tight_layout(); plt.show()
by_cat.assign(mWh=lambda d: (d.wh * 1000).round(3)).drop(columns="wh")"""),

md(r"""## 8. Esportazione per l'estensione

`calibration.json` contiene i valori da riportare in `src/estimator/params.js`:

* `prefillToDecodeEnergyRatio` → sostituisce l'intervallo assunto (usiamo p10–p90 misurati, allargati perché una T4 non è una H100);
* `decodeFit` → coefficienti della regressione sui nostri dati, da citare nel report accanto a quelli di EcoLogits.

Se `dry_run` è `true` il file **non va usato**."""),

code(r"""calibration = {
    "created": datetime.datetime.now().isoformat(timespec="seconds"),
    "gpu": gpu_name,
    "dry_run": DRY_RUN,
    "idle_power_w": round(IDLE_W, 2),
    "models": sorted(df.model.unique().tolist()),
    "prefillToDecodeEnergyRatio": {
        "measured": {"p10": r_p10, "p50": r_p50, "p90": r_p90},
        "suggested_param": {"logUniform": [round(r_p10 / 2, 4), round(r_p90 * 2, 4)],
                            "src": f"Misura PromptFit su {gpu_name}, notebook di calibrazione"},
    },
    "decodeFit": {"form": "alpha*exp(beta*batch)*params_B + gamma  [Wh/token, solo GPU]", **fit,
                  "ecologits": {"alpha": ECO_A, "beta": ECO_B, "gamma": ECO_G}},
    "decodeWhPerTokenMedian": {f"{m}|batch{b}": v for (m, b), v in
                               df[df.phase == "decode"].groupby(["model", "batch"])["wh_per_token"].median().items()},
}
with open("calibration.json", "w") as fh:
    json.dump(calibration, fh, indent=2)
print(json.dumps(calibration["prefillToDecodeEnergyRatio"], indent=2))

try:
    from google.colab import files
    for fn in ["calibration.json", "misure_promptfit.csv", "risposte_naturali_promptfit.csv"]:
        files.download(fn)
except ImportError:
    print("Fuori da Colab: i file sono nella cartella corrente.")"""),

md(r"""## 9. Cosa portare nel report

Il report deve parlare di ostacoli e idee: questi sono i più probabili, da verificare con **i vostri** numeri.

* **Il batch cambia tutto.** Confrontate batch 1 e batch 32 nel grafico della sezione 5: di quanto scende l'energia per token? Questo spiega perché le stime fatte con una richiesta alla volta sono molto più alte del dato di produzione di Google (0,24 Wh).
* **T4 ≠ H100.** I valori assoluti non si trasferiscono: usate il rapporto con EcoLogits (sezione 5) e i rapporti adimensionali come `r` (sezione 6), che si trasferiscono meglio.
* **Lordo vs netto.** Quanta energia va alla GPU "accesa ma ferma"? Confrontate `wh_per_token` e `wh_per_token_net`.
* **Prefill.** Se `r` misurato esce dall'intervallo 0,02–0,2 assunto nell'estensione, avete trovato un errore nel vostro stesso modello e lo avete corretto con una misura: è esattamente il tipo di storia che il professore vuole leggere.
* **Limite da dichiarare:** misuriamo modelli fino a 3–7B e li estrapoliamo a modelli di frontiera di cui non si conoscono nemmeno i parametri."""),
]

nb = nbf.v4.new_notebook(cells=cells, metadata={
    "kernelspec": {"name": "python3", "display_name": "Python 3"},
    "language_info": {"name": "python"},
    "accelerator": "GPU",
    "colab": {"provenance": [], "gpuType": "T4"},
})
out = pathlib.Path(__file__).resolve().parent.parent / "notebook" / "calibrazione_promptfit.ipynb"
out.parent.mkdir(exist_ok=True)
nbf.write(nb, out)
print("scritto", out)
