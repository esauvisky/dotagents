# filament > Ungrouped part 3

Settings type: filament. Settings page: Filament > Ungrouped.

This group holds hotend-change and wipe-tower tool-change helpers (idle travel cooling, prime tower speed curve, preheat delta, hotend-change lengths) and Bambu device drying metadata (AMS and chamber drying). Most are develop-mode or vendor-profile values. The drying keys are stored per filament but do not influence slicing.

## `filament_idle_travel_cooling_enabled` - Idle travel cooling

- **Value type**: bools, advanced mode, default true
- **What it does**: When the filament change length is zero, performs idle travel moves so the nozzle cools down before a tool change. Disabled: the heater is turned off directly with no idle travel.
- **When to change it**: Disable to save print time in multi-tool/multi-material prints if the material does not string; keep on for stringy materials (PETG, TPU).
- **Tradeoffs and interactions**: Disabled saves time but may cause stringing. Depends on filament change length being zero.
- **Typical values**: Default on; PETG: keep on.
- **Gotchas**: Only meaningful for multi-nozzle/tool-change setups (unverified which printers).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_prime_tower_speed_factor_curve` - Prime tower speed factor curve

- **Value type**: strings, develop mode, default empty; comma-separated multipliers each clamped to 0.01-5.0
- **What it does**: Per wipe line speed multipliers when priming on the wipe tower after a tool change. Fewer than 5 values: last is reused. Empty uses built-in 0.33,0.375,0.458,0.875,0.875.
- **When to change it**: Only to tune ramp-up of tower priming for a filament that under-extrudes or blobs on the first lines.
- **Tradeoffs and interactions**: Slower start lines improve flow stabilisation but lengthen tower time.
- **Typical values**: Leave empty.
- **Gotchas**: Develop-mode only; needs a multi-material/tool-change setup with wipe tower.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_preheat_temperature_delta` - Preheat temperature delta

- **Value type**: floats, develop mode, nullable, unit C, default 0
- **What it does**: Temperature delta applied during pre-heating before a tool change.
- **When to change it**: Only for tool-changer setups that pre-heat the next nozzle; tune if the next filament arrives too cold or oozes.
- **Tradeoffs and interactions**: Higher delta reduces warm-up wait but increases ooze risk.
- **Typical values**: 0.
- **Gotchas**: Develop mode; semantics beyond tooltip unverified.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_retract_length_nc` - length when change hotend

- **Value type**: floats, develop mode, nullable, mm, 0-18, default 10 (project value nil = inherit)
- **What it does**: When modified, used as the amount of filament retracted inside the hotend before changing hotends.
- **When to change it**: Only on printers with swappable hotends/nozzles (e.g. Bambu H2D-style multi-nozzle); not for ordinary printers.
- **Tradeoffs and interactions**: Longer retract reduces ooze at the swap but risks cold-end jams.
- **Typical values**: 10 mm default.
- **Gotchas**: nil means the normal retraction applies (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_change_length_nc` - Hotend change

- **Value type**: floats, advanced mode, mm, min 0, default 10
- **What it does**: When changing the hotend, extrudes this length of filament from the original nozzle to minimise oozing.
- **When to change it**: Only on multi-hotend printers; raise if the swapped-out nozzle oozes.
- **Tradeoffs and interactions**: More length wastes filament; 0 disables it (and enables idle travel cooling behaviour per its tooltip).
- **Typical values**: 10 mm.
- **Gotchas**: Multi-nozzle printers only.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_dev_ams_drying_ams_limitations` - (no label in metadata)

- **Value type**: strings, default empty, 1-2 values per filament
- **What it does**: Device drying metadata: restrictions of which AMS units may dry this filament (unverified, no tooltip).
- **When to change it**: Never by hand; Bambu vendor profiles only.
- **Tradeoffs and interactions**: Not read by slicing.
- **Typical values**: Empty.
- **Gotchas**: Per PR 16157 has one or two values per preset.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://github.com/OrcaSlicer/OrcaSlicer/pull/16157

## `filament_dev_ams_drying_temperature` - (no label in metadata)

- **Value type**: floats, per-filament list, default 0
- **What it does**: AMS drying temperature (C) for this filament. Device-side drying metadata for Bambu AMS/chamber drying features; PrintConfig.cpp default is 0 (or empty string). Slicing does not read it; it is only stored in presets and exported 3MF project settings (unverified for exact semantics: no tooltip exists).
- **When to change it**: Only relevant for Bambu printers with AMS drying or chamber drying. Otherwise leave at the default.
- **Tradeoffs and interactions**: Does not affect G-code. Each filament holds several values (4 for temperature/time, 1-2 for limitations); position meaning is not documented (unverified).
- **Typical values**: Bambu vendor profiles carry values such as temperature lists like 65/80/65/75 (seen in a forum snippet, unverified); 0 in user presets.
- **Gotchas**: Per PR 16157, multi-value lists are concatenated per filament in project settings, which caused a CLI merge bug. No UI label exists.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://github.com/OrcaSlicer/OrcaSlicer/pull/16157

## `filament_dev_ams_drying_time` - (no label in metadata)

- **Value type**: floats, per-filament list, default 0
- **What it does**: AMS drying duration for this filament (hours, unverified). Device-side drying metadata for Bambu AMS/chamber drying features; PrintConfig.cpp default is 0 (or empty string). Slicing does not read it; it is only stored in presets and exported 3MF project settings (unverified for exact semantics: no tooltip exists).
- **When to change it**: Only relevant for Bambu printers with AMS drying or chamber drying. Otherwise leave at the default.
- **Tradeoffs and interactions**: Does not affect G-code. Each filament holds several values (4 for temperature/time, 1-2 for limitations); position meaning is not documented (unverified).
- **Typical values**: Bambu vendor profiles carry values such as temperature lists like 65/80/65/75 (seen in a forum snippet, unverified); 0 in user presets.
- **Gotchas**: Per PR 16157, multi-value lists are concatenated per filament in project settings, which caused a CLI merge bug. No UI label exists.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://github.com/OrcaSlicer/OrcaSlicer/pull/16157

## `filament_dev_ams_drying_heat_distortion_temperature` - (no label in metadata)

- **Value type**: floats, per-filament list, default 0
- **What it does**: Heat distortion temperature relevant to AMS drying limits. Device-side drying metadata for Bambu AMS/chamber drying features; PrintConfig.cpp default is 0 (or empty string). Slicing does not read it; it is only stored in presets and exported 3MF project settings (unverified for exact semantics: no tooltip exists).
- **When to change it**: Only relevant for Bambu printers with AMS drying or chamber drying. Otherwise leave at the default.
- **Tradeoffs and interactions**: Does not affect G-code. Each filament holds several values (4 for temperature/time, 1-2 for limitations); position meaning is not documented (unverified).
- **Typical values**: Bambu vendor profiles carry values such as temperature lists like 65/80/65/75 (seen in a forum snippet, unverified); 0 in user presets.
- **Gotchas**: Per PR 16157, multi-value lists are concatenated per filament in project settings, which caused a CLI merge bug. No UI label exists.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://github.com/OrcaSlicer/OrcaSlicer/pull/16157

## `filament_dev_chamber_drying_bed_temperature` - (no label in metadata)

- **Value type**: floats, per-filament list, default 0
- **What it does**: Bed temperature used when drying filament in the printer chamber. Device-side drying metadata for Bambu AMS/chamber drying features; PrintConfig.cpp default is 0 (or empty string). Slicing does not read it; it is only stored in presets and exported 3MF project settings (unverified for exact semantics: no tooltip exists).
- **When to change it**: Only relevant for Bambu printers with AMS drying or chamber drying. Otherwise leave at the default.
- **Tradeoffs and interactions**: Does not affect G-code. Each filament holds several values (4 for temperature/time, 1-2 for limitations); position meaning is not documented (unverified).
- **Typical values**: Bambu vendor profiles carry values such as temperature lists like 65/80/65/75 (seen in a forum snippet, unverified); 0 in user presets.
- **Gotchas**: Per PR 16157, multi-value lists are concatenated per filament in project settings, which caused a CLI merge bug. No UI label exists.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://github.com/OrcaSlicer/OrcaSlicer/pull/16157

## `filament_dev_chamber_drying_time` - (no label in metadata)

- **Value type**: floats, per-filament list, default 0
- **What it does**: Chamber drying duration for this filament. Device-side drying metadata for Bambu AMS/chamber drying features; PrintConfig.cpp default is 0 (or empty string). Slicing does not read it; it is only stored in presets and exported 3MF project settings (unverified for exact semantics: no tooltip exists).
- **When to change it**: Only relevant for Bambu printers with AMS drying or chamber drying. Otherwise leave at the default.
- **Tradeoffs and interactions**: Does not affect G-code. Each filament holds several values (4 for temperature/time, 1-2 for limitations); position meaning is not documented (unverified).
- **Typical values**: Bambu vendor profiles carry values such as temperature lists like 65/80/65/75 (seen in a forum snippet, unverified); 0 in user presets.
- **Gotchas**: Per PR 16157, multi-value lists are concatenated per filament in project settings, which caused a CLI merge bug. No UI label exists.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://github.com/OrcaSlicer/OrcaSlicer/pull/16157

## `filament_dev_drying_softening_temperature` - (no label in metadata)

- **Value type**: floats, per-filament list, default 0
- **What it does**: Softening temperature used to cap drying temperature. Device-side drying metadata for Bambu AMS/chamber drying features; PrintConfig.cpp default is 0 (or empty string). Slicing does not read it; it is only stored in presets and exported 3MF project settings (unverified for exact semantics: no tooltip exists).
- **When to change it**: Only relevant for Bambu printers with AMS drying or chamber drying. Otherwise leave at the default.
- **Tradeoffs and interactions**: Does not affect G-code. Each filament holds several values (4 for temperature/time, 1-2 for limitations); position meaning is not documented (unverified).
- **Typical values**: Bambu vendor profiles carry values such as temperature lists like 65/80/65/75 (seen in a forum snippet, unverified); 0 in user presets.
- **Gotchas**: Per PR 16157, multi-value lists are concatenated per filament in project settings, which caused a CLI merge bug. No UI label exists.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://github.com/OrcaSlicer/OrcaSlicer/pull/16157
