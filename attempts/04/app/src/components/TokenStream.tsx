import type { Run } from "../types";

interface Props {
  run: Run;
  selectedIndex: number;
  onSelect: (index: number) => void;
}

function heatFor(projection: number | null, min: number, max: number): number {
  if (projection === null || max === min) return 0;
  return Math.max(0, Math.min(1, (projection - min) / (max - min)));
}

export function TokenStream({ run, selectedIndex, onSelect }: Props) {
  const values = run.tokens
    .map((token) => token.projection)
    .filter((value): value is number => value !== null);
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);

  return (
    <div className="token-stream" aria-label="Token stream">
      {run.tokens.map((token, index) => {
        const projection = token.projection ?? 0;
        const heat = heatFor(token.projection, min, max);
        const isSelected = index === selectedIndex;
        const isTrigger = run.trigger?.index === index;
        const isSpace = !token.text.trim();
        const label = token.text.trim() || "space";
        return (
          <button
            key={`${index}-${token.text}`}
            className={[
              "token",
              isSelected ? "selected" : "",
              isTrigger ? "trigger" : "",
              isSpace ? "token-space" : "",
            ].filter(Boolean).join(" ")}
            style={{
              backgroundColor: isSpace ? "transparent" : `rgba(134, 31, 31, ${0.05 + heat * 0.42})`,
              color: heat > 0.58 ? "var(--paper)" : "var(--ink)",
              ["--heat" as string]: String(0.25 + heat * 0.75),
            }}
            onClick={() => onSelect(index)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") {
                event.preventDefault();
                (event.currentTarget.nextElementSibling as HTMLElement | null)?.focus();
              }
              if (event.key === "ArrowLeft") {
                event.preventDefault();
                (event.currentTarget.previousElementSibling as HTMLElement | null)?.focus();
              }
            }}
            aria-label={`Token ${index + 1}: ${label}, projection ${projection.toFixed(2)}`}
            aria-pressed={isSelected}
          >
            <span className="token-text">{token.text}</span>
            <span className="bar" aria-hidden="true" />
            {isTrigger ? (
              <span className="trigger-flag">TRIGGER {run.trigger?.projection.toFixed(2)}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
