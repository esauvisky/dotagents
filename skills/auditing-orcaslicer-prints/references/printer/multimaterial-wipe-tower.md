# printer > Multimaterial > Wipe tower

Settings type: printer. Settings page: Multimaterial > Wipe tower.

These printer-level settings choose which wipe tower generator Orca uses and how tool changes, ramming and purging are performed on it. Most are only meaningful for non-Bambu printers using the Type 2 tower (MMU/SEMM single-extruder setups and multi-toolhead machines such as Klipper toolchangers). On a single-material print none of them have any effect.

## `wipe_tower_type` - Wipe tower type

- **Value type**: enum. `type1` ("Type 1"), `type2` ("Type 2"). Default Type 2. Advanced mode. Selection is disabled for Bambu Lab and belt printers.
- **What it does**: Selects the wipe tower implementation. Type 1 is the Bambu Studio style tower, recommended for Bambu and Qidi printers with a filament cutter. Type 2 is the PrusaSlicer-derived tower with better compatibility for multi-tool and MMU printers (ramming, cooling tube moves, parking).
- **When to change it**: Use Type 1 on a Bambu/Qidi style machine with a cutter; Type 2 for MMU, toolchangers (Klipper), IDEX, or any custom multi-material printer.
- **Tradeoffs and interactions**: Type 2 unlocks `enable_filament_ramming`, cooling tube/parking/extra loading settings, and `purge_in_prime_tower`; these are greyed out otherwise. `tool_change_on_wipe_tower` and `wait_for_temp_on_wipe_tower` only apply to Type 2.
- **Typical values**: Type 2 for nearly everything non-Bambu (0.4/0.6 alike, any material, Marlin or Klipper). Type 1 for cutter-equipped printers.
- **Gotchas**: Not selectable on Bambu printers (forced) or belt printers. Wiki has no page text for this option.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/slic3r/GUI/Tab.cpp

## `purge_in_prime_tower` - Purge in prime tower

- **Value type**: bool. Default true. Advanced mode.
- **What it does**: Purges the remaining filament into the prime tower (tooltip: "Purge remaining filament into prime tower"). In source, the tower's purge handling for single-extruder multi-material only applies when this and `single_extruder_multi_material` are both on with Type 2.
- **When to change it**: Turn off if your firmware/macro already purges elsewhere (e.g. a purge bucket) and you do not want tower purging.
- **Tradeoffs and interactions**: Only editable when single extruder multi-material is on, wipe tower is Type 2 and the printer is non-Bambu. Orca force-sets it to false when single_extruder_multi_material is disabled. Disabling saves filament and time but risks color bleed if nothing else purges.
- **Typical values**: On for MMU-style single-extruder setups; irrelevant for multi-toolhead printers (unverified for toolchangers).
- **Gotchas**: Greyed out unless SEMM + Type 2 + non-Bambu.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/slic3r/GUI/Tab.cpp

## `enable_filament_ramming` - Enable filament ramming

- **Value type**: bool. Default true. Advanced mode.
- **What it does**: Enables the ramming sequence (fast extrusion pushes to shape the filament tip) before unloading, in the Type 2 tower. When on with SEMM, the tower also emits the cooling tube retraction/unload moves ("; Ramming start", "; Retract(unload)"). The ramming parameters come from the filament settings.
- **When to change it**: Disable for multi-toolhead printers that do not unload filament on a tool change (no ramming needed), or if ramming causes blobs/jams.
- **Tradeoffs and interactions**: Ramming reduces stringing/tip deformation and jams in MMU-style unloading but costs filament and time. Only available with Type 2 on non-Bambu printers. Interacts with cooling_tube_length / cooling_tube_retraction, and per-filament ramming settings. Ramming also forces the toolhead to travel to the tower before Tx.
- **Typical values**: On for MMU/SEMM; off for toolchangers/IDEX where each tool keeps its own filament (unverified).
- **Gotchas**: Tooltip is just a repeat of the label; the wiki carries no description.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/GCode/WipeTower2.cpp, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/slic3r/GUI/Tab.cpp

## `tool_change_on_wipe_tower` - Tool change on wipe tower

- **Value type**: bool. Default false. Advanced mode.
- **What it does**: Forces the toolhead to travel to the wipe tower before the tool change command (Tx) is issued. By default on multi-toolhead machines Orca skips that travel because the firmware handles the head swap, so Tx may be issued above the printed part. Source: it is OR-ed into the "should travel to tower" condition in GCode.cpp.
- **When to change it**: Enable on toolchangers where the tool pickup/dock sequence dripping or collision above the model is a problem, so the swap happens over the tower.
- **Tradeoffs and interactions**: Adds travel per tool change (slower) but keeps ooze and pickup motion away from the model. Only relevant to multi-extruder printers with Type 2 tower.
- **Typical values**: Off by default; on for toolchangers where the tool change macro moves are unsafe over the part (e.g. Klipper toolchangers, unverified).
- **Gotchas**: No effect on single-extruder or Type 1.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/GCode.cpp

## `wait_for_temp_on_wipe_tower` - Wait for temperature on wipe tower

- **Value type**: bool. Default false. Advanced mode.
- **What it does**: Picks up the new tool without waiting for it to reach temperature, travels to the tower, and waits for temperature there just before purging. The incoming tool's temperature is raised ahead of the change so heat-up overlaps the swap and travel. When off, the temperature wait is issued right after Tx.
- **When to change it**: Enable on toolchangers with standby temps to reduce idle time and keep heat-up ooze on the tower, not the model.
- **Tradeoffs and interactions**: Requires that the firmware or tool change macro does not itself wait for temperature (otherwise the wait happens early and the benefit is lost). Off for single-extruder multi-material. Type 2 and multi-extruder only.
- **Typical values**: Off by default; on for Klipper toolchangers whose macros do not block on M109/TEMPERATURE_WAIT (unverified).
- **Gotchas**: The macro must not wait on temperature, or the option is pointless/conflicting.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/GCode.cpp
