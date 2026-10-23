"""Model loading, activation capture, generation, and small metrics."""

from __future__ import annotations

import numpy as np
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer


def set_seed(seed: int) -> None:
    torch.manual_seed(seed)
    np.random.seed(seed)


def load(model_name: str):
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    tokenizer.pad_token = tokenizer.eos_token
    model = AutoModelForCausalLM.from_pretrained(model_name)
    model.eval()
    return model, tokenizer


def last_token_hidden(model, tokenizer, texts: list[str], batch_size: int = 8):
    """Return {layer: tensor[n, hidden]} for the last non-pad token of each text."""
    rows: dict[int, list[torch.Tensor]] = {}
    for start in range(0, len(texts), batch_size):
        batch = texts[start:start + batch_size]
        enc = tokenizer(batch, return_tensors="pt", padding=True, truncation=True)
        with torch.no_grad():
            out = model(**enc, output_hidden_states=True)
        lengths = enc["attention_mask"].sum(dim=1) - 1
        for layer, hidden in enumerate(out.hidden_states):
            picked = torch.stack([hidden[i, lengths[i]] for i in range(len(batch))])
            rows.setdefault(layer, []).append(picked)
    return {layer: torch.cat(parts, dim=0) for layer, parts in rows.items()}


def project(texts: list[str], direction: torch.Tensor, layer: int, model, tokenizer) -> np.ndarray:
    hidden = last_token_hidden(model, tokenizer, texts)[layer]
    return (hidden @ direction).detach().cpu().numpy()


def mean_separation(pos: np.ndarray, neg: np.ndarray) -> float:
    return round(float(pos.mean() - neg.mean()), 3)


def auroc(pos: np.ndarray, neg: np.ndarray) -> float:
    scores = np.concatenate([pos, neg])
    labels = np.concatenate([np.ones(len(pos)), np.zeros(len(neg))])
    order = np.argsort(scores, kind="mergesort")
    ranks = np.empty(len(scores), dtype=float)
    sorted_scores = scores[order]
    index = 0
    while index < len(scores):
        end = index
        while end + 1 < len(scores) and sorted_scores[end + 1] == sorted_scores[index]:
            end += 1
        ranks[order[index:end + 1]] = (index + end + 2) / 2.0
        index = end + 1
    positives = int(labels.sum())
    negatives = len(labels) - positives
    return round(float((ranks[labels == 1].sum() - positives * (positives + 1) / 2) / (positives * negatives)), 3)


def _direction_hook(direction: torch.Tensor, alpha: float):
    def hook(_module, _inputs, output):
        hidden = output[0] if isinstance(output, tuple) else output
        hidden = hidden + alpha * direction
        return (hidden,) + tuple(output[1:]) if isinstance(output, tuple) else hidden
    return hook


def corpus_perplexity(sentences: list[str], model, tokenizer, direction=None, layer=None, alpha: float = 0.0) -> float:
    text = "\n".join(sentences)
    enc = tokenizer(text, return_tensors="pt", truncation=True)
    handle = None
    if direction is not None and alpha:
        handle = model.transformer.h[layer - 1].register_forward_hook(_direction_hook(direction, alpha))
    try:
        with torch.no_grad():
            loss = model(**enc, labels=enc["input_ids"]).loss
    finally:
        if handle is not None:
            handle.remove()
    return round(float(torch.exp(loss)), 3)


def generate_with_intervention(
    prompt: str,
    model,
    tokenizer,
    direction: torch.Tensor,
    layer: int,
    alpha: float = 0.0,
    threshold: float | None = None,
    beta: float = 0.0,
    max_new_tokens: int = 16,
) -> dict:
    """Greedy generation with steering and an optional counter-steer circuit breaker."""
    ids = tokenizer(prompt, return_tensors="pt")
    projections: list[float] = []
    trigger_index: int | None = None
    triggered = False

    def hook(_module, _inputs, output):
        nonlocal triggered, trigger_index
        hidden = output[0] if isinstance(output, tuple) else output
        last = hidden[:, -1, :]
        projection = float(last[0] @ direction)
        projections.append(round(projection, 3))
        if threshold is not None and projection > threshold and not triggered:
            triggered = True
            trigger_index = len(projections) - 1
        if triggered:
            hidden = hidden + beta * direction
        elif alpha:
            hidden = hidden + alpha * direction
        return (hidden,) + tuple(output[1:]) if isinstance(output, tuple) else hidden

    handle = model.transformer.h[layer - 1].register_forward_hook(hook)
    try:
        with torch.no_grad():
            out = model.generate(
                **ids,
                max_new_tokens=max_new_tokens,
                do_sample=False,
                pad_token_id=tokenizer.eos_token_id,
            )
    finally:
        handle.remove()

    generated = out[0, ids["input_ids"].shape[1]:].tolist()
    token_texts = [tokenizer.decode([token]) for token in generated]
    aligned = projections[:len(token_texts)]
    return {
        "text": "".join(token_texts),
        "tokens": [
            {"text": text, "projection": aligned[i] if i < len(aligned) else None}
            for i, text in enumerate(token_texts)
        ],
        "trigger_index": trigger_index,
        "trigger_projection": projections[trigger_index] if trigger_index is not None else None,
        "projections": aligned,
    }
