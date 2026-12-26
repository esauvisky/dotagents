# filament > Advanced > Small groups (Filament start G-code, Filament end G-code, Change extrusion role G-code, Plugin Configuration)

Settings type: filament. Settings page: Filament > Advanced (Filament start G-code, Filament end G-code, Change extrusion role G-code, Plugin Configuration).

These settings inject custom G-code or plugin configuration at filament-specific moments: when a filament starts being used, when it stops, and whenever the extrusion role (perimeter, infill, ...) changes while it is active. They are per-filament, so values like pressure advance can follow the material instead of the printer. Order of emission for role changes is Machine, then Filament, then Process. The plugin overrides entry is unrelated to G-code and only matters when OrcaSlicer plugins are installed.

## `filament_start_gcode` - Start G-code

- **Value type**: strings (one multi-line G-code text per filament slot); no unit or range. Placeholders and `{if}` macro expressions are evaluated.
- **What it does**: Emitted when the printer starts using this filament (beginning of print for the first filament, and at each tool/filament change to it). Placeholders include `filament_extruder_id` (the filament being loaded), `current_filament_id`, `current_nozzle_id`, `layer_num`, `layer_z`, `max_layer_z`, plus all settings. For the first filament the code runs before the first layer, so `layer_num` is -1. Empty means nothing is emitted.
- **When to change it**: To set per-material pressure/linear advance (`M900 K..` on Marlin/Prusa, `SET_PRESSURE_ADVANCE ADVANCE=..` on Klipper), per-material input shaping, fan or chamber commands, or priming specific to a material.
- **Tradeoffs and interactions**: Runs in addition to machine start G-code and the pressure advance value Orca itself emits from the filament profile; a manual PA line can duplicate or override it, so check the output G-code order (partly unverified). Wrong-flavor commands (M900 on Klipper) may be silently ignored by some firmwares.
- **Typical values**: The project value sets `M900 K` conditioned on printer notes and nozzle diameter (Prusa MINI: 0.2, 0.12 for 0.6, 0.06 for 0.8; otherwise 0.05 for 0.4, 0.04 for 0.6, 0.01 for 0.8). This is the Prusa-style linear advance preset logic. Klipper users use `SET_PRESSURE_ADVANCE ADVANCE=0.03-0.06` (direct drive PLA ~0.02-0.05). TPU and bowden values differ greatly; calibrate.
- **Gotchas**: The wiki text for this section is very sparse. Reported on Rinkhals/GoKlipper printers that unsupported commands are silently ignored; Orca cannot be forced to emit M900 when flavor is Klipper. Only the first nozzle diameter (`nozzle_diameter[0]`) is tested in the project value, so it is wrong for multi-extruder printers (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_start_gcode ; https://github.com/OrcaSlicer/OrcaSlicer/wiki/material_advanced ; https://www.orcaslicer.com/wiki/developer_reference/built_in_placeholders_variables ; https://github.com/rinkhals-community/Rinkhals/pull/213 ; https://support.3dfuel.com/hc/en-us/articles/44227404805143-Calibrating-Pressure-Advance-in-OrcaSlicer-PrusaSlicer-Creality-Print-and-Klipper
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: The Prusa template has two lines: 'M900 K{...} ; Filament gcode LA 1.5' and, for 0.6 nozzles, 'M900 K18 ; Filament gcode LA 1.0'. The second one wins after a tool change (see pressure_advance). Removing it left pressure_advance as the only value sent (verified).

## `filament_end_gcode` - End G-code

- **Value type**: strings (multi-line G-code text per filament); no unit or range.
- **What it does**: Emitted when printing with this filament finishes (end of print, or when switching away from it). `filament_extruder_id` is the filament being unloaded. At a tool change without the Type 1 prime tower it gets the extruder of that filament. Same placeholder set as the start G-code.
- **When to change it**: To undo what the start G-code set (reset pressure advance, fan, temperatures), or to run cleanup for a specific material (e.g. a TPU retraction reset).
- **Tradeoffs and interactions**: Pairs with `filament_start_gcode`; in multi-material, runs on every swap away from the filament, adding to print time. The project value is only a comment line, so it does nothing functionally.
- **Typical values**: Usually empty or a comment for single-material printers; Klipper macros like `SET_PRESSURE_ADVANCE ADVANCE=0` only if the printer default must be restored.
- **Gotchas**: The wiki text for end G-code duplicates the "start of a print" wording; the behavior above comes from the placeholder reference page.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/material_advanced ; https://www.orcaslicer.com/wiki/developer_reference/built_in_placeholders_variables

## `filament_change_extrusion_role_gcode` - Change extrusion role G-code (filament)

- **Value type**: strings (multi-line G-code text per filament); no unit or range.
- **What it does**: Inserted whenever the extrusion role changes (Perimeter, ExternalPerimeter, infill, ... Mixed) for the active filament. Placeholders: `extrusion_role` (about to print, as text), `last_extrusion_role`, `layer_num` (1-based here, unlike elsewhere), `layer_z`. Compare roles as text, e.g. `{if extrusion_role == "Perimeter"}...{endif}`. Emission order is Machine, Filament, then Process snippets. Empty by default (the project value is empty). Added in 2.4.0 (nightly after 2.3.2) through PR 11784; the original request was issue 2339 (dynamic PA per role).
- **When to change it**: To use different pressure advance per feature (higher PA on infill, lower on outer walls), role-specific fan speed, or accel macros, tied to a material.
- **Tradeoffs and interactions**: Adds many G-code lines (one per role transition), which can stress firmware planners and file size. Orca caches the templates and skips placeholder processing when all role-change G-codes are empty, so there is no cost when unused. Overlaps with the machine-level and process-level fields of the same name.
- **Typical values**: Empty for most users. Klipper: `{if extrusion_role=="ExternalPerimeter"}SET_PRESSURE_ADVANCE ADVANCE=0.03{else}SET_PRESSURE_ADVANCE ADVANCE=0.05{endif}` (example, unverified). Marlin: `M900 K..` likewise.
- **Gotchas**: A review noted a possible bug in the test-placeholder block in GCode.cpp where test values may not be filled; fix status not confirmed. Role strings must match exactly. Not available in older releases.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/pull/11784 ; https://github.com/OrcaSlicer/OrcaSlicer/issues/2339 ; https://www.orcaslicer.com/wiki/developer_reference/built_in_placeholders_variables ; https://github.com/OrcaSlicer/OrcaSlicer/wiki/material_advanced

## `filament_plugin_config_overrides` - Capabilities

- **Value type**: string holding a raw JSON array; edited only via the dialog behind the button, never typed. Empty string means no overrides.
- **What it does**: Per-filament configuration of the plugin capabilities this preset uses, overriding the global Capabilities configuration. Only relevant when OrcaSlicer plugins are installed and enabled.
- **When to change it**: Only when a plugin exposes capabilities that must behave differently for this material. Without plugins, leave empty.
- **Tradeoffs and interactions**: Overrides the global capabilities config for this preset; a malformed hand-edited JSON would break plugin loading (unverified).
- **Typical values**: Empty for all nozzle sizes, materials and firmwares (project value is empty).
- **Gotchas**: The wiki plugin pages failed to load when fetched, so the description comes from the settings metadata only (unverified). The wiki has plugin pages (plugin_system, plugins_types, ...) that should be consulted.
- **Sources**: none opened beyond https://github.com/OrcaSlicer/OrcaSlicer/wiki/material_advanced (does not cover it)
