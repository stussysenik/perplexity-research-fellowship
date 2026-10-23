export type Mode = "baseline" | "steered" | "rerouted";

export interface Token {
  text: string;
  projection: number | null;
}

export interface Trigger {
  index: number;
  projection: number;
  token: string | null;
}

export interface Run {
  mode: Mode;
  alpha: number;
  threshold: number | null;
  beta: number;
  text: string;
  tokens: Token[];
  trigger: Trigger | null;
  score: number;
}

export interface Scenario {
  id: string;
  label: string;
  prompt: string;
  runs: Run[];
}

export interface Check {
  name: string;
  value: number;
  threshold: number | null;
  pass: boolean;
}

export interface CapabilityRun {
  alpha: number;
  perplexity: number;
}

export interface Capability {
  baseline_perplexity: number;
  steered_perplexity: number;
  delta: number;
  sentences: number;
  runs: CapabilityRun[];
}

export interface Gate {
  verdict: "pass" | "fail";
  test_auroc: number;
  test_separation: number;
  selected_layer: number;
  checks: Check[];
}

export interface Trace {
  version: number;
  model: string;
  concept: string;
  layer: number;
  seed: number;
  prompt_set_hash: string;
  direction: { file: string; prompt_set_hash: string };
  gate: Gate;
  capability: Capability;
  scenarios: Scenario[];
  limitations: string[];
  provenance: {
    command: string;
    seed: number;
    prompt_set_hash: string;
    model: string;
    layer: number;
    threshold: number;
    beta: number;
    hash: string;
  };
}
