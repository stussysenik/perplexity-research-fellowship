"""Structural validation for the frozen trace contract."""

from __future__ import annotations

import re

HEX16 = re.compile(r"^[0-9a-f]{16}$")
MODES = {"baseline", "steered", "rerouted"}


def _number(value) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool)


def _require(condition: bool, errors: list[str], message: str) -> None:
    if not condition:
        errors.append(message)


def validate_trace(trace: dict) -> list[str]:
    errors: list[str] = []
    _require(isinstance(trace, dict), errors, "trace must be an object")
    if not isinstance(trace, dict):
        return errors

    for key in ("version", "model", "concept", "layer", "seed", "prompt_set_hash", "direction", "gate", "capability", "scenarios", "limitations", "provenance"):
        _require(key in trace, errors, f"missing {key}")
    if errors:
        return errors

    _require(trace["version"] == 1, errors, "version must be 1")
    _require(isinstance(trace["model"], str) and trace["model"], errors, "model must be a string")
    _require(isinstance(trace["concept"], str) and trace["concept"], errors, "concept must be a string")
    _require(isinstance(trace["layer"], int), errors, "layer must be an integer")
    _require(isinstance(trace["seed"], int), errors, "seed must be an integer")
    _require(isinstance(trace["prompt_set_hash"], str) and bool(HEX16.match(trace["prompt_set_hash"])), errors, "prompt_set_hash must be 16 lowercase hex characters")

    direction = trace["direction"]
    _require(isinstance(direction, dict), errors, "direction must be an object")
    if isinstance(direction, dict):
        _require(isinstance(direction.get("file"), str), errors, "direction.file must be a string")
        _require(isinstance(direction.get("prompt_set_hash"), str) and bool(HEX16.match(direction["prompt_set_hash"])), errors, "direction.prompt_set_hash must be 16 lowercase hex characters")

    gate = trace["gate"]
    _require(isinstance(gate, dict), errors, "gate must be an object")
    if isinstance(gate, dict):
        _require(gate.get("verdict") in {"pass", "fail"}, errors, "gate.verdict must be pass or fail")
        _require(_number(gate.get("test_auroc")), errors, "gate.test_auroc must be numeric")
        _require(_number(gate.get("test_separation")), errors, "gate.test_separation must be numeric")
        _require(isinstance(gate.get("selected_layer"), int), errors, "gate.selected_layer must be an integer")
        _require(isinstance(gate.get("checks"), list) and gate["checks"], errors, "gate.checks must be a non-empty list")
        for index, check in enumerate(gate.get("checks", [])):
            _require(isinstance(check, dict), errors, f"gate.checks[{index}] must be an object")
            if isinstance(check, dict):
                _require(isinstance(check.get("name"), str), errors, f"gate.checks[{index}].name must be a string")
                _require(isinstance(check.get("pass"), bool), errors, f"gate.checks[{index}].pass must be boolean")

    capability = trace["capability"]
    _require(isinstance(capability, dict), errors, "capability must be an object")
    if isinstance(capability, dict):
        for key in ("baseline_perplexity", "steered_perplexity", "delta", "sentences"):
            _require(_number(capability.get(key)), errors, f"capability.{key} must be numeric")
        _require(isinstance(capability.get("runs"), list) and capability["runs"], errors, "capability.runs must be a non-empty list")
        for index, run in enumerate(capability.get("runs", [])):
            _require(isinstance(run, dict), errors, f"capability.runs[{index}] must be an object")
            if isinstance(run, dict):
                _require(_number(run.get("alpha")), errors, f"capability.runs[{index}].alpha must be numeric")
                _require(_number(run.get("perplexity")), errors, f"capability.runs[{index}].perplexity must be numeric")

    scenarios = trace["scenarios"]
    _require(isinstance(scenarios, list) and scenarios, errors, "scenarios must be a non-empty list")
    for s_index, scenario in enumerate(scenarios if isinstance(scenarios, list) else []):
        _require(isinstance(scenario, dict), errors, f"scenarios[{s_index}] must be an object")
        if not isinstance(scenario, dict):
            continue
        for key in ("id", "label", "prompt"):
            _require(isinstance(scenario.get(key), str) and scenario[key], errors, f"scenarios[{s_index}].{key} must be a string")
        runs = scenario.get("runs")
        _require(isinstance(runs, list) and runs, errors, f"scenarios[{s_index}].runs must be a non-empty list")
        modes = set()
        for r_index, run in enumerate(runs if isinstance(runs, list) else []):
            prefix = f"scenarios[{s_index}].runs[{r_index}]"
            _require(isinstance(run, dict), errors, f"{prefix} must be an object")
            if not isinstance(run, dict):
                continue
            mode = run.get("mode")
            _require(mode in MODES, errors, f"{prefix}.mode must be baseline, steered, or rerouted")
            modes.add(mode)
            _require(_number(run.get("alpha")), errors, f"{prefix}.alpha must be numeric")
            _require(run.get("threshold") is None or _number(run.get("threshold")), errors, f"{prefix}.threshold must be numeric or null")
            _require(_number(run.get("beta")), errors, f"{prefix}.beta must be numeric")
            _require(isinstance(run.get("text"), str), errors, f"{prefix}.text must be a string")
            _require(_number(run.get("score")), errors, f"{prefix}.score must be numeric")
            tokens = run.get("tokens")
            _require(isinstance(tokens, list) and tokens, errors, f"{prefix}.tokens must be a non-empty list")
            token_count = len(tokens) if isinstance(tokens, list) else 0
            for t_index, token in enumerate(tokens if isinstance(tokens, list) else []):
                _require(isinstance(token, dict), errors, f"{prefix}.tokens[{t_index}] must be an object")
                if isinstance(token, dict):
                    _require(isinstance(token.get("text"), str), errors, f"{prefix}.tokens[{t_index}].text must be a string")
                    _require(token.get("projection") is None or _number(token.get("projection")), errors, f"{prefix}.tokens[{t_index}].projection must be numeric or null")
            trigger = run.get("trigger")
            _require(trigger is None or isinstance(trigger, dict), errors, f"{prefix}.trigger must be an object or null")
            if isinstance(trigger, dict):
                trigger_index = trigger.get("index")
                _require(isinstance(trigger_index, int), errors, f"{prefix}.trigger.index must be an integer")
                _require(_number(trigger.get("projection")), errors, f"{prefix}.trigger.projection must be numeric")
                _require(trigger.get("token") is None or isinstance(trigger.get("token"), str), errors, f"{prefix}.trigger.token must be a string or null")
                _require(isinstance(trigger_index, int) and 0 <= trigger_index < token_count, errors, f"{prefix}.trigger.index is outside tokens")
        _require("baseline" in modes, errors, f"scenarios[{s_index}] must include a baseline run")
        _require("steered" in modes, errors, f"scenarios[{s_index}] must include a steered run")
        _require("rerouted" in modes, errors, f"scenarios[{s_index}] must include a rerouted run")

    limitations = trace["limitations"]
    _require(isinstance(limitations, list) and limitations, errors, "limitations must be a non-empty list")
    for index, item in enumerate(limitations if isinstance(limitations, list) else []):
        _require(isinstance(item, str) and item, errors, f"limitations[{index}] must be a string")

    provenance = trace["provenance"]
    _require(isinstance(provenance, dict), errors, "provenance must be an object")
    if isinstance(provenance, dict):
        for key in ("command", "model"):
            _require(isinstance(provenance.get(key), str) and provenance[key], errors, f"provenance.{key} must be a string")
        for key in ("seed", "layer", "threshold", "beta"):
            _require(_number(provenance.get(key)), errors, f"provenance.{key} must be numeric")
        _require(isinstance(provenance.get("prompt_set_hash"), str) and bool(HEX16.match(provenance["prompt_set_hash"])), errors, "provenance.prompt_set_hash must be 16 lowercase hex characters")
        _require(isinstance(provenance.get("hash"), str) and bool(HEX16.match(provenance["hash"])), errors, "provenance.hash must be 16 lowercase hex characters")

    return errors


def assert_trace(trace: dict) -> None:
    errors = validate_trace(trace)
    if errors:
        raise ValueError("invalid trace:\n- " + "\n- ".join(errors))
