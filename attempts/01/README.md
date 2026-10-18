# EpistemicCanvas — Attempt 01

React prototype of the PRD (`../../PRD.md`): a spatial reasoning workspace replacing the opaque chat box. Fully mocked, zero backend.

## Run

```sh
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # tsc --noEmit + vite build
```

## What this attempt demonstrates (PRD → UI mapping)

| PRD feature | Implementation |
| --- | --- |
| Provenance & Source Tree | Every sentence is a claim block with provenance chips (`S2 ▲` / `S4 ✕` / `S7 ±`) that jump to the source in the Evidence plate; sources back-link to claims. |
| Conflict & agreement indicators | Stance glyphs + hatching for contradiction; tier-weighted confidence meter per claim (luminance, not hue). |
| De-blackboxed agentic scaffolding | Agent Trace plate renders the full Tree-of-Thought (decompose → query → verify → conflict → pruned); the Inspector shows why a query was issued, what was discarded, and the confidence math. |
| Granular epistemic editing | Hover any sentence → REGENERATE (streams a variant in place), FORK (spawns a first-class fork node in the tree), CHALLENGE (docks confidence without counter-evidence). |
| Counterfactual probing | Probe chips (BULLISH / BEARISH / SCOPE) re-weight claim confidence, add variant claims, and graft branch nodes into the tree — revertible. |
| Absence is meaningful | Claim `C2.3` renders with no citation — `∅ UNSUPPORTED` — a deliberate laundering specimen. |
| Luminance, not hue | Strict monochrome palette (`--paper / --ink / --hand / --rule`), hatching instead of red/green. |

## Mock scenario

Research question: *“Will sodium-ion cells displace LFP in grid-scale storage by 2030?”* — 8 sources across four reliability tiers (incl. one tertiary Substack as a laundering trap), 8 base claims in four sections, a 12-node agent tree, and 3 counterfactual probes. All data in `src/mock/graph.ts`.

## Stack

Vite 7 · React 19 · TypeScript strict · Tailwind CSS v4 (`@theme` tokens). State is a single immutable reducer graph (`src/store/graph.tsx`) — no external state lib.

## Next attempts / known gaps

- Regenerating a probe-added variant while that probe is reverted can leave claim text orphaned from its variant list.
- Counterfactual probes are additive only; no full re-synthesis simulation.
- Forked inquiries register as tree nodes but don’t open sibling plates yet.
- No keyboard-only navigation beyond Escape-to-deselect; no persistence.
