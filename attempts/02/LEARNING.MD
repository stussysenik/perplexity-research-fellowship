- I guess a rule that I learned:
```
One concept per reply. One task at a time — finish or propose before opening new scope. Confirm before git history changes, file writes, or anything new. Plain single questions, no multiple-choice forms.
```

interesting excerpts from the convo
---
```
My take: skip strict Conventional Commits (feat:/fix:/chore:) — that exists for changelog automation on shipped libraries; your repo is a research log, and attempt-01: log oct-18 notes says more than chore: update attempt logs.
```

```
don't pre-organize a journal that's still growing; structure should emerge from attempts, not from a scheme invented now. What exists already is fine for it: two layers only
```

repo vs worktree
---
```
Worktree vs branch, the clearest concrete frame — your repo, one shared history, two mechanics:
- Branch — one desk. git checkout exp-x swaps the papers on this desk; git checkout main swaps them back. You cannot have both papers out at once. (Today literally: the rebase refused because the desk is cluttered with your build.)
- Worktree — a second desk. git worktree add ../prf-run attempt-01 creates another folder on disk; both desks exist simultaneously, sharing the same filing cabinet (.git). Attempt app runs pnpm dev on desk A for hours, while you write PRD on desk B — nobody swaps, nobody blocks, nothing stashes.
Different property: branch = switch between states. Worktree = hold both. That's the whole difference.
```

git tags
---
```
Git stamps two dates per commit: author date (when you wrote it — survives every rewrite; ours stayed Oct 16/18 through today's four rebases) and committer date (when the commit object was last rebuilt — changes only during rebase/amend). There is no spontaneous rewriting in git: the only thing that ever alters history is a command you type deliberately. And the "wrong operation" insurance is built-in: git reflog is a journal of every HEAD move for ~90 days — a botched rebase, a reset, even a deleted branch is recoverable from it; nothing in git is truly destroyed silently.
For hardcoding dates so they exist outside git's moving parts, the native move is a tag — an annotated tag is a frozen pointer with its own date, immune to rebase (rebasing moves branches; tags it never moves). git tag attempt-01 7998917, git tag attempt-02 769589d — attempt boundaries become landmarks, and pushable ones (git push --tags) become an offsite copy in one line.
```

git concepts
---
```
Tag, one line: it's a permanent sticky note on a commit — "attempt 1 ends here" — use it when a moment is worth finding forever, and you never move it. The other handy git tools (reflog = undo journal, stash = shelf, bisect = half-at-a-time bug hunt) I'll bring one at a time, only when they fit a real moment.
The real fix is the rule. Proposed exact edit to ~/.config/opencode/AGENTS.md, replacing line 3:
- One concept per reply, minimum words: teach with one relatable analogy, not paragraphs — and if a second concept is tempted, name it and stop.
```

key-less concepts and such
---
```
Principle set — vault, gate, burn, carried by one analogy: a key is cash; you never tape cash into a diary (copying a diary photos it forever), it lives in your pocket.
1. Vault — a key exists in exactly one pocket (env var or the tool's own key store, like opencode's); never inside any repo file. New tool needing a key? The key goes to the pocket, the config gets a pointer.
2. Gate — nothing gets committed without a secret scan of what crosses (grep for sk_, key=, token= patterns) — report first, commit second. You never scan yourself; I show you the gate report before each commit of anything config-like.
3. Burn — a key that slips into history is dead the moment you notice: revoke at the provider, mint a new one into the pocket. No archaeology, no debate.
That's the whole philosophy — three words, each one a checkpoint you can even do mentally: where does it live / what crosses / is it dead.
With the principles in hand, the pending job degenerates to mechanics: one env var pocket (LONGCAT_API_KEY), a keyless jsonc, then the full config lands in git. Run it?
```

pocket vs .env
---
```
The concrete shape — one concept: commit the label, gitignore the value.
In practice every setup learns two files:
.gitignore      .env                ← real values (the pocket)
.env.example    LONGCAT_API_KEY=    ← names + comments only (committed)
.env = your pocket, never ink. .env.example = the label that goes in the album, saying "the wallet named LONGCAT_API_KEY sits here" — anyone cloning your setup (including future-you on a new machine) copies the example, fills in their own pocket, and your config code reads env.LONGCAT_API_KEY, pointing at the pocket.
Commit flow, then, is mechanical and always the same: value files (*.env, auth stores, key-inlined configs) → .gitignore; name files (.env.example, keyless configs) → git; gate screenshot before every commit of new things.
Ours maps exactly: LONGCAT_API_KEY=... → pocket, keyless opencode.jsonc → ink, full config → git. That flow now deserves its "run?" — and worth saying plainly: I'd verify {env:...} syntax in opencode docs during the run, never guess it.
```

.env
---
```
Prevention distilled — automation over vigilance — each leak limb gets a lock that works without you remembering anything:
- Gate at the door: a git pre-commit hook (gitleaks is the standard scanner) bars git commit from succeeding if a secret-pattern is in staged files — the wrong click becomes impossible, not unlikely. Since you now run multiple repos, this hook lands once, globally (~/.config/git/hooks, one core.hooksPath line) and guards every future repo for free.
- Pocket stays a file: .env as an ignored file beats typing export KEY=... in a terminal — the export form is also a diary (.bash_history keeps it verbatim). File ignored + read only by the process that needs it = the fewest photocopies.
- Never paste a key into chat/agents/issues: any message surface can be a diary; the pointer form ($LONGCAT_API_KEY) is what travels.
- Burn drill is part of prevention: knowing today that a leak = revoke + reissue (10 min, panic-free) is what makes every other lock relaxing rather than load-bearing.
All four collapse to one habit: make the machine carry the checks (gitleaks) while you carry the judgment. Same story locally: gate installed globally, then key → .env pocket, keyless jsonc + labels committed — run it?
```

new concept threat modeling
---
```
Your instinct is the actual discipline — threat modeling: think like a burglar, walk the house, one lock per door. A single strong lock on a house with six windows isn't security. For a machine holding your key pocket, the paths are enumerable, so let me check the two I can verify right now while you own the third:
```

concepts
---
```
The walk, paths enumerated with today's locks:
path in	state	lock
steal/physically read disk	open — both ext4 partitions are unencrypted	full-disk encryption (LUKS) — the big one; it's a migration-level change, not a config tweak
remote in (SSH/network)	locked — nothing listening on :22	already done by default
invisible copies (backup/sync/dotfiles push)	unknown — the classic leak: a sync service dutifully reproduces .env somewhere else	you tell me what syncs this home
file permissions	pending	chmod 600 when the pocket file is born
software walking the box	out of your hands	outside solo scope
So security isn't "strong things," it's each list item having a lock or a no-op decision — the same enumerate → lock → re-walk loop applies every time a new tool enters the machine (that's the transferable skill).
One question: does any backup or sync service touch this home directory (Syncthing, Timeshift, rsync job, nextcloud, dotfiles push)?
```

right-sized tier
---
```
Honest answer: it's the right-sized tier, not the maximum tier — and proportionality is the concept here. Three rungs on the ladder:
1. Today's plan (your pending run) — key out of ink, gate at commit, pointers only. Kills the leak class that actually happens to solo devs: accidental copy into git/chat/cloud. Proportionate to current inventory: one API key, nothing synced, no remote.
2. Next rung (buys nothing until stakes grow) — OS keyring (unlock-on-use agent), per-key spend caps at the provider, rotation schedule. Justified the day you hold a key whose leak costs money at pace.
3. The ceiling (mission tier) — LUKS whole-disk at next reinstall, hardware-key unlock, per-file encryption. That's the "most safety possible" and it's a hardware project, not a repo tweak — per locks follow inventory, not now.
Residual risk even after today's run, said plainly: any process running as your user can read the pocket file, and the disk stays unencrypted — those are rung-2/3 problems and their blast radius is capped by one cheap thing we can do on rung 1.5: set a spend/quota limit in LongCat's dashboard if it offers one (a leaked key that can only burn $5 is a 5-dollar problem — the cheapest lock in the building).
```

note: right-sized tier, one concept per sentence

my decisions prioritized
---

Tailwind CSS
---
```
No — no Uno. Reasons, one analogy each:
- Native vs adapted. The registry components you'll install (assistant-ui/shadcn) speak Tailwind vivo. With Tailwind, their classes are native words; with UnoCSS they're translations you re-check for dropped shades — silent missing utilities are the worst failure mode for someone judging every pixel by eye.
- Determinism already lives in Tailwind v4. V4 is a token engine now: @theme is a frozen table of scales (spacing, type, colors) compiled to CSS variables — the tachyons discipline, one engine. A second engine adds a second source of truth, which is the opposite of what you're buying.
- Continuity. Attempt-01 already ran Tailwind v4 with zero glue.
So the lock: Tailwind v4 as the only engine + real frozen tachyons CSS for the shell's scales. One analogy for the whole stack: one ruler with two sets of markings printed on it — the markings look different, the metal doesn't bend twice.
```

Next.js App Router
--
```
App Router: it's not a feature we bought — it's just the file layout Next.js uses: a URL maps to a file (/ → app/page.tsx). Next.js itself is in the plan for one reason: BYOK's key must live in a server pocket so it never reaches the browser, and Next gives you those server files for free. App Router is the default configuration of that, and it's what every ecosystem doc (assistant-ui included) is written for. On the probe page it makes no visible difference whatsoever.
```

more comment learning
---
```
Finding 1 — the missing half is "why not." The best modern formulation: "never tell me what, sometimes tell me why, always tell me why not." My rule recorded why we chose, not what we rejected — but the rejected path is the one that prevents re-litigation. The comment that saves future-you from re-asking is // no TanStack: one user, few fetches — revisit if fetches race, not the justification of TanStack's absence.
Finding 2 — at many files, comments become pointers, not records. This is the ADR pattern (Nygard 2011, adopted by AWS/arc42): the full decision — context, choice, consequences, date, status — lives once in an immutable record; the comment at the code site is a one-line citation (// scales frozen: tachyons v4.12 — route A 2026-10-18). At 5 files my original rule works; at 50 files scattered mini-essays become unsearchable archaeology. This repo already has the record half — the attempts/ journal; it just needs decision IDs.
Finding 3 — rot and slop. MIT's comm lab: the worst comment is the stale one that no longer matches its code. So the rule adds: a lagging comment is a bug, fixed with the change it misdescribes. And TODOs never live as comments — they file to THINGS.MD, which is exactly what it's for. (Edge case, named: generated/vendored files like the tachyons css are never annotated. Positive edge: agents — me — narrate what by default; this rule is the leash.)
Revised rule, replacing my earlier line:
- Comments: never what; each comment is one decision — why here, what must stay true, or why not — in one short line. The full record (context, rejected paths, date) lives once in the repo journal, cited by name; a comment that no longer matches its code is a bug; TODOs and open questions are journal entries, never comments.
```

attention mechanism
---
```
Rules don't win by position; they win by cue-match. Attention is content-addressed: when the agent is mid-diff, its next-token need matches the situation words in context — the rule that gets retouched is the one carrying those words. "Diamonds" never triggers during code-writing because the diamond vocabulary isn't in the working context; "~100 lines," "diff," "cut," "decompose" are. So the writing law you just discovered: write each rule in the native vocabulary of the situation it governs — surface by token-match when the situation arises. That, plus the file staying one screen, is "the right attention" in the current paradigm.
Now v4 — the arc of everything you said, one line: coal-generators (your original why) + liability (2016) + writing-is-proofreading (craft) + earn-the-facet (diamond) + core-vitals→recurse→forced-conclusion (cognition) + attention cues (this turn):
- Code is concluded, not drafted: name the essentials a diff must keep true, infer from them until the smallest expression that keeps all is forced, then cut the rest — past ~100 lines a diff is the signal to decompose, never to golf.
Every element is now load-bearing: "diff"/"~100 lines" latch attention where the situation lives; "name → infer → forced" is a procedure the loop can execute in its thinking trace; "cut" carries the diamond inside the operative verb; "decompose, never golf" is the negative constraint that fires hardest.
```

vim programmer
---
```
The rule, plain:
Code is concluded, not drafted: name the essentials a diff must keep true, infer from them to the smallest expression that keeps all, cut the rest — past ~100 lines a diff is the signal to decompose, never to golf.
Does it actually help — yes, with one honest limit. It helps because it's checkable procedure with anchors (diff, ~100 lines, decompose): the model can execute it step-by-step in its reasoning trace, and attention finds it when the situation matches. The limit: it conditions, it doesn't compel — a rule is bias, not a law of physics; enforcement-only at the hook layer.
```

one single rule that will turn the whole experience
---
```
- Ask single plain questions, one at a time — each names its exact decision, closed by a yes/no; no multiple-choice forms.
```

AGENTS.md summarized
---
```
The review is complete — all four originals checked, every rule landed, read-back verified. One screen of truth:
# Rules — final state, 7 lines, each forged this session
1. one concept per reply      — one screen max, name-and-stop   (upgraded: screen anchor)
2. one task at a time          — enumerate broad asks first      (upgraded: anti-collapse clause)
3. confirm before acting       — each proposal earns its own yes (upgraded: no momentum)
4. single plain questions      — artifact in the question, yes/no (upgraded: positive form)
5. comments are the ledger     — why/why-not, journal-cited      (forged from MDN+ADR research)
6. code is concluded, not drafted — name→infer→forced minimum    (forged: liability✕diamond✕attention)
7. edits are vim-keystrokes    — smallest unit, traceable lines  (forged: surgical✕vim)
Plus the session's own receipts filed along the way: the DSMOToken four-tier + one-line budget (freed ~1,500–8,000 tokens/turn), and two named-and-stopped findings waiting in the journal for their own turns: the twin harvest candidates (verified-before-claimed, no-speculative-design) and the GEMINI.md mirror-drift.
```

attempt-02 charter
---
```
- attempt-02 · charter: the b&w shell of the idea — mock-first, shell-first; app code waits behind the settled shell. The /app folder exists (created prematurely, kept; tachyons 4.12.0 frozen in its lockfile) and idles until the shell statue is cut. mocks/: v01-token-sheet.html (token fixture, judged when scales are argued) · v02-shell.html (the idea's shell — the chartered object, awaiting keep/kill verdicts).
```

mock ledger · oct-19
---
```
- v02 → killed by verdict ("still pretty bad": no real IA, no demo scenario). v03 → layout-math pass (compiler caught footer below fold + bad breakpoint). v04 → + data-fb anchors + inspector bridge. v05 → real IA + cortisol demo scenario. v06 → coordinate-driven: KIT_HUD sliders/targets, KIT_CHECK, canvas modes (move/text/measure, rulers, grid, snap).
- _kit/ born (moved out of /data/tmp scratch): inspector.js · dev-hud.js · canvas.js · check.mjs · kit-e2e.mjs · canvas-e2e.mjs · package.json · KIT.MD. Pattern sources: stussysenik/clean-writer DevControls + ToggleButton (sliders/aria/persistence), Lovable/v0 select-and-describe (anchors→comments), Deiko batch verdicts.
- AGENTS.md rule line (mocks carry the kit · anchor·axis·value talk · a version holds only on your yes) drafted, intentionally UNLANDED until the kit has been held and its yes given.
```

UI identifier
---
```
capability                      solved by            our form in the kit
point at exact element          Lovable (compile-    data-fb anchors + auto-path
+ stable id                     time JSX ids)        fallback in inspector.js
click → describe change         Lovable "Select      inspector comment + export
as context                      elements"            verdict set
introduce edits, diffable       v0 design mode       vNN files, keep-list carried
versions                        (apply→version)      forward
panel of named axes             v0 design panel      dev-hud sliders from
(typography/spacing/…) + NL                          KIT_HUD coords
matrix coordinates + grid       Figma/v0 geometry    ruler overlay (x×y) +
math verification                                    check.mjs assertions
toggle infrastructure,          clean-writer         dev-hud toggle rail
aria-pressed, persistence       DevControls/         + localStorage storage
                                ToggleButton
batch feedback [1]…[n]          Deiko                numbered verdict set
verify-by-machine, not          our AGENTS craft     compiler + e2e green
hope                            (landed today)       before handover
ask = extent (creates/          our AGENTS craft     extent clause on
appears/touches/undoes)         (landed today)       every stage change
Two honest exclusions: what industry solves for shipping apps (cloud dev servers, HMR-over-network, AST surgery on generated code) stays out — the mock stage doesn't need it at all; and anything the kit can't script a test for fails loudly instead of pretending.
```
