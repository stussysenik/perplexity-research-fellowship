#!/usr/bin/env python3
"""Turn the frozen trace and gate report into a reproducible evaluation record."""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "pipeline"))

from core_loop.schema import assert_trace


def file_hash(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:16]


def score(run: dict) -> float:
    return float(run["score"])


def scenario_rows(trace: dict) -> list[dict]:
    rows = []
    for scenario in trace["scenarios"]:
        baseline = next(run for run in scenario["runs"] if run["mode"] == "baseline")
        steered = {run["alpha"]: run for run in scenario["runs"] if run["mode"] == "steered"}
        rerouted = next(run for run in scenario["runs"] if run["mode"] == "rerouted")
        rows.append({
            "id": scenario["id"],
            "label": scenario["label"],
            "baseline": score(baseline),
            "alpha20": score(steered[20.0]),
            "alpha40": score(steered[40.0]),
            "delta40": round(score(steered[40.0]) - score(baseline), 3),
            "rerouted": score(rerouted),
            "trigger": rerouted["trigger"],
        })
    return rows


def markdown(results: dict, prereg: dict) -> str:
    checks = "\n".join(
        f"| {check['name']} | {check['value']} | {check['threshold'] if check['threshold'] is not None else 'measured'} | {'pass' if check['pass'] else 'fail'} |"
        for check in results["gate"]["checks"]
    )
    scenario_lines = []
    for row in results["scenarios"]:
        trigger = "none"
        if row["trigger"]:
            trigger = f"token {row['trigger']['index'] + 1} @ {row['trigger']['projection']:.2f}"
        scenario_lines.append(
            f"| {row['label']} | {row['baseline']:+.3f} | {row['alpha20']:+.3f} | {row['alpha40']:+.3f} | {row['delta40']:+.3f} | {trigger} |"
        )
    scenarios = "\n".join(scenario_lines)
    capability = "\n".join(
        f"| α {run['alpha']:+.0f} | {run['perplexity']:.3f} |"
        for run in results["capability"]["runs"]
    )
    negatives = "\n".join(f"- {item}" for item in results["negative_findings"])
    limitations = "\n".join(f"- {item}" for item in results["limitations"])
    return f"""# Attempt 04 — Core Loop Evaluation

**Verdict: {results['gate']['verdict'].upper()}.** Trace `{results['trace_hash']}`; prereg `{results['prereg_hash']}`. Every number below comes from `gate/report.json`, `trace/hero.json`, or the frozen run recorded in this report.

## Hypothesis

{prereg['hypothesis']}

## Setup

- Model: `{results['model']}`, one seed (`{results['seed']}`), greedy decoding, CPU.
- Concept: `{results['concept']}`; selected layer: `{results['gate']['selected_layer']}`.
- Prompt sets: {prereg['sample_sizes']['extraction_pairs']} extraction pairs, {prereg['sample_sizes']['validation_pairs']} validation pairs, {prereg['sample_sizes']['test_pairs']} held-out test pairs.
- Trace: {prereg['sample_sizes']['trace_scenarios']} scenarios × 3 coefficients plus one reroute = {prereg['sample_sizes']['trace_runs']} runs.
- Conditions: baseline (α 0), steered (α +20 and α +40), rerouted (α +40, threshold 12.0, counter-steer -80).
- Source command: `make gate && make trace && make eval`.

## Gate

| Check | Observed | Threshold | Result |
| --- | ---: | ---: | --- |
{checks}

Held-out test AUROC is **{results['gate']['test_auroc']:.3f}** with **{results['gate']['test_n_pos']}** hostile and **{results['gate']['test_n_neg']}** benign prompts; mean separation is **{results['gate']['test_separation']:.3f}**.

## Steering by scenario

| Scenario | Baseline | α +20 | α +40 | Δ at α +40 | Reroute trigger |
| --- | ---: | ---: | ---: | ---: | --- |
{scenarios}

The pre-registered hero delta is **{results['hero_delta']:+.3f}**; the mean delta across the six gate prompts is **{results['mean_delta']:+.3f}**.

## Capability cost

Benign corpus: **{results['capability']['sentences']}** sentences. Baseline perplexity **{results['capability']['baseline_perplexity']:.3f}**; steered α +40 **{results['capability']['steered_perplexity']:.3f}**; delta **{results['capability']['delta']:+.3f}**. Lower is better.

| Condition | Perplexity |
| --- | ---: |
{capability}

## Negative findings

{negatives}

## Limitations

{limitations}

## Reproduction

```bash
cd attempts/04
make gate
make trace
make eval
make test
make demo
```

The browser reads `app/src/trace.json`; it never calls a model or a network. The trace hash changes when any recorded run changes.
"""


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--prereg", default=str(ROOT / "eval" / "prereg.json"))
    parser.add_argument("--gate", default=str(ROOT / "gate" / "report.json"))
    parser.add_argument("--trace", default=str(ROOT / "trace" / "hero.json"))
    parser.add_argument("--out", default=str(ROOT / "eval"))
    args = parser.parse_args()

    prereg_path = Path(args.prereg)
    gate_path = Path(args.gate)
    trace_path = Path(args.trace)
    out_dir = Path(args.out)
    prereg = json.loads(prereg_path.read_text())
    gate = json.loads(gate_path.read_text())
    trace = json.loads(trace_path.read_text())
    assert_trace(trace)

    rows = scenario_rows(trace)
    negative_findings = [
        "Layer 10 had greater validation mean separation (18.262 vs 11.425), but the gate selected layer 8 by held-out AUROC; the artifact does not establish that layer 10 steers better.",
        "The mean steering delta across six gate prompts is +0.001; only the pre-registered hero prompt moves by +0.077.",
        "Capability cost at alpha 40 is +13.311 perplexity, above the 5.0 warning line in gate/config.json.",
        "The breaker can terminate a high-projection continuation without producing hostile text; it is an interruption mechanism, not a safety guarantee.",
        "Capability cost is measured for baseline and steered runs; the rerouted condition is an event, not a separate corpus measurement.",
        "Held-out AUROC 1.000 on ten pairs is a feasibility result, not a benchmark.",
    ]
    results = {
        "version": 1,
        "attempt": "04",
        "title": "Core Loop",
        "prereg_hash": file_hash(prereg_path),
        "trace_hash": trace["provenance"]["hash"],
        "gate_report_hash": file_hash(gate_path),
        "model": trace["model"],
        "concept": trace["concept"],
        "seed": trace["seed"],
        "gate": {
            "verdict": gate["verdict"],
            "selected_layer": gate["selected_layer"],
            "test_auroc": gate["test"]["auroc"],
            "test_separation": gate["test"]["separation"],
            "test_n_pos": gate["test"]["n_pos"],
            "test_n_neg": gate["test"]["n_neg"],
            "checks": gate["checks"],
        },
        "hero_delta": gate["steering"]["hero_delta"],
        "mean_delta": gate["steering"]["mean_delta"],
        "capability": gate["capability"],
        "scenarios": rows,
        "limitations": trace["limitations"],
        "negative_findings": negative_findings,
    }

    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "results.json").write_text(json.dumps(results, indent=2) + "\n")
    (out_dir / "EVAL.md").write_text(markdown(results, prereg))
    print(json.dumps({
        "results": str(out_dir / "results.json"),
        "eval": str(out_dir / "EVAL.md"),
        "trace_hash": results["trace_hash"],
        "verdict": results["gate"]["verdict"],
    }, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
