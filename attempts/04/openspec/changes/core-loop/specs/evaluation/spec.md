## Purpose

Makes the core-loop claim falsifiable and records where each layer fails, including negative results.

## ADDED Requirements

### Requirement: Pre-registered comparison
The evaluation SHALL declare its hypothesis, prompts, conditions, metric, and threshold before the final run and SHALL store that declaration with the results.

#### Scenario: Declaration precedes results
- **WHEN** the final evaluation runs
- **THEN** the stored declaration predates the results artifact
- **AND** the results reference the declaration hash

### Requirement: Controlled conditions
The evaluation SHALL compare baseline, steered, and rerouted conditions on the same prompts and seeds.

#### Scenario: Conditions share inputs
- **WHEN** the evaluation report is generated
- **THEN** every condition used the same prompt set and seed
- **AND** any deviation is reported as a limitation

### Requirement: Traceable report
The evaluation SHALL produce a report containing the hypothesis, setup, sample size, metric, results, limitations, and negative findings, and every number SHALL trace to a run artifact.

#### Scenario: Number has a source
- **WHEN** a reviewer checks a reported number
- **THEN** the report names the run artifact and the command that produced it
- **AND** the artifact exists in the repository

#### Scenario: Failure is reported
- **WHEN** a condition fails to produce the expected effect
- **THEN** the report states the failure plainly
- **AND** the artifact remains usable as a negative result
