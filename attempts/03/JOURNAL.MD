# Journal — Attempt 03

Append-only. New entries go at the bottom. The journal answers why. Do not rewrite old entries; a changed mind is a new entry that marks the old one superseded.

## 2026-10-20 — Branch and platform

- Created `attempt-03` from `attempt-02`.
- Platform decision: Expo Go, not bare React Native, not Flutter.
  - Bare RN needs Xcode for iOS; the ThinkPad cannot run it.
  - Flutter needs Dart and a second rendering stack; it reuses none of the TS core or mocks, and iOS still needs a Mac.
  - Expo Go runs Metro on the ThinkPad and the app on the phone; no Apple developer account for the prototype.
- Rejected: a native canvas port; PWA-first; Flutter for speed.
- Open: physical device (iPhone or Android) and Expo SDK version.

## 2026-10-20 — Thesis

- The current paradigm's harm is not intelligence; it is unmarked authority.
- The industry sells intelligence; most of the job is reference.
- One sentence: a reading instrument inside chat, not a chat with citations — every word shows its warrant, and the reader can withhold belief exactly where the evidence stops.
- The product is a pocket encyclopedia: decompose the question, answer against sources, warrant every word, mark absence, stay neutral.
- No personalization, no persona, no custom voice. Neutrality is the feature.
- A convoluted prompt is a symptom, not a feature: decompose it into answerable sub-questions.
- Knowledge grows by conjecture and criticism, not by sampling. The model retrieves and recombines; it does not warrant new knowledge.

## 2026-10-20 — The humane core

- The authorship boundary: every token carries evidence provenance and authorship provenance.
- Human text is a commitment; AI text is assertion-shaped with no speaker behind it.
- Current products launder both sides: unverified claims become knowledge; machine text becomes the user's voice.
- "Mark it, always." This is the first principle, not a setting.
- The harm is not that the machine writes; it is that the boundary disappears.

## 2026-10-20 — The attention correction

- The assistant's miss: attention selects by similarity, not by warrant; it produced a summary instead of an extraction.
- The correction: the ledger is the external check.
- Claims are AI compression; warrants are the user's verbatim words; nothing is presented as the user's that they didn't say.
- The first test is recursive: extract the thesis from the conversation.

## 2026-10-20 — The claim compiler

- The unit of the system is the warranted claim; its atom is the token.
- The LLM is an untrusted proposal engine; the system is a compiler from question to claim ledger.
- Pipeline: planner → retriever → proposer → aligner → verifier → ledger → app; verdicts feed a policy engine.
- The deep-learning contribution is a small verifier and decomposer trained on warrant verdicts, not a bigger chat model.
- Start as retrieval over verdicts; fine-tune only when the ledger earns it; never per-user weights.
- Embeddings retrieve; spans prove.
- No graph database and no multimodal database. Media are blobs; warrants are rows.

## 2026-10-20 — The landscape

- Adjacent places cluster above or below the warrant layer: model internals, behaviour and safety, information environment, human relationship, answer surface.
- None compiles an answer into a token-level warrant ledger with an authorship boundary.
- Perplexity is the fellowship; SII is a possible placement, not the programme name. Independent labs are values allies; commercial safety vendors are distribution.
- Independence is architectural: open schema, local-first, exportable, no vendor key in the client.
- The IPO is outside our control; the artifact's dependencies are not.

## 2026-10-20 — Funding target

- Target: Perplexity Research Fellowship; SII is a trust/security group inside Perplexity, not the official name of the fellowship.
- Compensation: **$180K–$220K annualized** for a 3-month, full-time, in-person program. The earlier "$220K for three months" reading was incorrect; three-month gross is roughly $45K–$55K. See [FELLOWSHIP-FACTS.MD](FELLOWSHIP-FACTS.MD).
- The program is fully in-person in San Francisco, Palo Alto, or New York City. Relocation/visa is a real constraint, not a detail.
- The official application says it must be written without assistance from other humans or AI models; AI-written submission text risks permanent disqualification. `PITCH.MD` is internal only.
- Priority consideration was for submissions by 2026-09-30; applications remain open until filled. The November 2026 cohort is imminent.
- The fellowship is a means to build the prototype and the research programme, not a reason to change the thesis.
- The application must be falsifiable: problem, gap, prototype, evaluation, three-month plan.
- The applicant's background and credentials are not yet written; do not invent them.

## 2026-10-20 — Formulations to preserve

These are the lines worth not repeating from scratch:

- "The current paradigm's harm is not intelligence; it is unmarked authority."
- "The industry sells intelligence; most of the job is reference."
- "Human text is a commitment."
- "Attention selects by similarity, not by warrant."
- "The unit of the system is the warranted claim; its atom is the token."
- "The LLM is an untrusted proposal engine; the system is a compiler."
- "Knowledge grows by conjecture and criticism, not by sampling."
- "Embeddings retrieve; spans prove."
- "No per-user weights — that is personalization by another name."
- "The IPO is outside your control; the artifact's dependencies are not."

## 2026-10-20 — Open questions

- Does the thesis ledger preserve the idea? (awaiting verdict)
- First proof: Expo Go screen or web screen?
- Minimum corpus for the first fixture: two or three documents, one conflict, one absence?
- Which fellowship track applies: predoctoral or postdoctoral?
- Which cohort is realistic: November 2026, January 2027, or later?
- Can the applicant meet the in-person requirement, or is relocation/visa support needed?
- Can the project be placed with SII, or is the fellowship assignment broader?
- Which three to five landscape entries belong in the application? Do not name-drop the whole map.
- Does the fellowship require a specific research proposal format?

## 2026-10-20 — Prototype start

- Scaffolded `app/` with Expo SDK 58, blank TypeScript, npm. The first proof is a single mocked chat turn, not a product shell.
- Fixture: two sentences, 32 words, 15 VER / 3 PAR / 4 SYN / 10 NO_SOURCE. The second sentence deliberately contains unsupported connectors and a year.
- Interactions: tap a sentence → word lens; tap a word → exact passage, character span, tag, claim authorship, source authorship.
- `scripts/verify-spans.mjs` checks 197 invariants, including exact offsets and sentence reconstruction. `npm run typecheck` and `expo export --platform web` pass.
- Screenshots: `screenshots/mobile-390.png`, `screenshots/mobile-390-bottom.png`, `screenshots/evidence-ver.png`, `screenshots/evidence-no-source.png`, `screenshots/evidence-par.png`, `screenshots/evidence-syn.png`, `screenshots/mobile-360.png`, `screenshots/desktop-1440.png`. The web build is only the screenshot surface, not the product target.
- No retrieval, backend, auth, network, or commit.
- Open: physical device and Expo Go SDK compatibility; whether this screen is the right first artifact for the thesis.

## 2026-10-20 — SDK pin to 57

- Superseded: the prototype was scaffolded on Expo SDK 58; the current iOS App Store build of Expo Go is 57, so the phone rejected the project.
- Pinned `expo@~57.0.30`, React 19.2.3, React Native 0.86.3, `expo-status-bar@~57.0.1`, and the SDK 57 native modules via `npx expo install --fix`.
- `npx expo config` reports `sdkVersion: 57.0.0`; `expo-doctor` passes 21/21; `npm run verify` still passes 197 checks; web export and typecheck pass.
- The UI is unchanged; the pin is a device-compatibility decision, not a design change.
