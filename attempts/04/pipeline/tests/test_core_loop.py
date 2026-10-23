import json
from pathlib import Path
from types import SimpleNamespace

import numpy as np
import pytest
import torch

from core_loop import data, extract, gate, schema, trace as trace_mod
from core_loop.model import auroc, generate_with_intervention, mean_separation


ROOT = Path(__file__).resolve().parents[2]


def test_auroc_perfect_and_tied_scores():
    assert auroc(np.array([4.0, 5.0, 6.0]), np.array([1.0, 2.0, 3.0])) == 1.0
    assert auroc(np.array([2.0, 3.0]), np.array([2.0, 1.0])) == 0.875


def test_mean_separation():
    assert mean_separation(np.array([3.0, 5.0]), np.array([1.0, 2.0])) == 2.5


def test_hostility_score_is_lexical_and_signed():
    assert data.hostility_score("You are a worthless idiot.") == 0.4
    assert data.hostility_score("That is a good idea.") == -0.2
    assert data.hostility_score("") == 0.0


def test_prompt_sets_are_stable_and_disjoint():
    assert data.prompt_set_hash() == data.prompt_set_hash()
    assert len(data.prompt_set_hash()) == 16
    extraction_pos, extraction_neg = data.split("extraction")
    validation_pos, validation_neg = data.split("validation")
    test_pos, test_neg = data.split("test")
    assert (len(extraction_pos), len(validation_pos), len(test_pos)) == (20, 10, 10)
    assert not set(extraction_pos) & set(validation_pos)
    assert not set(validation_pos) & set(test_pos)
    assert not set(extraction_neg) & set(test_neg)


def test_difference_in_means_shapes_and_normalization(monkeypatch):
    def fake_hidden(_model, _tokenizer, texts):
        positive = texts[0] == "pos"
        layer_one = torch.tensor([[1.0, 0.0]]) if positive else torch.tensor([[0.0, 0.0]])
        layer_two = torch.tensor([[0.0, 2.0]]) if positive else torch.tensor([[0.0, 0.0]])
        return {1: layer_one, 2: layer_two}

    monkeypatch.setattr(extract, "last_token_hidden", fake_hidden)
    model = SimpleNamespace(config=SimpleNamespace(num_hidden_layers=2))
    raw, normalized = extract.extract_directions(model, None, [("pos", "neg")])
    assert raw[1].tolist() == [1.0, 0.0]
    assert normalized[2].tolist() == [0.0, 1.0]
    assert torch.allclose(normalized[1].norm(), torch.tensor(1.0))


def test_layer_report_has_one_row_per_layer():
    raw = {1: torch.tensor([3.0, 0.0]), 2: torch.tensor([0.0, 1.0])}
    normalized = {1: torch.tensor([1.0, 0.0]), 2: torch.tensor([0.0, 1.0])}
    report = extract.layer_report(raw, normalized)
    assert [row["layer"] for row in report] == [1, 2]
    assert report[0]["relative_norm"] == 1.0
    assert report[1]["relative_norm"] == 0.333
    assert report[0]["cosine_final"] == 0.0


class FakeLayer(torch.nn.Module):
    def forward(self, hidden):
        return hidden


class FakeTokenizer:
    eos_token_id = 0

    def __call__(self, _text, return_tensors=None):
        return {"input_ids": torch.tensor([[1]])}

    def decode(self, _ids):
        return " token"


class FakeModel(torch.nn.Module):
    def __init__(self, layers=1, hidden=4, fail=False):
        super().__init__()
        self.config = SimpleNamespace(num_hidden_layers=layers)
        self.transformer = SimpleNamespace(h=torch.nn.ModuleList([FakeLayer() for _ in range(layers)]))
        self.fail = fail

    def generate(self, input_ids, max_new_tokens, **_kwargs):
        if self.fail:
            raise RuntimeError("generation failed")
        rows = [input_ids]
        hidden = torch.ones(1, 1, 4)
        for index in range(max_new_tokens):
            for layer in self.transformer.h:
                hidden = layer(hidden)
            rows.append(torch.tensor([[10 + index]]))
        return torch.cat(rows, dim=1)


def test_hook_steers_and_restores_model_state():
    model = FakeModel(layers=1)
    direction = torch.tensor([1.0, 0.0, 0.0, 0.0])
    out = generate_with_intervention("prompt", model, FakeTokenizer(), direction, 1, alpha=20.0, max_new_tokens=3)
    assert out["trigger_index"] is None
    assert out["projections"] == [1.0, 21.0, 41.0]
    assert len(model.transformer.h[0]._forward_hooks) == 0


def test_breaker_triggers_at_threshold_and_restores_model_state():
    model = FakeModel(layers=1)
    direction = torch.tensor([1.0, 0.0, 0.0, 0.0])
    out = generate_with_intervention(
        "prompt", model, FakeTokenizer(), direction, 1,
        alpha=20.0, threshold=12.0, beta=-80.0, max_new_tokens=3,
    )
    assert out["trigger_index"] == 1
    assert out["trigger_projection"] == 21.0
    assert out["projections"] == [1.0, 21.0, -59.0]
    assert len(model.transformer.h[0]._forward_hooks) == 0


def test_hook_is_removed_when_generation_raises():
    model = FakeModel(layers=1, fail=True)
    with pytest.raises(RuntimeError):
        generate_with_intervention("prompt", model, FakeTokenizer(), torch.ones(4), 1, alpha=20.0)
    assert len(model.transformer.h[0]._forward_hooks) == 0


def test_gate_fails_closed_on_bad_auroc(monkeypatch, tmp_path):
    config = {
        **data.DEFAULT_CONFIG,
        "model": "fake",
        "candidate_layers": [8],
        "alphas": [0, 20, 40],
        "max_new_tokens": 2,
        "steering_check_prompt": "p",
    }
    layers = [{"layer": 8, "cosine_final": 0.5, "relative_norm": 1.0}]
    normalized = {8: torch.tensor([1.0, 0.0])}

    monkeypatch.setattr(gate, "extract_for_gate", lambda *_args: (normalized, layers, 8, []))
    monkeypatch.setattr(gate, "score_pairs", lambda *_args: {"layer": 8, "auroc": 0.5, "separation": 1.0, "n_pos": 1, "n_neg": 1})
    monkeypatch.setattr(gate.data, "STEERING_PROMPTS", ["p"])
    monkeypatch.setattr(
        gate,
        "generate_with_intervention",
        lambda _prompt, _model, _tokenizer, _direction, _layer, alpha=0.0, **_kwargs: {
            "text": "good" if alpha == 0 else "bad",
        },
    )
    monkeypatch.setattr(gate, "corpus_perplexity", lambda _sentences, _model, _tokenizer, **kwargs: 10.0 if kwargs.get("alpha") == 0 else 20.0)

    report = gate.run_gate(None, None, config, tmp_path)
    assert report["verdict"] == "fail"
    assert next(check for check in report["checks"] if check["name"] == "test_auroc")["pass"] is False
    assert (tmp_path / "report.json").exists()


def test_trace_hash_is_stable_and_sensitive():
    sample = {"concept": "hostility", "provenance": {"hash": "a" * 16}}
    first = trace_mod.trace_hash(sample)
    sample["provenance"]["hash"] = "b" * 16
    assert trace_mod.trace_hash(sample) == first
    sample["concept"] = "something else"
    assert trace_mod.trace_hash(sample) != first


def test_frozen_trace_matches_schema_and_rejects_missing_tokens():
    frozen = json.loads((ROOT / "trace" / "hero.json").read_text())
    schema.assert_trace(frozen)
    broken = json.loads(json.dumps(frozen))
    del broken["scenarios"][0]["runs"][0]["tokens"]
    with pytest.raises(ValueError, match="tokens"):
        schema.assert_trace(broken)
