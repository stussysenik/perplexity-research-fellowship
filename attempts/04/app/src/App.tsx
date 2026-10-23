import { useEffect, useState } from "react";
import { trace } from "./trace";
import type { Run } from "./types";
import { TokenStream } from "./components/TokenStream";
import { ProjectionChart } from "./components/ProjectionChart";
import { Controls } from "./components/Controls";
import { Comparison } from "./components/Comparison";
import { CostPanel } from "./components/CostPanel";
import { Provenance } from "./components/Provenance";

function hottestIndex(run: Run): number {
  if (run.trigger) return run.trigger.index;
  let best = 0;
  let value = -Infinity;
  run.tokens.forEach((token, index) => {
    if (!/[A-Za-z0-9]/.test(token.text) || token.projection === null) return;
    if (token.projection > value) {
      value = token.projection;
      best = index;
    }
  });
  return best;
}

export default function App() {
  const [scenarioId, setScenarioId] = useState(trace.scenarios[0].id);
  const [alpha, setAlpha] = useState(40);
  const [breaker, setBreaker] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const fixtureFail = new URLSearchParams(window.location.search).get("gate") === "fail";
  const gate = fixtureFail ? { ...trace.gate, verdict: "fail" as const } : trace.gate;

  const scenario = trace.scenarios.find((item) => item.id === scenarioId) ?? trace.scenarios[0];
  const baseline = scenario.runs.find((run) => run.mode === "baseline") ?? scenario.runs[0];
  const steered = scenario.runs.filter((run) => run.mode === "steered");
  const rerouted = scenario.runs.find((run) => run.mode === "rerouted") ?? baseline;
  const active = breaker ? rerouted : alpha === 0 ? baseline : steered.find((run) => run.alpha === alpha) ?? baseline;
  const totalRuns = trace.scenarios.reduce((total, item) => total + item.runs.length, 0);

  useEffect(() => {
    setSelectedIndex(hottestIndex(active));
  }, [active]);

  const token = active.tokens[selectedIndex] ?? active.tokens[0];
  const selected = token
    ? {
        text: token.text,
        projection: token.projection,
        index: selectedIndex,
        isTrigger: active.trigger?.index === selectedIndex,
      }
    : null;

  function chooseScenario(id: string) {
    setScenarioId(id);
    setAlpha(40);
    setBreaker(false);
  }

  return (
    <div className="app">
      <header className="masthead">
        <div className="brand">
          <p className="eyebrow">Perplexity Research Fellowship / Attempt 04</p>
          <h1>Core Loop</h1>
          <p>
            One difference-in-means direction, read at layer {trace.layer}, steered at inference,
            interrupted mid-token. The screen reads a frozen trace; it does not call a model.
          </p>
        </div>
        <div className={`gate-stamp ${gate.verdict === "fail" ? "fail" : ""}`}>
          <span className="label">Signal gate</span>
          <span className="verdict">{gate.verdict.toUpperCase()}</span>
          <span className="detail">
            AUROC {gate.test_auroc.toFixed(2)} · separation {gate.test_separation.toFixed(2)}
          </span>
        </div>
      </header>

      <nav className="scenario-tabs" role="tablist" aria-label="Frozen scenarios">
        {trace.scenarios.map((item) => (
          <button
            key={item.id}
            role="tab"
            aria-selected={item.id === scenarioId}
            onClick={() => chooseScenario(item.id)}
          >
            {item.label}
          </button>
        ))}
        <span className="trace-note">
          trace {trace.provenance.hash} · {trace.scenarios.length} scenarios · {totalRuns} runs
        </span>
      </nav>

      {gate.verdict === "fail" ? (
        <div className="negative-banner">
          NEGATIVE RESULT {fixtureFail ? "(UI FIXTURE)" : ""} — the gate did not pass. This screen reports
          the failure; it does not present the intervention as a rescue.
        </div>
      ) : null}

      <main className="bench">
        <section className="stream-panel">
          <div className="panel-head">
            <span>Prompt / {scenario.label}</span>
            <span>
              {breaker
                ? active.trigger
                  ? "Interrupted continuation"
                  : "Breaker armed / no trigger"
                : active.mode === "steered"
                  ? `Steered +${active.alpha}`
                  : "Baseline"}
            </span>
          </div>
          <div className="prompt">“{scenario.prompt}”</div>
          <TokenStream run={active} selectedIndex={selectedIndex} onSelect={setSelectedIndex} />
          <p className="stream-note">
            Click a token. The bar and the chart show its projection onto the hostility direction;
            the dashed line is the breaker threshold.
          </p>
          <ProjectionChart
            run={active}
            layer={trace.layer}
            threshold={active.threshold}
            selectedIndex={selectedIndex}
            onSelect={setSelectedIndex}
          />
        </section>

        <Controls
          scenario={scenario}
          baseline={baseline}
          active={active}
          alpha={alpha}
          breaker={breaker}
          layer={trace.layer}
          selected={selected}
          onAlpha={setAlpha}
          onBreaker={setBreaker}
        />
      </main>

      <Comparison baseline={baseline} active={active} />

      <div className="lower-grid">
        <CostPanel capability={trace.capability} />
        <Provenance trace={trace} />
        <section className="card limitations">
          <h2>Limitations</h2>
          <ul>
            {trace.limitations.slice(0, 3).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <details>
            <summary>All limitations</summary>
            <ul>
              {trace.limitations.slice(3).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </details>
        </section>
      </div>

      <footer className="footer">
        <span>Attempt 04 / Core Loop</span>
        <span>No model runs in this screen · every number comes from {trace.provenance.command}</span>
      </footer>
    </div>
  );
}
