---
name: commit
description: Commit the working tree one feature at a time, and optionally push, tag, bump the version, publish a release, or add a CI marker. Use when the user runs /commit, or asks to commit changes individually, push, cut a release, tag a version, or trigger a deploy from a commit message.
---

# Commit

Dispatch on the arguments:

- `/commit` — commit only.
- `/commit push` — commit, then push.
- `/commit release [version]` — commit, bump version, tag, push, let CI build, publish the release.
- `/commit ci <marker>` — commit with a CI marker in the subject, then push if the user confirms.

No argument means commit only. Anything after `push`, `release`, or `ci` is an argument, not a separate command.

## Commit flow (all modes)

1. `git status --porcelain` and `git diff --stat`. If the tree is clean, stop and say so.
2. Group changed files and hunks into logical features. Dependencies first. Use `git add -p` when one file mixes features.
3. For each group: stage only its paths, commit with a single-line subject, no body, no trailers. Example: `add retry to upload client`.
4. Repeat until the tree is clean. Never use `git add -A` for a group that is not the whole tree.
5. Show `git log --oneline @{u}..HEAD` (or `git log --oneline -n <count>` if there is no upstream) before any outward step.

Never amend or rewrite commits that already exist on the remote.

## Push (`push`, `release`, `ci`)

Show the plan: branch, remote, and the commits to push. Wait for an explicit yes. Then `git push origin <branch>`. Never force-push.

## Release (`release [version]`)

1. Detect the version file: `package.json`, `Cargo.toml`, `pyproject.toml`, `app/build.gradle` (`versionName` and `versionCode`), or `changelog.txt` with a `set_version` script. Stop and ask if there are several and no clear one.
2. Detect the tag format from `git tag --sort=-v:refname | head -5`. Match it.
3. Detect the release trigger:
   - `.github/workflows/*.yml` with `on: push: tags` → tag push triggers CI. Publish with `gh release create <tag> --notes <notes>` if the workflow does not do it.
   - `.gitlab-ci.yml` with `rules:` matching commit message markers → use the `ci` marker instead of a tag.
   Stop and report if no trigger is found.
4. Bump the version (`version` argument if given, otherwise the next patch and ask). Commit it as its own commit.
5. Show the full plan: bump commit, tag name, push, release title, notes draft, and the CI workflow that will run. Wait for one yes covering push and tag.
6. `git tag <tag>` then `git push origin <branch> <tag>`.
7. Watch CI: `gh run watch --exit-status`. Report the result.
8. Publishing a GitHub release is a second, separate yes. Show the notes draft first.

Never move or delete an existing tag. If the tag exists, stop and ask. A failed CI run is reported, not retried with a re-tag.

## CI marker (`ci <marker>`)

Only use markers the repo's CI actually reads (for example `[deploy]`, `[build]`, `no-ci`, found in its `.gitlab-ci.yml` `rules:`). Show the subject line and the pipeline it will trigger. Wait for a yes. Never add a marker the user did not name.

## Rules

- Pushing, tagging, releasing, and adding a CI marker each need an explicit yes in the current request. A yes for one does not cover the others.
- Subject-only commit messages. No Claude session links, no `Co-Authored-By`, no attribution lines.
- Do not run tests or builds unless the user asks. Do not deploy anything that the commit flow itself did not create.
