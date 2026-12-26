---
name: compress-commits
description: Rewrite a stack of local, unpushed commits into a small number of clean, reviewable feature commits, and move work that does not belong to the branch onto its parent branch. Use whenever the user wants to squash, compress, condense, tidy, clean up, reorganize, or "fix up" their commit history before pushing or opening a PR, mentions a messy tree of back-and-forth commits (reverts of reverts, "fix fix", "wip", "update"), or gives a base SHA/ref and asks to collapse everything after it. Also use when they ask to split one big diff into logical commits, or to clean a work branch of changes unrelated to it (harness, CI, unrelated fixes). Not for rewriting commits that already exist on a remote branch unless they explicitly say to force it.
---

# Compress commits

Turn `BASE..HEAD` into the commits a careful human would have made if they had known the end result from the start: one commit per feature, dependencies first, no churn, one `cleanup` commit at the end for the leftovers.

The input is a base commit (SHA, ref, `HEAD~N`, `origin/main`), or nothing. The base itself is never touched. Everything after it is rebuilt from scratch.

With no argument it is a maintenance command, safe to run again and again from a work branch: the base is where the branch left its parent, and everything that does not belong to the branch (tooling, off-topic fixes) moves onto the parent without asking (step 3b), so the branch keeps only its own work.

## Why rebuild instead of interactive rebase

LLM-driven development leaves histories where commit 3 half-reverts commit 1, commit 7 fixes a typo from commit 4, and "update" touches five features at once. Reordering or squashing those commits still carries the churn around. The net diff `BASE..HEAD` is the only thing that matters, so the workflow is: compute the net diff, group it by feature, commit the groups in dependency order. Nothing from the old commits survives except their intent.

## Workflow

### 1. Preconditions and safety net

With no argument, find the parent first: of the local `develop`, `main` and `master` that exist, the one whose merge-base with `HEAD` leaves the fewest commits in `BASE..HEAD`. When the parent's tip is ahead of that merge-base, rebase the branch onto it first (`git rebase "$PARENT"`); on a conflict, `git rebase --abort` and stop with the conflicting files, since moving work onto a parent needs the parent's tip as the base.

```bash
BASE=$(git rev-parse --verify "$1^{commit}")     # with no argument: BASE=$(git merge-base "$PARENT" HEAD), the parent's tip after the rebase
git merge-base --is-ancestor "$BASE" HEAD        # otherwise stop: base is not behind HEAD
git rev-list --merges "$BASE"..HEAD              # must be empty: merges are out of scope, stop and say so
git log --format='%h %s' "$BASE"..HEAD
```

Refuse to rewrite published history. For the first commit after the base, check every remote-tracking branch:

```bash
FIRST=$(git rev-list --reverse "$BASE"..HEAD | head -1)
git branch -r --contains "$FIRST"
```

If any branch is listed, stop and show it. The only exception is the user saying "force" (or equivalent) in the request that invoked the skill; a prior "force" never carries over.

The backup must not be a git ref inside the repo (a loose ref lingers as clutter and `refs/compress-backup/*` can leak into clones if pushed). Store it as a bundle file under `/tmp` instead:

```bash
BRANCH=$(git rev-parse --abbrev-ref HEAD)
BACKUP="/tmp/compress-backup-${BRANCH//\//-}-$(date +%Y%m%d-%H%M%S).bundle"
git bundle create "$BACKUP" HEAD
```

A bundle restores as a normal commit via `$BACKUP` without touching the repo. Print the restore command right away so it is in the transcript even if something goes wrong later:

```
git reset --hard <BACKUP>
```

If the working tree is dirty (`git status --porcelain` non-empty), stash it including untracked files: `git stash push -u -m compress-commits`. Remember that you did; it must be popped at the end. If the pop conflicts at the end, leave the stash in place and tell the user, do not try to resolve it.

### 2. Understand the net change

Start with the summary, not the full diff:

```bash
git diff --stat "$BASE" HEAD
git log --oneline "$BASE"..HEAD
```

The stat tells you which files changed and how much. The oneline log gives you the author's intent. Do **not** read `git log --stat` or `git log -p`; the subjects are enough for intent and the old patches are mostly churn.

Now read only the files you need detail on. Files that are clearly one feature (new file in a feature directory, deletion of a feature file, a file touched by only one logical change according to the stat) do not need their diff read at all; you will `git add` them whole. Read the diff only for **shared files** (files whose hunks belong to more than one commit) and **ambiguous files** (you cannot tell from the stat which feature they belong to):

```bash
git diff "$BASE" HEAD -- path/to/shared1 path/to/shared2
```

While reading, note four lists:

- **Features**: the independent, reviewable units of work. A feature is something a reviewer could approve on its own and a user could notice: "add blacklist option", "merge randomized MACs by hostname", "add benchmark runner". Group by the final behavior a reviewer tests, not by the old commits' subjects. Layout, clipping, animation and input handling of one UI element are usually one feature, even when some hunks are visual and others fix interaction bugs. Fixes belong to the feature they fix. A helper that exists only for one feature belongs to that feature. Tests for a feature belong with the feature.
- **Tooling**: changes to files reviewers do not code-review: agent harness and instructions (`AGENTS.md`, `CLAUDE.md`, `.agents/`, `.claude/`, skills, probes), developer docs, dev scripts, editor and lint config, CI and build pipeline config. They are not features: however many features they came from, they become as few commits as possible, so the review stays on the code. Rule 3 ("one feature per commit") does not apply to them.
- **Off-topic**: code changes that do not belong to the branch's purpose, judged by the branch name and the bulk of the diff. A fix in a module the branch is otherwise not about, a dependency bump, a change to a shared util that no feature of the branch uses.
- **Leftovers**: things that exist in the net diff only because of the back-and-forth. Typical: an import that nothing uses anymore, a helper whose only caller was reverted, a debug print, commented-out code from an abandoned attempt, a comment describing behavior that no longer exists, a stale TODO. The user wants a cleaner result than the original HEAD, so these are to be removed, not preserved. Be certain before removing: confirm with grep that a symbol really has no callers. Never remove anything that changes behavior, and never "improve" code that is not a leftover.

### 3. Plan the commits

Decide the full commit list before staging anything, and write it down as a short list: one-line message plus the files or hunks it owns. Then execute the list. Revise it only to merge commits when staging exposes the entanglement signal below; do not keep splitting or regrouping for aesthetic reasons.

The target is what a reviewer wants to read: a handful of commits, each one a complete feature. Ten to fifteen messy commits usually become three to six. Going from 13 to 11 is not compression; it just renames the churn. When in doubt, merge.

Grouping rules, in priority:

0. **Tooling at the bottom, in as few commits as possible.** Tooling goes below the features, because features may follow its rules, and nobody reviews it piece by piece: join all of it into one commit, on the branch or on the parent alike, even when that means several unrelated changes in one subject separated by commas (`harness: qjs by default, film --gap, audit caps`). Split it only when one part must land on the parent and another must stay on the branch.
1. **Dependencies first.** If commit B uses a symbol, file, option, or schema that commit A introduces, A comes first. Data and config before logic, logic before UI, shared helpers before their first user.
2. **Same feature stays together**, even when it spans many files. Splitting a feature across commits because the files are different is the mistake this skill exists to fix.
3. **One feature per commit.** If the subject needs "and" or "with X and Y" to be honest, it is two features; split it, or admit they are one and name it after the whole. "Parallelize chunk generation" and "retry on content-filter errors" are two commits even when they live in the same function.
4. **Small things are not features.** A change a user would not notice on its own (a lowercased id suffix, a renamed local, a guard moved three lines, a missing label) goes into the feature it belongs to, or into cleanup if it belongs to none. A commit under roughly fifteen lines needs a reason to exist on its own; "it was a separate commit before" is not one.
5. **Fixes to code that already existed at the base** (bugs this stack did not introduce) are cleanup when they are small. They become their own commit only when they are big enough that a reviewer would want to look at them in isolation. A fix to the same component and behavior a feature commit changes goes into that feature commit instead.
6. **Merge entangled neighbors.** Two planned commits are one when building the earlier one requires restoring code that the later one deletes, or adding temporary scaffolding solely so the earlier state works. Hunk splitting that leaves an intermediate state nobody wrote on purpose is the signal: stop and merge those commits before staging further.
7. **Cleanup last, and only one.** Version bumps, changelog entries, `.gitignore`, formatting-only hunks, typo fixes, lockfile noise, small pre-existing-bug fixes, and leftovers that were already dead at the base go into a single final commit named `cleanup`. Leftovers that *this stack* made dead are deleted inside the feature commit that made them dead, because deleting the now-unused thing is part of that change. If nothing is left for cleanup, there is no cleanup commit; do not create an empty one, and do not use the last slot for an unrelated fix.
8. **Intermediate commits should stand on their own** when it costs nothing: aim for every commit to at least parse and import. When keeping two features apart would break the build in between, keep them apart and say so in the report.

### 3b. Offer to move tooling and off-topic work to the parent branch

When the plan has a tooling or off-topic commit, find the parent branch: with no argument it is the one found in step 1; with an explicit base, a local branch other than the current one whose tip is `BASE` (`git branch --points-at "$BASE"`), usually `develop` or `main`. With no argument, move the commits without asking. With an explicit base and exactly one such parent, ask the user once, naming the commits: put them on `<parent>` and rebuild the branch on top of it, or keep them on the branch. This is the one question this skill asks; it decides what another branch contains.

To move them, order those commits at the bottom of the plan (the tooling commit first, then off-topic), build the stack as usual, and then fast-forward the parent to the last of them:

```bash
git branch -f "$PARENT" <last-parent-commit>                    # parent not checked out anywhere
git -C <parent-worktree> merge --ff-only <last-parent-commit>   # parent checked out in a worktree (`git worktree list`)
```

The current branch already sits on top of them, so it now holds only its own commits on top of the moved parent. Never push the parent; report that it is ahead of its remote by those commits. With no parent at `BASE`, or more than one, keep everything on the branch and say why in the report.

Message style: a single line, imperative, lowercase, a few words saying what changed (`add blacklist option to config flow`). No body, no trailers, no `Co-Authored-By`, no conventional-commit prefixes unless the repo's existing history (`git log --oneline -30 "$BASE"`) uses them consistently.

### 4. Rebuild

Drop the old commits but keep their net result in the working tree:

```bash
git reset --mixed "$BASE"
```

Now the index is empty and the working tree equals the old HEAD. Build each planned commit by staging only what it owns.

**Batch whole-file adds first.** Most files belong entirely to one commit. Stage them all in one call:

```bash
git add -- file1 file2 file3                # whole files, one git-add per commit
```

This covers new files, deleted files, and modified files that are not shared between commits. Do it first; it is fast and handles the majority of files.

**Hunk-stage shared files** with the bundled helper. Use it for any file that has hunks belonging to different commits. Do not hand-roll `git apply`, do not reduce diff context (`-U0`, `-U1`, `--unidiff-zero`); those mis-anchor on repeated lines. The helper uses the default context and handles the plumbing:

```bash
python3 <skill-dir>/scripts/hunks.py list path/to/file        # numbered hunks
python3 <skill-dir>/scripts/hunks.py stage path/to/file 1,4   # stage those hunks
```

After staging some hunks, numbering restarts for what remains. Run `list` again before the next `stage` on the same file.

**Intra-hunk splits** (rare: a single hunk mixes two features): copy the file aside, edit the working copy down to what the earlier commit should contain, `git add` it, then copy the full version back. Never write an intermediate file state from memory; always derive it by editing the final version down.

**Leftovers**: edit out of the working tree while building the commit that made them dead (or cleanup for pre-base leftovers).

Review staged content only for shared-file commits where you used hunk staging: `git diff --cached --stat`. For commits that are all whole-file adds, you already know what is staged; skip the review. Then commit.

Everything that remains after the last feature commit is the cleanup commit: `git add -A`, commit. No final sanity check needed; the verify step catches errors.

### 5. Verify and report

```bash
git status --porcelain                      # must be empty
git diff --stat "$BACKUP" HEAD              # only the leftovers you removed on purpose
```

Any file in the stat that you cannot explain as a deliberate leftover removal means a hunk was dropped. Read the diff for only those files and fix them before reporting. If the stat is empty or everything is explained, move on.

Pop the stash if you made one.

**Drop the stale branches**, so a history view shows only the rewritten stack. A stale branch is a local branch, other than the current one and the parent, that contains old commits of this stack (`git branch --contains <old-commit>` for the old commits, before the reset) and has no commits of its own beyond them (`git rev-list <old-HEAD>..<branch>` is empty). Add each to the backup bundle, then delete it:

```bash
BRANCHES_BACKUP="${BACKUP%.bundle}-branches.bundle"
git bundle create "$BRANCHES_BACKUP" <stale-branch>...      # next to the main backup in /tmp
git branch -D <stale-branch>
```

A branch with commits of its own on top of old commits is not stale: leave it, and say in the report that it still sits on the old history (it needs a rebase onto the new stack). A branch checked out in a worktree is never deleted; report it. Remote branches are never touched: deleting one is a push.

Report, in this order:

1. The new commit list (`git log --oneline "$BASE"..HEAD`).
2. What was removed on purpose relative to the old HEAD, one line each, with the reason.
3. Any commit that may not build on its own and why.
4. The restore command: `git reset --hard <BACKUP>`, and for each deleted stale branch `git fetch <BRANCHES_BACKUP> <branch>:<branch>`.
5. When step 3b moved the parent: its commits, that it is not pushed, and its restore command `git branch -f <parent> <BASE>` (or `git -C <parent-worktree> reset --hard <BASE>`).

Keep the backup bundle; the user deletes it when they are satisfied.

## What not to do

- Do not push, and do not create a branch or worktree. Moving the parent forward in step 3b and deleting stale branches in step 5 are the only changes to refs other than the current branch. The rewrite happens in place on the current branch.
- Do not keep a hunk only because an old commit had it; the net diff decides.
- Do not refactor, rename, reformat, or fix things that are not leftovers of the churn. A cleaner history is the goal, not cleaner code.
- Do not fold unrelated small changes into a feature commit because they touch the same file. Hunk-level staging exists for exactly this.
- Do not ask for confirmation of the plan; the backup ref is the undo. The parent-branch question in step 3b, asked only when a base was given, is the only exception.
