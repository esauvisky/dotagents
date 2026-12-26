# printer > Basic information > Advanced

Settings type: printer. Settings page: Basic information > Advanced.

This group holds low-level printer behaviour that is not about the bed or nozzle: the G-code dialect, extrusion mode, firmware retraction, thumbnails embedded in the file, power-loss and remaining-time commands, camera/print-host integration for Bambu Lab printers, belt/tilted-bed geometry, and pellet or 3MF output modes. Most of it must match what the printer firmware actually understands, so `gcode_flavor` is the key that decides which other options make sense (for example `enable_power_loss_recovery` only applies to Bambu or Marlin 2, `use_firmware_retraction` needs firmware that implements G10/G11).

## `build_plate_tilt_x` - Build plate tilt X

- **Value type**: float, degrees, range -89 to 89, expert mode.
- **What it does**: Tells the support generator the real "down" direction of a tilted bed. Positive tilts the +X side higher, shifting gravity toward -X and increasing overhangs on the +X side. 0 means no tilt. In belt printer mode it is synced automatically to the belt angle and overwrites manual entries.
- **When to change it**: Only for belt printers or machines whose bed is physically tilted around X.
- **Tradeoffs and interactions**: Affects overhang/support analysis, not the emitted motion. Wrong values produce unnecessary or missing supports.
- **Typical values**: 0 for all normal cartesian/CoreXY printers (any nozzle, material, firmware). Belt printers use the belt angle (commonly 45).
- **Gotchas**: Belt mode overwrites manual values at each print preparation (wiki).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_advanced

## `build_plate_tilt_y` - Build plate tilt Y

- **Value type**: float, degrees, range -89 to 89, expert mode.
- **What it does**: Same as tilt X but along Y: positive tilts +Y higher, shifting gravity toward -Y. 0 means no tilt.
- **When to change it**: Only for printers with a physically tilted bed around Y.
- **Tradeoffs and interactions**: Support/overhang analysis only; combine with tilt X for compound tilts.
- **Typical values**: 0 for all normal printers.
- **Gotchas**: Not synced from the belt angle (only X is, per the metadata description).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_advanced

## `gcode_flavor` - G-code flavor

- **Value type**: enum: `marlin` (Marlin (legacy)), `klipper` (Klipper), `reprapfirmware` (RepRapFirmware), `repetier` (Repetier), `marlin2` (Marlin 2). Advanced mode.
- **What it does**: Selects the G-code dialect the slicer emits (temperature, acceleration, M73, pressure advance and start/end macro syntax, and which options are offered).
- **When to change it**: Always set it to match the firmware. Klipper machines should use `klipper`; modern Marlin builds `marlin2`; Prusa/Marlin 1 style `marlin`.
- **Tradeoffs and interactions**: Gates `enable_power_loss_recovery` (Bambu or Marlin 2), firmware retraction behaviour, and the thumbnail/metadata format expected by the host. Wrong flavor can emit commands the firmware rejects.
- **Typical values**: Klipper printers: `klipper`. Marlin/Prusa: `marlin2` or `marlin`. Independent of nozzle size or material.
- **Gotchas**: Tooltip is only "What kind of G-code the printer is compatible with"; choose by firmware, not by printer brand.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_advanced

## `gcode_skip_config_block` - Skip G-code config block

- **Value type**: bool, advanced mode.
- **What it does**: Omits the commented CONFIG_BLOCK (all slicer key/value settings) from the end of the G-code file.
- **When to change it**: When firmware crashes parsing those comment lines (e.g. Anycubic go-klipper).
- **Tradeoffs and interactions**: Smaller file and avoids the parser crash, but the G-code can no longer be re-imported to restore the configuration.
- **Typical values**: Off (0) everywhere except affected firmware.
- **Gotchas**: Losing the config block removes the only record of the settings used for that print.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_advanced

## `scan_first_layer` - Scan first layer

- **Value type**: bool, advanced mode.
- **What it does**: Lets the printer's camera inspect first-layer quality; the flag is passed to the printer's start routine.
- **When to change it**: Only on printers with a first-layer scanning camera (Bambu Lab models with a lidar/camera). Irrelevant elsewhere.
- **Tradeoffs and interactions**: Adds scan time before printing; needs firmware that supports it.
- **Typical values**: Off on non-Bambu printers.
- **Gotchas**: No effect on Marlin/Klipper machines without matching macros (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_advanced

## `enable_power_loss_recovery` - Power Loss Recovery

- **Value type**: enum: `printer_configuration` (Printer configuration), `enable` (Enable), `disable` (Disable). Advanced mode.
- **What it does**: `printer_configuration` emits nothing and leaves the printer's own setting; `enable`/`disable` emit G-code to force it on or off. Applies to Bambu Lab or Marlin 2 firmware only.
- **When to change it**: Enable on Marlin 2 machines where you want resume after outage; disable if the periodic saves cause pauses or SD wear.
- **Tradeoffs and interactions**: Frequent saves to SD can cause pauses and wear; arc fitting is recommended to reduce G-code command count. Warped parts or materials may not recover well.
- **Typical values**: `printer_configuration` by default; no dependence on nozzle/material.
- **Gotchas**: No effect on Klipper (use Klipper's own mechanisms).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_advanced

## `time_cost` - Time cost

- **Value type**: float, money/h, min 0, advanced mode.
- **What it does**: Printer cost per hour, used in the cost estimate shown after slicing. 0 means no machine-time cost.
- **When to change it**: To get realistic cost estimates (electricity, depreciation).
- **Tradeoffs and interactions**: Only affects the displayed estimate, adds to filament cost. No effect on G-code.
- **Typical values**: 0 by default; hobby estimates are typically small fractions of a currency unit per hour (unverified).
- **Gotchas**: none known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_advanced

## `printer_structure` - Printer structure

- **Value type**: enum: `undefine` (Undefined), `corexy` (CoreXY), `i3` (I3), `hbot` (Hbot), `delta` (Delta). Develop mode (hidden unless developer mode).
- **What it does**: Describes the kinematics/arrangement of the printer; used by the slicer for Bambu-style logic (for example timing/arrangement decisions).
- **When to change it**: Rarely; only when authoring printer profiles.
- **Tradeoffs and interactions**: Metadata only for most users.
- **Typical values**: `undefine` for custom profiles; `corexy` for CoreXY machines.
- **Gotchas**: Only visible in Developer mode.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_advanced

## `bbl_use_printhost` - Use 3rd-party print host

- **Value type**: bool, advanced mode. Default false.
- **What it does**: Allows controlling a Bambu Lab printer through third-party print hosts (e.g. OctoPrint-style upload) instead of Bambu's cloud/LAN agent.
- **When to change it**: Only for Bambu Lab printers driven via a 3rd-party host.
- **Tradeoffs and interactions**: Overrides the native Bambu connection path for sending jobs.
- **Typical values**: Off, except such setups.
- **Gotchas**: Not available through the CLI (wiki).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_advanced, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `printer_agent` - Printer Agent

- **Value type**: string, advanced mode. Default empty.
- **What it does**: Selects the network agent implementation for printer communication. Bambu Lab defaults to `bbl`, other printers to `orca`.
- **When to change it**: Only when using a plugin-provided network agent.
- **Tradeoffs and interactions**: Plugin agents only receive print jobs when the experimental "Use printer agents instead of print hosts" option is enabled.
- **Typical values**: empty (default agent).
- **Gotchas**: See interaction above.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_advanced, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `thumbnails` - G-code thumbnails

- **Value type**: string, format "XxY/FORMAT, XxY/FORMAT, ..." (e.g. `160x120/PNG`), advanced mode.
- **What it does**: Sizes of preview images embedded in the .gcode (and .sl1/.sl1s). Empty means none.
- **When to change it**: When the printer screen or web UI (Mainsail/Fluidd/KlipperScreen) shows no or blurry previews.
- **Tradeoffs and interactions**: Larger/more thumbnails increase file size and slicing time slightly; the host must support the format. Klipper UIs typically need `klipper` flavor.
- **Typical values**: Mainsail docs suggest 32x32/PNG and 400x300/PNG; some KlipperScreen setups use 300x300/PNG (from search results only, pages not opened; unverified). Marlin/Prusa displays often want specific sizes such as 16x16/QOI or 220x124/PNG (unverified).
- **Gotchas**: Older Moonraker versions did not recognise OrcaSlicer thumbnails (GitHub issue 840, unverified); CLI-sliced files may have none.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_advanced

## `use_relative_e_distances` - Use relative E distances

- **Value type**: bool, advanced mode. Default true.
- **What it does**: Emits extrusion as relative (M83) rather than absolute (M82) E values, avoiding long absolute values and E resets.
- **When to change it**: Leave on; turn off only for extruders/firmware that misbehave in relative mode.
- **Tradeoffs and interactions**: Wipe tower requires relative mode; relative is recommended with "label objects".
- **Typical values**: On for Marlin, Klipper, all nozzles and materials.
- **Gotchas**: Disabling breaks the wipe tower.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_advanced

## `use_firmware_retraction` - Use firmware retraction

- **Value type**: bool, advanced mode.
- **What it does**: Emits G10/G11 instead of explicit E moves, so firmware handles retraction using its own configured length/speed.
- **When to change it**: To tune retraction at runtime in firmware (Klipper `[firmware_retraction]`, Marlin with FWRETRACT).
- **Tradeoffs and interactions**: Slicer retraction length/speed values are then ignored for the retract itself; firmware values apply. Klipper needs a `[firmware_retraction]` section, Marlin needs FWRETRACT enabled.
- **Typical values**: Off by default; Klipper users who want it set retract in printer.cfg (unverified).
- **Gotchas**: Marked experimental and only for recent Marlin per the tooltip; the Ellis guide page could not be opened (404).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_advanced

## `disable_m73` - Disable set remaining print time

- **Value type**: bool, advanced mode.
- **What it does**: Stops emission of M73 remaining-time/progress commands.
- **When to change it**: When the firmware errors on M73 or the display shows wrong times.
- **Tradeoffs and interactions**: Printer display loses remaining-time updates.
- **Typical values**: Off.
- **Gotchas**: Klipper ignores M73 unless a macro defines it (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_advanced

## `pellet_modded_printer` - Pellet Modded Printer

- **Value type**: bool, simple mode.
- **What it does**: Enables pellet-extruder mode: filament is replaced by pellets with a flow coefficient converted to an equivalent filament diameter.
- **When to change it**: Only on printers modified for pellets.
- **Tradeoffs and interactions**: Requires empirically measured pellet flow coefficient.
- **Typical values**: Off for filament printers.
- **Gotchas**: The coefficient must be measured; the wiki does not explain how.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_advanced

## `use_3mf` - Use 3MF instead of G-code

- **Value type**: bool, advanced mode. Default false.
- **What it does**: Sends the sliced file as `.gcode.3mf` instead of plain `.gcode` for printers that accept 3MF jobs.
- **When to change it**: Only for printers whose firmware takes 3MF jobs (Bambu-style).
- **Tradeoffs and interactions**: Larger file with metadata/thumbnails; useless on Marlin/Klipper.
- **Typical values**: Off except Bambu-like targets.
- **Gotchas**: Not covered by the wiki page.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
