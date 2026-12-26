# printer > Multimaterial > Single extruder multi-material setup

Settings type: printer. Settings page: Multimaterial > Single extruder multi-material setup.

This group tells OrcaSlicer whether the printer feeds several filaments through one nozzle (MMU, AMS, ERCF, Box Turtle, manual swaps), how tool changes are emitted, and which bed temperature is used when the filaments in a plate disagree. The first two switches decide how multi-filament prints are sequenced (wipe tower, change-filament G-code, T commands); the third only resolves bed temperature conflicts between filaments.

## `single_extruder_multi_material` - Single Extruder Multi Material

- **Value type**: bool. Default true in PrintConfig.cpp. Advanced mode.
- **What it does**: Declares that all filaments are printed through one nozzle. Source tooltip: "Use single nozzle to print multi filament." When on, filament changes go through the change-filament G-code and purge/wipe tower logic and the SEMM parameters (cooling tube, parking position, extra loading distance, high extruder current) apply. When off, extruders are treated as separate tools (multi-tool / IDEX style) and the per-extruder settings are shown.
- **When to change it**: Turn off for toolchangers or multi-extruder printers with one nozzle per filament. Keep on for AMS, MMU, ERCF, Box Turtle or any single-hotend multi-filament setup. Single-filament printers are unaffected in practice.
- **Tradeoffs and interactions**: On enables the wipe tower and flush/purge volumes (waste of filament and time); off removes shared-nozzle purge needs but requires real extra extruders. Interacts with `manual_filament_change`, wipe tower settings and the SEMM parameters on the same page.
- **Typical values**: true for MMU/AMS/ERCF style systems on any nozzle size (0.4/0.6), any material, Marlin or Klipper. false for multi-tool Klipper machines (e.g. toolchangers) with multiple extruders.
- **Gotchas**: Changing it alters which printer settings are visible, so values on the multi-extruder pages may reset or differ. Docs on the wiki do not describe it explicitly. Exact UI side effects (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://github.com/SoftFever/OrcaSlicer/wiki/printer_multimaterial_semm_parameters
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: On in the Prusa MK3S profiles even without an MMU; with two filament slots, a layer color change becomes a T1 tool change (see change_filament_gcode).

## `manual_filament_change` - Manual Filament Change

- **Value type**: bool. Default false. Advanced mode.
- **What it does**: Source tooltip: omits the custom Change filament G-code only at the beginning of the print; the tool change command (e.g. T0) is skipped throughout the entire print. Intended for manual multi-material printing where M600 or PAUSE triggers the human to swap filament.
- **When to change it**: Enable on a single-filament printer with no MMU when you want multi-color prints by pausing at layer changes (color changes in the preview) and swapping by hand, so the slicer does not emit T1, T2... that firmware would reject or misinterpret.
- **Tradeoffs and interactions**: On: no T commands and no automatic change G-code, so you must supply M600/PAUSE through custom G-code at layer or via color-change markers. Off: normal tool change sequence. Depends on `single_extruder_multi_material` being on to represent several filaments on one nozzle. Wipe tower purging still conceptually applies (unverified).
- **Typical values**: false for any automated system (AMS, MMU, ERCF). true for hand-swapped multi-color on Marlin/Klipper printers; Klipper needs a PAUSE macro or M600 mapped.
- **Gotchas**: Leaving it on with an automatic system means no filament swaps ever happen. Wording "only at the beginning" is confusing relative to the next sentence; the code tooltip is the reference. Exact behavior of the start-of-print change (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `bed_temperature_formula` - Bed temperature type

- **Value type**: enum. Allowed: `by_first_filament` ("By First filament"), `by_highest_temp` ("By Highest Temp"). Default by_highest_temp. Advanced mode.
- **What it does**: Chooses how the bed temperature is derived when a plate uses several filaments with different bed temperatures: from the first filament, or from the highest bed temperature among the filaments actually printed.
- **When to change it**: Use by_highest_temp (default) when mixing e.g. PLA with PETG so the hotter requirement is met and adhesion works. Use by_first_filament when the first layer's material needs a lower bed than later ones (e.g. a PLA first layer with a high-temp support), or you want to avoid heating beyond the first material's limits.
- **Tradeoffs and interactions**: Highest temp protects adhesion of the hotter material but can soften or warp the lower-temp material (PLA on a 80 C bed causes elephant foot/creep). First filament protects the first material but later filaments may adhere or warp poorly. Reads the per-filament bed temperature settings from filament presets.
- **Typical values**: by_highest_temp is the default for all nozzles and firmware; by_first_filament for mixed PLA/PETG when PLA goes first and sticking is fine.
- **Gotchas**: Only relevant with more than one filament on the plate. Bed temperature is set once at start, not changed per filament (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
