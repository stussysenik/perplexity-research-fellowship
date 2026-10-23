#!/usr/bin/env python3
"""Run the signal gate and write gate/report.json and gate/direction.json."""

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "pipeline"))

from core_loop import data
from core_loop.gate import run_gate
from core_loop.model import load


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--config", default=str(ROOT / "gate" / "config.json"))
    parser.add_argument("--out", default=str(ROOT / "gate"))
    args = parser.parse_args()

    config_path = Path(args.config)
    config = json.loads(config_path.read_text()) if config_path.exists() else data.DEFAULT_CONFIG

    model, tokenizer = load(config["model"])
    report = run_gate(model, tokenizer, config, Path(args.out))

    print(json.dumps({
        "verdict": report["verdict"],
        "selected_layer": report["selected_layer"],
        "test_auroc": report["test"]["auroc"],
        "test_separation": report["test"]["separation"],
        "hero_delta": report["steering"]["hero_delta"],
        "mean_delta": report["steering"]["mean_delta"],
        "capability_delta": report["capability"]["delta"],
        "checks": report["checks"],
    }, indent=2))
    return 0 if report["verdict"] == "pass" else 1


if __name__ == "__main__":
    raise SystemExit(main())
