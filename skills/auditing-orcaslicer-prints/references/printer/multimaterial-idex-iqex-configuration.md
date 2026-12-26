# printer > Multimaterial > IDEX/IQEX Configuration

Settings type: printer. Settings page: Multimaterial > IDEX/IQEX Configuration.

This group (new in OrcaSlicer 2.5 alpha / nightly after 2.4.2) enables parallel printing on printers with independent carriages (IDEX, IQEX). OrcaSlicer slices the part once for T1 and shows where the other carriages will print copies or mirrors; the firmware does the actual duplication. The gantry/tool counts and T1 position define the bed zones, the clearances define collision-exclusion strips, and the remaining keys control G-code origin handling and visualization. All settings are Advanced mode and, except the firmware-zones/visual ones, are grayed out until is_imex is on.

## `is_imex` - IDEX/IQEX Printer

- **Value type**: bool (0/1), Advanced
- **What it does**: Marks the printer as having independent carriages that can print in parallel. Adds a per-plate mode icon and unlocks the other settings and the Modes grid. CLI: --is-imex=1.
- **When to change it**: Enable on IDEX/IQEX printers when you want Copy/Mirror/Span parallel printing. Leave off for single-carriage printers, toolchangers and ordinary IDEX used one tool at a time.
- **Tradeoffs and interactions**: Enabling restricts part placement (collision strips) and requires user-defined mode G-code and firmware that supports copy/mirror modes. Plates default to Primary mode, which behaves as one tool at a time.
- **Typical values**: Off for almost everything; on for IDEX/IQEX with copy/mirror firmware, independent of nozzle size or material.
- **Gotchas**: Limitations: all carriages print the same part, no mid-print mode changes. Wiki pages disagree on whether the slice is for T0 or T1 (guide says T1).
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/printer_multimaterial_idex_iqex, https://www.orcaslicer.com/wiki/guides/idex_iqex_parallel_printing, https://github.com/OrcaSlicer/OrcaSlicer/pull/13086

## `imex_firmware_managed_zones` - Firmware-managed zones

- **Value type**: bool (0/1), Advanced
- **What it does**: When on, in parallel modes the G-code is emitted with T1's zone contents centered on bed origin (0,0); the firmware applies its own zone offsets for copies/mirrors. Ghost copies are not drawn. No effect in Primary mode.
- **When to change it**: Turn on only for firmware that positions each carriage itself in duplication mode, e.g. RepRapFirmware IDEX duplication (Flashforge Creator Pro 2 / Creator 3 Pro). Keep off for Klipper copy/mirror modes, which repeat T1's moves from where T1 prints.
- **Tradeoffs and interactions**: Wrong setting shifts prints off the bed or onto the wrong zone. Preview and Prepare views show different positions in this mode.
- **Typical values**: Off for Klipper/Marlin; on for RepRapFirmware duplication-mode machines.
- **Gotchas**: Ghosts not rendered; prepare vs preview positions differ; origin handling on center-origin printers was a reviewer concern.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/printer_multimaterial_idex_iqex, https://www.orcaslicer.com/wiki/guides/idex_iqex_parallel_printing, https://github.com/OrcaSlicer/OrcaSlicer/pull/13086

## `imex_gantry_count` - Gantry Count

- **Value type**: int, 1 to 2
- **What it does**: Number of independent Y-axis gantries. 1 for IDEX/single-rail IQEX; 2 for dual-gantry (IQEX) systems, dividing the bed into front/rear rows.
- **When to change it**: Set to match the machine's physical gantries.
- **Tradeoffs and interactions**: Determines zone layout together with imex_tools_per_gantry; Span role and multi-color parallel printing need 2 gantries with 2+ carriages each.
- **Typical values**: 1 for classic IDEX, 2 for IQEX.
- **Gotchas**: none known
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/printer_multimaterial_idex_iqex, https://www.orcaslicer.com/wiki/guides/idex_iqex_parallel_printing, https://github.com/OrcaSlicer/OrcaSlicer/pull/13086

## `imex_tools_per_gantry` - Tools per Gantry

- **Value type**: int, 1 to 4
- **What it does**: Number of independent carriages per gantry, side by side along X (bed columns). Tools are numbered from T1 across its gantry first; firmware numbers from 0.
- **When to change it**: Set to the physical carriage count per gantry.
- **Tradeoffs and interactions**: Total tools = gantry count x tools per gantry; affects zone widths and modes grid.
- **Typical values**: 2 for IDEX-style; up to 4 supported.
- **Gotchas**: Slicer T1 vs firmware T0 numbering mismatch can confuse mode G-code.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/printer_multimaterial_idex_iqex, https://www.orcaslicer.com/wiki/guides/idex_iqex_parallel_printing, https://github.com/OrcaSlicer/OrcaSlicer/pull/13086

## `imex_tool_layout` - Tool 1 Position

- **Value type**: enum: front-left, front-right, rear-left, rear-right (labels Front-left, Front-right, Rear-left, Rear-right)
- **What it does**: Bed corner where T1 sits; defines tool index to zone mapping. T1 prints the sliced part, other zones follow. Front is low Y, rear is high Y. On single-gantry printers only left/right matters.
- **When to change it**: Change when your T1 carriage is on the right or rear of the machine (e.g. some IDEX print the right tool as first).
- **Tradeoffs and interactions**: Wrong value puts the primary zone and ghosts on the wrong side; the strips are drawn relative to it.
- **Typical values**: front-left for most IDEX; any corner for IQEX.
- **Gotchas**: Value strings are legacy hyphenated and preserved for old 3MFs. Firmware tool indexes start at 0.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/printer_multimaterial_idex_iqex, https://www.orcaslicer.com/wiki/guides/idex_iqex_parallel_printing, https://github.com/OrcaSlicer/OrcaSlicer/pull/13086

## `imex_nozzle_clearance_x` - Nozzle Clearance X

- **Value type**: float, mm, min 0
- **What it does**: Distance from nozzle center to the outer edge of the toolhead facing the neighboring carriage (X). Sets the width of the no-part strip in T1's zone beside Mirror zones; parts or the prime tower in it block slicing. Used literally, not halved. Enter the larger side if asymmetric.
- **When to change it**: Measure your toolhead and set it; raise if carriages come too close, lower if the strip wastes bed.
- **Tradeoffs and interactions**: Larger = safer but smaller usable zone. Per-layer collision is not checked, and brims ignore the strips.
- **Typical values**: Default 30 mm in this project; real values depend on carriage width (typically tens of mm).
- **Gotchas**: Brim/skirt not checked against strips; zones not clipped by per-extruder printable areas.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/printer_multimaterial_idex_iqex, https://www.orcaslicer.com/wiki/guides/idex_iqex_parallel_printing, https://github.com/OrcaSlicer/OrcaSlicer/pull/13086

## `imex_nozzle_clearance_y` - Nozzle Clearance Y

- **Value type**: float, mm, min 0
- **What it does**: Same as X but toward the other gantry along Y. Sets the strip width on the front/rear boundary, drawn only when the carriage across it is Mirror (dual-gantry).
- **When to change it**: Dual-gantry printers: set from measured carriage depth. Irrelevant for single-gantry.
- **Tradeoffs and interactions**: Larger values reduce usable Y depth.
- **Typical values**: 30 mm default here; measure per machine.
- **Gotchas**: Only relevant with gantry count 2.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/printer_multimaterial_idex_iqex, https://www.orcaslicer.com/wiki/guides/idex_iqex_parallel_printing, https://github.com/OrcaSlicer/OrcaSlicer/pull/13086

## `imex_carriage_margin` - Safety Margin

- **Value type**: float, mm, 0 to 200
- **What it does**: Optional advisory visual band inside T1's zone next to each clearance strip. Parts in it still slice.
- **When to change it**: Set above 0 if you want a visual reminder to keep extra clearance, e.g. for tall prints or wide brims.
- **Tradeoffs and interactions**: Purely visual; arrange uses it as guidance. No effect on G-code.
- **Typical values**: 0 default; 5-10 mm if used.
- **Gotchas**: Non-blocking, so it does not prevent collisions.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/printer_multimaterial_idex_iqex, https://www.orcaslicer.com/wiki/guides/idex_iqex_parallel_printing

## `imex_viz_theme` - Visualization Theme

- **Value type**: enum: standard (Standard), deuteranopia (Deuteranopia / Protanopia red-green), tritanopia (Tritanopia blue-yellow), high_contrast (High Contrast)
- **What it does**: Color theme for zones, strips and margins on the bed. Standard uses an Okabe-Ito based palette.
- **When to change it**: Pick a colorblind-friendly or high-contrast theme if zones are hard to distinguish.
- **Tradeoffs and interactions**: Cosmetic only.
- **Typical values**: standard unless accessibility needs differ.
- **Gotchas**: none known
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/printer_multimaterial_idex_iqex, https://github.com/OrcaSlicer/OrcaSlicer/pull/13086
