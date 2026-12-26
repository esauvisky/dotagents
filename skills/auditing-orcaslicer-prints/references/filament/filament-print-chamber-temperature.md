# filament > Filament > Print chamber temperature

Settings type: filament. Settings page: Filament > Print chamber temperature.

This group sets the chamber temperature a filament wants, whether OrcaSlicer should emit chamber heater commands (M191/M141) for it, and a lower "start printing" threshold exposed only as a G-code variable. The printer-side option "Support control chamber temperature" (Printer > Basic information > Accessory) must be on for the M191/M141 emission to happen. The target value is also exposed as a G-code variable so print start macros can do their own heat soak.

## `chamber_temperature` - Chamber temperature

- **Value type**: ints (one per filament), unit ℃, range 0 to 1500, simple mode.
- **What it does**: Target chamber temperature for this filament. 0 means disabled (no chamber target). When non-zero it also defines the G-code variable `chamber_temperature` (per filament; `overall_chamber_temperature` is the maximum across used filaments), usable as `PRINT_START CHAMBER_TEMP=[chamber_temperature]` or `M191 S{chamber_temperature[0]}`. M191 is only auto-emitted if "Activate temperature control" is also on.
- **When to change it**: Set to roughly 40-60 for ABS/ASA/PC/PA on enclosed printers if warping or weak interlayer adhesion occurs. Keep at 0 for PLA, PETG, TPU, PVA.
- **Tradeoffs and interactions**: Higher chamber temperature reduces warping and may improve layer bonding, but reduces ABS/ASA air filtration efficiency and can soften filament at the heat break and clog the extruder for low-temperature materials. Works together with `activate_chamber_temp_control` (emits M191) and `chamber_minimal_temperature`.
- **Typical values**: PLA/PETG/TPU: 0 (same for 0.4 and 0.6 nozzles). ABS/ASA: 40-60. PC/PA/PA-CF: 50-65. Klipper users often consume it in a PRINT_START macro; Marlin/Prusa-style firmware needs M141/M191 support. Exact numbers by material are from general community practice (unverified).
- **Gotchas**: If the printer has no active heater, a macro must handle heat soak or the value does nothing. If both the printer and filament options are on, OrcaSlicer injects its own M191/M141 which can clash with custom chamber macros; check the sliced G-code.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/material_temperatures ; https://orcaslicer-docs.vercel.app/docs/chamber-temperature

## `activate_chamber_temp_control` - Activate temperature control

- **Value type**: bools (one per filament), on/off.
- **What it does**: When on, OrcaSlicer emits M191 (set chamber temperature and wait) before `machine_start_gcode`, and M141 at print end to turn the chamber heater off. If the printer has an auxiliary fan, it is turned on while heating to circulate air. Requires firmware support for M191/M141, natively or via macros, and "Support control chamber temperature" enabled in printer settings.
- **When to change it**: Enable only when an active chamber heater exists (e.g. Qidi, Voron with heater, Bambu X1/H2 class with M191 support) and the filament has a non-zero chamber target. Leave off for passive enclosures; use the `chamber_temperature` variable in a start macro instead.
- **Tradeoffs and interactions**: Adds waiting time before the print. Depends on `chamber_temperature` being non-zero and on the printer option. Does not govern `chamber_minimal_temperature`.
- **Typical values**: Off for PLA/PETG/TPU. On for ABS/ASA/PC/PA only with an active heater. Same for any nozzle size. Klipper needs M141/M191 macros (the docs provide reference macros using TEMPERATURE_WAIT with a plus or minus 1 degree window); Marlin supports them natively on capable boards.
- **Gotchas**: Duplicate M191/M141 if your custom start G-code also handles the chamber. An unknown M191 on firmware without it will error.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/material_temperatures ; https://orcaslicer-docs.vercel.app/docs/chamber-temperature

## `chamber_minimal_temperature` - Chamber minimal temperature

- **Value type**: ints (one per filament), unit ℃, range 0 to 1500, simple mode.
- **What it does**: Chamber temperature at which printing may start while heating continues toward the target. Only sets the G-code variable `chamber_minimal_temperature` (e.g. `PRINT_START CHAMBER_MIN_TEMP=[chamber_minimal_temperature]`); it emits no M141/M191 itself. Should not exceed the target. 0 means unused.
- **When to change it**: When you want to begin printing before the chamber reaches full target, e.g. target 60, minimal 50, to save heat-soak time.
- **Tradeoffs and interactions**: Shorter wait versus a cooler chamber for the first layers (more warp risk early). Must be less than or equal to `chamber_temperature`. Needs your macro or start G-code to use it. A community guide suggests `M191 S{overall_chamber_temperature} R{chamber_minimal_temperature[initial_extruder]}` on firmware supporting an R release temperature (single third-party source, unverified).
- **Typical values**: 0 for PLA/PETG/TPU. ABS/ASA: about 10 degrees under the target (unverified). Same for 0.4 and 0.6 nozzles.
- **Gotchas**: Does nothing by itself. The official wiki lists the variable but does not describe it; behaviour here comes from the settings tooltip.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/material_temperatures (unverified beyond the tooltip)
