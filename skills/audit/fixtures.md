# Fixtures

Known findings at fixed commits, any repo. The fixture check (`improving.md`) runs the edited lens on each entry's range and expects the finding back with the listed tag. Read files with `git -C <repo> show <commit>:<path>`. An entry whose repo or commit is missing on this machine is reported as unreachable.

| Repo | Commit | File and lines | Lens / tag | Expected finding |
|---|---|---|---|---|
| ~/Pokemod/modules | 87a3c8d41 | `src/main/utils/HideoutMapTools.js` 1382-1398 | dispose / `own-destroy` | A `Mesh` created on every layout and never destroyed; destroying the GameObject that uses it does not free it. |
| ~/Pokemod/modules | 96b540e37 | `src/main/utils/HideoutMapTools.js` 440-455 | threads / `lock-finally` | `Monitor.Enter` without `try`/`finally` in a worker-thread hook: a throw leaves the lock held. |
| ~/Pokemod/modules | 96b540e37 | `src/main/utils/HideoutMapTools.js` 298-390 | dispose / `subscription-lifecycle` | Subscriptions made in a one-time `init()` keep running after the feature is switched off. |
| ~/Pokemod/modules | 96b540e37 | `src/main/utils/HideoutMapTools.js` 108-125, 400-415 | tradeoff / `prefer-existing` | A custom palette painted onto shared materials through a hook, where a theme the app ships needs no hook, palette or restore. |
| ~/Pokemod/modules | 96b540e37 | `src/main/utils/HideoutMapTools.js` 147, 1557-1600, 2434-2446 | tradeoff / `same-result`, `user-effort` | Replacing a size picker with a fixed maximum is not "the same with less code": the list is ranked then reordered, so deleting entries does not give the smaller ranked set, and it costs the user about ten taps each time. An existing input dialog is about the size of the picker. |
