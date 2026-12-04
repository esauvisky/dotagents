---
name: audit
description: Use when a branch is about to be merged and the user wants its cost audited - performance, hot paths, leaks, missing disposal, thread hazards, dead or legacy code, backwards-compatibility code, over-engineering, or places where a slightly different behavior would delete a lot of code. Also when asked what a branch adds "on top of" or "merged onto" another branch, beyond correctness bugs.
---

# Audit

Audits what a branch adds on top of its base, through fixed lenses, then walks the user through every finding and applies what they pick. Correctness bugs belong to a code review; this audit is about cost, cleanliness and simpler designs.

## Inputs

- Base branch: the one named in the request ("on top of develop"). Otherwise `develop` if it exists, else the remote's default branch. Say which was used.
- Range: `git diff <base>...HEAD`, the merge diff. In scope: every added or changed line, plus existing code whose call path or call rate the branch changed through a mechanism the finding names (a new hook that makes an old method hot, a new caller of a slow helper, a new subscription). Problems in untouched code are mentioned once at the end, not counted.
- A repo that ships its own `audit` skill (`.agents/skills/audit/` in the repo): use that one instead of this file. Both answer to `/audit`; this global one runs first and hands over.
- The repo's own instructions file (`AGENTS.md`): its rules are audit criteria too.

## Steps

1. **List.** Write the changed-file list with added/removed line counts. Mark generated and binary files (base64 tables, DEX/APK blobs, lockfiles) as skipped, by name. Every file ends either chunked or skipped.
2. **Chunk.** A chunk is up to about 600 changed lines: small files grouped together, large files split at function boundaries. Each chunk is a list of `path: HEAD line range`; helpers read HEAD there and `git diff <base>...HEAD -- <path>` for what changed, and report HEAD line numbers.
3. **Helper models.** Ask once, in one round of two questions, which model the helpers run on: `Review` (ledger and the lens helpers, the bulk of the run) and `Verify` (merge and verifiers). First list every model the harness can give helpers, by the ids it accepts: a model gateway's model list when one is configured (for example `GET $ANTHROPIC_BASE_URL/v1/models`), plus any helper model set in the harness settings. Show the full list in a message before the question, since the question takes at most four options. Then offer the three best fits, cheapest capable first, with "Other" for the rest: recommend a mid tier (a Sonnet-class model) for both as the best cost for the quality, never the cheapest tier. In tests on one branch: an Opus-class model found the most and made the fewest wrong calls (34 findings, 11 min); a Sonnet-class model found 26 in 3 min and rejected one real finding at verify; a Haiku-class model found 26 of lower quality, rejected nothing and recommended changes that undo measured fixes. Offer the Opus-class model for a release-blocking audit, and say in one line each what it costs and what it risks (a weaker reviewer misses findings; a weaker verifier keeps false positives). Pass the chosen ids exactly as listed. Skip the question if the user already chose a helper model this session or named one in the request.
4. **Fan out lens x chunk.** One helper per (lens, chunk) pair, in parallel, on the `Review` model. Above 40 helpers, show the count and offer grouping first: tradeoff+reset, dispose+threads, perf, compat+legacy, shape+harness. Each gets: the lens checklist from `lenses.md`, its chunk's file paths and line ranges, and the output format below. Helpers read code around their chunk as needed but report only findings anchored in it. They never touch a device or a live service: a finding that needs one gets an `investigate` option saying what to check.
5. **Ledger and bundle** (one helper): the per-feature cost ledger and the bundle comparison, as `lenses.md` describes. The same helper runs the two branch-wide checks no chunk can see whole: `[i18n-keys]` (or string keys) and `[persisted-keys]`, over the whole range. A ledger row whose cut saves lines and that no lens reported becomes a tradeoff finding, only when its code is in the audited chunks.
6. **Merge and verify.**
   - Merge duplicates: one root cause from several lenses or chunks becomes one finding listing all its spots, owned by the lens that comes first in the round order (`questions.md`). Conflicting recommendations become options of the one finding.
   - Verify: one fresh helper per finding re-reads the code. Above 40 findings, one verifier per file instead. Run them in batches no larger than the harness's limit on concurrent helpers. A finding whose verifier never returns goes forward marked unverified, never silently dropped. Verdict: CONFIRMED, PARTIAL (rewrite the finding to the part that holds) or REJECTED, with the reason. A verifier that corrects an option, a number or the wording rewrites it, names any finding this one should merge with, and lists correctness problems it saw in passing for `bugs:`. For a `new pattern:` it judges the pattern too (`improving.md`). Drop rejected ones. Numbers stay estimates unless measured.
7. **Report** on the review page, not in the terminal: its Overview, the page it opens on, shows the totals, the findings by lens, the cost ledger, the bundle and assets, the findings kept as is, the rejected ones and the `bugs:` for a code review (bugs in the range or made reachable by it, older ones marked pre-existing). In the terminal, give only the page's URL and one line with the counts. Where the page cannot run, print the same sections in the terminal instead, then go into the chat rounds.
8. **Decide the findings**: the live review page, or chat rounds where it cannot run, as `questions.md` describes.
9. **Apply** the chosen changes (on the review page they are applied one by one as they are answered) and show the diff. Do not build, test or lint. Report anything a change drops (settings, stale keys or files, behavior). Then ask whether to validate on the real target and by which method; once confirmed and done, ask whether to record that method in the repo's `AGENTS.md`.
10. **Improve the lenses**: log the run and hold the lens updates round, as `improving.md` describes.

## Running steps 4 to 6 as a workflow

Steps 4 to 6 need no input from the user. A harness that runs workflow scripts runs them as one: `audit.workflow.js` in this folder, through the harness's workflow tool with the script path, after steps 1 to 3 and the grouping question. Its `args`:

```json
{ "repo": "<abs repo path>", "skillDir": "<abs path of this folder>", "range": "<base>...HEAD",
  "chunks": [{ "id": 1, "spans": ["<path>: <HEAD line range>"] }],
  "groups": [["<lens>", "<lens>"]], "order": [<the round order from questions.md>],
  "bundle": true,
  "models": { "review": "<step 3 pick>", "verify": "<step 3 pick>" } }
```

`groups` holds one lens per group unless the user chose grouping. It returns the ledger, the verified findings (with verdict and notes), the rejected ones, the `kept` ones (no change recommended: listed in the report, no round) and the `bugs:` list; continue at step 7. A harness without workflows follows the steps as written.

## Helper output format

Each finding, one block. The user reads it on the review page or in a chat round, so it is written for a person, not a log:

```
lens: <lens>
item: <tag of the lens item without brackets (for example own-destroy), or new>
where: <file:line>[, <file:line>...]
title: <at most 70 characters, plain words, says what is wrong: "The settings screen has an unnecessary custom colour table">
summary: <one or two sentences on what the code does, naming the file and the main symbol in backticks>
why: <why it is a problem, or what the alternative gains: totals in lines, hooks, calls and allocations; the likely effect for the user, said honestly ("unlikely to be noticeable"); and whether anything was measured ("Nothing was measured.")>
critical: <true only when it can freeze, crash or lose data>
options:
  - kind: fix | investigate | keep
    title: <imperative, at most 80 characters: "Use the platform's built-in theme">
    benefit: <what it saves or gains, with numbers>
    caveats: <what changes for the user or what is unverified, or "none">
    preview: <short before/after code for a fix, or empty>
same pattern elsewhere: <file:line list or none>
record: <a rule, pitfall or probe worth adding, or none>
new pattern: <with item: new, the one-line lens item that would have caught it; else none>
```

Options, in this order: one or two `fix` options, recommended first; one `investigate` option whenever a claim in the finding is unverified or a measurement or a check on the real target could change the decision (its benefit says what would be measured or tried, and how); one `keep` option ("Keep the current solution"). "Other" with a free-text answer is added by the page and the chat rounds, never by the helper.

After the findings, one `bugs:` list of correctness problems seen in passing (`file:line`, one line each), or `bugs: none`.

A helper with nothing real to report returns `none`. Padding a chunk with weak findings is worse than returning nothing.

## Common mistakes

| Mistake | Instead |
|---|---|
| One numbered list of multi-part questions at the end | One round per finding (or per group of findings with the same fix), `questions.md` |
| "Keep the migration for one release" | No compatibility by default: recommend removal and say exactly what breaks, unless removal loses data users cannot recreate (lenses.md, compat) |
| Judging a custom feature on its own | Search what the platform or app already has and price both options (`lenses.md`, trade-offs) |
| A title that lists symbols ("PALETTE: 6 material types, 8 colour properties, painted onto...") | A short verdict in plain words; symbols go in the summary |
| "The same result with less code" without reading the algorithm | Check what the user actually gets, and price the extra steps it costs them (`lenses.md`, `[same-result]`, `[user-effort]`) |
| Performance claims as facts | Counts and estimates, marked unverified, with an `investigate` option that would measure them |
| Auditing untouched old code | Only the diff and what it makes run differently |
