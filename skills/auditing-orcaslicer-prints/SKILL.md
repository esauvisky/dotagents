---
name: auditing-orcaslicer-prints
description: Use when an OrcaSlicer project or print should be checked, optimized or "double checked" - slicer settings, whether parts will fit together (lid, slot, snap), whether small details or raised/embossed text will print well with the nozzle in use, whether the sliced G-code does what was intended (color change, pressure advance, flow) - or when a print came out wrong and the cause may be in the slice or the model.
---

# Auditing OrcaSlicer prints

## Overview

Measure, then judge. Stroke widths, clearances and what the G-code really sends are measured by scripts against the open OrcaSlicer project; estimates from bounding boxes or a glance at the model come out different on every try. Settings are judged against per-setting docs in `references/`. Requires OrcaSlicer running with its MCP server. Details: `references/procedure.md`.

## Quick reference

| Question | Tool |
|---|---|
| Where are floors, tops, raised features (Z) | `snapshot.py` (inside OrcaSlicer) -> `objects[].flat_faces` |
| Stroke width of raised text/ribs vs line width | `mesh_checks.py` sections (inside OrcaSlicer) |
| Clearance between mating parts | `mesh_checks.py` gaps |
| Tool changes, M600, M900, net flow (M221 x ratio), temps, small loops printed fast, flow per feature | `python3 gcode_lint.py <file.gcode>` on each plate's exported G-code |
| Is a setting value right | `references/<type>/<group>.md` via `references/groups.json`; whole-project audit: `audit.workflow.js` with judges of type `orcaslicer-settings-judge` (`agents/`) |
| What else to check | `references/beyond-settings-checklist.md` (Top 10 at its end) |

## Steps

1. **G-code:** export each plate's G-code (`project_export` format gcode), or use the file the user printed, and run `gcode_lint.py` on it.
2. **Model:** run `snapshot.py`, then `mesh_checks.py` with a section through the middle of every raised feature and gaps for every mating pair, at three heights of the engagement (argument rules: `references/procedure.md`).
3. **Settings,** when the request covers them or a finding points at one: the doc section of each setting involved; a whole-project audit runs `audit.workflow.js` (procedure in `references/procedure.md`).
4. **Report** in the shape below. Change nothing unless asked; when asked, apply, re-slice, re-export and re-run the lint.

## Report shape

The answer has these parts, each filled from a measurement or marked "not measured":

1. **Verdict:** one line per question asked.
2. **Raised features:** per feature, the measured stroke range (mm), in line widths, and the band from `references/procedure.md` (squeezed 1 to 2 lines = prints badly even though it prints). Fix: stroke of 2 x line width, or a smaller nozzle.
3. **Fits:** per mating pair, clearance per side at each probed height, perpendicular to sloped walls, the fit class from the smallest perpendicular clearance, and any taper mismatch.
4. **G-code:** every lint FAIL and WARN line with what it means for this print, including the small-loop speeds on the layers of the raised features and the net flow.
5. **Fixes:** each tied to a finding above, with the setting or model change and its value.

## Common mistakes

| Mistake | Check |
|---|---|
| Stroke width estimated from glyph size or bbox | Different every time (0.7, 0.96, 1.4 mm for the same text in tests); `mesh_checks.py` gives 2 x area / perimeter per glyph. |
| "Strokes are wider than one line, so they print fine" | 1 to 2 lines prints as one squeezed loop; only about 2 lines prints clean. |
| G-code read by hand | Misses the second `M900` after a tool change and the `M221` multiplier; the lint does not. Trace each FAIL to its source (`references/procedure.md`, G-code lint). |
| Thin layers sped up for even flow | Text then prints at wall speed; the lint's small-loop check shows it. Slow outer walls in the text's height range. |
| Color change does nothing | Single extruder without an MMU: a filament change emits `T1`, which the firmware ignores. Custom `M600` at the layer. |
| Height range ignored or starting at the wrong Z | A variable layer height profile overrides ranges; a range starts at the first layer crossing its min Z. Read layer Z in the Preview; add a short range below so a boundary lands on the face. |
| Mating parts compared by bounding box | Slots, holes, channels and dovetails break it; probe chords with `mesh_checks.py` gaps. |
| Claim not verified | Settings say what Orca should emit; only the exported G-code proves it. |
