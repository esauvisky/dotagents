# filament > Ungrouped part 1

Settings type: filament. Settings page: Filament > (ungrouped; cooling / auxiliary fan, exhaust fan and develop-mode internals).

This group mixes the auxiliary part-cooling fan first-layer ramp (`close_additional_fan_first_x_layers`, `first_x_layer_fan_speed`, `additional_fan_full_speed_layer`), the chamber exhaust / air filtration override (`activate_air_filtration*`, `*_exhaust_fan_speed`), and internal or Bambu-specific keys (`volumetric_speed_coefficients`, `filament_printable`, `filament_extruder_compatibility`, `fins_extrude_safe_temp`). The fan keys only matter if the printer has an auxiliary fan (M106 P2) or exhaust fan (M106 P3) enabled in printer settings. The internal keys are not meant to be hand-edited.

## `volumetric_speed_coefficients` - Max volumetric speed multinomial coefficients

- **Value type**: strings (a single string); default empty. No unit, no range.
- **What it does**: Internal storage for a polynomial (multinomial) fit of max volumetric speed, filled by Bambu-style calibration/profile data. PrintConfig.cpp defines it with only a label and an empty default, no tooltip. Empty means no fitted curve is used. (unverified: exact consumer; nothing opened shows how it is read)
- **When to change it**: Never by hand. Leave empty unless a vendor profile supplies it.
- **Tradeoffs and interactions**: Related conceptually to `filament_max_volumetric_speed`, which is the user-facing limit. (unverified)
- **Typical values**: Empty string for all nozzles, materials and firmwares.
- **Gotchas**: Not shown in the GUI normally; a bad string could break flow limiting. (unverified)
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_printable` - Filament printable

- **Value type**: ints (bitmask per filament), default 3, develop mode only. No unit.
- **What it does**: Bit 0 = filament can be used in the left extruder, bit 1 = right extruder (0 cannot, 1 can). 3 means both. Used for dual-extruder printers (Bambu H2D class) to decide which nozzle may print the filament.
- **When to change it**: Only when a vendor profile must restrict a filament to one nozzle (e.g. abrasive or high-temp material on one side). Single-extruder users leave it at 3.
- **Tradeoffs and interactions**: Interacts with filament-to-extruder assignment (`starting_extruder_for_filament` / `filament_printable_on_extruder` in the source). Setting to 0 makes it unprintable anywhere.
- **Typical values**: 3 for all materials on single-nozzle printers; 1 or 2 only in dual-nozzle vendor profiles.
- **Gotchas**: Develop-mode only; the label does not say it is a bitmask.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_extruder_compatibility` - Filament-extruder compatibility

- **Value type**: ints; one 32-bit int, 3 bits per extruder (up to 10 extruders). 0 printable, 1 error, 2 critical warning, 3 warning, 4-7 reserved. Default 0, develop mode.
- **What it does**: Declares per-extruder compatibility level so the slicer can warn or block a filament on an incompatible nozzle. Default 0 keeps it inert for profiles that do not declare it (source comment).
- **When to change it**: Only when authoring a multi-extruder vendor profile.
- **Tradeoffs and interactions**: Complements `filament_printable`; this one has graded severity rather than yes/no.
- **Typical values**: 0 everywhere for single-extruder printers.
- **Gotchas**: Bit-packed; a value like 8 means extruder 1 has level 1. Easy to mis-encode.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `fins_extrude_safe_temp` - Fin extrude safe temperature

- **Value type**: ints, unit degC, 0 to 350, default 0 (disabled), advanced mode.
- **What it does**: Per-filament safe hotend temperature for "fin" extrusion on hotend-rack printers (H3C, ported from Bambu Studio). 0 disables. Exposed to machine G-code as `{fins_extrude_safe_temp[...]}`; it does nothing unless the printer's G-code templates use it.
- **When to change it**: Only on hotend-rack Bambu-class printers whose machine G-code references it. Otherwise irrelevant.
- **Tradeoffs and interactions**: Too low risks under-temperature extrusion of the fin; too high wastes time/oozes. Depends entirely on machine G-code.
- **Typical values**: 0 on Marlin/Klipper printers; vendor-specific values on H3C-style racks.
- **Gotchas**: A non-zero value on a printer whose G-code ignores it has no effect.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `close_additional_fan_first_x_layers` - For the first

- **Value type**: ints, layers, 0 to 1000, default 1.
- **What it does**: Number of initial layers during which the auxiliary part-cooling fan uses the special speed `first_x_layer_fan_speed` instead of its normal speed. Also the starting point of the ramp controlled by `additional_fan_full_speed_layer`.
- **When to change it**: Raise for warp-prone materials (ABS/ASA, PETG, PA) so the aux fan stays low longer for adhesion; lower to 0 if you want cooling from layer 1 (PLA with overhang-heavy first layers).
- **Tradeoffs and interactions**: More layers means better adhesion/less warping but weaker early overhang cooling. Works with `first_x_layer_fan_speed` and `additional_fan_full_speed_layer`. Needs `auxiliary_fan` enabled in printer settings.
- **Typical values**: 1 to 3 for PLA/PETG (0.4 and 0.6 alike); 3 to 5 for ABS/ASA. Same on Klipper and Marlin.
- **Gotchas**: Easily confused with the main fan's "No cooling for the first" (`close_fan_the_first_x_layers`); this key only affects the aux fan.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling

## `first_x_layer_fan_speed` - Fan speed

- **Value type**: floats, %, 0 to 100, default 0.
- **What it does**: Auxiliary cooling fan speed used only for the first x layers (`close_additional_fan_first_x_layers`). 0 means aux fan off for those layers.
- **When to change it**: Raise if the first layers need some airflow (PLA, small footprints, heat creep); keep 0 for adhesion-critical or enclosed ABS/ASA.
- **Tradeoffs and interactions**: Only effective if x > 0 and the aux fan is enabled. After the first x layers the fan follows `additional_cooling_fan_speed`, optionally ramped.
- **Typical values**: 0 for ABS/ASA/PETG/TPU; 0 to 50 for PLA.
- **Gotchas**: The label "Fan speed" is identical to other fan keys; check which group it sits in.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `additional_fan_full_speed_layer` - Full fan speed at layer

- **Value type**: ints, 0 to 1000, default 0 (layer number).
- **What it does**: Aux fan ramps linearly from the "For the first" layer to maximum at this layer. If lower than "For the first" (including 0), it is ignored and the fan runs at maximum allowed speed at layer "For the first" + 1.
- **When to change it**: Set to e.g. 5 to 10 to ease the fan in gradually and avoid a sudden cooling shock (warp lift, layer shift on bed edges).
- **Tradeoffs and interactions**: Smooth ramp costs a few layers of weaker cooling. Depends on `close_additional_fan_first_x_layers`.
- **Typical values**: 0 (no ramp) default; 4 to 10 for PETG/ABS if warping at the start.
- **Gotchas**: Value 0 does not disable the fan; it means immediate full speed after the first x layers.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling

## `activate_air_filtration` - Activate air filtration

- **Value type**: bools, default false.
- **What it does**: Enables the exhaust/air filtration fan control for this filament. G-code emitted is `M106 P3 S(0-255)`.
- **When to change it**: Enable for materials with fumes (ABS, ASA, PA, PC) on printers with a chamber exhaust/filter fan wired as fan 3 (Bambu X1/P1S/H2).
- **Tradeoffs and interactions**: Gates the During print / On completion toggles and their speeds. Needs a printer that understands P3 as exhaust; on other printers M106 P3 may drive the wrong fan or do nothing.
- **Typical values**: Off for PLA/PETG/TPU; on for ABS/ASA/PA/PC in enclosed Bambu printers. Klipper users normally handle this in their macros.
- **Gotchas**: Raw M106 P3 on Marlin/Klipper machines without a fan 3 is meaningless. (unverified on non-Bambu firmware)
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling

## `activate_air_filtration_during_print` - During print

- **Value type**: bools, default true.
- **What it does**: When on, the exhaust fan speed during the print is overridden by `during_print_exhaust_fan_speed` instead of the speed in the filament custom G-code.
- **When to change it**: Turn off if your own start G-code or macro should control the fan.
- **Tradeoffs and interactions**: Only relevant when `activate_air_filtration` is on.
- **Typical values**: true by default.
- **Gotchas**: None known.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `activate_air_filtration_on_completion` - On completion

- **Value type**: bools, default true.
- **What it does**: When on, the exhaust fan speed after print completion is overridden by `complete_print_exhaust_fan_speed` instead of the filament custom G-code value.
- **When to change it**: Turn off if end G-code should control venting, or to stop the fan right at finish.
- **Tradeoffs and interactions**: Only relevant when `activate_air_filtration` is on.
- **Typical values**: true by default.
- **Gotchas**: None known.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `during_print_exhaust_fan_speed` - Fan speed

- **Value type**: ints, %, 0 to 100, default 60.
- **What it does**: Exhaust fan speed while printing; overrides the filament custom G-code speed (when the during-print toggle is on).
- **When to change it**: Lower if chamber temperature drops too much for ABS/ASA (cold chamber causes warping); raise for fume-heavy materials or non-enclosed ventilation.
- **Tradeoffs and interactions**: Higher speed filters/ventilates more but cools the chamber and can pull cold air; 0 effectively stops exhaust.
- **Typical values**: 0 to 30 for ABS/ASA when chamber heat matters; around 60 default; 0 or off for PLA/PETG/TPU.
- **Gotchas**: Applies only if `activate_air_filtration` and the during-print toggle are on.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `complete_print_exhaust_fan_speed` - Fan speed

- **Value type**: ints, %, 0 to 100, default 80.
- **What it does**: Exhaust fan speed after the print completes, to clear remaining fumes while the part cools.
- **When to change it**: Raise for ABS/ASA/PA fumes; lower for quieter operation.
- **Tradeoffs and interactions**: Higher is faster fume clearing but louder and cools the part faster (minor warp risk for large ABS parts). Applies only with `activate_air_filtration` and the on-completion toggle.
- **Typical values**: 80 default; 100 for strong fumes; 0 for PLA.
- **Gotchas**: Same label "Fan speed" as the during-print key.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
