# filament > Multimaterial > Small groups (Prime volume, Multi Filament)

Settings type: filament. Settings page: Multimaterial > Prime volume and Multimaterial > Multi Filament.

The Prime volume group sets, per filament, how much material the prime/wipe tower purges to prime the nozzle after a filament change or (on multi-nozzle printers) a hotend change. The Multi Filament group sets a longer retraction used when switching between physical extruders. Both only matter for multi-material or multi-extruder prints; single-filament prints ignore them.

## `filament_prime_volume` - Filament change

- **Value type**: floats (one per filament), mm³, minimum 1. Metadata mode: simple.
- **What it does**: Volume of material the tower extrudes to prime the extruder after a filament change, excluding a hotend change. Since OrcaSlicer 2.5.2 it is the per-filament source of truth for the Type 1 prime tower (Bambu-style); the process-level Prime volume is only a fallback for filaments without a value and is greyed out on that tower. The Type 2 tower uses the process-level fixed volume instead.
- **When to change it**: Prime tower uses too much filament and the prime is more than the nozzle needs (lower it); or the first extrusion after a change is under-extruded or contaminated with old color (raise it). Release notes example: H2D, two filaments, 30 to 10 mm³ cut tower use from 3.26 m to 1.95 m.
- **Tradeoffs and interactions**: Lower saves filament and time but risks weak first lines after a swap; higher is safer but wasteful. Interacts with flushing volumes/purge, "Minimal purge on wipe tower" (reported on a Snapmaker fork to act as a floor, unconfirmed for upstream), and the prime tower type. The metadata value in the project is 45 (the process-level default per the wiki is 45 mm³).
- **Typical values**: Profile defaults around 30 to 45 mm³ for 0.4 mm nozzles; 0.6 mm nozzles generally need more because of higher flow volume (unverified). Material specific: PETG and TPU usually need more than PLA (unverified). Same logic for Marlin and Klipper.
- **Gotchas**: Before 2.5.2 the process-level prime volume had no effect on Bambu printers (Type 1 tower). The wiki page for material multimaterial does not document this setting yet.
- **Sources**: https://planet3dp.com/orcaslicer-2-5-2/ ; https://www.orcaslicer.com/wiki/material_settings/multimaterial/material_multimaterial ; https://www.orcaslicer.com/wiki/print_settings/multimaterial/multimaterial_settings_prime_tower (search result only, not opened)

## `filament_prime_volume_nc` - Hotend change

- **Value type**: floats (one per filament), mm³, minimum 1. Metadata mode: simple.
- **What it does**: Volume the tower purges to prime the extruder after a hotend (nozzle) change, as opposed to a plain filament change. Appears only on printers whose extruder holds more than one nozzle (for example Bambu H2C).
- **When to change it**: Multi-nozzle printer where the freshly swapped nozzle starts under-extruded (raise) or the tower wastes filament on hotend changes (lower).
- **Tradeoffs and interactions**: Same as Filament change; a swapped nozzle is cold-filled differently, so it typically needs at least as much as a filament change. Ignored on single-nozzle printers.
- **Typical values**: Project value 60 mm³. No published per-material guidance found (unverified).
- **Gotchas**: Hidden on printers without multi-nozzle extruders; new in 2.5.2.
- **Sources**: https://planet3dp.com/orcaslicer-2-5-2/

## `long_retractions_when_ec` - Long retraction when extruder change

- **Value type**: bools (one per extruder), advanced mode. CLI: `--long-retractions-when-ec=1`.
- **What it does**: Enables a longer retraction when switching away from this extruder, using the distance in `retraction_distances_when_ec`. Applies only to printers with several physical extruders (IDEX, toolchangers, multi-extruder Snapmaker/Prusa XL style).
- **When to change it**: Idle extruder oozes or its hot filament creeps/clogs while parked; pulling filament further back during the swap prevents it.
- **Tradeoffs and interactions**: Longer retract reduces ooze but needs a longer re-prime; depends on `retraction_distances_when_ec`. Project value 0 (off), so the normal retraction length is used.
- **Typical values**: Off for most single-extruder setups. When on, 10 to 17 mm used in reports for toolchangers (reporter in issue 7017 used 17).
- **Gotchas**: Issue 7017: on a first-layer tool change the incoming extruder deretracts only the standard distance, not the long one, so a filament pulled back long beforehand starts short of the melt zone. Closed as not planned; workaround is a custom start G-code prime. Another report: extra-extruder values of a user preset can reset on restart (issue 16535, from search result, not opened).
- **Sources**: https://www.orcaslicer.com/wiki/material_settings/multimaterial/material_multimaterial ; https://github.com/OrcaSlicer/OrcaSlicer/issues/7017

## `retraction_distances_when_ec` - Retraction distance when extruder change

- **Value type**: floats (one per extruder), mm, range 0 to 10, advanced mode.
- **What it does**: Retraction length used on an extruder change when `long_retractions_when_ec` is enabled. 0 means no extra retraction.
- **When to change it**: Tune together with the long retraction flag when the parked extruder drips or the swapped-in extruder starts dry.
- **Tradeoffs and interactions**: Only takes effect when `long_retractions_when_ec` is on. Larger values lengthen re-prime time and can grind filament if unretraction is not matched. Project value 10 mm (the maximum).
- **Typical values**: Direct drive 0.4 mm nozzle: a few mm up to the 10 mm maximum for toolchanger setups (unverified). The UI caps at 10 even though reports mention 17 (issue 7017, likely from a differently limited field).
- **Gotchas**: Same first-layer bug as above; the wiki gives no default.
- **Sources**: https://www.orcaslicer.com/wiki/material_settings/multimaterial/material_multimaterial ; https://github.com/OrcaSlicer/OrcaSlicer/issues/7017
