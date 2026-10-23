#!/usr/bin/env python3
"""Generate the frozen trace consumed by the web lab bench."""

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "pipeline"))

from core_loop import data
from core_loop.gate import load_direction
from core_loop.model import load
from core_loop.trace import build_trace, write_trace


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--config", default=str(ROOT / "gate" / "config.json"))
    parser.add_argument("--gate", default=str(ROOT / "gate" / "report.json"))
    parser.add_argument("--direction", default=str(ROOT / "gate" / "direction.json"))
    parser.add_argument("--out", default=str(ROOT / "trace" / "hero.json"))
    parser.add_argument("--app", default=str(ROOT / "app" / "src" / "trace.json"))
    args = parser.parse_args()

    config_path = Path(args.config)
    config = json.loads(config_path.read_text()) if config_path.exists() else data.DEFAULT_CONFIG
    direction, meta = load_direction(Path(args.direction))
    gate_report = json.loads(Path(args.gate).read_text())
    model, tokenizer = load(config["model"])
    trace = build_trace(model, tokenizer, direction, meta["layer"], config, gate_report, meta)
    path = write_trace(trace, Path(args.out).parent, Path(args.app).parent)
    print(json.dumps({
        "trace": str(path),
        "hash": trace["provenance"]["hash"],
        "gate": trace["gate"]["verdict"],
        "scenarios": [scenario["id"] for scenario in trace["scenarios"]],
    }, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
