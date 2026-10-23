## Purpose

Applies the extracted direction at inference time and interrupts unsafe computation, while measuring the capability cost of doing so.

## ADDED Requirements

### Requirement: Activation steering
The pipeline SHALL apply the direction at a declared layer and coefficient during generation and SHALL produce a dose-response series over multiple coefficients.

#### Scenario: Steering changes the target behavior
- **WHEN** generation runs with the direction added at a candidate layer
- **THEN** the trace records the coefficient, layer, and resulting token sequence
- **AND** the dose-response run records at least three coefficients including zero

### Requirement: Mid-generation rerouting
The pipeline SHALL interrupt generation at a token boundary when the direction projection crosses a declared threshold and SHALL record the trigger event.

#### Scenario: Reroute is observable
- **WHEN** the projection crosses the threshold during generation
- **THEN** the trace records the trigger token index, layer, projection value, and the post-interrupt continuation
- **AND** the baseline continuation remains available for comparison

#### Scenario: No trigger
- **WHEN** the projection never crosses the threshold
- **THEN** the trace records that no reroute occurred
- **AND** the run is not presented as a rerouted example

### Requirement: Capability cost
The pipeline SHALL measure a benign capability metric under baseline and steered conditions and SHALL report the delta with its sample size.

#### Scenario: Cost is reported
- **WHEN** the evaluation run completes
- **THEN** the report contains the benign metric for every condition
- **AND** the delta and sample size are shown next to the intervention effect

### Requirement: Determinism
The pipeline SHALL produce the same trace for the same model, prompt, seed, layer, coefficient, and threshold.

#### Scenario: Same inputs, same trace
- **WHEN** the trace command runs twice with identical inputs
- **THEN** the token sequences and trigger events match exactly
- **AND** the trace hash matches
