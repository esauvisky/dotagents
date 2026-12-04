# Lenses

Each helper gets one lens. Report what the checklist names; anything else belongs to another lens. Every item has a tag in brackets: a finding names the tag it came from (`item:`), and the usage log counts them (`improving.md`). New items get a new tag.

A problem belongs to one item. Where two fit: a workaround for stale state belongs to reset, not tradeoff; a comment that repeats the docs belongs to harness, not shape; commented-out code is legacy `[commented-out]`, not shape; a guard or branch kept only for old data is compat `[compat-code]`, not shape or legacy; a guard that runs for a state that cannot happen is shape; code that never runs is legacy `[unused]`; a cost inside a hook on a worker thread is threads `[worker-hook]`, with the cheaper reads as its options. Anything left over goes to the item whose lens comes first in the round order.

## perf: performance

- `[hot-path]` Work on hot paths: per frame, per tick, per tile or cell, per list row, inside a hook on a method the app calls often. Count calls per frame or per event; a one-shot cost at init or on a tap matters only if it is large.
- `[loop-hoist]` Calls, field reads and allocations inside loops that could be hoisted, cached or batched.
- `[idle-work]` Per-frame, per-tick or polling jobs that do their full work while nothing changed: they should return early, or start and stop with the state they watch.
- `[uncached]` The same value read again every time instead of cached; caches that are rebuilt instead of updated.
- `[poll-vs-hook]` Polling against event hooks: estimate both (calls per second for the poll, calls per event times events per second for the hook) and recommend the cheaper. No default either way.
- `[sync-main]` Large synchronous work on the main/UI/game thread: file writes, serialization of big structures, parsing, image decoding.
- `[whole-rewrite]` Large data in a store that rewrites itself whole on every change.
- Every number is an estimate marked unverified, with an `investigate` option saying how to measure it.

## dispose: memory, GC and disposal

- `[own-destroy]` Native or engine objects created without a matching destroy or release (meshes, materials, textures, bitmaps, GL or GPU resources), including ones whose owner being destroyed does not take them along.
- `[subscription-lifecycle]` Listeners, delegates, receivers, observers, subscriptions, timers and coroutines registered without an unregister on the matching teardown (disable, dispose, logout, lifecycle stop). The finding is the work they keep doing while the feature is off, not the memory they hold.
- `[session-reset]` Per-user or per-session state (caches, singletons, references to objects the session owns) not reset when the session ends: logout, account switch, reconnect.
- `[callback-holders]` Objects that hold callbacks into code that can be unloaded or reloaded (UI buttons, native delegates, plugin hooks) not released on dispose or unload: the next call lands in freed code.
- `[unbounded-growth]` Collections, caches and maps that only grow: no cap, no eviction, no clear on teardown.
- `[handle-close]` Resource handles: files, sockets, cursors, processes, timers, watchers or background jobs not closed, or outliving the task that started them.
- `[android-lifecycle]` Android: Context, Activity or View held past its lifecycle; receivers or callbacks not unregistered; work on the main thread.
- Not a finding: objects kept for the whole session on purpose (decoded icons, cached sprites), unless a logout or re-login leaves the old ones behind.

## threads: thread and lock hazards

- `[wrong-thread]` Calls into a thread-affine API from the wrong thread (UI toolkit, game engine, single-threaded runtime).
- `[lock-finally]` Locks or monitors taken and not released on every path, including when the code between throws.
- `[cross-thread-callback]` Callbacks that arrive on another thread (file pickers, native bridges, network, worker pools) and touch state owned by a different one.
- `[shared-state]` State shared between threads without a clear owner; work that blocks a thread others wait on.

## legacy: legacy and unused code

- `[unused]` Unused functions, constants, imports, parameters, return values, typedef fields; code that never runs (no caller, a gate that is never true); fields that can no longer take more than one value. Guards that run but check for impossible states, and stale comments, belong to shape.
- `[commented-out]` Commented-out code: list each block with its line count. The user decides each one; recommend deletion (history keeps it) unless the comment names a concrete plan.
- `[i18n-keys]` Translation or string keys added or left behind that nothing reads; keys read in code but missing from a language. Checked once over the whole range by the ledger helper, not per chunk.
- `[dead-settings]` Settings written but never read, or read with a default nothing ever writes.
- `[config-sprawl]` Config sprawl: settings, flags or constants that only ever take one value and could be inlined.
- `[dependency-weight]` Dependency weight: a library or vendored code added or kept for a small use that a few lines or an existing dependency would cover.

## compat: backwards compatibility

Default: compatibility is not needed. Everyone can lose saved configs, prefs, caches and formats, and every component changes at once.

- `[compat-code]` Code that exists only so old data, old formats, old keys or old builds keep working: readers for old formats, fallbacks to old keys, aliases, range checks for values only old versions wrote, guards for states only old data can be in.
- `[migration]` Migrations, including existing ones: flag each as removable and say exactly what breaks for users still on old data. Recommend removal, unless it loses data users cannot recreate: then recommend keeping it, and mark the finding critical either way. If the project has a dedicated migration mechanism (versioned schema, ordered steps), say so; then removal is the user's call, not the default.
- `[persisted-keys]` Persisted keys and files: list every one the branch adds, renames or abandons, including keys and files written by earlier commits of the branch that reached users (beta or test deploys: `git log --format='%h %s' <base>..HEAD` and the CI rules say which), not only those the merge diff shows. For abandoned ones left on devices, give what leaving them costs (size, a blob re-encoded on every save) against how many lines a one-time delete takes; the user decides. Checked once over the whole range by the ledger helper, not per chunk.
- `[critical-break]` A break that crashes on old data, loses data that cannot be recreated, or touches accounts or purchases is critical: say so in the finding.

## tradeoff: simpler behavior

Look for places where a different behavior, even one that departs from what the branch set out to do, deletes a lot of code or makes the result much sturdier. Any deviation is allowed; the saving ranks it.

- `[reuse-existing]` Search for what the platform or app already has that would do (theme, palette, widget, screen, flow, asset, API): in the project's docs, SDK, decompiled or dumped sources. When only the running app can tell (how it looks, whether it restores its own state), add an `investigate` option.
- `[price-both]` Price both options: hooks, calls per frame, lines, assets and failure modes removed. Then state the exact behavior difference, in user terms.
- `[same-result]` An alternative is only "the same with less code" if the user gets the same result. Read the algorithm before saying so: a list sorted by score and then reordered for display does not become the top 15 by deleting its last 10 entries. When the result differs, say how in the caveats.
- `[user-effort]` Price what the user does on every use, next to the lines saved: taps, steps, typing, repeated back presses. An option that saves code but makes a frequent action take more steps is not recommended; if it is offered at all, its caveats give the step count.
- `[existing-ui]` Before calling an alternative UI more or less code, find the same pattern already in the codebase and price it from that (an existing dialog with an input field and validation, for example). No relative size claim without naming the code it was compared with.
- `[prefer-existing]` Strongly prefer the existing or simpler option: recommend it, and say in `why` that the custom version is only worth keeping if it is strictly required. Example: a custom palette painted onto shared materials through a hook on the theme switch needs a colour table, paint and restore code, and a restore on every exit; a theme the app already ships needs none of it, at the cost of not getting that exact look. Recommend the shipped theme.
- `[drop-feature]` Features that could be dropped altogether count too, ranked by what they cost.

## reset: patching against resetting

`[patch-vs-reset]` Code that works around stale state the program itself caused (caches, pooled objects, singletons, half-updated views) step by step, where clearing the whole state and letting it rebuild would be simpler and work every time. Price both: lines and hooks against the rebuild cost (a few milliseconds, a re-download). Check first whether the reset was already tried and rejected (the repo's docs, commit history, comments).

## shape: code shape

- `[fail-loudly]` Fail-loudly violations: guards, fallbacks, optional chaining on guaranteed values, `?? default`, catches that only log or return a default, "try A else B" when A should work.
- `[hasty-abstraction]` Hasty abstractions: helpers, wrappers, base classes or config layers with one or two callers; flag parameters that switch behavior; branches that run but handle states that cannot happen.
- `[comment-bloat]` Comment bloat: comments restating the code, narrating history ("used to", "kept for when"), essays longer than the code they sit on, and stale comments naming things that do not exist. Recommend the one line that says why, or nothing.

## harness: knowledge not kept current

`[docs-gap]` Behavior the branch had to discover (comments citing measurements, workarounds, tried-and-dropped notes, platform quirks) that is not in the repo's docs, rules or instructions files, where the next developer would look for it. And the reverse: long comments that repeat what the docs already say and should become a one-line reference.

## Ledger and bundle (one helper, not per chunk)

Per-feature cost ledger, one row per user-visible feature the branch adds or changes. Every cell but the feature name and the note is a single integer, the best estimate, so rows compare at a glance:

| Feature | Hooks | Calls per frame | Calls per event | Lines | Asset bytes | Cut saves (lines) |
|---|---|---|---|---|---|---|

The feature name is at most 40 characters. The note (shown when the row is opened) says which event "per event" counts, what the cut is and what the user would lose, and what is estimated. A cut that is not worth making has 0 in its column and says so in the note.

Bundle: build the head and the base with the project's build command and compare output sizes. Export the base with `git archive <base> | tar -x -C <tmpdir>` and reuse the head's dependency folder through a symlink; never check out, switch branches or create a worktree. Then list every new embedded asset (base64 strings, binary blobs, large constant tables) with its size. If no build command is known, list the assets only and say the size comparison was skipped.
