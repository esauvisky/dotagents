# process > Others > G-code output

Settings type: process. Settings page: Others > G-code output.

These settings control how the exported G-code file is written: its name, verbosity, numeric precision, and the markers that let firmware or host software cancel single objects. Label objects and Exclude objects are related: labels are comments for OctoPrint-style plugins, while exclude objects emits native Klipper/Marlin/RepRapFirmware commands, with the outline tolerance tuning the Klipper outlines. Reduce infill retraction trades retractions for possible internal oozing.

## `reduce_infill_retraction` - Reduce infill retraction

- **Value type**: bool (advanced mode). Checked or unchecked.
- **What it does**: Skips retraction when a travel move stays entirely inside an infill area, since oozing there is not visible. Z-hop is also not performed on those travels. Costs slower slicing and G-code generation.
- **When to change it**: Enable for complex models with many infill travels and slow prints from retraction count; disable if you see stringing or blobs inside infill that bleed through thin walls, or with very oozy filament.
- **Tradeoffs and interactions**: Fewer retractions, shorter print time, less extruder wear; possible internal oozing/stringing. Interacts with retraction length, z-hop (skipped on those moves), and wipe settings.
- **Typical values**: On is common for PLA/PETG on 0.4 and 0.6 nozzles; consider off for TPU-free oozy PETG or very thin-wall parts. Same on Marlin and Klipper.
- **Gotchas**: Slicing becomes slower on complex models. Z-hop silently not applied on these travels (from the description). Internal stringing is the community-reported downside.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/others_settings_g_code_output

## `filename_format` - Filename format

- **Value type**: string (advanced mode); template with placeholders.
- **What it does**: Template for the exported G-code file name. Example `{input_filename_base}_{filament_type[initial_tool]}_{print_time}.gcode` gives names like `OrcaCube_PLA_1h15m.gcode`. The metadata calls it the project file name on export.
- **When to change it**: To encode material, time, nozzle or layer height into names so files on the printer are identifiable.
- **Tradeoffs and interactions**: Purely cosmetic. Placeholders use the same variable syntax as custom G-code. Characters invalid for the target filesystem or the printer's SD/Klipper path handling may be a problem.
- **Typical values**: Default-style `{input_filename_base}_{filament_type[initial_tool]}_{print_time}.gcode` is typical for all materials and firmwares.
- **Gotchas**: Some printers limit filename length or dislike spaces/special characters (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/others_settings_g_code_output

## `gcode_add_line_number` - Add line number

- **Value type**: bool (develop mode). 
- **What it does**: Prefixes each G-code line with a sequential `Nx` number.
- **When to change it**: Only for firmware or tools that expect numbered G-code (checksummed streaming, debugging line-by-line). Otherwise leave off.
- **Tradeoffs and interactions**: Larger file; no print quality effect. Some firmwares require a checksum alongside line numbers when streaming (unverified).
- **Typical values**: Off for everything, Marlin and Klipper alike.
- **Gotchas**: Klipper does not need it; none else known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/others_settings_g_code_output

## `gcode_comments` - Verbose G-code

- **Value type**: bool (advanced mode).
- **What it does**: Adds a descriptive comment to each G-code line.
- **When to change it**: When debugging or reading G-code, or reporting a bug.
- **Tradeoffs and interactions**: Much larger files; when printing from SD card the extra weight can make firmware slow down.
- **Typical values**: Off normally; on temporarily for debugging. Klipper over network tolerates it better than SD-printing Marlin.
- **Gotchas**: Can cause stutter on slow SD-card parsers.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/others_settings_g_code_output

## `high_precision_gcode` - High precision G-code (experimental)

- **Value type**: bool (expert mode).
- **What it does**: Writes X, Y, Z, I, J with 4 decimals instead of 3 and E with 6 instead of 5; feedrates stay at 3. With relative E, rounding error of each move carries to the next. Supports keep standard precision.
- **When to change it**: Small nozzles (0.2 mm) with very thin layers (0.08 mm or less) where per-move extrusion is tiny, e.g. under-extrusion that appears only on tiny moves.
- **Tradeoffs and interactions**: File about 10 percent larger, may slow printers with slow parsers. Effect is hard to notice unless the profile is well calibrated. Works best with relative extrusion.
- **Typical values**: Off for 0.4 and 0.6 nozzles; consider on for 0.2 mm nozzle fine-detail profiles. Same on Marlin and Klipper.
- **Gotchas**: Labeled experimental. Benefit is subtle.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/others_settings_g_code_output

## `gcode_label_objects` - Label objects

- **Value type**: bool (advanced mode).
- **What it does**: Adds comments labeling print moves with the object they belong to (index or name), used by the OctoPrint CancelObject plugin and for inspection.
- **When to change it**: Enable for multi-object plates when using OctoPrint cancel-object or a preprocessor such as preprocess_cancellation on Klipper; it is also a prerequisite for exclude markers to be meaningful.
- **Tradeoffs and interactions**: Negligible file size cost. NOT compatible with Single Extruder Multi Material setups and Wipe into Object / Wipe into Infill. Unique object names matter for cancellation.
- **Typical values**: On for all materials; both Klipper and Marlin/OctoPrint setups.
- **Gotchas**: Disable or expect broken labels with SEMM and wipe-into-object. One guide places a similarly named option under Printer settings in other versions (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/others_settings_g_code_output, https://www.klipper3d.org/Exclude_Object.html

## `exclude_object` - Exclude objects

- **Value type**: bool (advanced mode).
- **What it does**: Adds EXCLUDE_OBJECT_DEFINE / EXCLUDE_OBJECT_START / EXCLUDE_OBJECT_END for Klipper, and M486 for Marlin and RepRapFirmware, so objects can be cancelled mid-print.
- **When to change it**: Enable on Klipper with `[exclude_object]` in printer.cfg (Mainsail/Fluidd then show a per-object list), or Marlin with M486 support. Leave off if the firmware does not know the commands.
- **Tradeoffs and interactions**: Needs the firmware module; unknown commands on firmware without it cause errors. Klipper's status resets on restart or virtual_sdcard reset. Excluding an object also drops its supports in the Slic3r family (reported).
- **Typical values**: On for Klipper with the module; off for firmware without support. Independent of material and nozzle.
- **Gotchas**: Without the `[exclude_object]` section Klipper errors on the commands (unverified exact message). Object names must be unique.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/others_settings_g_code_output, https://www.klipper3d.org/Exclude_Object.html

## `exclude_object_tolerance` - Outline tolerance

- **Value type**: float, mm, range 0 to 5 (expert mode).
- **What it does**: Maximum deviation of the outline written to EXCLUDE_OBJECT_DEFINE from the true outline (Douglas-Peucker simplification). 0 keeps every point; default 0.1.
- **When to change it**: Raise to 0.2 to 0.4 mm if Klipper shows "Timer too close" errors or stalls while parsing G-code with many objects.
- **Tradeoffs and interactions**: Larger value gives fewer points and simpler outlines (less accurate UI shapes); only relevant when `exclude_object` is on, and applies to Klipper.
- **Typical values**: 0.1 default; 0.2 to 0.4 for plates with many objects. Not nozzle or material dependent.
- **Gotchas**: 0 can produce huge definition lines.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/others_settings_g_code_output
