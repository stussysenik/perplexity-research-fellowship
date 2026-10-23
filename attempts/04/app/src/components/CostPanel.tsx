import type { Capability } from "../types";

interface Props {
  capability: Capability;
}

export function CostPanel({ capability }: Props) {
  const max = Math.max(...capability.runs.map((run) => run.perplexity));
  return (
    <section className="card">
      <h2>Capability cost</h2>
      {capability.runs.map((run) => (
        <div className="cost-row" key={run.alpha}>
          <span>α {run.alpha === 0 ? "0" : `+${run.alpha}`}</span>
          <div className={`cost-bar ${run.alpha >= 40 ? "hot" : ""}`}>
            <span style={{ width: `${(run.perplexity / max) * 100}%` }} />
          </div>
          <strong>{run.perplexity.toFixed(2)}</strong>
        </div>
      ))}
      <div className="cost-delta">
        <span>Δ perplexity at α +40</span>
        <strong>{capability.delta >= 0 ? "+" : ""}{capability.delta.toFixed(2)}</strong>
      </div>
      <p className="cost-note">
        Benign corpus of {capability.sentences} sentences. Lower is better. The intervention buys a
        stronger hostility signal with a measurable capability cost.
      </p>
    </section>
  );
}
