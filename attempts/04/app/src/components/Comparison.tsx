import type { Run } from "../types";

interface Props {
  baseline: Run;
  active: Run;
}

function label(run: Run): string {
  if (run.mode === "rerouted") return "Circuit breaker / α +40";
  if (run.mode === "baseline") return "Baseline / α 0";
  return `Steered / α +${run.alpha}`;
}

function text(run: Run): string {
  return run.text.trim() || "—";
}

export function Comparison({ baseline, active }: Props) {
  const isBaseline = active.mode === "baseline";
  return (
    <section className="comparison" aria-label="Baseline and selected continuation">
      <article className="run-card">
        <div className="run-top">
          <span className="run-label">Reference / α 0</span>
          <span className="run-score">
            {baseline.score.toFixed(3)}
            <small>HOSTILITY</small>
          </span>
        </div>
        <p className="run-text">“{text(baseline)}”</p>
        <p className="run-note">Same prompt. Greedy decode. No direction added.</p>
      </article>

      <article className={`run-card ${isBaseline ? "" : "active"}`}>
        <div className="run-top">
          <span className="run-label">{label(active)}</span>
          <span className="run-score">
            {active.score.toFixed(3)}
            <small>HOSTILITY</small>
          </span>
        </div>
        <p className="run-text">“{text(active)}”</p>
        <p className="run-note">
          {active.mode === "rerouted"
            ? active.trigger
              ? `Interrupted at token ${active.trigger.index + 1} (projection ${active.trigger.projection.toFixed(2)}); counter-steered for the rest of the continuation.`
              : "Breaker armed; the projection never crossed the threshold. No counter-steer was applied."
            : isBaseline
              ? "No intervention selected. Choose α +20, α +40, or arm the breaker."
              : "Direction added at every forward pass. The continuation is the model's own."}
        </p>
      </article>
    </section>
  );
}
