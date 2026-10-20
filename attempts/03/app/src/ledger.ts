export type Tag = "VER" | "PAR" | "SYN" | "NO_SOURCE";

export interface Passage {
  id: string;
  sourceId: string;
  sourceTitle: string;
  text: string;
  authorship: "human";
}

export interface Span {
  passageId: string;
  start: number;
  end: number;
}

export interface WordToken {
  kind: "word";
  id: string;
  text: string;
  tag: Tag;
  span?: Span;
  warrantText?: string;
  title?: { sourceId: string; text: string };
  note?: string;
}

interface PunctToken {
  kind: "punct";
  id: string;
  text: string;
}

export type Token = WordToken | PunctToken;

export interface Sentence {
  id: string;
  label: string;
  text: string;
  tokens: Token[];
}

export const passages: Record<string, Passage> = {
  "S1:p4": {
    id: "S1:p4",
    sourceId: "S1",
    sourceTitle: "EU Artificial Intelligence Act",
    authorship: "human",
    text: "Providers of general-purpose AI models shall draw up and keep up to date technical documentation of the model, including its training and testing process",
  },
  "S1:p7": {
    id: "S1:p7",
    sourceId: "S1",
    sourceTitle: "EU Artificial Intelligence Act",
    authorship: "human",
    text: "These obligations apply from 2 August 2025",
  },
  "S2:p2": {
    id: "S2:p2",
    sourceId: "S2",
    sourceTitle: "Federal Register · Executive Order 14110",
    authorship: "human",
    text: "companies developing any foundation model that poses a serious risk to national security shall report to the government",
  },
  "S2:p9": {
    id: "S2:p9",
    sourceId: "S2",
    sourceTitle: "Federal Register · Executive Order 14110",
    authorship: "human",
    text: "training runs above 10^26 integer or floating-point operations",
  },
  "S3:p1": {
    id: "S3:p1",
    sourceId: "S3",
    sourceTitle: "Reuters · Trump revokes AI order",
    authorship: "human",
    text: "President Trump on Monday revoked a 2023 executive order on artificial intelligence, rescinding reporting requirements for developers of powerful AI models",
  },
};

function word(
  id: string,
  text: string,
  tag: Tag,
  extra: Partial<Omit<WordToken, "kind" | "id" | "text" | "tag">> = {},
): WordToken {
  return { kind: "word", id, text, tag, ...extra };
}

function punct(id: string, text: string): PunctToken {
  return { kind: "punct", id, text };
}

const s1Title = { sourceId: "S1", text: "EU Artificial Intelligence Act" };

function titleToken(id: string, text: string): WordToken {
  return word(id, text, "SYN", {
    title: s1Title,
    note: "The page title supports the name; no body passage does.",
  });
}

function noSource(id: string, text: string): WordToken {
  return word(id, text, "NO_SOURCE", {
    note: "No retrieved passage supports this token. It cannot inherit support from its neighbours.",
  });
}

export const sentences: Sentence[] = [
  {
    id: "s1",
    label: "Sentence 1",
    text: "The EU AI Act requires documentation of the training process, applying from 2 August 2025.",
    tokens: [
      titleToken("s1-the", "The"),
      titleToken("s1-eu", "EU"),
      titleToken("s1-ai", "AI"),
      titleToken("s1-act", "Act"),
      word("s1-requires", "requires", "PAR", {
        span: { passageId: "S1:p4", start: 45, end: 51 },
        warrantText: "draw up",
      }),
      word("s1-documentation", "documentation", "VER", {
        span: { passageId: "S1:p4", start: 83, end: 95 },
      }),
      word("s1-of", "of", "VER", {
        span: { passageId: "S1:p4", start: 97, end: 98 },
      }),
      word("s1-the-article", "the", "VER", {
        span: { passageId: "S1:p4", start: 100, end: 102 },
      }),
      word("s1-training", "training", "VER", {
        span: { passageId: "S1:p4", start: 125, end: 132 },
      }),
      word("s1-process", "process", "VER", {
        span: { passageId: "S1:p4", start: 146, end: 152 },
      }),
      punct("s1-comma", ","),
      word("s1-applying", "applying", "PAR", {
        span: { passageId: "S1:p7", start: 18, end: 22 },
        warrantText: "apply",
      }),
      word("s1-from", "from", "VER", {
        span: { passageId: "S1:p7", start: 24, end: 27 },
      }),
      word("s1-two", "2", "VER", {
        span: { passageId: "S1:p7", start: 29, end: 29 },
      }),
      word("s1-august", "August", "VER", {
        span: { passageId: "S1:p7", start: 31, end: 36 },
      }),
      word("s1-2025", "2025", "VER", {
        span: { passageId: "S1:p7", start: 38, end: 41 },
      }),
      punct("s1-period", "."),
    ],
  },
  {
    id: "s2",
    label: "Sentence 2",
    text: "The US order required reporting on training runs above 10^26 operations, but it was revoked in 2025.",
    tokens: [
      noSource("s2-the", "The"),
      noSource("s2-us", "US"),
      noSource("s2-order", "order"),
      noSource("s2-required", "required"),
      word("s2-reporting", "reporting", "PAR", {
        span: { passageId: "S2:p2", start: 95, end: 100 },
        warrantText: "report",
      }),
      noSource("s2-on", "on"),
      word("s2-training", "training", "VER", {
        span: { passageId: "S2:p9", start: 0, end: 7 },
      }),
      word("s2-runs", "runs", "VER", {
        span: { passageId: "S2:p9", start: 9, end: 12 },
      }),
      word("s2-above", "above", "VER", {
        span: { passageId: "S2:p9", start: 14, end: 18 },
      }),
      word("s2-flops", "10^26", "VER", {
        span: { passageId: "S2:p9", start: 20, end: 24 },
      }),
      word("s2-operations", "operations", "VER", {
        span: { passageId: "S2:p9", start: 52, end: 61 },
      }),
      punct("s2-comma", ","),
      noSource("s2-but", "but"),
      noSource("s2-it", "it"),
      noSource("s2-was", "was"),
      word("s2-revoked", "revoked", "VER", {
        span: { passageId: "S3:p1", start: 26, end: 32 },
      }),
      noSource("s2-in", "in"),
      noSource("s2-2025", "2025"),
      punct("s2-period", "."),
    ],
  },
];

export function sentenceText(sentence: Sentence): string {
  return sentence.tokens.reduce((text, token, index) => {
    if (index === 0) return token.text;
    if (token.kind === "punct") return `${text}${token.text}`;
    return `${text} ${token.text}`;
  }, "");
}

export function wordTokens(sentence: Sentence): WordToken[] {
  return sentence.tokens.filter((token): token is WordToken => token.kind === "word");
}

export function allWordTokens(): WordToken[] {
  return sentences.flatMap(wordTokens);
}

export function tagCounts(): Record<Tag | "total", number> {
  const words = allWordTokens();
  return {
    total: words.length,
    VER: words.filter((token) => token.tag === "VER").length,
    PAR: words.filter((token) => token.tag === "PAR").length,
    SYN: words.filter((token) => token.tag === "SYN").length,
    NO_SOURCE: words.filter((token) => token.tag === "NO_SOURCE").length,
  };
}

export function warrantFor(token: WordToken):
  | { kind: "span"; passage: Passage; start: number; end: number; exact: string }
  | { kind: "title"; sourceId: string; title: string }
  | { kind: "none" } {
  if (token.span) {
    const passage = passages[token.span.passageId];
    const exact = passage.text.slice(token.span.start, token.span.end + 1);
    return { kind: "span", passage, start: token.span.start, end: token.span.end, exact };
  }
  if (token.title) {
    return { kind: "title", sourceId: token.title.sourceId, title: token.title.text };
  }
  return { kind: "none" };
}

export function tagDetail(token: WordToken): string {
  switch (token.tag) {
    case "VER":
      return "The token appears character-for-character in the cited range.";
    case "PAR":
      return `The token restates “${token.warrantText ?? token.text}”; it is not a verbatim match.`;
    case "SYN":
      return "The page title supports the name; no body passage does.";
    case "NO_SOURCE":
      return token.note ?? "No retrieved passage supports this token.";
  }
}
