## Purpose

Presents real pipeline runs as an inspectable single-screen lab bench that never calls a model or network at runtime.

## ADDED Requirements

### Requirement: Trace contract
The system SHALL define a versioned JSON trace containing the prompt, model, concept, layer, baseline tokens, intervention runs, per-token projections, trigger events, capability cost, and limitations.

#### Scenario: Trace validates
- **WHEN** a trace is written
- **THEN** it validates against the published schema
- **AND** the trace hash is recorded for provenance

#### Scenario: Trace is self-describing
- **WHEN** a reviewer opens a trace without the pipeline
- **THEN** the model, concept, layer, seed, and command that produced it are present

### Requirement: Interactive lab bench
The interface SHALL render the prompt, token stream, per-token and per-layer activation, steering coefficient control, reroute marker, baseline versus intervened comparison, capability-cost panel, and limitations.

#### Scenario: Inspect a token
- **WHEN** the user selects a token
- **THEN** the interface shows its projection, layer, and whether it triggered a reroute
- **AND** the baseline and intervened continuations remain visible

#### Scenario: Change steering
- **WHEN** the user changes the steering coefficient
- **THEN** the interface switches to the precomputed run for that coefficient
- **AND** no network request is made

#### Scenario: Failed gate is visible
- **WHEN** the loaded trace comes from a failed gate
- **THEN** the interface labels the result as a negative finding
- **AND** it does not present the intervention as successful

### Requirement: Provenance
The interface SHALL display the trace hash and the exact command that regenerates the trace.

#### Scenario: Regenerate from the screen
- **WHEN** the user reads the provenance panel
- **THEN** the command and seed are sufficient to reproduce the trace
- **AND** the hash matches the loaded trace

### Requirement: Responsive and accessible
The interface SHALL work at desktop and mobile widths and SHALL not encode meaning by color alone.

#### Scenario: Keyboard inspection
- **WHEN** the user navigates with the keyboard
- **THEN** every token and control is reachable
- **AND** focus is visible

#### Scenario: Narrow viewport
- **WHEN** the viewport is 360 pixels wide
- **THEN** the prompt, token stream, and comparison remain usable without horizontal scrolling
