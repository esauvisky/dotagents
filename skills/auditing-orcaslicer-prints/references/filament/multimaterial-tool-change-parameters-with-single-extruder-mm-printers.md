# filament > Multimaterial > Tool change parameters with single extruder MM printers

Settings type: filament. Settings page: Multimaterial > Tool change parameters with single extruder MM printers.

These per-filament values drive the unload/load sequence of single-extruder multi-material (SEMM) machines that use cooling tubes (Prusa MMU, Palette-style, ERCF/3DChameleon-style units with a custom toolchange G-code). The slicer builds the sequence on the wipe tower: ramming, cooling moves (optionally with stamping), unloading, delay, then loading. They only take effect when the printer is configured as single-extruder multimaterial and a wipe tower/toolchange G-code consumes them. Single-material printers and Bambu AMS flows ignore them (unverified for AMS; Bambu uses its own flushing logic). All are per-filament vectors, indexed by extruder/filament in G-code placeholders such as `filament_loading_speed_start[previous_extruder]`.

## `filament_loading_speed` - Loading speed

- **Value type**: floats, mm/s, min 0, advanced mode. Source default 28.
- **What it does**: Speed used for loading the filament on the wipe tower, after the initial slow start phase. Exposed to toolchange G-code and used by MMU-style firmware flows; 0 means no defined speed (the value is meaningless unless the G-code uses it).
- **When to change it**: Load phase grinds, slips or tangles; or loading is needlessly slow on a reliable feeder.
- **Tradeoffs and interactions**: Faster shortens toolchange time; too fast causes extruder skipping or buckling. Pairs with `filament_loading_speed_start`. Only used if the machine's toolchange G-code or firmware reads it.
- **Typical values**: 28 mm/s default for PLA/PETG/ASA on 0.4 and 0.6; lower (10-20) for TPU/flexibles (unverified). Same for Marlin/Prusa; on Klipper only matters if your macro references the variable.
- **Gotchas**: Custom Klipper toolchange macros often ignore it. Source: tooltip in PrintConfig.cpp.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_loading_speed_start` - Loading speed at the start

- **Value type**: floats, mm/s, min 0, advanced mode. Source default 3.
- **What it does**: Speed at the very beginning of the load phase, when the filament tip is entering the nozzle path, then ramping to `filament_loading_speed`.
- **When to change it**: Tip jams at the start of loading; lower it. Raise for faster swaps if reliable.
- **Tradeoffs and interactions**: Slower start is gentler on deformed tips. Some third-party setups reuse this variable in G-code (3DChameleon Klipper docs use it as a move count for QUICK_TIP_SHAPING), so zeroing it can break such macros.
- **Typical values**: 3 mm/s default for most materials; same for 0.4/0.6.
- **Gotchas**: If you zero all toolchange parameters for a non-Prusa multi-material unit, check macros that consume this variable (per the 3DChameleon docs).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://3dcoded.github.io/3dchameleon-klipper/initialsetup/slicersetup/

## `filament_unloading_speed` - Unloading speed

- **Value type**: floats, mm/s, min 0, advanced mode. Source default 90.
- **What it does**: Speed used for unloading filament on the wipe tower. Does not affect the initial part of unloading just after ramming (that is `filament_unloading_speed_start`).
- **When to change it**: Filament snaps, strings or leaves blobs when withdrawn; slow it down. Flexible filaments need much slower.
- **Tradeoffs and interactions**: Faster means quicker toolchanges but more stringing/tip deformation. Works with ramming and cooling moves.
- **Typical values**: 90 mm/s default for PLA/PETG/ASA; lower for TPU (unverified).
- **Gotchas**: Only applies to the middle/late unload phase, not the first tip pull.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_unloading_speed_start` - Unloading speed at the start

- **Value type**: floats, mm/s, min 0, advanced mode. Source default 100.
- **What it does**: Speed for pulling the filament tip immediately after ramming, before the main unload speed.
- **When to change it**: Tip forms a long string or blob on unload (reduce or tune with ramming); slow for sticky materials.
- **Tradeoffs and interactions**: The quick pull after ramming shapes the tip; tune together with ramming parameters and cooling moves.
- **Typical values**: 100 mm/s default; PETG often needs tuning because it strings (unverified).
- **Gotchas**: A forum guide notes this value controls the tip pull following ramming; changes interact with ramming time.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_toolchange_delay` - Delay after unloading

- **Value type**: floats, seconds, min 0, advanced mode. Source default 0.
- **What it does**: Waits this long after the filament is unloaded. 0 = no wait.
- **When to change it**: Flexible filaments that need time to shrink back to original diameter before the next tool change/reinsertion.
- **Tradeoffs and interactions**: Adds directly to every toolchange time and may cause oozing while the nozzle waits.
- **Typical values**: 0 for rigid materials; a few seconds for TPU (unverified).
- **Gotchas**: none known.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_cooling_moves` - Number of cooling moves

- **Value type**: ints, min 0, max 20, advanced mode. Source default 4.
- **What it does**: The filament is cooled by moving it back and forth in the cooling tube of the hotend; this is the count of such moves. 0 disables the cooling phase.
- **When to change it**: Tip is still soft/blobby after unloading (increase), or toolchange takes too long (decrease).
- **Tradeoffs and interactions**: More moves = cooler tip, longer toolchange. Speeds interpolate between `filament_cooling_initial_speed` and `filament_cooling_final_speed`. Stamping happens between moves.
- **Typical values**: 4 default (Prusa MMU style); more for high-temp ASA/ABS/PETG (unverified).
- **Gotchas**: Only meaningful for hotends with a cooling tube; for Klipper multi-material units the numbers are often zeroed (per 3DChameleon docs).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://3dcoded.github.io/3dchameleon-klipper/initialsetup/slicersetup/

## `filament_stamping_loading_speed` - Stamping loading speed

- **Value type**: floats, no unit shown (mm/s), min 0, advanced mode. Source default 0.
- **What it does**: Speed used for the stamping moves. Stamping is only active when `filament_stamping_distance` is non-zero.
- **When to change it**: When enabling stamping to reshape the tip.
- **Tradeoffs and interactions**: Ignored if stamping distance is 0. PrusaSlicer 2.7.3-alpha1 notes say stamping (ported from OrcaSlicer) works better after very rapid ramming.
- **Typical values**: 0 (off) default; no verified recommended values.
- **Gotchas**: Label has no unit. Both stamping settings must be set together.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://github.com/prusa3d/PrusaSlicer/releases/tag/version_2.7.3-alpha1

## `filament_stamping_distance` - Stamping distance measured from the center of the cooling tube

- **Value type**: floats, mm, min 0, advanced mode. Source default 0.
- **What it does**: If non-zero, filament is pushed toward the nozzle between individual cooling moves ("stamping") by this distance before retracting again, to flatten the tip. 0 disables stamping.
- **When to change it**: Tips form thin strings or uneven blobs causing jams on reload.
- **Tradeoffs and interactions**: Adds time; distance must not exceed what the hotend geometry allows or it pushes filament into the melt zone. Needs `filament_stamping_loading_speed` and cooling moves > 0.
- **Typical values**: 0 default; no verified recommended values.
- **Gotchas**: Measured from the center of the cooling tube, not the nozzle.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://github.com/prusa3d/PrusaSlicer/releases/tag/version_2.7.3-alpha1

## `filament_cooling_initial_speed` - Speed of the first cooling move

- **Value type**: floats, mm/s, min 0, advanced mode. Source default 2.2.
- **What it does**: Cooling moves accelerate gradually starting at this speed.
- **When to change it**: Tuning tip temperature/shape together with cooling moves.
- **Tradeoffs and interactions**: Lower = more cooling per move; slower toolchange. Interpolates to `filament_cooling_final_speed` across `filament_cooling_moves`.
- **Typical values**: 2.2 default; unverified for others.
- **Gotchas**: Irrelevant when cooling moves = 0.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_cooling_final_speed` - Speed of the last cooling move

- **Value type**: floats, mm/s, min 0, advanced mode. Source default 3.4.
- **What it does**: Cooling moves accelerate toward this speed by the last move.
- **When to change it**: Same as initial speed; raise to shorten toolchange.
- **Tradeoffs and interactions**: See `filament_cooling_initial_speed`.
- **Typical values**: 3.4 default; unverified for others.
- **Gotchas**: Irrelevant when cooling moves = 0.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_ramming_parameters` - Ramming parameters

- **Value type**: strings; edited only through the Ramming dialog (not hand-edited). Default `"120 100 6.6 6.8 7.2 7.6 7.9 8.2 8.7 9.4 9.9 10.0| 0.05 6.6 0.45 6.8 0.95 7.8 1.45 8.3 1.95 9.7 2.45 10 2.95 7.6 3.45 7.6 3.95 7.6 4.45 7.6 4.95 7.6"`.
- **What it does**: Encodes the ramming profile: first the total ramming time and related fields (120 100 are the leading numbers) and a flow-rate list (mm^3/s) per time step, then time/flow point pairs of the editable curve. Ramming rapidly extrudes filament into the wipe tower before unloading to shape the tip.
- **When to change it**: Tip shape problems at unload; or zero the total ramming time (via the dialog) for machines that do not need ramming, as the 3DChameleon Klipper docs advise.
- **Tradeoffs and interactions**: More ramming wastes filament and time but improves tips; interacts with unloading speed at start and cooling moves.
- **Typical values**: Default above is Prusa-derived; material-specific profiles ship in Prusa profiles (unverified).
- **Gotchas**: Do not edit the string manually; field meanings beyond the dialog are inferred (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://3dcoded.github.io/3dchameleon-klipper/initialsetup/slicersetup/
