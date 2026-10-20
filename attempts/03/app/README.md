# Attempt 03 — warrant lens

One mocked chat turn. Tap a sentence to open its word lens; tap a word to see the exact source passage and character span. Every word is marked `VER`, `PAR`, `SYN`, or `NO_SOURCE`. AI text and human text are labelled separately.

## Run

```sh
npm install
npm run web        # web preview
npm start          # Expo Go QR for a phone on the same network
npm run typecheck
npm run verify
```

This app is pinned to **Expo SDK 57** because the current iOS App Store build of Expo Go is 57. If Expo Go updates, run `npx expo install --fix` and retest. If the phone cannot reach Metro, use `npx expo start --tunnel`.

The span verifier uses Node's built-in TypeScript stripping; Node 22.6 or newer is required.

## What is real

- `src/ledger.ts` holds the mock passages, the 32-word answer, the four tags, and the character offsets.
- `scripts/verify-spans.mjs` checks 197 invariants: every `VER` token is character-for-character inside its span, every `PAR` token restates its cited range, every `SYN` token has a title, every `NO_SOURCE` token has no warrant, and every sentence reconstructs exactly from its tokens.
- The evidence sheet shows the source passage with the exact span highlighted, the span ID (`S1:p4:c83–95`), the tag, the claim authorship (`AI-generated`), and the source authorship (`human-authored`).

## What is mocked

- No retrieval, backend, auth, or network.
- The answer is fixed; the second sentence deliberately contains ten unsupported words, including connectors and the year of revocation.
- The source passages are copied from the Step 1 fixture, not fetched live.

## Next

- Open the second sentence and tap a red `NO_SOURCE` word.
- Tap a `SYN` word to see a title-only warrant.
- Tap a `PAR` word to see a paraphrase against its exact source text.
