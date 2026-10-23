## 1. Setup

- [x] 1.1 Create `pipeline/` and `app/` directories with a root `Makefile`; verify `make help` lists gate, trace, test, demo
- [x] 1.2 Create a Python venv and pin CPU torch, transformers, numpy, pytest in `pipeline/requirements.txt`; verify `make install` succeeds and `python -c "import torch, transformers"` passes
- [x] 1.3 Load cached GPT-2 and generate one continuation; verify the smoke test prints the model name and a non-empty token sequence
- [x] 1.4 Scaffold the Vite + React + TypeScript app with attempt 03's color/type tokens; verify `npm run build` and `npm run typecheck` pass
- [x] 1.5 Run `openspec validate core-loop` and verify the change validates

## 2. Signal Gate

- [x] 2.1 Write contrastive prompt sets for the default concept, with a held-out split; verify the prompt-set hash is stable and the split sizes are printed
- [x] 2.2 Implement per-layer difference-in-means extraction; verify unit tests cover vector shape, normalization, and identical reruns
- [x] 2.3 Emit the cross-layer report with cosine similarity and relative norm; verify the report has one row per layer and names candidate layers
- [x] 2.4 Score held-out prompts by projection and report mean separation and AUROC; verify the test fixtures produce known scores
- [x] 2.5 Implement activation steering and a three-coefficient pilot; verify the trace records coefficient, layer, and continuation
- [x] 2.6 Implement the mid-generation projection check and reroute hook; verify the hook restores the model state and records a trigger or no-trigger event
- [x] 2.7 Measure a benign capability metric under baseline and intervention; verify the gate report carries the delta and sample size
- [x] 2.8 Write `gate/config.json` thresholds and `gate/report.json`; verify the gate fails closed on a synthetic separation failure

## 3. Trace

- [x] 3.1 Define the versioned trace JSON schema; verify a fixture trace validates and an invalid trace is rejected
- [x] 3.2 Generate a real trace with baseline, two nonzero steering coefficients, and one reroute; verify the trace contains every required field and a hash
- [x] 3.3 Add a deterministic rerun check; verify two runs with the same seed produce the same hash
- [x] 3.4 Add a failed-gate UI fixture; verify the UI labels it as a negative result without pretending success

## 4. Interface

- [x] 4.1 Build the lab-bench shell: prompt, token stream, activation strip, controls, comparison, cost panel, provenance, limitations; verify all sections render from the trace
- [x] 4.2 Implement token inspection with keyboard access; verify every token is reachable and the selected projection is shown as text, not color alone
- [x] 4.3 Implement coefficient switching from precomputed runs; verify no network request is made and the comparison updates
- [x] 4.4 Implement the reroute fork; verify the baseline and interrupted continuations are both visible at the trigger token
- [x] 4.5 Add failed-gate labeling; verify a failed trace is visibly marked as a negative result
- [x] 4.6 Add the provenance panel with trace hash and regeneration command; verify the hash matches the loaded trace
- [x] 4.7 Check 1440px and 360px layouts; verify no horizontal scrolling and no meaning encoded by color alone

## 5. Tests, Evaluation, and Docs

- [x] 5.1 Run `pytest` for extraction, gate, hook restoration, determinism, and schema; verify all tests pass
- [x] 5.2 Run Playwright interaction tests for token inspection, coefficient switching, reroute fork, and keyboard navigation; verify all tests pass
- [x] 5.3 Capture desktop and mobile screenshots; verify the screen matches the loaded trace and the reroute fork is visible
- [x] 5.4 Write the pre-registered evaluation declaration and `EVAL.md` with hypothesis, setup, sample size, results, limitations, and negative findings; verify every number cites a run artifact
- [ ] 5.5 Write `README.md` with the final artifact, commands, and the gate verdict; verify a clean checkout can run `make install && make gate && make trace && make test && make demo` (README written; clean-checkout install not re-run)
- [x] 5.6 Review the screen against the specs and verify `openspec validate core-loop` still passes
