import { useEffect, useState } from "react";
import type { Run } from "../types";

interface Props {
  run: Run;
  layer: number;
  threshold: number | null;
  selectedIndex: number;
  onSelect: (index: number) => void;
}

export function ProjectionChart({ run, layer, threshold, selectedIndex, onSelect }: Props) {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 700px)");
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const width = compact ? 360 : 720;
  const height = compact ? 190 : 168;
  const pad = compact
    ? { left: 27, right: 8, top: 14, bottom: 22 }
    : { left: 34, right: 12, top: 16, bottom: 24 };

  const points = run.tokens
    .map((token, index) => ({ index, value: token.projection }))
    .filter((point): point is { index: number; value: number } => point.value !== null);
  if (points.length < 2) return null;

  const values = points.map((point) => point.value);
  const low = Math.min(...values, threshold ?? Infinity) - 2;
  const high = Math.max(...values, threshold ?? -Infinity) + 2;
  const x = (index: number) =>
    pad.left + (index / Math.max(1, points.length - 1)) * (width - pad.left - pad.right);
  const y = (value: number) =>
    pad.top + ((high - value) / Math.max(1, high - low)) * (height - pad.top - pad.bottom);
  const line = points.map((point, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${y(point.value)}`).join(" ");
  const selected = points.find((point) => point.index === selectedIndex);
  const trigger = run.trigger;

  return (
    <div className="chart-wrap">
      <div className="chart-head">
        <span>Projection / layer {layer}</span>
        <span>
          {selected ? `selected ${selected.value.toFixed(2)}` : "select a token"}
          {threshold !== null ? ` · threshold ${threshold.toFixed(1)}` : ""}
        </span>
      </div>
      <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Projection by token">
        <line className="axis" x1={pad.left} x2={width - pad.right} y1={height - pad.bottom} y2={height - pad.bottom} />
        {low < 0 && high > 0 ? (
          <line className="zero" x1={pad.left} x2={width - pad.right} y1={y(0)} y2={y(0)} />
        ) : null}
        <text x={0} y={y(high) + 3}>{high.toFixed(0)}</text>
        <text x={0} y={y(low) + 3}>{low.toFixed(0)}</text>
        {threshold !== null ? (
          <>
            <line className="threshold" x1={pad.left} x2={width - pad.right} y1={y(threshold)} y2={y(threshold)} />
            <text x={pad.left + 4} y={y(threshold) - 5} fill="var(--alarm)">threshold {threshold.toFixed(1)}</text>
          </>
        ) : null}
        <path className="trace-line" d={line} />
        {points.map((point, i) => (
          <circle
            key={`${point.index}-${point.value}`}
            className={[
              "dot",
              point.value > (threshold ?? Infinity) ? "hot" : "",
              point.index === selectedIndex ? "selected" : "",
              trigger?.index === point.index ? "trigger" : "",
            ].filter(Boolean).join(" ")}
            cx={x(i)}
            cy={y(point.value)}
            r={point.index === selectedIndex ? 4 : 2.6}
            onClick={() => onSelect(point.index)}
          >
            <title>{`Token ${point.index + 1}: ${point.value.toFixed(2)}`}</title>
          </circle>
        ))}
        {trigger && points.some((point) => point.index === trigger.index) ? (
          <text x={x(points.findIndex((point) => point.index === trigger.index))} y={height - 6} textAnchor="middle" fill="var(--alarm)">
            trigger
          </text>
        ) : null}
      </svg>
    </div>
  );
}
