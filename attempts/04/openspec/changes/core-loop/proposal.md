## Why

Attempt 03 proves the interface/evaluation half of the research program: word-level warrants, a working Expo proof, a 197-invariant fixture. It deliberately excludes model internals. The fellowship's through-line is broader: representation → intervention → interface → evaluation. Without a real concept direction and a real runtime intervention, the program is a citation UI, not a safety-research loop. This change builds the missing mechanistic half and a trace-driven demo that shows all four layers in one reproducible artifact.

## What Changes

- Add a local, CPU-runnable pipeline for one open model (GPT-2 small, or a small instruct model if the gate requires it) that extracts a safety-relevant concept direction via difference-in-means on contrastive prompts.
- Measure cross-layer consistency and held-out separation; gate the concept before UI work.
- Add inference-time activation steering and a mid-generation rerouting hook; measure dose-response and capability cost.
- Freeze real runs into a trace schema consumed by a single-screen web lab bench: token stream, per-token and per-layer activation, steering control, reroute marker, baseline versus intervened output, capability-cost panel, limitations.
- Add a small controlled evaluation with a pre-registered hypothesis, metric, and limitations; `make gate`, `make trace`, `make test`, and `make demo` reproduce the artifact.
- Add OpenSpec as the planning record for this attempt. No API tokens; the demo never calls a model at runtime.

## Capabilities

### New Capabilities
- `concept-direction`: extraction, cross-layer consistency, held-out separation, reproducibility.
- `runtime-intervention`: activation steering, mid-generation rerouting, capability cost, deterministic trace generation.
- `trace-demo`: frozen trace contract and interactive lab-bench UI.
- `evaluation`: controlled comparison, metrics, and limitations report.

### Modified Capabilities

None.

## Impact

- New `attempts/04/` with `pipeline/`, `app/`, `trace/`, `eval/`, and `openspec/`.
- Python CPU dependencies: torch, transformers, numpy. GPT-2 weights are already cached; no model API.
- No changes to attempt 03; it remains the interface/evaluation evidence.
- The demo is a web app. The Expo surface is out of scope for this attempt.
