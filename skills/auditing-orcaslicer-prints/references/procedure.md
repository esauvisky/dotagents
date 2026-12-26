# Procedure details

Details behind the steps in `SKILL.md`. Paths are relative to the skill folder.

## Running scripts

- "Inside OrcaSlicer" scripts (`snapshot.py`, `mesh_checks.py`, `dump_meta.py`) run through the MCP Python runner (`script_run`): code `exec(open("<abs path>").read())`, `filename` the same path, `args` as the script header says. While Python scripts are restricted they write only under OrcaSlicer's config folder (`app_state.config_folder`): use `<config_folder>/automation/out/`. numpy is not importable there.
- `gcode_lint.py` is local Python 3: `python3 gcode_lint.py <file.gcode> [--mmu] [--small-loop-mm 15] [--small-loop-speed 30]`.
- Workflow scripts run through the harness's workflow tool with `scriptPath` and `args`; a harness without one spawns one helper per `groups.json` entry with the same prompts.

## Mesh checks: choosing the arguments

From the snapshot's `objects[].flat_faces` (Z of every up- and down-facing face, with area):

- **Sections.** A raised feature (text, rib, pin) sits between a large up-face (its floor) and a smaller up-face above (its top). Cut at the middle of each pair, once per feature height. `line_width` = the outer wall line width in use (in the feature's height range if it overrides it).
- **Gaps.** Mating pairs come from the user's words, object names and sizes (an inner part slightly smaller than an outer opening). Assembled pose: the inner part's bottom sits on the outer part's seat face, so outer Z = seat Z + inner Z. Probe 0.1 mm above the bottom, the middle, and 0.1 mm below the top of the engagement. `axis` runs across the direction the part slides or presses in; `at` 0.5 unless the part has a cut-out there. Probe the other axis too.

## Thresholds

**Stroke width, in line widths** (`mesh_checks.py` verdicts):

| Lines | Verdict | What prints |
|---|---|---|
| < 1 | below one line | vanishes or merges |
| 1 to 2 | squeezed | one loop of varying width or gap fill: blobby, uneven letters |
| 2 to 2.3 | ok (two lines) | two clean loops |
| 2.3 to 3 | sliver risk | two loops with a gap-fill sliver between (worst near 2.5) |
| >= 3 | ok | walls plus fill |

A stroke wider than one line "prints", but only two lines print well: report squeezed strokes as a problem, with the stroke needed (2 x line width) or a smaller nozzle (then 2 x its line width).

**Fit per side, FDM:** press 0 to 0.1 mm, locating 0.1 to 0.15, sliding 0.2 to 0.3, loose 0.4 to 0.5. Clearance that changes with height means the tapers do not match (play where it grows, binding where it shrinks). On a wall sloped from vertical, the clearance perpendicular to it is the horizontal one x cos(slope) (0.71 at 45 degrees); classify the fit by the perpendicular clearance, and by the smallest one over the probed heights (0.2 mm horizontal on a 45 degree dovetail is 0.14 mm: locating, not sliding). `open` on an axis means no closed edge there, normal for the ends of a slide-in slot; it does not check for a stop.

**Small features:** outer walls of text and other small loops print best at about 20 to 30 mm/s; constant-flow speed-ups in thin-layer ranges make them worse.

## G-code lint

A second `M900` (or other stray command) right after a `T` or `;CUSTOM_GCODE` line comes from the filament start G-code of the slot switched to (`settings_get` type filament with that `filament_slot`) or from the custom G-code text at that layer (`plate_list` `layer_gcode`); name which. `--mmu` follows the hardware: pass it only when a multi-material unit is installed, not because the profile has `single_extruder_multi_material` on (Prusa MK3S profiles have it on without one). The small-loop check counts outer-wall loops by length on every layer: holes and small pockets show up too, so name the layers that matter.

## Settings audit

- **Docs current?** Every `file` in `groups.json` must exist. Run `dump_meta.py` with `{"out": "<config_folder>/automation/out/settings-meta.json"}` and compare its keys with `groups.json`; a missing file or new keys mean a refresh first.
- **Context for helpers:** printer and nozzle, filaments, what each object is, the user's goals, every decision already made that must survive (color changes, intentional height ranges, tuned speeds), before numbers, mesh and lint findings.
- **Helper models:** default to Sonnet at low effort for both `judge` and `reconcile`, judges on the `orcaslicer-settings-judge` type; ask only if the user wants a different trade-off (see Helper models below for measured results).
- **`audit.workflow.js` args:** `{"docs": "<abs>/references", "snapshot": "<abs snapshot path>", "count": <entries in groups.json>, "context", "apply_types": ["process", "filament"], "models": {"judge": "<id>", "reconcile": "<id>"}, "efforts": {"judge": "<level>", "reconcile": "<level>"}}` (a stage left out of `models` or `efforts` runs on the session's model, and the reconciler at `high` effort). Add `"judge_agent_type": "orcaslicer-settings-judge"` where that agent type is installed: `agents/orcaslicer-settings-judge.md` in this skill, linked from the harness's agent folder (Claude Code: `~/.agents/agents/` with `~/.claude/agents` pointing there). It gives judges only Read, Bash, Grep and Glob, which drops the list of every MCP tool name from each judge's first request: about 40% less written to cache per judge (measured 8-11k tokens instead of 21k). Judges never need MCP tools: they read the snapshot, docs and metadata files. A newly added agent type loads when the harness rescans its agent folder, which may take a new session. Returns `apply`, `report_only` (printer settings and fixes that need one: never applied), `dropped`, `failed`, `incomplete`. Rerun (resume) failed groups once.
- **Apply** with `settings_set` (`type`, `values`, `filament_slot` for filament ones). A refused value is reported with its error, never swapped. Global values only; name any applied key that a per-object override or height range overrides.
- **After numbers:** when time, travel or flow got worse, turn suspects back one at a time, re-slice, and drop the change unless its gain is worth the cost.
- **Field notes:** for each setting whose effect was measured, append or extend `- **Field notes (<printer nozzle, material, Orca version, month>)**: ...` in its section of the doc file; numbers and what they were measured on, inferences marked unverified.

## Helper models

Measured on one project (Prusa MK3S 0.6, PLA, box and lid with raised text), same skill, 9 runs each (3 scenarios x 3):

| Helper setting | Graded findings | Cost per run | Time per run, median | Off-task runs |
|---|---|---|---|---|
| Sonnet, low effort | 36 / 36 | $0.21 | 49 s | 0 |
| Sonnet, medium effort | 36 / 36 | $0.33 | 80 s | 0 |
| Haiku, medium effort | 25 / 36 | $0.03 | 112 s | 2 |

- **Print checks (mesh, G-code, a question about one print):** Sonnet at low effort. The scripts carry the accuracy, so more thinking adds cost and time, not findings.
- **Haiku** is about 8x cheaper but needs its answer cross-checked (2 or 3 runs compared): 2 of 9 runs answered the user's latest chat message instead of their task, and one classed a locating fit as sliding.
- **Per-setting audit** (one project, 813 settings, same snapshot and context; docs without field notes):

  | Judges / reconciler | Applied | Report-only | Cost | Wall time |
  |---|---|---|---|---|
  | Sonnet low, `orcaslicer-settings-judge` type / Sonnet low | 4 | 3 | $4.46 | 52 s |
  | Haiku medium, judge type / Haiku medium (run 1) | 12 | 3 | $0.43 | 2 min 49 s |
  | Haiku medium, judge type / Haiku medium (run 2) | 7 | 3 | $0.38 | 2 min 19 s |
  | Sonnet low / Sonnet low | 3 | 2 | $8.18 | 58 s |
  | Sonnet (session effort) / Sonnet high | 2 | 1 | $8.02 | 57 s |
  | Haiku medium / Haiku | 7 | 3 | $0.65 | 4 min 12 s |

  All three proposed `resolution` 0.012 and `minimum_sparse_infill_area` 15. Haiku also found four changes that held up when sliced (gap fill on top and bottom, outer wall and top surface acceleration, a 2-layer speed ramp) and one that cost 4.5 min of travel (`top_surface_global_fill`), which the after-numbers step caught. Effort barely matters here: each judge does a short task, and cache writes are most of the Sonnet cost; the judge agent type halves them (1.45M instead of 2.78M tokens written). Two Sonnet-low runs on the same input differed in their proposals (`small_area_infill_flow_compensation` in one, the two accelerations in the other): judges are not deterministic, so a single run is a sample, not the full set. Graded against what slicing showed on that project: both Haiku runs found the 5 changes that held up (`resolution`, `minimum_sparse_infill_area`, `gap_fill_target` topbottom, outer wall and top surface acceleration), Sonnet low 2 to 4 of them, but every Haiku run also passed one or two bad ones through its own reconciler: a change built on a false premise (`top_surface_expansion` for "holes" the floor does not have) and one that broke a stated must-keep decision (`filament_max_volumetric_speed` 15 to 9). Haiku also left 1 or 2 groups incomplete; Sonnet none. Use Sonnet at low effort for judges (judge type) and reconciler: fewer changes, none of them bad, no incomplete groups, fastest. Haiku is the budget option only with a human or Sonnet review of its proposals. Always run the after-numbers step.
- Effort is set per helper call (`effort`), the model by id or alias; workflow helpers that are not given one inherit the session's.

## Refreshing the docs

`dump_meta.py` to `<config_folder>/automation/out/settings-meta.json`, copy into `references/`, `python3 build_groups.py references`, then `docs.workflow.js` with `{"docs": "<abs>/references", "count", "model"}`. Rerun (resume) until `failed` and `incomplete` are empty. Regenerated files lose their field notes: carry them over.

## Saving and printing

- Settings changed in the GUI are unsaved preset edits kept in the project: saving the project keeps them, the preset files stay unchanged.
- OctoPrint: "Upload and Print" from Orca can upload without starting. Check `GET /api/job`; start with `POST /api/files/local/<file>` `{"command": "select", "print": true}`.
