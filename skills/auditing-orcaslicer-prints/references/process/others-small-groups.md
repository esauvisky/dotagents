# process > Others > Small groups (Post-processing Scripts, Slicing Pipeline Plugin, Plugin Configuration, Change extrusion role G-code, Notes)

Settings type: process. Settings page: Others > (Post-processing Scripts, Slicing Pipeline Plugin, Plugin Configuration, Change extrusion role G-code, Notes).

These are advanced-mode hooks that do not change slicing geometry by themselves: external scripts run on the finished G-code, a Python slicing-pipeline plugin that can alter geometry or G-code, per-preset plugin capability configuration, a process-level G-code snippet fired on extrusion role change, and a free-text note stored in the G-code header. Order of effect at export: classic post-processing scripts run first, then the pipeline plugin's G-code post-process step.

## `post_process` - Post-processing Scripts

- **Value type**: strings (text list). Advanced mode. Default empty. CLI form `--post-process=value`. Multiple scripts are separated by a semicolon per the tooltip (some third-party pages claim one per line; unverified).
- **What it does**: Runs each listed script on the output G-code. The absolute path of the G-code file is passed as the first argument, and the slicer config is exposed through environment variables. The entry can include an interpreter, e.g. `python3 /abs/script.py`. On Bambu Lab printers scripts run right after slicing so the preview shows the processed G-code; on other printers they run only when G-code is exported or sent with Print/Send, and the preview and sliced 3MF keep the unprocessed G-code. Empty means no scripts.
- **When to change it**: To add automated G-code edits (fan tweaks, uploading print stats to a logger, vendor workarounds such as ACE Pro fixes), without hand-editing each file.
- **Tradeoffs and interactions**: Gives unlimited flexibility but adds a failure point at export time; runs before the slicing pipeline plugin's G-code step. Preview does not show the result on non-Bambu printers, so verify in the exported file.
- **Typical values**: Empty for almost everyone; same across nozzle sizes, materials and firmware. Klipper users usually do this with macros instead.
- **Gotchas**: Use absolute paths, quote paths with spaces, make scripts executable, avoid `~`. A missing or non-executable script produces an error dialog on export (reported for PrusaSlicer/Slic3r lineage). Environment variable names are inherited from Slic3r (`SLIC3R_` prefix; unverified for current Orca, check by dumping `env` in a test script). Scripts that rewrite G-code can desync the preview from what prints.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_post_processing_scripts ; https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings

## `slicing_pipeline_plugin` - Slicing Pipeline Plugin

- **Value type**: strings (text list of plugin identifiers). Advanced mode. Default empty. CLI `--slicing-pipeline-plugin=value`.
- **What it does**: Selects Python plugins invoked at slicing pipeline steps (e.g. posSlice, posPerimeters, posPrepareInfill, posInfill, psWipeTower, psSkirtBrim) that can read and modify intermediate slicing data, plus psGCodePostProcess, which edits the working G-code file in place after the classic post-processing scripts. Marked experimental/research, aimed at developers and testers; requires an OrcaSlicer build with the Python plugin system (2.5+ per community sources).
- **When to change it**: Only when you deliberately use a plugin (e.g. a wave-overhangs or G-code stamping plugin) from a source you trust.
- **Tradeoffs and interactions**: Can change geometry or G-code arbitrarily, so output risk rises. Runs on the slicing worker thread; plugins must not call UI functions (deadlock risk). Plugin errors surface as slicing errors. Per-capability config comes from `print_plugin_config_overrides`.
- **Typical values**: Empty by default and for normal printing, all nozzles, materials and firmware.
- **Gotchas**: Experimental. Reported: headless CLI paths may not discover or run plugins at all. Sources disagree on whether the host allows model mutation (unverified). Test plugins before printing.
- **Sources**: https://www.orcaslicer.com/wiki/plugins/plugins_types ; https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings

## `print_plugin_config_overrides` - Capabilities

- **Value type**: string holding a raw JSON array; edited via the dialog behind the button, never typed directly. Advanced mode. Default empty.
- **What it does**: Per-preset override of a plugin capability's configuration. Saved with the preset when you save it; if no override exists, the capability uses its global configuration. In the plugin's Config tab you pick a capability, edit its JSON and Save; Restore defaults removes the saved config.
- **When to change it**: When one process preset needs different plugin parameters than the global setting (e.g. different plugin options per material profile).
- **Tradeoffs and interactions**: Only matters when a plugin capability is in use (see `slicing_pipeline_plugin`). Empty means global config applies.
- **Typical values**: Empty. Not relevant to nozzle, material or firmware choice.
- **Gotchas**: Hand-editing the raw JSON in a preset file risks invalid config; use the dialog. No further pitfalls known.
- **Sources**: https://www.orcaslicer.com/wiki/plugins/plugins_types

## `process_change_extrusion_role_gcode` - Change extrusion role G-code (process)

- **Value type**: string (multi-line G-code template). Advanced mode. Default empty.
- **What it does**: G-code inserted whenever the extrusion role changes (e.g. perimeter to infill, outer wall to inner wall). Per the tooltip it runs after the machine-level and filament-level extrusion role G-code. Empty inserts nothing.
- **When to change it**: To vary pressure advance, fan or flow per role, e.g. a `SET_PRESSURE_ADVANCE` or `M900` change for specific roles via placeholders such as the new/last role variable. Use process level when the behavior belongs to the print profile rather than the printer or filament.
- **Tradeoffs and interactions**: Fires at every role switch, so many lines bloat G-code and can add micro-pauses on slow firmware. Ordering matters with the machine and filament variants (process last).
- **Typical values**: Empty by default; any nozzle or material. Klipper macro calls are the common usage, Marlin `M900` K changes possible.
- **Gotchas**: Available placeholder names depend on version; check the placeholder list in the editor (unverified). Not covered by the wiki pages opened. (unverified)
- **Sources**: none opened; metadata description only. (unverified)

## `notes` - Configuration notes

- **Value type**: string (free text). Advanced mode. Default empty. CLI `--notes=value`; also usable as the `notes` placeholder.
- **What it does**: Free-text remarks added as a comment to the configuration block of the G-code, e.g. `; notes = Sliced with OrcaSlicer`. Does not affect printing.
- **When to change it**: To record why a profile was tuned (calibration results, filament batch, date) so it travels with the G-code file.
- **Tradeoffs and interactions**: None functionally; adds a few header comment lines. Multi-line text is written into the comment block.
- **Typical values**: Empty, or short descriptive text.
- **Gotchas**: Do not put secrets in it, since it is embedded in every exported G-code file. Otherwise none known.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_notes
