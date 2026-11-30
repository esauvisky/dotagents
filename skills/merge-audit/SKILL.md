---
name: merge-audit
description: Use when a branch is about to be merged and the user wants its cost audited - performance, hot paths, leaks, missing disposal, thread hazards, dead or legacy code, backwards-compatibility code, over-engineering, or places where a slightly different behavior would delete a lot of code. Also when asked what a branch adds "on top of" or "merged onto" another branch, beyond correctness bugs.
---

# Merge audit

Audits what a branch adds on top of its base, through fixed lenses, then walks the user through every finding in rounds of questions and applies what they pick. Correctness bugs belong to a code review; this audit is about cost, cleanliness and simpler designs.

## Inputs

- Base branch: the one named in the request ("on top of develop"). Otherwise `develop` if it exists, else the remote's default branch. Say which was used.
- Range: `git diff <base>...HEAD`, the merge diff. In scope: every added or changed line, plus existing code whose call path or call rate the branch changed through a mechanism the finding names (a new hook that makes an old method hot, a new caller of a slow helper, a new subscription). Problems in untouched code are mentioned once at the end, not counted.
- A repo that ships its own branch-audit skill (for example `.agents/skills/audit-branch/`): use that one instead of this file.
- The repo's own instructions file (`AGENTS.md`): its rules are audit criteria too.

## Steps

1. **List.** Write the changed-file list with added/removed line counts. Mark generated and binary files (base64 tables, DEX/APK blobs, lockfiles) as skipped, by name. Every file ends either chunked or skipped.
2. **Chunk.** A chunk is up to about 600 changed lines: small files grouped together, large files split at function boundaries. Each chunk is a list of `path: HEAD line range`; helpers read HEAD there and `git diff <base>...HEAD -- <path>` for what changed, and report HEAD line numbers.
3. **Helper models.** Ask once, in one round of two questions, which model the helpers run on: `Review` (intent, ledger and the lens helpers, the bulk of the run) and `Verify` (merge and verifiers). First list every model the harness can give helpers, by the ids it accepts: a model gateway's model list when one is configured (for example `GET $ANTHROPIC_BASE_URL/v1/models`), plus any helper model set in the harness settings. Show the full list in a message before the question, since the question takes at most four options. Then offer the three best fits, cheapest capable first, with "Other" for the rest: recommend a mid tier (a Sonnet-class model) for both as the best cost for the quality, never the cheapest tier. In tests on one branch: an Opus-class model found the most, quoted the user's own requests and made the fewest wrong calls (34 findings, 11 min); a Sonnet-class model found 26 in 3 min, missed requests and rejected one real finding at verify; a Haiku-class model found 26 of lower quality, rejected nothing and recommended changes that undo measured fixes. Offer the Opus-class model for a release-blocking audit, and say in one line each what it costs and what it risks (a weaker reviewer misses findings; a weaker verifier keeps false positives). Pass the chosen ids exactly as listed. Skip the question if the user already chose a helper model this session or named one in the request.
4. **Gather intent**, before step 5 (step 6 can run alongside): the user-side text of the 5 session transcripts that mention the branch's main classes most (where the harness keeps them is in the repo's adapter docs, if any; skip the current session's own transcript, and keep only text the user typed: no skill bodies, compaction summaries or lines starting with `<`), `git log --format=%s <base>..HEAD`, the merge request text if a forge CLI can read it, and doc comments stating intent. Also the repo's TODO or roadmap file if it has one. Output: one line per feature, "what was asked" and "where it says so", or "no request found".
5. **Fan out lens x chunk.** One helper per (lens, chunk) pair, in parallel, on the `Review` model. Above 40 helpers, show the count and offer grouping first: tradeoff alone, dispose+threads, perf, compat+legacy, shape. Each gets: the lens checklist from `lenses.md`, its chunk's file paths and line ranges, the intent notes, and the output format below. Helpers read code around their chunk as needed but report only findings anchored in it. They never touch a device or a live service: a finding that needs one says so in `probe:`.
6. **Ledger and bundle** (one helper): the per-feature cost ledger and the bundle comparison, as `lenses.md` describes. The same helper runs the two branch-wide checks no chunk can see whole: `[i18n-keys]` (or string keys) and `[persisted-keys]`, over the whole range. A ledger "Cut" no lens reported becomes a tradeoff finding, only when cutting is the recommendation and its code is in the audited chunks.
7. **Merge and verify.**
   - Merge duplicates: one root cause from several lenses or chunks becomes one finding listing all its spots, owned by the lens that comes first in the round order (`questions.md`). Conflicting recommendations become options of the one finding.
   - Verify: one fresh helper per finding re-reads the code. Above 40 findings, one verifier per file instead. Run them in batches no larger than the harness's limit on concurrent helpers. A finding whose verifier never returns goes forward marked unverified, never silently dropped. Verdict: CONFIRMED, PARTIAL (rewrite the finding to the part that holds) or REJECTED, with the reason. A verifier that corrects an option or a cost rewrites it, names any finding this one should merge with, and lists correctness problems it saw in passing for `bugs:`. For a `new pattern:` it judges the pattern too (`improving.md`). Drop rejected ones. Numbers stay "estimated, unverified" unless measured.
   - Probes: if any finding has a `probe:`, list them and ask once whether to run them, read-only. Update those findings with what they show. Options that hang on a declined probe stay, marked unverified in their description.
8. **Report** (short): the ledger, the bundle table, then the confirmed findings grouped by lens, one line each: `file:line`, what, cost or saving. Then the `bugs:` the helpers ran into, as a plain list for a code review, with no rounds: bugs in the range or made reachable by it, and older ones marked pre-existing. Then go straight into the question rounds.
9. **Question rounds**, as `questions.md` describes.
10. **Apply** every chosen change in one pass. Show the diff. Do not build, test or lint. Report anything a change drops (settings, stale keys or files, behavior). Then ask whether to validate on the real target and by which method; once confirmed and done, ask whether to record that method in the repo's `AGENTS.md`.
11. **Improve the lenses**: log the run and hold the lens updates round, as `improving.md` describes.

## Running steps 4 to 7 as a workflow

Steps 4 to 7 need no input from the user. A harness that runs workflow scripts runs them as one: `audit.workflow.js` in this folder, through the harness's workflow tool with the script path, after steps 1 to 3 and the grouping question. Its `args`:

```json
{ "repo": "<abs repo path>", "skillDir": "<abs path of this folder>", "range": "<base>...HEAD",
  "chunks": [{ "id": 1, "spans": ["<path>: <HEAD line range>"] }],
  "groups": [["<lens>", "<lens>"]], "order": [<the round order from questions.md>],
  "extraIntent": "", "bundle": true,
  "transcripts": "<dir of this project's session transcripts, or omit>", "currentSession": "<this session's id>",
  "models": { "review": "<step 3 pick>", "verify": "<step 3 pick>" } }
```

`groups` holds one lens per group unless the user chose grouping. It returns the intent notes, the ledger, the verified findings (with verdict and notes), the rejected ones, the `kept` ones (no change recommended: listed in the report, no round), the probes to offer and the `bugs:` list; continue at the probes question of step 7. A harness without workflows follows the steps as written.

## Helper output format

Each finding, one block:

```
lens: <lens>
item: <tag of the lens item without brackets (for example own-destroy), or new>
where: <file:line>[, <file:line>...]
what: <one sentence>
asked: <for tradeoff findings, what was asked and where it says so (from the intent notes), or "no request found"; else none>
cost: <calls per frame / per event / per tap, bytes, lines; "estimated, unverified" unless measured>
options:
  - <recommended change>: <what it saves>; behavior change: <none | exact difference>
  - <alternative>: ...
same pattern elsewhere: <file:line list or none>
record: <a rule, pitfall or probe worth adding, or none>
new pattern: <with item: new, the one-line lens item that would have caught it; else none>
probe: <the read-only check on a device or live service that would settle it, or none>
```

After the findings, one `bugs:` list of correctness problems seen in passing (`file:line`, one line each), or `bugs: none`.

A helper with nothing real to report returns `none`. Padding a chunk with weak findings is worse than returning nothing.

## Common mistakes

| Mistake | Instead |
|---|---|
| One numbered list of multi-part questions at the end | One round per finding (or per group of findings with the same fix), `questions.md` |
| "Keep the migration for one release" | No compatibility by default: recommend removal and say exactly what breaks, unless removal loses data users cannot recreate (lenses.md, compat) |
| Judging a custom feature on its own | Search what the platform or app already has and price both options (`lenses.md`, trade-offs) |
| Guessing what the user asked for | Quote the intent notes; if none, state the assumption inside the question |
| Performance claims as facts | Counts and estimates, marked unverified, with how to measure |
| Auditing untouched old code | Only the diff and what it makes run differently |
