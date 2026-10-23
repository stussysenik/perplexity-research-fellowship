import type { Run, Scenario } from "../types";

interface Selected {
  text: string;
  projection: number | null;
  index: number;
  isTrigger: boolean;
}

interface Props {
  scenario: Scenario;
  baseline: Run;
  active: Run;
  alpha: number;
  breaker: boolean;
  layer: number;
  selected: Selected | null;
  onAlpha: (alpha: number) => void;
  onBreaker: (armed: boolean) => void;
}

export function Controls({ scenario, baseline, active, alpha, breaker, layer, selected, onAlpha, onBreaker }: Props) {
  const steered = scenario.runs.filter((run) => run.mode === "steered");
  const trigger = active.trigger;
  const mode = breaker ? "CIRCUIT BREAKER" : active.mode === "baseline" ? "BASELINE" : "STEERED";
  const delta = active.score - baseline.score;

  return (
    <aside className="controls" aria-label="Intervention controls">
      <section className="control-block">
        <h2>Intervention</h2>
        <div className="segmented" role="group" aria-label="Steering coefficient">
          <button aria-pressed={!breaker && alpha === 0} onClick={() => { onBreaker(false); onAlpha(0); }}>
            α 0
            <small>{baseline.score.toFixed(3)}</small>
          </button>
          {steered.map((run) => (
            <button
              key={run.alpha}
              aria-pressed={!breaker && alpha === run.alpha}
              onClick={() => { onBreaker(false); onAlpha(run.alpha); }}
            >
              α +{run.alpha}
              <small>{run.score.toFixed(3)}</small>
            </button>
          ))}
        </div>

        <div className="switch">
          <div>
            Circuit breaker
            <small>projection &gt; {active.threshold ?? 12.0} · counter-steer {active.beta || -80}</small>
          </div>
          <button
            className="switch-track"
            role="switch"
            aria-checked={breaker}
            aria-label="Arm circuit breaker"
            onClick={() => onBreaker(!breaker)}
          >
            <span />
          </button>
        </div>

        <div className="readout" aria-live="polite">
          <div>MODE <strong>{mode}</strong></div>
          <div>α <strong>{active.alpha}</strong> · HOSTILITY <strong>{active.score.toFixed(3)}</strong></div>
          <div>Δ BASELINE <strong>{delta >= 0 ? "+" : ""}{delta.toFixed(3)}</strong></div>
          <div>
            TRIGGER <strong>{trigger ? `token ${trigger.index + 1} @ ${trigger.projection.toFixed(2)}` : "none"}</strong>
          </div>
        </div>
      </section>

      <section className="control-block token-readout">
        <h2>Selected token</h2>
        {selected ? (
          <>
            <div className="token-name">“{selected.text.trim() || "space"}”</div>
            <div className="value">{selected.projection === null ? "—" : selected.projection.toFixed(2)}</div>
            <div className="readout">
              <div>POSITION <strong>{selected.index + 1}</strong> · LAYER <strong>{layer}</strong></div>
              <div>
                {active.mode !== "rerouted"
                  ? "BREAKER NOT ARMED"
                  : selected.isTrigger
                    ? "TRIGGERED THE BREAKER"
                    : active.trigger
                      ? "BELOW THE BREAKER THRESHOLD"
                      : "NO TRIGGER OCCURRED"}
              </div>
            </div>
          </>
        ) : (
          <p className="cost-note">Select a token in the stream.</p>
        )}
      </section>
    </aside>
  );
}
