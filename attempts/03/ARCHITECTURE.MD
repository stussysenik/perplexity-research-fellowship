# Architecture — the claim compiler

Status: design draft.
Related: [CHARTER.MD](CHARTER.MD), [THESIS-LEDGER.MD](THESIS-LEDGER.MD), [RESEARCH-LANDSCAPE.MD](RESEARCH-LANDSCAPE.MD).

## Reframe

The model's internals: attention is learned similarity; parameters are compressed corpus statistics; decoding is sampling. None is a truth predicate. The model cannot certify its own output. The computer-science problem is not better generation; it is token–span alignment, provenance, and verification.

Knowledge grows by conjecture and criticism, not by sampling. The model retrieves and recombines; it does not warrant new knowledge.

The unit of the system is the **warranted claim**; its atom is the **token**. The LLM is an untrusted proposal engine; the system is a compiler from question to claim ledger.

## Pipeline

```text
query → planner → retriever → proposer → aligner → verifier → ledger → app
          ↑           ↑                                    │
          └───── policy engine ←──── verdicts ←────────────┘
```

## Module contracts

| Module | Input | Output | Invariant |
|---|---|---|---|
| Planner | Query and context | DAG of answerable sub-questions, each with acceptance criteria | Every leaf is answerable by retrieval; no leaf is a vibe |
| Retriever | Sub-question | Ranked passages with source ID, snapshot ID, passage ID, char offsets | Every passage is immutable and addressable; the retrieval set is logged |
| Proposer | Sub-question plus passages | Candidate claims | Claims are hypotheses; they are never treated as evidence |
| Aligner | Claim | Token-level spans or `NO_SOURCE` | Every token gets a tag; no token inherits support from its neighbour |
| Verifier | Claim, spans, source metadata | Support verdict, contradiction edges, confidence | The verifier is not the proposer; retrieved text is hostile input |
| Ledger | All stage outputs | Append-only run record | Model version, prompt hash, seed, retrieval set, and verdicts are replayable |
| Policy engine | Verdicts and ledger | Updated planner, retriever, and verifier policies | Offline updates only; no per-user weights |
| App | Ledger | Read and verdict UI | No local generation; offline cache; optimistic verdict queue; word-level accessibility |

## Data model

```text
sources(id, url, title, fetched_at, snapshot_uri, content_hash)
passages(id, source_id, ordinal, text, char_start, char_end)
claims(id, run_id, text, authorship, section)
tokens(id, claim_id, char_start, char_end, tag, passage_id,
       span_start, span_end, confidence)
runs(id, query, model, prompt_hash, seed, created_at)
steps(id, run_id, parent_id, kind, payload)
conflicts(id, claim_id, passage_a, passage_b, kind)
verdicts(id, claim_id, verdict, reviewer, created_at)
policies(id, stage, version, trained_on, metrics)
```

Tags: `VER` (verbatim), `PAR` (paraphrase), `SYN` (inferred), `NO_SOURCE` (nothing supports it).

Authorship: `human`, `ai`, `ai_transformed`. Authorship is a separate axis from evidence. A claim can be human-authored and unsupported, or AI-generated and verbatim-supported; both facts must remain visible.

## Learning loop

The deep-learning contribution is a small verifier and decomposer trained on warrant verdicts, not a bigger chat model.

Signal:

- Per-claim and per-token verdicts: keep, kill, revise.
- Corrections to spans: the user points at the passage that actually supports the claim.
- Decomposition corrections: the user adds, removes, or rewrites a sub-question.
- Calibration: confidence should match the verdict distribution.

Stages:

1. **Retrieval over verdicts.** Start by retrieving similar past claim-warrant pairs into the prompt. No weight updates. This is the prototype's learning loop.
2. **Small verifier/decomposer fine-tune.** When the ledger has enough labels, fine-tune a small model on warrant correctness and decomposition coverage. Hold style fixed.
3. **Versioned policy release.** Every policy update is versioned, evaluated on golden ledgers, and replayable.

Never:

- Per-user weights. That is personalization by another name.
- Online learning from a single session.
- Style or persona fine-tuning.
- Training on user data without explicit consent.

## Evaluation

- Warrant precision and recall: does the cited span actually support the claim?
- Unsupported-token rate: share of answer tokens with `NO_SOURCE`.
- Decomposition coverage: do the sub-questions cover the prompt?
- Calibration: does confidence match verdicts?
- Replay determinism: same run inputs produce the same ledger.
- Prompt-injection pass rate: does retrieved text override the system?

Golden ledgers: fixed queries, frozen source snapshots, expected claims, expected warrants, expected conflicts. The thesis ledger is the first fixture for the extraction loop; the first golden ledger for the compiler arrives with the proof screen.

## Staff bar

SLOs:

- p95 latency and cost per stage.
- Token budget per query and per verification pass.
- Verification budget: the system may spend more on verification than generation.

Reliability:

- Idempotent ingestion.
- Immutable source snapshots with content hashes.
- Retries, backpressure, and a dead-letter queue.
- Schema migrations with rollback.

Security:

- Retrieved content is untrusted input; prompt injection is a first-class threat.
- Model keys live server-side; never in the client.
- Source snapshots are signed or hashed.
- No secrets in the repo; secret scan before commit.

Privacy:

- No personalization, no persona, no custom voice.
- No training on user data without consent.
- Export and delete paths from day one.

Accessibility:

- 44–48pt touch targets; the word lens replaces word-sized taps.
- Screen-reader labels for every claim, tag, and source.
- Keyboard navigation on web and desktop.
- Luminance, not hue; hatching and typography carry meaning.

Testing:

- Unit tests for character offsets and passage splitting.
- Property-based tests: no token points outside its passage.
- Contract tests between stages.
- Golden ledgers and red-team evaluations.
- Replay tests for every model or prompt version.

Observability:

- Trace ID per claim.
- Per-stage logs with prompt hash, model version, token counts, and latency.
- Replayable runs from the ledger.

Documentation:

- One ADR per irreversible choice.
- Runbook for source staleness, model drift, and verifier regressions.

## Failure modes

- Stale, paywalled, or changed source.
- Verifier false positive: the span exists but does not support the claim.
- Alignment drift after re-splitting a passage.
- Proposer cites a source that was never retrieved.
- Prompt injection inside a retrieved page.
- Model version drift changing the answer without a ledger change.
- Copyright and quotation limits.
- Overconfidence and calibration drift.
- Cost blow-up on long or adversarial queries.

## Scale path

- Stateless stage workers behind a queue.
- Object storage for source snapshots and media.
- Postgres for the ledger; pgvector for passage retrieval.
- SQLite on device for the offline ledger cache.
- The schema and run record are the scale path; no graph database and no multimodal database.

## Non-goals

- Training a foundation model from scratch.
- Per-user fine-tuning.
- A graph database.
- A "multimodal database". Figures later get a `media` table and per-modality embeddings; the warrant still points at a passage or figure region.
- Claiming that the model warrants new knowledge. The model proposes; the ledger verifies.
