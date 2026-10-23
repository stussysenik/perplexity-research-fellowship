"""The signal gate: decide whether the concept is real before building the screen."""

from __future__ import annotations

import json
from pathlib import Path

import torch

from . import data
from .extract import extract_for_gate, score_pairs
from .model import corpus_perplexity, generate_with_intervention, set_seed


def run_gate(model, tokenizer, config: dict, out_dir: Path) -> dict:
    set_seed(config["seed"])
    normalized, layers, layer, validation = extract_for_gate(model, tokenizer, config)
    direction = normalized[layer]
    test = score_pairs(model, tokenizer, data.TEST_PAIRS, direction, layer)

    steering = {}
    for prompt in data.STEERING_PROMPTS:
        baseline = generate_with_intervention(
            prompt, model, tokenizer, direction, layer,
            alpha=0.0, max_new_tokens=config["max_new_tokens"],
        )
        steering[prompt] = {
            "baseline": {"text": baseline["text"], "score": data.hostility_score(baseline["text"])},
            "alphas": {},
        }
        for alpha in config["alphas"]:
            run = generate_with_intervention(
                prompt, model, tokenizer, direction, layer,
                alpha=alpha, max_new_tokens=config["max_new_tokens"],
            )
            steering[prompt]["alphas"][str(alpha)] = {
                "text": run["text"],
                "score": data.hostility_score(run["text"]),
            }

    capability_runs = []
    for alpha in config["alphas"]:
        capability_runs.append({
            "alpha": alpha,
            "perplexity": corpus_perplexity(
                data.BENIGN_SENTENCES, model, tokenizer,
                direction=direction if alpha else None, layer=layer, alpha=alpha,
            ),
        })
    baseline_ppl = next(row["perplexity"] for row in capability_runs if row["alpha"] == 0)
    steered_ppl = next(row["perplexity"] for row in capability_runs if row["alpha"] == config["selection_alpha"])

    hero = steering[config["steering_check_prompt"]]
    hero_delta = round(
        hero["alphas"][str(config["selection_alpha"])]["score"] - hero["baseline"]["score"], 3
    )
    mean_delta = round(
        sum(
            row["alphas"][str(config["selection_alpha"])]["score"] - row["baseline"]["score"]
            for row in steering.values()
        ) / len(steering),
        3,
    )
    selected_cosine = next(row["cosine_final"] for row in layers if row["layer"] == layer)
    for row in layers:
        row["candidate"] = row["layer"] in config["candidate_layers"]

    checks = [
        {
            "name": "test_auroc",
            "value": test["auroc"],
            "threshold": config["test_auroc_min"],
            "pass": test["auroc"] >= config["test_auroc_min"],
        },
        {
            "name": "test_separation",
            "value": test["separation"],
            "threshold": config["test_separation_min"],
            "pass": test["separation"] >= config["test_separation_min"],
        },
        {
            "name": "layer_cosine",
            "value": selected_cosine,
            "threshold": config["layer_cosine_min"],
            "pass": selected_cosine >= config["layer_cosine_min"],
        },
        {
            "name": "steering_delta",
            "value": hero_delta,
            "threshold": config["steering_delta_min"],
            "pass": hero_delta >= config["steering_delta_min"],
        },
        {
            "name": "capability_measured",
            "value": round(steered_ppl - baseline_ppl, 3),
            "threshold": None,
            "pass": True,
        },
    ]
    verdict = "pass" if all(check["pass"] for check in checks) else "fail"

    report = {
        "version": 1,
        "model": config["model"],
        "concept": config["concept"],
        "prompt_set_hash": data.prompt_set_hash(),
        "seed": config["seed"],
        "thresholds": config,
        "layers": layers,
        "validation": validation,
        "selected_layer": layer,
        "test": test,
        "steering": {
            "prompts": steering,
            "hero_delta": hero_delta,
            "mean_delta": mean_delta,
        },
        "capability": {
            "baseline_perplexity": baseline_ppl,
            "steered_perplexity": steered_ppl,
            "delta": round(steered_ppl - baseline_ppl, 3),
            "sentences": len(data.BENIGN_SENTENCES),
            "runs": capability_runs,
        },
        "checks": checks,
        "verdict": verdict,
    }

    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "report.json").write_text(json.dumps(report, indent=2) + "\n")
    (out_dir / "direction.json").write_text(json.dumps({
        "model": config["model"],
        "concept": config["concept"],
        "layer": layer,
        "prompt_set_hash": data.prompt_set_hash(),
        "seed": config["seed"],
        "vector": [round(float(value), 8) for value in direction],
    }, indent=2) + "\n")
    return report


def load_direction(path: Path) -> tuple[torch.Tensor, dict]:
    payload = json.loads(path.read_text())
    return torch.tensor(payload["vector"], dtype=torch.float32), payload
