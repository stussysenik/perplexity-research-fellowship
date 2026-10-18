```
# Step 1 — the whole mechanism, self-contained

Everything below is in the output: how IDs are built, how offsets are counted, how the answer is tagged, and how it reads on screen. Nothing needs an outside reference.

---

## 1.0 How to read an ID — the three levels

An ID looks like `S1:p4:c83–95`. Read left to right:

| Level | Format | Meaning | How it is assigned |
|---|---|---|---|
| **Source** | `S1`, `S2`, `S3` | one fetched web page | in **fetch order** — the first URL the search retrieves and downloads is `S1`, the next is `S2` |
| **Passage** | `p1`, `p4`, `p9` | one paragraph-sized block of plain text inside that page | in **reading order** — top of the page = `p1`, next block down = `p2`, and so on |
| **Characters** | `c83–95` | a character range **inside that one passage** | counted from `0` at the passage's first character (leading/trailing whitespace trimmed); `–` means start–end, both inclusive |

So `S1:p4:c83–95` = **source 1 → passage 4 → characters 83 through 95 of that passage**. Offsets reset to 0 at the start of every passage, so numbers stay short and a re-split of one passage cannot shift the offsets of any other.

---

## 2. The user's prompt (convoluted, real-life)

> "ok so i'm writing a memo — compare how the EU AI Act and the US Executive Order on AI handle transparency/reporting for big foundation models, and tell me which one actually requires disclosing what data the model was trained on, and when each rule kicks in. also flag if any of this is outdated."

## 3. Search queries the system derives

```
Q1: EU AI Act general purpose AI transparency obligations training data
Q2: EU AI Act GPAI obligations application date August 2025
Q3: US Executive Order 14110 foundation model reporting 10^26 FLOP
Q4: Executive Order 14110 revoked status 2025
```

## 4. Sources, in fetch order → S-IDs

| ID | URL | Why it got this number |
|---|---|---|
| `S1` | artificialintelligenceact.eu | first result fetched |
| `S2` | federalregister.gov | second result fetched |
| `S3` | reuters.com | third result fetched |

## 5. Each source split into passages → p-IDs, then char-ruled

Each page is converted to plain text, cut at paragraph boundaries, and numbered top to bottom. Below, one passage is shown with a **character ruler** so every offset in this document can be checked by eye. (`·` = space.)

```
S1:p4
"Providers of general-purpose AI models shall draw up and keep up to date technical documentation of the model, including its training and testing process"
```
```
index: 0123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789
char:  Providers·of·general-purpose·AI·models·shall·draw·up·and·keep·up·to·date·technical·documentation·of·the·model,·including·its·training·and·testing·process
       0         1         2         3         4         5         6         7         8         9         10        11        12        13        14        15
```
Verifiable slices of this one passage:

| Slice | Text | Offset |
|---|---|---|
| `c45–48` | `draw` | 45–48 |
| `c83–95` | `documentation` | 83–95 |
| `c97–98` | `of` | 97–98 |
| `c100–102` | `the` | 100–102 |
| `c125–132` | `training` | 125–132 |
| `c146–152` | `process` | 146–152 |

The other passages used below, each with its own ruler:

```
S1:p7  "These obligations apply from 2 August 2025"
       apply=c18–22   from=c24–27   2=c29   August=c31–36   2025=c38–41

S2:p2  "companies developing any foundation model that poses a serious risk to national security shall report to the government"
       report=c95–100

S2:p9  "training runs above 10^26 integer or floating-point operations"
       above=c14–18   10^26=c20–24   operations=c52–61

S3:p1  "President Trump on Monday revoked a 2023 executive order on artificial intelligence, rescinding reporting requirements for developers of powerful AI models"
       revoked=c26–32
```

## 6. The four tags — the only things a word can be

Every generated word must carry exactly one of these:

| Tag | Meaning | Visible as |
|---|---|---|
| `VER` | the word appears in the cited character range | plain link |
| `PAR` | the word restates the cited range (changed form/grammar) | link with a `~` |
| `SYN` | no single range supports it; it is inferred across a source's metadata or across ranges | link with a `≈` + "inferred" |
| `NO_SOURCE` | nothing retrieved supports it | red flag on the word |

## 7. The answer, with every word tagged

```
The[SYN] EU[SYN] AI[SYN] Act[SYN] requires[PAR] documentation[VER]
of[VER] the[VER] training[VER] process[VER], applying[PAR]
from[VER] 2[VER] August[VER] 2025[VER].

The[NO_SOURCE] US[NO_SOURCE] order[NO_SOURCE] required[NO_SOURCE]
reporting[PAR] on[NO_SOURCE] training[VER] runs[VER] above[VER]
10^26[VER] operations[VER], but[NO_SOURCE] it[NO_SOURCE]
was[NO_SOURCE] revoked[VER] in[NO_SOURCE] 2025[NO_SOURCE].
```

Tag-by-tag resolution:

| Word | Tag | Span | Source text it resolves to |
|---|---|---|---|
| The, EU, AI, Act | `SYN` | page title of `S1`, not its passage text | "EU Artificial Intelligence Act" |
| requires | `PAR` | `S1:p4:c45–48` | "shall draw up" |
| documentation | `VER` | `S1:p4:c83–95` | "documentation" |
| of | `VER` | `S1:p4:c97–98` | "of" |
| the | `VER` | `S1:p4:c100–102` | "the" |
| training | `VER` | `S1:p4:c125–132` | "training" |
| process | `VER` | `S1:p4:c146–152` | "process" (note: "and testing" was dropped — the diff view shows the deletion) |
| applying | `PAR` | `S1:p7:c18–22` | "apply" |
| from | `VER` | `S1:p7:c24–27` | "from" |
| 2 | `VER` | `S1:p7:c29` | "2" |
| August | `VER` | `S1:p7:c31–36` | "August" |
| 2025 | `VER` | `S1:p7:c38–41` | "2025" |
| The, US, order, required | `NO_SOURCE` | — | no retrieved passage says "US order required" |
| reporting | `PAR` | `S2:p2:c95–100` | "report" |
| on | `NO_SOURCE` | — | the passage says "report to", not "on" |
| training, runs | `VER` | `S2:p9:c0–12` | "training runs" |
| above | `VER` | `S2:p9:c14–18` | "above" |
| 10^26 | `VER` | `S2:p9:c20–24` | "10^26" |
| operations | `VER` | `S2:p9:c52–61` | "operations" |
| but, it, was | `NO_SOURCE` | — | no source asserts the contrast; connectors are never auto-supported |
| revoked | `VER` | `S3:p1:c26–32` | "revoked" |
| in, 2025 | `NO_SOURCE` | — | `S3` never states a year — flagged rather than guessed |

## 8. What the user actually sees on screen

```
The EU AI Act requires documentation of the training process,
    ≈title        ~S1:p4:c45   S1:p4:c83–95
applying from 2 August 2025.
~S1:p7:c18   S1:p7:c24–41 · verbatim

The US order required reporting on training runs above 10^26 operations,
⛔4 words        ~S2:p2:c95  ⛔    S2:p9:c0–12  S2:p9:c14–24
but it was revoked in 2025.
⛔3 words    S3:p1:c26–32  ⛔2 words · ⚠ S3 gives no year
```

Three interactions:

1. **Click `documentation`** → opens `S1`, jumps to passage 4, highlights characters 83–95 in yellow.
2. **Click `≈title`** → opens a panel: *"EU AI Act — supported by the page title only, not by any body passage. Accept, or replace with a cited phrase."*
3. **Click a ⛔ group** → opens a panel listing each unsourced word, the nearest supporting span, and whether any retrieved source could be added to cover it.

## 9. Why the S/p/c ordering is the whole point

Look at the tag order in the first sentence: `S1:p4` → `S1:p7` → `S2:p2` → `S2:p9` → `S3:p1`. The IDs jump around and are **not sequential with the prose**. That non-sequence is the proof of the design: each word is anchored independently to wherever its evidence actually sits, instead of the answer being vouched for by one citation at the end of the paragraph. If a word can't be anchored, it cannot inherit support from its neighbours — it gets `NO_SOURCE` and shows up red.

Is Step 1 now the idea — yes or no?
```
Source: deepseek v4.1 flash - https://chat.deepseek.com/share/jyb4bdpbh8a8vyq5yt
Holes:

- auditability
        - not achieved determinism
- lexical lens
- semantic lens
- grammatical / lexicogrammar lens
- provenance lens
