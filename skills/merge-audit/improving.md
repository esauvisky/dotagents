# Improving the lenses

The lenses grow from what runs find and shrink where they only make noise. Nothing changes `lenses.md` without the user's yes, and every batch of edits passes the fixture check.

## During a run

- Each finding names the lens item it came from (`item: <tag>`). A finding no item covers gets `item: new` and a `new pattern:` line: the one-line generic check that would have caught it, written as a lens item.
- The verify pass (SKILL.md step 7) judges the pattern too: CONFIRMED only if it is generic (it would catch the same class of problem in other code) and not already covered by an item.
- When the user rejects a finding or corrects a recommendation and gives a reason (a note, an "Other" answer), keep the reason. It becomes a candidate: a narrowed item or a `Not a finding:` line.

## Usage log

After the rounds, append one line per lens item to `usage.local.jsonl` in this folder (gitignored, per developer):

```
{"date": "2026-11-30", "branch": "<branch>", "item": "<tag>", "findings": 3, "fixed": 2, "left": 1}
```

Items with no findings get a line with zeros, so items that never fire show up. A merged finding counts once, for the tag of the lens that owns it; findings with `item: new` count under the tag `new`.

## Lens updates round

More question rounds after step 10, in the `questions.md` format: one question per candidate, at most four per round, as many rounds as it takes. Fixture offers go last.

| Candidate | Options |
|---|---|
| A confirmed new pattern | "Add to `<lens>`" with the exact line and a new tag (Recommended), "New lens `<name>`", "Discard" |
| An item answered "Leave it" 3 or more times this run | "Narrow it to ..." with the rewritten line, "Add `Not a finding:` ..." with the line, "Keep as is" |
| An item with zero findings in each of its last 5 logged runs | "Retire it", "Keep as is". Only offered when the log has 5 runs for it. |
| A user correction with a reason | The narrowed item or `Not a finding:` line it implies, "Discard" |
| A line that only makes sense for the audited repo's stack | "Add to this skill", "Add to the repo's own instructions instead" (`AGENTS.md`, or the repo's audit skill when it has one) |

Apply the chosen edits to `lenses.md`, then run the fixture check.

## Fixture check

`fixtures.md` lists known findings at fixed commits, each with its repo path. After an edit batch, for each edited lens, run one helper with that lens section on the fixture's file and line range at its commit (read with `git -C <repo> show <commit>:<path>`; never check out). The check passes when every expected finding for that lens comes back with the expected tag. If one is missed, show the user the edit and the miss, and ask whether to reword the edit or revert it. A fixture commit that no longer exists is reported as unreachable, never skipped silently.

When a run confirms an important finding with an exact location, offer to add it to `fixtures.md` in the same round.

## Other sources

Each of these proposes a lens line (or a fixture) to the user, in the same shape as a candidate above:

- A crash diagnosis, a profiling session or a code review found a leak, hot path, thread hazard or compatibility break that an audit of that branch should have caught.
- A repo's pitfalls or rules file gains an entry about a cost, a leak, a thread hazard or a compatibility trap that is not specific to that repo.
