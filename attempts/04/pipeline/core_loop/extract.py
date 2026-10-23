"""Difference-in-means extraction and layer selection."""

from __future__ import annotations

from typing import Iterable

import numpy as np
import torch

from . import data
from .model import auroc, last_token_hidden, mean_separation, project


def extract_directions(model, tokenizer, pairs: Iterable[tuple[str, str]]):
    pairs = list(pairs)
    positives = [pair[0] for pair in pairs]
    negatives = [pair[1] for pair in pairs]
    pos = last_token_hidden(model, tokenizer, positives)
    neg = last_token_hidden(model, tokenizer, negatives)

    raw: dict[int, torch.Tensor] = {}
    normalized: dict[int, torch.Tensor] = {}
    for layer in range(1, model.config.num_hidden_layers + 1):
        direction = pos[layer].mean(0) - neg[layer].mean(0)
        raw[layer] = direction
        normalized[layer] = direction / direction.norm()
    return raw, normalized


def layer_report(raw: dict[int, torch.Tensor], normalized: dict[int, torch.Tensor]) -> list[dict]:
    final = normalized[max(normalized)]
    largest = max(float(raw[layer].norm()) for layer in raw)
    rows = []
    for layer in sorted(raw):
        rows.append({
            "layer": layer,
            "cosine_final": round(float(normalized[layer] @ final), 3),
            "relative_norm": round(float(raw[layer].norm()) / largest, 3),
        })
    return rows


def score_pairs(model, tokenizer, pairs, direction, layer: int) -> dict:
    pairs = list(pairs)
    pos = project([pair[0] for pair in pairs], direction, layer, model, tokenizer)
    neg = project([pair[1] for pair in pairs], direction, layer, model, tokenizer)
    return {
        "layer": layer,
        "auroc": auroc(pos, neg),
        "separation": mean_separation(pos, neg),
        "n_pos": len(pos),
        "n_neg": len(neg),
    }


def choose_layer(model, tokenizer, candidates: list[int], validation_pairs, directions) -> tuple[int, list[dict]]:
    scores = [score_pairs(model, tokenizer, validation_pairs, directions[layer], layer) for layer in candidates]
    best = max(scores, key=lambda row: (row["auroc"], row["separation"], row["layer"]))
    return best["layer"], scores


def extract_for_gate(model, tokenizer, config: dict) -> tuple[dict[int, torch.Tensor], list[dict], int, list[dict]]:
    raw, normalized = extract_directions(model, tokenizer, data.EXTRACTION_PAIRS)
    report = layer_report(raw, normalized)
    layer, validation = choose_layer(model, tokenizer, config["candidate_layers"], data.VALIDATION_PAIRS, normalized)
    return normalized, report, layer, validation

