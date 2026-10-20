import assert from "node:assert/strict";
import {
  allWordTokens,
  passages,
  sentenceText,
  sentences,
  tagCounts,
  warrantFor,
} from "../src/ledger.ts";

let checks = 0;

function check(condition, message) {
  assert.ok(condition, message);
  checks += 1;
}

const expected = { total: 32, VER: 15, PAR: 3, SYN: 4, NO_SOURCE: 10 };
assert.deepEqual(tagCounts(), expected);
checks += 1;
check(allWordTokens().length === expected.total, "word token count");

const ids = new Set();

for (const sentence of sentences) {
  check(sentenceText(sentence) === sentence.text, `${sentence.id} text mismatch`);

  for (const token of sentence.tokens) {
    check(!ids.has(token.id), `duplicate token id: ${token.id}`);
    ids.add(token.id);

    if (token.kind === "punct") {
      check(!token.tag, `${token.id} punctuation must not carry a tag`);
      continue;
    }

    const warrant = warrantFor(token);

    if (token.span) {
      const passage = passages[token.span.passageId];
      check(Boolean(passage), `${token.id} missing passage`);
      const exact = passage.text.slice(token.span.start, token.span.end + 1);
      const expectedText = token.warrantText ?? token.text;
      check(exact === expectedText, `${token.id} span mismatch`);
      check(token.span.start >= 0, `${token.id} span start out of bounds`);
      check(token.span.end < passage.text.length, `${token.id} span end out of bounds`);
      check(warrant.kind === "span", `${token.id} should resolve to a span`);
    } else {
      check(
        token.tag === "SYN" || token.tag === "NO_SOURCE",
        `${token.id} has no span but tag ${token.tag}`,
      );
    }

    if (token.tag === "VER") {
      check(warrant.kind === "span" && warrant.exact === token.text, `${token.id} VER mismatch`);
    }
    if (token.tag === "PAR") {
      check(Boolean(token.warrantText), `${token.id} PAR missing warrantText`);
      check(warrant.kind === "span", `${token.id} PAR should resolve to a span`);
    }
    if (token.tag === "SYN") {
      check(Boolean(token.title), `${token.id} SYN missing title`);
      check(warrant.kind === "title", `${token.id} SYN should resolve to a title`);
    }
    if (token.tag === "NO_SOURCE") {
      check(!token.span && !token.title, `${token.id} NO_SOURCE must have no warrant`);
      check(warrant.kind === "none", `${token.id} NO_SOURCE should resolve to none`);
    }
  }
}

console.log(
  `verified ${checks} checks · ${expected.total} words · ${expected.NO_SOURCE} unsupported`,
);
