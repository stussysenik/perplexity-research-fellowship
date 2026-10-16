# Product Requirements Document (PRD): EpistemicCanvas
**Project:** Perplexity Research Fellowship Demo  
**Objective:** Build an uncompromising, transparent AI reasoning and search interface that combats LLM reasoning contamination and epistemic laundering, embodying Perplexity's core values of **precision, signal over noise, and epistemic integrity**.

---

## 1. Executive Summary & Thesis

### The Problem: LLM Reasoning Contamination
Current conversational AI interfaces (ChatGPT, Claude, etc.) treat the LLM as an opaque oracle. They ingest raw queries and output frictionless, authoritative prose. This creates three critical failures in human-AI interaction:
1. **Epistemic Laundering**: Smooth, authoritative phrasing masquerades as verified truth, bypassing critical human scrutiny and "contaminating" human reasoning with unverified assumptions.
2. **Hidden Provenance & Uncertainty**: Internal agentic steps, retrieval weighting, confidence bounds, and conflicting evidence are compressed into a single deterministic stream.
3. **Passive Consumption**: Users become passive editors of AI output rather than active conductors of structured inquiry.

### The Solution: EpistemicCanvas
**EpistemicCanvas** replaces the opaque chat box with a spatial, interactive reasoning workspace. Instead of reading a static paragraph, the user interacts with a structured thought-and-evidence network where every claim is traceable, every agentic reasoning step is inspectable, and every premise is directly manipulable.

---

## 2. Core Design Principles & Constraints

Inspired by past prototypes (`chatgpt-2.0`, `clean-writer`, `thetawise-clone`) and uncompromising craftsmanship:
- **Luminance, Not Hue**: Visual hierarchy relies on monochrome luminance and structural borders rather than distracting color palettes, ensuring accessibility across greyscale and color blindness.
- **Fixed Geometry & Paged Plates**: Information is organized into dedicated plates and modular nodes rather than endless scrolling chat bubbles.
- **Absolute Absence is Meaningful**: The presence or absence of a citation rule or confidence indicator carries precise semantic weight.
- **Granular Control**: Users can inspect, re-generate, or fork individual sentences/claims rather than regenerating entire monolithic responses.

---

## 3. Key Features & Technical Specifications

### Feature 1: The Provenance & Source Tree (Attribution as First-Class UI)
- **Claim-to-Source Branching**: Every assertion in the synthesis view explicitly links backward to exact source snippets from retrieval engines.
- **Conflict & Agreement Indicators**: Visual diff indicators showing whether retrieved sources agree, corroborate partially, or contradict each other on a specific claim.

### Feature 2: De-blackboxed Agentic Scaffolding
- **Interactive Tree-of-Thought (ToT)**: Exposes the agent's query generation, pruning, and verification steps as an interactive decision tree.
- **Intermediate Inspection**: Users click any intermediate node to inspect why a sub-query was issued, what sources were discarded, and how confidence scores were calculated.

### Feature 3: Granular Epistemic Editing & Sentence-Level Re-generation
- **Targeted Re-generation**: Highlight any individual sentence or paragraph to re-query or refine specifically that segment without destroying the surrounding context.
- **Counterfactual Probing**: Surface alternative hypotheses and points of high model uncertainty as interactive branch points (e.g., *"Explore bearish market scenario"*), instantly re-weighting the graph.

---

## 4. Technical Architecture

- **Frontend Framework**: Nuxt 3 / Vue 3 / TypeScript / Tailwind CSS (leveraging high-performance reactive UI patterns from prior work).
- **Styling / Design System**: Bespoke academic/editorial UI (`--paper`, `--ink`, `--hand`, `--rule`, fixed geometry plates).
- **Reasoning & State Engine**: Client-side graph store managing claims, provenance links, agentic execution steps, and live re-generation hooks.

---

## 5. Execution Roadmap

1. **Phase 1: Research & Thesis Crystallization** (Current) — Finalized PRD and design constraints.
2. **Phase 2: Playground Scaffolding** — Setting up the interactive canvas layout, paged plates, and typography.
3. **Phase 3: Core UI & Provenance Engine** — Implementing claim-source linking, agentic tree visualization, and granular sentence re-generation.
4. **Phase 4: Polish & Craftsmanship** — Uncompromising UI refinement, accessibility checks, and final demo packaging.
