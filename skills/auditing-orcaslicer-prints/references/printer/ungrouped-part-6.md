# printer > Ungrouped part 6

Settings type: printer. Settings page: Printer > Machine limits / Basic information / Extruder (mixed; several are develop-mode or internal).

This group mixes M205 minimum-rate machine limits used only for time estimation, experimental bed-mass/force limits for bedslingers, profile-linking defaults, and Bambu-derived extruder/nozzle descriptors (colour, type, volume type, flush dataset). Most of them do not change ordinary single-extruder G-code. They only matter for time estimates, UI display, pressure-advance calibration defaults, or Bambu/multi-nozzle flows.

## `machine_min_extruding_rate` - Minimum speed for extruding

- **Value type**: floats (one per limit set: normal, stealth/silent), mm/s, min 0. Default `0,0`. Develop mode.
- **What it does**: Mirrors Marlin `M205 S` (minimum feedrate for print moves). Used by OrcaSlicer's G-code processor (GCodeProcessor) in its time-estimation machine limits; it can be emitted in the machine-limits G-code when "emit limits to G-code" is on. 0 means no minimum. The processor also zeroes it when limits are ignored or overridden by firmware flavors that do not use it.
- **When to change it**: Almost never. Only to make estimated time match a firmware that enforces a minimum feed rate.
- **Tradeoffs and interactions**: Affects estimates and optionally the emitted M205 line. Interacts with `machine_min_travel_rate` and the "emit limits to G-code" option.
- **Typical values**: 0 on all nozzle sizes/materials. Prusa profiles typically 0; Klipper ignores M205.
- **Gotchas**: Klipper does not implement M205 S, so the value does nothing there. Marlin's docs do not state defaults. Hidden unless develop mode is on.
- **Sources**: https://marlinfw.org/docs/gcode/M205.html ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `machine_min_travel_rate` - Minimum travel speed

- **Value type**: floats (normal, stealth), mm/s, min 0. Default `0,0`. Develop mode.
- **What it does**: Mirrors Marlin `M205 T` (minimum feedrate for travel moves), used in time estimation and optionally emitted as M205. 0 means no minimum.
- **When to change it**: Almost never; only to mirror a firmware-enforced minimum travel speed.
- **Tradeoffs and interactions**: Same as `machine_min_extruding_rate`. Does not alter the slicing speeds themselves.
- **Typical values**: 0 everywhere (Marlin example in docs uses `M205 T40` only as syntax illustration).
- **Gotchas**: No effect on Klipper. Not a slicing speed limit.
- **Sources**: https://marlinfw.org/docs/gcode/M205.html ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `machine_max_force_Y` - Maximum force of the Y axis

- **Value type**: float, N (Newton), min 0. Default 0. Develop mode.
- **What it does**: Per the source comment, a bedslinger mass/force limit consumed by `GCode::mass_load_limited_machine_acceleration` (computes a Y acceleration limit from force and moving mass: a = F/m) and the printed-mass check. Default 0 keeps it inactive.
- **When to change it**: Only for bedslinger printers where you know the Y motor force and want Y acceleration reduced automatically as printed mass grows. Needs `machine_bed_mass_Y` too.
- **Tradeoffs and interactions**: Heavier prints get lower Y acceleration (less ringing/skipping, longer print time). Works with `machine_bed_mass_Y` and `machine_max_printed_mass`.
- **Typical values**: 0 (off) in virtually all profiles. Unverified: no vendor profile found with non-zero values.
- **Gotchas**: Newer, recently added feature; behavior may change between versions. Zero disables it silently.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `machine_bed_mass_Y` - Bed mass of the Y axis

- **Value type**: float, g, min 0. Default 0. Develop mode.
- **What it does**: Mass of the moving bed assembly on Y, the fixed part of the load in the force-limited Y acceleration calculation.
- **When to change it**: Together with `machine_max_force_Y` on bedslingers.
- **Tradeoffs and interactions**: Only meaningful when `machine_max_force_Y` is non-zero.
- **Typical values**: 0 (off). Real beds are roughly several hundred g to over 1 kg (unverified).
- **Gotchas**: Does nothing alone.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `machine_max_printed_mass` - The allowed max printed mass

- **Value type**: float, g, min 0. Default 0. Develop mode.
- **What it does**: Tooltip: allowed max printed mass on a plate. Used by the printed-mass check; 0 means no limit.
- **When to change it**: If your bed/motor cannot safely move more than a given printed mass (large bedslingers) and you want a warning/limit.
- **Tradeoffs and interactions**: Pairs with `machine_max_force_Y` and `machine_bed_mass_Y`. The exact reaction when exceeded (warning vs. error) is unverified.
- **Typical values**: 0 (unlimited).
- **Gotchas**: Newly added, little community documentation.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `default_filament_profile` - Default filament profile

- **Value type**: strings (list of filament preset names, one per extruder). Simple mode, not exposed on the command line.
- **What it does**: The filament preset(s) selected automatically when this machine profile is chosen. Empty means no preset is forced. Values like `"Generic PLA @Prusa"` are preset names that must exist and be compatible.
- **When to change it**: When you want a different filament to be preselected on switching to this printer (e.g. PETG for an enclosure-less workflow), or when the named preset was renamed/removed.
- **Tradeoffs and interactions**: Pure convenience; no effect on G-code except via which filament gets selected. Related: `default_print_profile`.
- **Typical values**: Generic PLA of the vendor (e.g. `Generic PLA @Prusa`, or the Bambu/Creality equivalent).
- **Gotchas**: A name that does not exist or is incompatible makes Orca pick another filament. Quoted names in config files.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `default_nozzle_volume_type` - Default Nozzle Volume Type.

- **Value type**: enums per extruder: Standard, High Flow, Hybrid, TPU High Flow, TPU285, E3D High Flow, Extra High Flow. Develop mode.
- **What it does**: Default nozzle volume (flow) type of each extruder on this printer, used as the initial `nozzle_volume_type`. Legacy values "Normal" and "Big Traffic" are mapped to Standard and High Flow on load.
- **When to change it**: Only when authoring a printer profile whose hotend is high-flow by default.
- **Tradeoffs and interactions**: Chooses which per-variant process/filament values (printer_extruder_variant) apply. Expects one value per extruder (a warning is logged on count mismatch).
- **Typical values**: Standard for ordinary 0.4/0.6 hotends; High Flow for Bambu H2-style high-flow nozzles; Hybrid is for dual-type setups (unverified).
- **Gotchas**: The enum position is not the internal numeric value. Mainly meaningful for Bambu printers.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `extruder_colour` - Extruder Color

- **Value type**: strings (hex colour per extruder, e.g. `#018001`). Advanced. Empty string means no colour assigned.
- **What it does**: Only a visual aid in the UI (tool colouring in preview) per the tooltip.
- **When to change it**: To distinguish extruders/tools in multi-tool or MMU preview.
- **Tradeoffs and interactions**: No effect on G-code. With filament colours present, filament colour usually drives preview.
- **Typical values**: Empty or any colour.
- **Gotchas**: Does not change the printed colour.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `extruder_type` - Type

- **Value type**: enums per extruder: Direct Drive, Bowden. Advanced. Default Direct Drive.
- **What it does**: Tooltip: only used as the initial value for manual pressure advance calibration; Bowden usually needs a larger PA value. It does not influence normal slicing. The legacy spelling "DirectDrive" is normalised to "Direct Drive".
- **When to change it**: Set to Bowden on Bowden machines so PA calibration starts with a suitable range.
- **Tradeoffs and interactions**: Related to pressure advance and retraction settings, which you must still set yourself.
- **Typical values**: Direct Drive for most modern printers; Bowden for e.g. Ender 3 stock, Delta, some CoreXY.
- **Gotchas**: Misleadingly generic label "Type". Not a retraction switch.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `nozzle_flush_dataset` - (no label)

- **Value type**: ints, nullable, default 0. Simple mode, no label or tooltip (internal).
- **What it does**: Selects the flush-volume prediction dataset used when computing filament-change flushing volumes from colour pairs (FlushVolCalculator / GenericFlushPredictor in the wipe-tower dialog and calibration code). 0 is the default dataset. Appears in the list of per-variant options.
- **When to change it**: Normally never; set by Bambu-style profiles for particular nozzle types.
- **Tradeoffs and interactions**: Only affects purge volume estimates for multi-colour printing with a wipe tower.
- **Typical values**: 0.
- **Gotchas**: Internal; no UI label. Meaning of non-zero values is not documented (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `nozzle_volume_type` - Nozzle Volume Type

- **Value type**: enums per extruder: Standard, High Flow, Hybrid, TPU High Flow, TPU285, E3D High Flow, Extra High Flow. Simple mode.
- **What it does**: Tooltip "Nozzle volume type for extruders." Selects the nozzle flow variant; the variant picks which per-variant values of process/filament settings apply (max volumetric speed etc.). Legacy "Normal"/"Big Traffic" map to Standard/High Flow.
- **When to change it**: When the installed hotend is a high-flow or TPU-specific variant (on Bambu H2D-class machines) so correct volumetric limits are used.
- **Tradeoffs and interactions**: Changing it switches variant-specific settings, and may need a re-slice. Defaulted from `default_nozzle_volume_type`.
- **Typical values**: Standard on typical 0.4/0.6 hotends; High Flow for high-flow hotends. On non-Bambu printers, leave Standard.
- **Gotchas**: Position in the list differs from the internal enum value.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
