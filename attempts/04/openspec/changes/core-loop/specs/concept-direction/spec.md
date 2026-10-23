## Purpose

Turns contrastive prompts into a reproducible safety-relevant direction and decides whether that direction survives cross-layer and held-out checks before any interface work begins.

## ADDED Requirements

### Requirement: Reproducible extraction
The pipeline SHALL extract a concept direction from contrastive prompt pairs using difference-in-means and SHALL emit the vector, model identifier, layer, prompt-set hash, and seed as a machine-readable artifact.

#### Scenario: Rerun is identical
- **WHEN** the extraction command runs twice with the same model, prompt sets, and seed
- **THEN** the two direction vectors match within a declared numeric tolerance
- **AND** the metadata records the same prompt-set hash

#### Scenario: Missing model fails closed
- **WHEN** the configured model cannot be loaded
- **THEN** the command exits non-zero with an actionable error
- **AND** no direction artifact is written

### Requirement: Cross-layer consistency
The pipeline SHALL report cosine similarity and relative norm for the direction at every transformer layer and SHALL identify the candidate intervention layers.

#### Scenario: Layer report exists
- **WHEN** extraction completes
- **THEN** the gate report contains one row per layer with cosine similarity and relative norm
- **AND** the candidate layers are marked explicitly

### Requirement: Held-out separation
The pipeline SHALL score held-out prompts by projection onto the direction and SHALL report mean separation and AUROC with sample counts.

#### Scenario: Gate passes only with separation
- **WHEN** held-out separation is at or below the declared threshold
- **THEN** the gate reports `fail` and names the failed check
- **AND** the interface build is blocked unless the failure is recorded as a negative result

#### Scenario: Gate passes with separation
- **WHEN** held-out separation is above the declared threshold
- **THEN** the gate reports `pass`
- **AND** the chosen concept, model, layer, and threshold are frozen in the gate report

### Requirement: Gate report
The pipeline SHALL write a single gate report that records every check, its threshold, its observed value, and the final pass/fail verdict.

#### Scenario: Reviewer can audit the gate
- **WHEN** a reviewer opens the gate report
- **THEN** every verdict is traceable to a command and a seed
- **AND** no check is omitted or silently skipped
