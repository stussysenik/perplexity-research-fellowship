# Charter — Attempt 03

Status: draft, awaiting thesis-ledger verdict; proof screen started.
Date: 2026-10-20.
Branch: `attempt-03`.

## The problem

The mainstream paradigm sells intelligence; most of the job is reference. A fluent answer without a warrant is unmarked authority — assertion-shaped text with no visible evidence and no accountable speaker. The harm is not that the machine writes; it is that the boundary between machine text and human text disappears. The current interface launders both sides: unverified claims become knowledge, machine text becomes the user's voice.

## The thesis

One sentence: a reading instrument inside chat, not a chat with citations — every word shows its warrant, and the reader can withhold belief exactly where the evidence stops.

The product is a pocket encyclopedia, not an intelligence:

- Decompose the question into answerable sub-questions.
- Answer each against sources.
- Warrant every word or mark it `NO_SOURCE`.
- Keep AI text and human text visibly separate.
- Stay neutral, academic, non-personalized; no persona, no memory, no custom voice.

## The invention

Perplexity's breakthrough was the cited answer. Elicit's frontier is the sentence-level citation. The gap is the **word-level warrant ledger**: evidence and authorship at token granularity, user-facing, contestable.

The system is a **claim compiler**. The LLM is an untrusted proposal engine; the system verifies outside it. See [ARCHITECTURE.MD](ARCHITECTURE.MD).

## First deliverable

This dossier:

- a thesis ledger with verbatim warrants and authorship tags;
- a claim-compiler architecture with invariants, failure modes, and a learning loop;
- a research-landscape map and fellowship positioning;
- an append-only journal of the conversation's formulations.

Acceptance:

- Every thesis claim has a verbatim warrant from the user's words.
- Every landscape entry is marked with its structural type and a verify-before-citing note.
- The architecture states what the model does, what the system verifies, and what is learned.
- No unverified compensation, funding, or valuation claim appears as fact.
- A reviewer can understand the problem, the gap, the proposal, and the three-month plan without the conversation.

## Next deliverable

Delivered in `app/`: one Expo Go proof screen with a mocked chat turn, two sentences, 32 marked words, tap a sentence → word lens, tap a token → exact passage and character span.

Next: check the screen on a physical device, add one conflict and one absence to the fixture, and run the thesis-ledger verdict.

## Non-goals

- No backend, auth, or retrieval in the first screen.
- No per-user model weights.
- No graph database or multimodal database.
- No claim that the LLM creates warranted new knowledge.

## Success

The fellowship reviewer sees a specific, falsifiable research program, not a manifesto: a novel object (the warrant ledger), a working proof, an evaluation, and a path to scale.

## Risks and open questions

- Does the thesis ledger preserve the idea? (awaiting verdict)
- Compensation is $180K–$220K annualized for a 3-month, in-person program, not $220K for three months. Which track applies, and can the applicant meet the location requirement?
- The official application forbids assistance from other humans or AI models; the pitch is internal only. The applicant must write the submission.
- Which fellowship cohort and start date are realistic? Priority consideration was for 2026-09-30; applications remain open until filled.
- Is the first proof a phone screen or a web screen? The phone is the verification surface; the desktop is the comparison surface. The web export is only the screenshot surface.
- Has the proof screen been checked on a physical device? Not yet; the app is pinned to SDK 57 to match the current iOS Expo Go.
- What is the minimum source corpus for the first fixture? Candidate: two or three documents, one conflict, one absence.
