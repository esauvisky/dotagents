# process > Ungrouped part 3

Settings type: process. Settings page: (none; mostly hidden or preset-metadata keys, plus prime tower tuning keys).

This group mixes three prime tower tuning keys (side scrape gap, tail slowdown), preset-metadata keys (compatibility, inheritance, plugins) that are normally edited through the preset UI or JSON files rather than as tunable print parameters, and several internal or IDEX/belt keys that only matter for specific printers or tooling. Only the prime tower keys have any effect on print quality, and only when a prime tower is used with multiple filaments or tools.

## `prime_tower_side_scrape_wall_gap` - Side scrape wall gap

- **Value type**: float, mm, range -2 to 10, default 0.2. Advanced mode.
- **What it does**: With "Side scrape after tool change" (`prime_tower_side_scrape`) enabled, the nozzle does a diagonal travel-only lift scrape against a prime tower side wall to wipe off the ooze stub. This is the distance kept between that scrape line and the tower outer wall. Positive keeps the scrape outside the wall; the wall position used is the outermost of the current and previous layer walls at the scrape location, so the scrape never cuts into the tower. Negative values push the scrape line into the wall region (up to 2 mm).
- **When to change it**: Increase if the nozzle clips or knocks the tower wall during the scrape; decrease (toward 0) if the ooze stub is not touching the wall and is not being scraped off.
- **Tradeoffs and interactions**: Only has effect when `prime_tower_side_scrape` is on. Related keys: side scrape length, height, speed, point spacing, along-wall length, and walls face. Enabling side scrape disables prime tower depth shrinkage. A smaller or negative gap scrapes more effectively but risks hitting the tower.
- **Typical values**: Default 0.2 mm for all nozzles; no community-established per-nozzle or per-material values found (unverified).
- **Gotchas**: A very new option; no community discussion found. Negative values can make the nozzle contact the wall (inferred from the tooltip, unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `prime_tower_tail_slowdown_volume` - Tail slowdown volume

- **Value type**: float, mm³, min 0, default 10. Advanced mode.
- **What it does**: Only the final extruded volume printed on the prime tower before the toolhead leaves it is slowed by the tail speed factor; the rest of the tower keeps normal speed. The trailing part may be the outer wall, a tool-change wipe or infill. 0 slows the whole tower path of each visit. Does not affect the first layer.
- **When to change it**: Raise it if the flow change when leaving the tower still causes blobs or under/over-extrusion at the start of the model path after a tool change; lower it to keep tower print time short.
- **Tradeoffs and interactions**: Has no visible effect when `prime_tower_tail_speed_factor` is 100% (the default), since the slowdown scale is 1. Larger volume means more of the tower is printed slowly, so longer print time.
- **Typical values**: Default 10 mm³ (roughly a few cm of line at 0.4 mm nozzle). No established per-material values (unverified).
- **Gotchas**: Inert at the default speed factor of 100%. Setting 0 slows the entire tower visit, not nothing.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `prime_tower_tail_speed_factor` - Tail speed factor

- **Value type**: percent, %, range 10 to 100, default 100%. Advanced mode.
- **What it does**: Scales the print speed of the tail section (length set by tail slowdown volume) of each prime tower visit relative to tower speed. Lower values soften the flow/pressure change when moving back to the model. Does not affect the first layer.
- **When to change it**: Lower (e.g. 50-70%) if there are artifacts on the model right after tool changes caused by pressure swings leaving the tower, especially with high-flow or pressure-sensitive materials (inferred, unverified).
- **Tradeoffs and interactions**: 100% disables the feature. Lower values add print time per tool change. Works together with `prime_tower_tail_slowdown_volume`.
- **Typical values**: 100% default; for the feature, 50-80% is a reasonable starting point (unverified, own knowledge).
- **Gotchas**: Newer option, no community reports found. Does nothing at 100%.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `belt_purge_tower_object` - Belt purge tower object

- **Value type**: bool. Develop mode (hidden). Category "Flush options".
- **What it does**: Internal per-object marker identifying the auto-generated belt purge prism, so the auto-manager can update or remove it and the backend can align it to the object layer grid. Stored in the 3MF like any per-object key. Managed automatically; do not set manually.
- **When to change it**: Never by hand. Applies only to belt printers with `enable_belt_purge_tower` and multiple filaments.
- **Tradeoffs and interactions**: Related to `enable_belt_purge_tower` and `belt_purge_tower_width`; the classic wipe tower cannot be used on belt printers.
- **Typical values**: false (0) on normal printers.
- **Gotchas**: Not shown in any settings tab. Appearing in a project config is normal.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `compatible_printers` - Select printers

- **Value type**: strings (list of printer preset names). Advanced mode. Empty list means no explicit restriction.
- **What it does**: Explicit whitelist of printer presets this process preset is compatible with. In the preset dropdown, this preset is shown only when the active printer is in the list. If non-empty, `compatible_printers_condition` is ignored (inherited PrusaSlicer behaviour, unverified in Orca source reading).
- **When to change it**: When a custom profile should only appear for specific printers, such as a profile tuned for one 0.6 mm nozzle machine.
- **Tradeoffs and interactions**: Overrides the condition expression. Renaming a printer preset breaks the match, and the profile silently becomes incompatible and hidden.
- **Typical values**: Empty for generic profiles; a single printer preset name for per-machine tuned profiles. The project value is a single named 0.6 nozzle printer preset.
- **Gotchas**: Wrong or renamed name makes the profile vanish from the list rather than error. Edited via the preset "Select printers" dialog.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `compatible_printers_condition` - Condition

- **Value type**: string, a boolean expression over the active printer profile config. Advanced mode.
- **What it does**: If the expression evaluates true against the active printer preset, this preset is considered compatible. Typical use: match on `printer_notes=~/.*PRINTER_VENDOR_.../` regex, `nozzle_diameter[0]==0.4`, and similar. Parse errors are logged as warnings and the preset is treated as incompatible (Preset.cpp logs "parsing error of compatible_printers_condition").
- **When to change it**: To make a profile appear for a family of printers or nozzle sizes rather than a fixed list, or to restrict a nozzle-specific profile to the right nozzle.
- **Tradeoffs and interactions**: Ignored when `compatible_printers` is non-empty. The project value targets MK3 vendor/model with a 0.4 mm nozzle, so a 0.6 mm profile with `compatible_printers` set explicitly bypasses it.
- **Typical values**: `nozzle_diameter[0]==0.4`, `printer_notes=~/.*PRINTER_MODEL_MK3.*/`, combined with `and`/`or`.
- **Gotchas**: A conflicting condition and whitelist (as in a profile whose condition says 0.4 but whose list names a 0.6 printer) is confusing; the list wins. Syntax errors silently hide the preset (only logged).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/Preset.cpp

## `inherits` - Inherits profile

- **Value type**: string, name of a parent profile. Simple mode. Empty means a root/standalone preset.
- **What it does**: Names the parent (system) preset; the user preset stores only differences from it, and unset values resolve from the parent. Shown with "modified" markers relative to the parent in the UI.
- **When to change it**: Normally never by hand; it is set when saving a user preset derived from a system preset. Edit in JSON only to rebase a custom profile onto another system profile.
- **Tradeoffs and interactions**: If the parent is renamed or removed in a vendor-bundle update, inheritance breaks and values may reset. Empty here means the profile is self-contained.
- **Typical values**: A system preset name such as a vendor's "0.20mm Standard @Printer"; empty for custom roots.
- **Gotchas**: Points to the exact parent name; typos fail to resolve.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `plugins` - Plugins Used

- **Value type**: strings, entries stored as `name;uuid;capability`. Develop mode (hidden).
- **What it does**: Records which plugin capabilities (the OrcaSlicer Python plugin system, as in the `slicing_pipeline_plugin` setting) are referenced by this preset.
- **When to change it**: Not by hand; managed when plugins are picked in the plugin picker.
- **Tradeoffs and interactions**: Related to `slicing_pipeline_plugin` (research/experimental Python plugins that modify slicing data and G-code).
- **Typical values**: Empty.
- **Gotchas**: A shared preset referencing a plugin not installed on another machine will not work there (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `wiping_volumes_extruders` - Purging volumes - load/unload volumes

- **Value type**: floats (vector), mm³, default ten values of 70.
- **What it does**: Saves the required volume to change from/to each tool used on the wipe tower. These per-tool values are used to simplify creation of the full purging volumes matrix (the "flush volumes" matrix). Each entry is a per-extruder load/unload contribution; the matrix is derived from them.
- **When to change it**: Normally edited through the Flushing volumes dialog, not by hand. Raise volumes if colors bleed after changes; lower to cut waste.
- **Tradeoffs and interactions**: Higher means cleaner color changes, more waste and longer print. Tied to the flush volume matrix, flush multiplier, and the prime tower settings (the tower must be enabled to use them). With Type 2 towers, the fixed prime volume is used instead unless purge in prime tower applies.
- **Typical values**: Default 70 mm³ per tool (the project value is the default). Dark-to-light changes need far more than light-to-dark; real needs vary per filament pair.
- **Gotchas**: This vector is a helper; edits in the dialog also recompute the full matrix. Ten entries even for fewer tools.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `calib_flowrate_topinfill_special_order` - (no label)

- **Value type**: bool, default false. Develop mode (hidden), no label or tooltip.
- **What it does**: Internal flag used by the flow rate calibration test models (it appears in the preset key list next to other calibration keys). Presumably changes the top-infill ordering of the flow-rate calibration pattern (unverified; no tooltip, only the declaration was found).
- **When to change it**: Never by hand; set by the calibration generator.
- **Tradeoffs and interactions**: Only relevant to the Flow rate calibration prints.
- **Typical values**: false (0).
- **Gotchas**: Appears in exported configs; harmless.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/Preset.cpp

## `imex_parallel_mode` - IDEX/IQEX Print Mode

- **Value type**: string, default "primary". Advanced mode.
- **What it does**: Name of the active IDEX/IQEX parallel print mode (e.g. copy/mirror style modes defined by `imex_mode_names`), or "primary" for ordinary single-carriage printing. Requires "IDEX/IQEX Printer" enabled in the Printer preset (Printer, Multimaterial, IDEX/IQEX Configuration).
- **When to change it**: Only on independent dual or quad extruder printers, to pick a parallel mode. Leave as "primary" on all other printers.
- **Tradeoffs and interactions**: Works with `imex_mode_names`, `imex_mode_active_tools`, `imex_mode_gcodes`, and `imex_head_filament_map`. Has no effect without the printer-side IDEX option.
- **Typical values**: "primary".
- **Gotchas**: Newly added feature; no community discussion found.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `imex_head_filament_map` - IDEX/IQEX head filament map

- **Value type**: string, default empty. Develop mode (hidden).
- **What it does**: Per-plate override mapping physical heads to filament slots (1-based). Empty means each head uses the first filament that the printer's physical extruder map routes to it. Round-trips through the 3MF.
- **When to change it**: Only on IDEX/IQEX printers when a specific head must print a specific filament slot on a plate.
- **Tradeoffs and interactions**: Overrides the printer's default extruder routing for that plate. Used with `imex_parallel_mode`.
- **Typical values**: Empty.
- **Gotchas**: Hidden; managed by the plate UI.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
