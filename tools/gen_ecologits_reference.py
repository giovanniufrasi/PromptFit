"""Genera test/fixtures/ecologits_reference.json usando la libreria Python EcoLogits.

Serve a verificare che il port JavaScript (src/estimator/estimator.js, funzione
`ecologitsCore`) riproduca esattamente la metodologia originale.
Uso:  pip install ecologits==0.11.3 && python -I tools/gen_ecologits_reference.py
"""
import json
import pathlib
from importlib.metadata import version

from ecologits.impacts.llm import compute_llm_impacts_dag

CASES = [
    # active_B, total_B, out_tokens, batch, quant_bits, gpu_mem, pue, wue_dc, tps
    (88, 440, 500, 64, 16, 80, 1.20, 0.569, None),
    (88, 440, 500, 128, 8, 141, 1.20, 0.569, None),
    (195, 900, 800, 64, 8, 192, 1.20, 0.569, 70.0),
    (12, 50, 300, 32, 16, 80, 1.12, 0.30, None),
    (39, 180, 1200, 96, 8, 80, 1.20, 0.569, 120.0),
]
GWP_USA, WUE_ELEC_USA = 0.3844, 3.1321

out = []
for act, tot, n, b, q, mem, pue, wue, tps in CASES:
    r = compute_llm_impacts_dag(
        model_active_parameter_count=act, model_total_parameter_count=tot,
        output_token_count=n, request_latency=float("inf"),
        if_electricity_mix_adpe=9.855e-08, if_electricity_mix_pe=9.6884,
        if_electricity_mix_gwp=GWP_USA, if_electricity_mix_wue=WUE_ELEC_USA,
        datacenter_pue=pue, datacenter_wue=wue, model_quantization_bits=q,
        gpu_memory=mem, batch_size=b, tps=tps,
    )
    out.append({
        "input": dict(activeB=act, totalB=tot, outputTokens=n, batchSize=b, quantBits=q,
                      gpuMemoryGB=mem, pue=pue, wueDatacenter=wue, tps=tps,
                      gwpElec=GWP_USA, wueElec=WUE_ELEC_USA),
        "expected": {k: r[k] for k in ["gpu_required_count", "generation_latency", "gpu_energy",
                                       "server_energy", "request_it_energy", "request_energy",
                                       "request_usage_gwp", "request_usage_wcf", "request_embodied_gwp"]},
    })
path = pathlib.Path(__file__).resolve().parent.parent / "test" / "fixtures" / "ecologits_reference.json"
path.write_text(json.dumps({"ecologits_version": version("ecologits"), "units": "kWh, kgCO2eq, L, s", "cases": out}, indent=2))
print("scritto", path)
