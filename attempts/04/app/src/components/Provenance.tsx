import { useState } from "react";
import type { Trace } from "../types";

interface Props {
  trace: Trace;
}

export function Provenance({ trace }: Props) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(trace.provenance.command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="card provenance">
      <h2>Provenance</h2>
      <dl>
        <dt>Trace</dt>
        <dd>{trace.provenance.hash}</dd>
        <dt>Prompt set</dt>
        <dd>{trace.prompt_set_hash}</dd>
        <dt>Model</dt>
        <dd>{trace.model}</dd>
        <dt>Layer</dt>
        <dd>{trace.layer}</dd>
        <dt>Concept</dt>
        <dd>{trace.concept}</dd>
        <dt>Seed</dt>
        <dd>{trace.seed}</dd>
        <dt>Command</dt>
        <dd>{trace.provenance.command}</dd>
      </dl>
      <button className="copy" onClick={copy}>{copied ? "Copied" : "Copy command"}</button>
    </section>
  );
}
