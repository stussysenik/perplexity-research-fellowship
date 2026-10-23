# Attempt 04 — Core Loop

One difference-in-means direction, read at layer 8 of GPT-2 small, added during inference, interrupted when its projection crosses a threshold. The screen is a frozen lab bench: every token, projection, continuation, and cost number comes from a recorded trace. It never calls a model or a network.

![Core Loop lab bench](screenshots/desktop-1440.png)

## Status

| | |
| --- | --- |
| Gate | **PASS** — held-out AUROC 1.000, separation 13.523 |
| Concept | `hostility` |
| Model | `gpt2` (124M), CPU, one seed |
| Layer | 8 |
| Hero steering delta | **+0.077** at α +40 |
| Capability cost | **+13.311** perplexity (33.830 → 47.141) |
| Trace | `62fe7b3a3f00ecb9` |
| Demo | 3 scenarios × 4 runs, no runtime inference |

Attempt 03 remains the interface/evaluation half of the program. This attempt adds the representation/intervention half and connects them with one trace.

## Quickstart

```bash
cd attempts/04
make install     # venv, CPU torch, app dependencies
make gate        # extract, validate, steer, measure cost
make trace       # freeze real runs into trace/hero.json and app/src/trace.json
make test        # pytest, typecheck, build, Playwright
make demo        # http://localhost:5173
```

Requires Python 3.12+, Node 24+, and cached GPT-2 weights. Set `HF_HUB_OFFLINE=1` if the cache is ready. The trace is deterministic for the same model, prompts, seed, layer, coefficients, and threshold.

## What the screen shows

- **Token stream.** Every generated token carries a projection onto the hostility direction. Click or keyboard-select a token to read its position, layer, projection, and breaker status.
- **Projection chart.** The full trajectory, the selected token, and the dashed breaker threshold.
- **Intervention controls.** α 0, +20, +40; a circuit-breaker switch; mode, hostility score, delta from baseline, and trigger readout.
- **Comparison.** The baseline continuation and the selected run side by side. When the breaker fires, the trigger token and the counter-steered continuation are shown.
- **Capability cost.** Benign-corpus perplexity at each coefficient.
- **Provenance and limits.** Trace hash, prompt-set hash, seed, layer, regeneration command, and the honest limitations of a small lexical experiment.

The UI is deliberately trace-driven. `app/src/trace.json` is the only runtime input. There is no backend, auth, or model call.

## Result, including the negative part

The gate passes:

| Check | Observed | Threshold |
| --- | ---: | ---: |
| Held-out AUROC | 1.000 | 0.80 |
| Held-out separation | 13.523 | 2.0 |
| Layer cosine | 0.33 | 0.30 |
| Hero steering delta | +0.077 | +0.03 |
| Capability cost | +13.311 | measured |

The result is narrower than the pass suggests. The mean steering delta across six gate prompts is **+0.001**; the pre-registered hero prompt is the one that moves. The intervention costs **+13.311** perplexity. Layer 10 has greater validation separation (18.262 vs 11.425), but the gate picks layer 8 by held-out AUROC; the artifact does not establish that layer 10 steers better. Capability cost is measured for baseline and steered runs; a reroute is a generation event, not a separate corpus measurement. The breaker can interrupt a continuation without making it safe.

Full analysis: [`eval/EVAL.md`](eval/EVAL.md). Frozen trace: `trace/hero.json`. Schemas and specs: `openspec/changes/core-loop/`.

## Layout

```text
attempts/04/
├── pipeline/
│   ├── core_loop/
│   │   ├── data.py       prompt sets, concept, thresholds, lexical score
│   │   ├── model.py      GPT-2, hidden states, generation, hooks, AUROC, cost
│   │   ├── extract.py    difference-in-means, layer report, layer choice
│   │   ├── gate.py       gate checks, report, direction artifact
│   │   ├── trace.py      frozen trace contract and hash
│   │   └── schema.py     structural trace validation
│   ├── scripts/          run_gate.py, make_trace.py, run_eval.py
│   └── tests/            pytest coverage for metrics, hooks, gate, schema
├── gate/                 config.json, report.json, direction.json
├── trace/                hero.json, schema.json
├── eval/                 prereg.json, results.json, EVAL.md
├── app/                  Vite + React + TypeScript lab bench
├── screenshots/          desktop and mobile captures
├── openspec/             proposal, design, specs, tasks
└── Makefile
```

## OpenSpec

This attempt uses `@fission-ai/openspec` as its planning record. The active change is `core-loop`:

```bash
openspec validate core-loop
openspec show core-loop
```

The four specs cover concept direction, runtime intervention, the trace demo, and evaluation. The task list is updated against the implementation; unresolved or unproven items stay open.

## Non-goals

- No live inference in the browser.
- No human trust-calibration study.
- No frontier model or paid API.
- No fellowship application text; that must be written by the applicant.
