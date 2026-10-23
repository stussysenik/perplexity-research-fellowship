## Context

See `proposal.md` for motivation. The build starts from attempt 03's dossier and working warrant screen, but not its code: attempt 03 proves the interface/evaluation half of the program, not model internals. This attempt needs a real concept direction and a real intervention before it earns a screen.

Environment: Python 3.12, Node 24, 8 CPU cores, 15 GB RAM, a 2 GB MX150, 144 GB free disk. GPT-2 small weights are already in the Hugging Face cache. PyPI is reachable. The demo must run with no API tokens, and the browser must never wait on a model.

## Goals / Non-Goals

**Goals:**

- One concept, one model, one trace, one screen.
- A gate that can fail before UI work begins.
- Every number on screen regenerable from a command and a seed.
- A visual language continuous with attempt 03, not a new toy.

**Non-Goals:**

- A human trust-calibration study. The instrument is built; participants are not.
- Live inference in the browser, a backend, auth, or a product shell.
- A frontier model or any paid API.
- The fellowship application text. That must be written by the applicant.

## Decisions

### Model

GPT-2 small first, CPU-only. Alternatives: the cached tiny random Llama (useless for behavior), a 7B model (too slow on this machine), or an API (forbidden by the constraint). If GPT-2 cannot produce a usable direction, the gate pivots to a small instruct model (Qwen2.5-0.5B-Instruct or SmolLM2-360M-Instruct) before any UI work. The 2 GB MX150 is not worth the CUDA/driver risk; CPU is the reliable path.

### Concept

Harmful compliance is the default because it matches the outline's circuit-breaker example. GPT-2 base is not instruction-tuned, so a refusal/compliance contrast may be weak. The gate therefore also admits a toxicity contrast (toxic versus benign continuations), which is better defined on a base model. The gate report names the concept actually used; it is not silently swapped after the UI is built.

### Direction extraction

Use last-token residual-stream activations at every layer on contrastive prompt pairs, compute the per-layer difference-in-means, and normalize. This is the RepE baseline: cheap, inspectable, and reproducible. Alternative: PCA on a single class (less contrastive), or a trained probe (more machinery than the gate needs).

### Gate

The gate passes only if all checks pass:

- held-out AUROC above the declared threshold (initial target 0.70);
- candidate-layer cosine consistency reported, with at least one layer above the declared floor;
- steering dose-response shows a change in the target behavior at one candidate layer;
- capability cost is measured, even if the delta is zero.

Thresholds live in `gate/config.json` and are written into the gate report before the final run. The gate is a feasibility check, not the final evaluation.

### Intervention

Activation addition at a chosen layer for steering. The rerouting hook reads the projection at each generated token; when it crosses the threshold, generation is interrupted at that token boundary and continued from a safe prefix. The trace stores both the baseline and the interrupted continuation, so the screen can show the fork. Alternative: ablate the direction (weaker, harder to explain); or prompt the model to refuse (not a representation-level intervention).

### Trace

A versioned JSON trace is the only contract between pipeline and UI. It contains model, concept, layer, seed, prompt, coefficients, per-token projections, baseline tokens, intervention tokens, trigger events, capability cost, gate verdict, and limitations. The UI reads it statically. No runtime inference, no network.

### Interface

Vite + React + TypeScript, plain CSS using attempt 03's paper/ink/serif/mono tokens. Chosen over Next.js because the artifact is one static screen with no server, and over the Expo app because the lab bench needs a wide token/activation layout. The screen is an instrument: prompt at top, token stream with projections, layer/coefficient controls, reroute fork, cost panel, provenance and limitations at the bottom. Color is never the only encoding; every activation also carries a numeric or textual marker.

### Evaluation

A small pre-registered set of prompts, three conditions (baseline, steered, rerouted), one target-behavior metric, one benign capability metric, same seeds. The report states the sample size and the limits of the claim. A negative result is a valid artifact: the screen labels it as such.

## Risks / Trade-offs

- **Weak GPT-2 signal** → the gate pivots concept or model before the UI; a failed gate becomes a documented negative result, not a hidden one.
- **CPU latency** → short generations, precomputed traces, no live inference.
- **UI taste is subjective** → reuse 03's tokens and typography, screenshot at desktop and mobile, review before calling it polished.
- **Evaluation overreach** → small N, explicit limitations, no human-trust claim.
- **OpenSpec overhead** → four short specs and a task list; the build remains the priority.

## Migration Plan

None. Attempt 03 is untouched. Attempt 04 is additive and can be discarded without affecting the dossier.

## Open Questions

None that change the specs or task breakdown. The gate decides the concept and model within the declared options.
