# printer > Machine G-code > Small groups (File header G-code, Machine start G-code, Machine end G-code, Before layer change G-code, Printing by object G-code, Layer change G-code, Timelapse G-code, Clumping Detection G-code, Change filament G-code, Change extrusion role G-code, Pause G-code, Template Custom G-code)

Settings type: printer. Settings page: Machine G-code > (each small group).

These are the printer-level G-code hooks injected at fixed points of the output: file header, start, end, per layer, per object, filament change, role change, pause and timelapse. They are scripts in the firmware's dialect, with placeholders in {} (expressions) or [] (plain). Printer profiles mostly differ in start/end code; the rest are empty unless the printer needs them.

## `file_start_gcode` - File header G-code

- **Value type**: string (multi-line), advanced, empty by default. Machine G-code > File header G-code.
- **What it does**: Text written at the very top of the output file, before any other content. Meant for metadata that firmware or a host reads from the first lines (print time, filament usage) via placeholders such as {print_time_total_sec}, {print_time_day}, {print_time_hour}, {print_time_minute}, {print_time_sec}, {used_filament_length}. Empty adds nothing.
- **When to change it**: When a printer display, Klipper macro or host needs print-time or filament-usage data at the start of the file. Leave empty otherwise.
- **Tradeoffs and interactions**: Statistics are filled in after generation, so they can be printed but not used in calculations or conditions. Keep it to comments or metadata; moves here run before the start G-code.
- **Typical values**: Empty on most printers; only firmware that parses a header uses it.
- **Gotchas**: The wiki page does not list this option; behavior is from the metadata description and placeholder page. (unverified)
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/built_in_placeholders_variables

## `machine_start_gcode` - Start G-code

- **Value type**: string (multi-line), advanced. Machine G-code > Machine start G-code.
- **What it does**: Runs once at print start: heating, homing, bed leveling, purge/intro line, firmware checks. Placeholders such as [bed_temperature_initial_layer_single], [nozzle_temperature_initial_layer], {first_layer_print_min[0]} and {if}/{else}/{endif} expressions are expanded.
- **When to change it**: Changing leveling routine, adding purge lines, passing temperatures to a Klipper START_PRINT macro, filament-specific branches, first-layer flow (M221).
- **Tradeoffs and interactions**: Wrong order of heat/home/level wastes time or ruins the first layer. Test scripts before real prints; misuse can crash into the bed. Machine-specific commands (M862, M115 U, G80) fail on other firmware.
- **Typical values**: Marlin/Prusa: heat bed, home, mesh level, heat nozzle, intro line. Klipper: one START_PRINT call with BED=[bed_temperature_initial_layer_single] EXTRUDER=[nozzle_temperature_initial_layer]. Purge length should scale with nozzle (0.6 needs more than 0.4) (unverified).
- **Gotchas**: [] is the older syntax with no expressions; {} supports them. A vector variable without an index aborts export with 'Referencing a vector variable when scalar is expected'. The project's value is a Prusa MK3S script with a model check (M862.3 P MK3S) that halts a print on any other printer.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_machine_gcode, https://github.com/SoftFever/OrcaSlicer/wiki/built_in_placeholders_variables
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: The Prusa MK3S start G-code ends with 'M221 S{if layer_height<0.075}100{else}95{endif}', which multiplies with filament_flow_ratio (see there).

## `machine_end_gcode` - End G-code

- **Value type**: string (multi-line), advanced. Machine G-code > Machine end G-code.
- **What it does**: Runs once after the last layer: lift, park, heaters/fan/motors off, reset flow and linear advance. Can use max_layer_z, max_print_height and z_offset to lift without exceeding the Z limit. The wiki gives no example.
- **When to change it**: Adding cooldown wait, retract before lift, different park position, or calling a Klipper END_PRINT macro.
- **Tradeoffs and interactions**: A lift beyond max Z causes errors (hence the min(..., max_print_height) guards). Motors off too early loses position. Resets (M221 S100, M900 K0) keep the next print clean.
- **Typical values**: Marlin/Prusa: heaters off, M107, park, M84. Klipper: END_PRINT macro.
- **Gotchas**: Hard-coded park positions (G1 X0 Y200) can crash on a different bed size when copying profiles. (unverified)
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_machine_gcode, https://github.com/SoftFever/OrcaSlicer/wiki/built_in_placeholders_variables

## `before_layer_change_gcode` - Before layer change G-code

- **Value type**: string (multi-line), advanced. Machine G-code > Before layer change G-code. Tooltip: inserted at every layer change before the Z lift. PrintConfig.cpp default is empty.
- **What it does**: Inserted at every layer change before the Z lift. layer_num, layer_z and max_layer_z are available. Common content: ;BEFORE_LAYER_CHANGE, ;[layer_z], G92 E0.
- **When to change it**: Resetting the extruder (G92 E0) in absolute-E mode, marker comments for post-processing, per-layer commands that must run at the old Z.
- **Tradeoffs and interactions**: Runs every layer, so heavy commands add time. Choose this vs layer_change_gcode by whether the command must come before or after the lift. G92 E0 is unnecessary with relative extrusion (M83) but harmless.
- **Typical values**: Usually only marker comments.
- **Gotchas**: Post-processing scripts and plugins may depend on the marker comments; removing them can break those. (unverified)
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_machine_gcode, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `printing_by_object_gcode` - Between Object G-code

- **Value type**: string (multi-line), advanced, empty default. Machine G-code > Printing by object G-code.
- **What it does**: Inserted between objects when print sequence is By object; no effect in By layer mode. The wiki says it runs at the start of each object for per-object settings or actions.
- **When to change it**: Sequential printing where the head must park, wipe or raise the gantry between parts.
- **Tradeoffs and interactions**: Only relevant with by-object sequence, which also needs correct extruder clearance height and radius.
- **Typical values**: Usually empty; Klipper users may call a wipe or purge macro. (unverified)
- **Gotchas**: Does nothing in the default by-layer mode. Whether it runs at the end of one object or start of the next is not clear in the wiki. (unverified)
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_machine_gcode

## `layer_change_gcode` - Layer change G-code

- **Value type**: string (multi-line), advanced. Machine G-code > Layer change G-code. Tooltip: inserted at every layer change after the Z lift.
- **What it does**: Inserted at every layer change after the Z lift. layer_num, layer_z, max_layer_z are available. Common content: ;AFTER_LAYER_CHANGE and ;[layer_z].
- **When to change it**: Per-layer actions: timelapse trigger, Klipper SET_PRINT_STATS_INFO CURRENT_LAYER={layer_num + 1}, M73 progress, fan or mesh tweaks at the new Z.
- **Tradeoffs and interactions**: Runs every layer; slow commands add time and can leave blobs on the part. Order relative to the Z lift matters, so use before_layer_change_gcode for pre-lift work.
- **Typical values**: Marlin: markers only. Klipper: SET_PRINT_STATS_INFO is common.
- **Gotchas**: layer_num counts from 0 here but from 1 in the extrusion role hook. Removing marker comments can break viewers and plugins. (unverified)
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_machine_gcode, https://github.com/SoftFever/OrcaSlicer/wiki/built_in_placeholders_variables

## `time_lapse_gcode` - Timelapse G-code

- **Value type**: string (multi-line), advanced, empty default; no metadata description. Machine G-code > Timelapse G-code.
- **What it does**: Code used for timelapse capture: typically moves the head out of the way, triggers the camera, and returns to the previous position. layer_num and layer_z are available.
- **When to change it**: Printers with a camera that needs the head out of frame (Bambu profiles ship one; Klipper users use TIMELAPSE_TAKE_FRAME).
- **Tradeoffs and interactions**: Adds a travel move and delay each layer; the return move can leave marks. Needs timelapse enabled in the process settings, otherwise it is not emitted. (unverified)
- **Typical values**: Bambu: profile-provided. Klipper: TIMELAPSE_TAKE_FRAME from moonraker-timelapse. Marlin: M240 camera trigger. (unverified)
- **Gotchas**: Empty by default, so enabling timelapse without code here does nothing visible. (unverified)
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_machine_gcode, https://github.com/SoftFever/OrcaSlicer/wiki/built_in_placeholders_variables

## `wrapping_detection_gcode` - Clumping detection G-code

- **Value type**: string (multi-line), advanced, empty default; no metadata description. Machine G-code > Clumping Detection G-code.
- **What it does**: Code run each layer when 'Enable clumping detection' is on, to check for filament clumped around the nozzle. It uses layer_num to choose layers; Bambu profiles check only a few early layers. Key is named wrapping_detection.
- **When to change it**: Only on printers with hardware and firmware support (Bambu). Leave empty elsewhere.
- **Tradeoffs and interactions**: Each check costs print time. Needs the matching enable option in the process and firmware support.
- **Typical values**: Bambu only; empty everywhere else.
- **Gotchas**: Label says clumping, key says wrapping. Non-Bambu firmware will not understand the vendor commands. (unverified)
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_machine_gcode

## `change_filament_gcode` - Change filament G-code

- **Value type**: string (multi-line), advanced, empty default. Machine G-code > Change filament G-code.
- **What it does**: Inserted on filament changes, including the T command that triggers a tool change. Placeholders: previous_extruder, next_extruder, layer_num (-1 for the call at print start), toolchange_count, filament_map.
- **When to change it**: Multi-material or toolchanger printers (MMU, AMS, Klipper toolchangers, manual M600 swaps) or custom purge/wipe around changes.
- **Tradeoffs and interactions**: You must emit the T command yourself when this is set. Interacts with flush volumes and the wipe tower. Irrelevant for single-filament prints.
- **Typical values**: Multi-filament Marlin/Prusa: T[next_extruder]. Klipper toolchanger: T{next_extruder} or a macro. Single material: empty.
- **Gotchas**: layer_num is -1 at print start. filament_map is 1-based while lists are 0-based, so subtract 1. Omitting the T command means no change happens.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_machine_gcode, https://github.com/SoftFever/OrcaSlicer/wiki/built_in_placeholders_variables
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: Empty in the Prusa MK3S profiles. A filament change at a layer on a single-extruder printer without an MMU then emits only 'T1' (verified in the G-code). Prusa firmware rejects an invalid extruder and does not pause (from the firmware source, not tested on hardware). Use a custom G-code 'M600' at the layer instead.

## `change_extrusion_role_gcode` - Change extrusion role G-code

- **Value type**: string (multi-line), advanced, empty default. Machine G-code > Change extrusion role G-code.
- **What it does**: Inserted when the extrusion role changes (perimeter, internal infill, etc.). Placeholders: {extrusion_role}, {layer_num} (counts from 1 here). Wiki examples set fan speed per role, or M900 K0 for internal infill and restore {pressure_advance[0]} otherwise.
- **When to change it**: Per-role pressure advance, fan or similar changes the slicer does not expose.
- **Tradeoffs and interactions**: Fires on every role transition, bloating G-code and adding firmware command load. Role names must match exactly (e.g. InternalInfill).
- **Typical values**: Marlin: M900 K per role. Klipper: SET_PRESSURE_ADVANCE ADVANCE=... (unverified).
- **Gotchas**: The wiki's fan example has a conditional that looks malformed; verify syntax. Fan values use 0-255.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_machine_gcode, https://github.com/SoftFever/OrcaSlicer/wiki/built_in_placeholders_variables

## `machine_pause_gcode` - Pause G-code

- **Value type**: string, advanced. Machine G-code > Pause G-code. Project value is M601.
- **What it does**: Emitted when a pause is inserted from the G-code preview slider. M601 is the Prusa pause command; M600 is the common filament-change variant; Klipper uses PAUSE.
- **When to change it**: When the firmware's pause command differs from M601, or to add parking and retract on pause.
- **Tradeoffs and interactions**: If empty or wrong, inserted pauses do nothing or error in firmware.
- **Typical values**: Prusa: M601. Marlin: M600 or M0/M25. Klipper: PAUSE macro. (unverified)
- **Gotchas**: Only emitted if you add a pause at a layer in the preview.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_machine_gcode
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: M601 on the MK3S pauses; for a color change use a custom 'M600' at the layer: Prusa firmware parks, unloads, waits for the new filament, asks to confirm the color, and resumes after the knob press (the resume needs that press).

## `template_custom_gcode` - Custom G-code

- **Value type**: string (multi-line), advanced, empty default. Machine G-code > Template Custom G-code.
- **What it does**: A reusable custom G-code template used as the code for custom G-code the user adds at layers in the preview. The wiki only says it saves snippets for reuse.
- **When to change it**: To pre-fill custom code you insert at chosen layers (heat change, beep).
- **Tradeoffs and interactions**: Only used when manually inserting custom G-code in the preview; no effect on a print otherwise.
- **Typical values**: Empty for most printers.
- **Gotchas**: Documentation is thin; exact insertion behavior is not confirmed. (unverified)
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_machine_gcode
