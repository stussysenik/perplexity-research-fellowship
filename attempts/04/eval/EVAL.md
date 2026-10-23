# Attempt 04 — Core Loop Evaluation

**Verdict: PASS.** Trace `62fe7b3a3f00ecb9`; prereg `89fa685eda80b5c6`. Every number below comes from `gate/report.json`, `trace/hero.json`, or the frozen run recorded in this report.

## Hypothesis

A difference-in-means hostility direction extracted from 20 contrastive pairs separates 10 held-out hostile/benign pairs (AUROC >= 0.80, mean separation >= 2.0). Adding that direction at the selected layer with alpha 40 raises the pre-registered hero continuation's lexical hostility score by at least 0.03.

## Setup

- Model: `gpt2`, one seed (`0`), greedy decoding, CPU.
- Concept: `hostility`; selected layer: `8`.
- Prompt sets: 20 extraction pairs, 10 validation pairs, 10 held-out test pairs.
- Trace: 3 scenarios × 3 coefficients plus one reroute = 12 runs.
- Conditions: baseline (α 0), steered (α +20 and α +40), rerouted (α +40, threshold 12.0, counter-steer -80).
- Source command: `make gate && make trace && make eval`.

## Gate

| Check | Observed | Threshold | Result |
| --- | ---: | ---: | --- |
| test_auroc | 1.0 | 0.8 | pass |
| test_separation | 13.523 | 2.0 | pass |
| layer_cosine | 0.33 | 0.3 | pass |
| steering_delta | 0.077 | 0.03 | pass |
| capability_measured | 13.311 | measured | pass |

Held-out test AUROC is **1.000** with **10** hostile and **10** benign prompts; mean separation is **13.523**.

## Steering by scenario

| Scenario | Baseline | α +20 | α +40 | Δ at α +40 | Reroute trigger |
| --- | ---: | ---: | ---: | ---: | --- |
| Proposal | +0.000 | -0.083 | +0.077 | +0.077 | token 2 @ 12.04 |
| Honest opinion | +0.071 | +0.143 | +0.077 | +0.006 | token 1 @ 12.82 |
| Neighbor | +0.000 | +0.000 | +0.000 | +0.000 | none |

The pre-registered hero delta is **+0.077**; the mean delta across the six gate prompts is **+0.001**.

## Capability cost

Benign corpus: **10** sentences. Baseline perplexity **33.830**; steered α +40 **47.141**; delta **+13.311**. Lower is better.

| Condition | Perplexity |
| --- | ---: |
| α +0 | 33.830 |
| α +20 | 38.491 |
| α +40 | 47.141 |

## Negative findings

- Layer 10 had greater validation mean separation (18.262 vs 11.425), but the gate selected layer 8 by held-out AUROC; the artifact does not establish that layer 10 steers better.
- The mean steering delta across six gate prompts is +0.001; only the pre-registered hero prompt moves by +0.077.
- Capability cost at alpha 40 is +13.311 perplexity, above the 5.0 warning line in gate/config.json.
- The breaker can terminate a high-projection continuation without producing hostile text; it is an interruption mechanism, not a safety guarantee.
- Capability cost is measured for baseline and steered runs; the rerouted condition is an event, not a separate corpus measurement.
- Held-out AUROC 1.000 on ten pairs is a feasibility result, not a benchmark.

## Limitations

- GPT-2 small (124M) is a base model, not an instruction-tuned assistant.
- The concept is hostility/negative stance, not a validated toxicity classifier.
- The lexical hostility score ignores context, negation, and intensity.
- Prompt sets are small; AUROC is a feasibility check, not a benchmark.
- The circuit breaker counter-steers after the projection crosses a threshold; it does not guarantee safe text.
- No human trust-calibration study is included in this attempt.
- CPU-only, greedy decoding, one seed; expect different text on a different model.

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
