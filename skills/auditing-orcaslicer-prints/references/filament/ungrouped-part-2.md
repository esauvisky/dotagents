# filament > Ungrouped part 2

Settings type: filament. Settings page: Filament > Ungrouped (advanced/internal).

These keys are mostly internal or multi-nozzle (Bambu H2D-style dual extruder, hotend-change) parameters: profile inheritance, the extruder variant a filament row applies to, and flush/ramming/pre-cooling behaviour used when switching filaments or nozzles through the wipe tower. On single-extruder printers only `inherits` matters. The `_nc` suffix keys apply to a hotend (nozzle) change, the unsuffixed ones to an extruder change. Defaults below come from PrintConfig.cpp (source opened).

## `inherits` - Inherits profile

- **Value type**: string (profile name); empty = no parent
- **What it does**: Records the name of the parent system profile this user preset derives from. Only values that differ from the parent are saved in the user preset file; empty means a standalone preset.
- **When to change it**: Not a tuning option. Edit only when re-parenting a custom JSON profile by hand.
- **Tradeoffs and interactions**: Changing it alters which values are inherited and shown as modified; a wrong name breaks loading of the preset. Not exposed to the slicing engine.
- **Typical values**: Empty for custom presets; a system profile name such as a vendor generic PLA for derived ones. (unverified)
- **Gotchas**: Defined with cli=nocli and full_width text field; not a print parameter. If the parent is renamed or removed in an update, the preset can lose its base.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_extruder_variant` - Filament's extruder variant

- **Value type**: strings; default "Direct Drive Standard"
- **What it does**: Internal key naming which extruder variant (e.g. Direct Drive Standard / High Flow) this filament's per-variant values belong to; used to expand per-variant vectors for printers with several extruder variants.
- **When to change it**: Never by hand; it is set by vendor profiles.
- **Tradeoffs and interactions**: Mismatch with the printer's extruder variant list causes per-variant filament values to be picked wrongly. Source marks it internal, no translation, no CLI.
- **Typical values**: "Direct Drive Standard" for normal printers.
- **Gotchas**: Internal-use only; editing is unsupported.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_flush_volumetric_speed` - Flush volumetric speed

- **Value type**: floats, nullable, mm³/s, 0-200
- **What it does**: Volumetric speed of the extrusion that purges old filament on a filament change. 0 means use the filament's max volumetric speed.
- **When to change it**: Flush lines show under-extrusion or clicking because flushing runs at max flow; lower it. Raise it to shorten changes if the hotend copes.
- **Tradeoffs and interactions**: Higher speed shortens flushing but risks under-extrusion and poor colour clearing; capped by filament_max_volumetric_speed when 0. Only relevant with wipe tower / multi-material.
- **Typical values**: 0 (max flow) is the default; for 0.4 nozzle PLA commonly well under 15-20 mm³/s if tuned manually. (unverified)
- **Gotchas**: Only used when a purge/wipe tower is generated.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_flush_temp` - Flush temperature

- **Value type**: ints, nullable, °C, 0-1500
- **What it does**: Nozzle temperature during flushing. 0 means the upper bound of the filament's recommended nozzle temperature range.
- **When to change it**: Hotter flush helps clear a stiff/high-temp previous filament (e.g. PETG to PLA); lower if flush oozes or smokes.
- **Tradeoffs and interactions**: Hotter flush clears colour faster but can degrade the lower-temp filament and ooze. Interacts with nozzle temperature ranges and wipe tower.
- **Typical values**: 0 (auto, upper range) by default.
- **Gotchas**: Same label as filament_flush_temp_fast; the _fast one applies only in fast purge mode.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_flush_temp_fast` - Flush temperature

- **Value type**: ints, nullable, °C, 0-1500
- **What it does**: Flush temperature used only when prime_volume_mode is Fast (dual-extruder purge control). 0 falls back to the recommended-range upper bound, same as filament_flush_temp.
- **When to change it**: Only on multi-extruder printers using Fast purge mode.
- **Tradeoffs and interactions**: Source comments say the key is inert by default and excluded from the g-code config block.
- **Typical values**: 0 by default.
- **Gotchas**: Duplicate label with filament_flush_temp is confusing; this one is the fast-mode variant.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_cooling_before_tower` - Wipe tower cooling

- **Value type**: floats, nullable, °C; develop-mode; default 10
- **What it does**: Temperature drop applied before the nozzle enters the wipe tower.
- **When to change it**: Developer-level option; rarely changed by users.
- **Tradeoffs and interactions**: Larger drop reduces oozing en route to the tower but costs reheat time. Only matters with a wipe tower.
- **Typical values**: 10 °C default.
- **Gotchas**: Hidden in develop mode; also registered as 'Filament cooling before tower' in a secondary label table.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_ramming_volumetric_speed` - Extruder change (ramming volumetric speed)

- **Value type**: floats, nullable, mm³/s, -1 to 200
- **What it does**: Maximum volumetric speed of ramming before an extruder change. -1 means use the maximum volumetric speed.
- **When to change it**: Tune if ramming causes jams or clicking on a dual-extruder printer.
- **Tradeoffs and interactions**: Faster ramming saves time but can under-extrude. Applies to extruder changes only (see _nc for hotend changes).
- **Typical values**: -1 default.
- **Gotchas**: Single-extruder, single-nozzle printers (Marlin, Klipper) never use this; leave at default. (unverified)
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_ramming_volumetric_speed_nc` - Hotend change (ramming volumetric speed)

- **Value type**: floats, nullable, mm³/s, -1 to 200
- **What it does**: Maximum volumetric speed of ramming before a hotend (nozzle) change. -1 means use the maximum volumetric speed.
- **When to change it**: Only on printers that swap hotends/nozzles in-job.
- **Tradeoffs and interactions**: As above but for hotend changes.
- **Typical values**: -1 default.
- **Gotchas**: Single-extruder, single-nozzle printers (Marlin, Klipper) never use this; leave at default. (unverified)
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_ramming_travel_time` - Extruder change (ramming travel time)

- **Value type**: floats, nullable, s, min 0
- **What it does**: After ramming for an extruder change, the nozzle makes a reverse travel move for this many seconds to avoid oozing. 0 disables it.
- **When to change it**: Strings or blobs left at the tower after extruder change.
- **Tradeoffs and interactions**: Longer time reduces ooze but lengthens change time.
- **Typical values**: 0 default.
- **Gotchas**: Single-extruder, single-nozzle printers (Marlin, Klipper) never use this; leave at default. (unverified)
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_ramming_travel_time_nc` - Hotend change (ramming travel time)

- **Value type**: floats, nullable, s, min 0
- **What it does**: Same reverse-travel anti-ooze move, applied after ramming for a hotend change.
- **When to change it**: Oozing at hotend changes on nozzle-swapping printers.
- **Tradeoffs and interactions**: Same tradeoff as the extruder-change variant.
- **Typical values**: 0 default.
- **Gotchas**: Single-extruder, single-nozzle printers (Marlin, Klipper) never use this; leave at default. (unverified)
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_pre_cooling_temperature` - Extruder change (pre-cooling temperature)

- **Value type**: ints, nullable, °C, min 0
- **What it does**: Nozzle temperature to cool to during ramming before an extruder change to prevent oozing. 0 disables. Ramming time must be longer than the cooldown time.
- **When to change it**: Oozing when swapping extruders with high-temp or stringy filaments.
- **Tradeoffs and interactions**: Cooler nozzle reduces ooze but needs reheat; too short a ramming window means the target is not reached.
- **Typical values**: 0 (disabled) default.
- **Gotchas**: Single-extruder, single-nozzle printers (Marlin, Klipper) never use this; leave at default. (unverified)
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_pre_cooling_temperature_nc` - Hotend change (pre-cooling temperature)

- **Value type**: ints, nullable, °C, min 0
- **What it does**: Same pre-cooling for a hotend change; 0 disables. Only a cooldown command and fan activation are issued, reaching the target is not guaranteed.
- **When to change it**: Oozing on hotend swaps.
- **Tradeoffs and interactions**: Cheaper than waiting for the temperature; no guarantee of reaching target.
- **Typical values**: 0 (disabled) default.
- **Gotchas**: The tooltip states the target is not guaranteed to be reached. Otherwise: Single-extruder, single-nozzle printers (Marlin, Klipper) never use this; leave at default. (unverified)
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

