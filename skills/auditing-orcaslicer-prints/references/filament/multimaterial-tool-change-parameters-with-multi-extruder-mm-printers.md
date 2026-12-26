# filament > Multimaterial > Tool change parameters with multi extruder MM printers

Settings type: filament. Settings page: Multimaterial > Tool change parameters with multi extruder MM printers.

These per-filament settings apply only to multi-tool printers (toolchangers, IDEX, Snapmaker U1 style), i.e. when "Single Extruder Multimaterial" is unchecked in Printer Settings. The enable flag turns on a short, fast extrusion ("ramming") on the wipe tower just before a tool change; the volume and flow settings size and pace that extrusion. All three are only used when the wipe tower is enabled, and the volume and flow do nothing unless the flag is on.

## `filament_multitool_ramming` - Enable ramming for multi-tool setups

- **Value type**: bools (per filament), checkbox. Default false in source. Advanced mode.
- **What it does**: When checked, a small amount of filament is rapidly extruded on the wipe tower just before the tool change. Only used when the wipe tower is enabled and the printer is multi-tool (not SEMM). Per a PR description the unload routine rams when (SEMM and enable_filament_ramming) or filament_multitool_ramming, so this flag can trigger ramming independent of the SEMM ramming checkbox.
- **When to change it**: Enable on toolchanger/IDEX printers when a freshly selected tool oozes or has pressure loss and you want a pressure-relieving extrusion on the tower before parking. Leave off otherwise.
- **Tradeoffs and interactions**: More purge and wipe tower material and time per change. Needs the wipe tower on. Depends on `filament_multitool_ramming_volume` and `filament_multitool_ramming_flow`.
- **Typical values**: Off for most setups. Not material-specific in documentation; no firmware guidance found (unverified).
- **Gotchas**: Issue #18067 (known from a search snippet only, unverified) reports that on Snapmaker U1 the type 2 wipe tower ramming resets firmware-managed pressure advance to zero. Label says "multi-tool" but has no effect on single-extruder MMU/AMS printers.
- **Sources**: https://www.orcaslicer.com/wiki/material_settings/multimaterial/material_multimaterial ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_multitool_ramming_volume` - Multi-tool ramming volume

- **Value type**: floats (per filament), mm³, min 0. Default 10 in source. Advanced mode.
- **What it does**: Volume of filament extruded in the ramming step before the tool change. 0 means no ramming volume.
- **When to change it**: Increase if the tool still oozes or lacks pressure relief after the change; decrease if the tower grows too big or wastes filament.
- **Tradeoffs and interactions**: Larger volume means more waste and taller/bigger tower time. Only effective when `filament_multitool_ramming` is on and the wipe tower is enabled. Time of the ramming is roughly volume divided by `filament_multitool_ramming_flow`.
- **Typical values**: Default 10 mm³ (about 4 mm of 1.75 mm filament). No documented per-nozzle or material guidance (unverified); scale up for 0.6 mm nozzles and soft materials such as TPU only by testing.
- **Gotchas**: none known.
- **Sources**: https://www.orcaslicer.com/wiki/material_settings/multimaterial/material_multimaterial ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_multitool_ramming_flow` - Multi-tool ramming flow

- **Value type**: floats (per filament), mm³/s, min 0. Default 10 in source. Advanced mode.
- **What it does**: Volumetric flow rate used for the ramming extrusion before the tool change.
- **When to change it**: Lower it if the hotend cannot melt that fast (under-extrusion clicks, grinding) or for TPU and high-viscosity filament; raise only for high-flow hotends.
- **Tradeoffs and interactions**: Should not exceed the filament's max volumetric speed in practice (unverified). Higher flow shortens the ramming time but risks skipping. Only effective when `filament_multitool_ramming` is on.
- **Typical values**: Default 10 mm³/s. PLA/PETG on standard 0.4 mm hotends often limit near 10-15 mm³/s; TPU much lower (about 3-5, unverified). Klipper vs Marlin: no difference documented.
- **Gotchas**: A flow of 0 would make the ramming time undefined; avoid it (unverified).
- **Sources**: https://www.orcaslicer.com/wiki/material_settings/multimaterial/material_multimaterial ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
