# printer > Basic information > Belt printer

Settings type: printer. Settings page: Basic information > Belt printer.

These settings switch OrcaSlicer into belt-printer (conveyor bed, tilted gantry) mode. The model is rotated by the tilt before slicing, then G-code is back-transformed to machine coordinates. Only `belt_printer` matters for ordinary flat-bed printers (leave it off); the others are hidden until it is enabled and are normally set once by a belt printer profile.

## `belt_printer` - Enable belt printing

- **Value type**: bool (0/1), Advanced mode. CLI `--belt-printer`.
- **What it does**: Turns on belt processing: model rotated by the belt tilt before slicing, G-code transformed for a tilted gantry and moving belt. Brim is printed on the belt (extra brim options, leading edge only type), supports end on the belt surface, a belt purge tower replaces the prime tower, and incompatible features are disabled (skirt off, raft/draft shield block slicing, arc fitting and scarf seams disabled, z hop forced to 0, PA Line/Pattern calibrations unavailable). When off, all belt processing is inactive and the other belt settings are hidden.
- **When to change it**: Only when the printer really is a belt printer (e.g. Generic Belt Printer, BabyBelt Pro, IdeaFormer IR3 V2 profiles). Keep 0 for bed printers.
- **Tradeoffs and interactions**: Enabling it changes many process behaviours (first layer becomes a band along the belt; layer-count settings use bands of first-layer height). Drives all other `belt_*` settings.
- **Typical values**: 1 on belt machines, 0 otherwise; independent of nozzle/material/firmware.
- **Gotchas**: A PR report states the belt Prepare view did not switch on because the config key list omitted belt settings (fork/PR level, may be fixed). Start G-code is emitted unchanged, so it must use machine coordinates.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_belt_printer ; https://www.orcaslicer.com/wiki/guides/belt_printing ; https://github.com/OrcaSlicer/OrcaSlicer/pull/14394

## `belt_printer_infinite_y` - Infinite Y axis

- **Value type**: bool (0/1), Advanced mode. CLI `--belt-printer-infinite-y`.
- **What it does**: Removes the Y limit from the printable-area check so parts can extend past the plate shown in Prepare, i.e. arbitrary length along the belt. Displayed plate size is unchanged; belt width (X) and printable height are still enforced.
- **When to change it**: Keep on for a belt printer to print long parts. Turn off if you want OrcaSlicer to flag parts beyond the plate in Y.
- **Tradeoffs and interactions**: No out-of-bounds warning along Y when on, so you must judge length yourself. Requires `belt_printer`.
- **Typical values**: 1 on belt printers (the project value is 1); irrelevant otherwise.
- **Gotchas**: A PR reports the infinite-Y check only opened the far edge, so a part starting before the front edge was still rejected (PR #17435).
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_belt_printer ; https://www.orcaslicer.com/wiki/guides/belt_printing ; https://github.com/OrcaSlicer/OrcaSlicer/pull/17435 (via search result only)

## `belt_slice_rotation` - Belt tilt axis

- **Value type**: enum, Developer mode: `none` (None), `x` (X), `y` (Y), `z` (Z). CLI `--belt-slice-rotation`.
- **What it does**: Axis the mesh is rotated about before slicing. X is the usual layout (gantry tilts about X, belt travels along Y in Prepare). Y: tilt about Y, belt along X. Z: rotates in the bed plane, not a real tilt, so no machine-frame transform and no brim. none: sliced as on a flat bed. Also drives bed rendering, support gravity tilt, belt purge tower and auto-arrange packing.
- **When to change it**: Almost never; part of printer kinematics, set by the profile. Change only when building a profile for a machine whose belt runs along X.
- **Tradeoffs and interactions**: Brim is generated only when axis is X or Y and angle is 1-85 degrees. Wrong axis gives wrongly sheared G-code.
- **Typical values**: `x` for common belt printers.
- **Gotchas**: Hidden outside Developer mode; misleading option Z is not a belt tilt.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_belt_printer ; https://www.orcaslicer.com/wiki/guides/belt_printing

## `belt_slice_rotation_angle` - Belt tilt angle

- **Value type**: float, degrees, range -180 to 180, Advanced mode. CLI `--belt-slice-rotation-angle`.
- **What it does**: Angle between belt and gantry. Positive rotates counter-clockwise looking down the positive tilt axis; sign sets lean direction, magnitude sets angle. Magnitude is also the physical tilt used for bed rendering and support gravity. Also exposed as a G-code placeholder (e.g. BabyBelt Pro: `PRINT_START ANGLE=[belt_slice_rotation_angle]`).
- **When to change it**: When your machine's gantry angle differs from the profile (check it first). Measure the real angle; error skews dimensions.
- **Tradeoffs and interactions**: Brim needs 1-85 degrees. Affects supports (gravity direction), purge tower, arrange.
- **Typical values**: 45 for most belt printers (project value 45); independent of nozzle size and material.
- **Gotchas**: Sign flips the lean direction; a wrong sign mirrors the geometry shear.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_belt_printer ; https://www.orcaslicer.com/wiki/guides/belt_printing

## `belt_support_floor_offset` - Support Floor Z offset

- **Value type**: float, mm, range -500 to 500, Advanced mode. CLI `--belt-support-floor-offset`.
- **What it does**: Shifts the belt surface used as the support floor. Negative lowers the floor and keeps more support geometry; positive raises it. 0 is the recommended baseline.
- **When to change it**: Diagnostic only: supports cut off above the belt, or extending below it.
- **Tradeoffs and interactions**: Negative values keep more supports but risk supports below the belt; positive risks floating supports. Supports always stop at the belt surface.
- **Typical values**: 0 (project value 0).
- **Gotchas**: Metadata says it is for diagnosing belt-floor formula issues; the wiki gives no default explicitly (0 recommended). Overhangs at the leading end can have supports reaching the belt before the part does.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_belt_printer ; https://www.orcaslicer.com/wiki/guides/belt_printing
