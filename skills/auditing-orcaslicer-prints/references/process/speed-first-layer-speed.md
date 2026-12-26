# process > Speed > First layer speed

Settings type: process. Settings page: Speed > First layer speed.

These settings control how fast the first layer is printed and how quickly speed ramps up to normal. The first layer has separate speeds for walls/brim and for everything else (infill, gap fill, support), plus its own travel speed. Optional volumetric-flow limits (mm³/s or % of the filament's max volumetric speed) cap the speed on top of the mm/s values. The effective speed is the lowest of the mm/s value and the volumetric limits. `slow_down_layers` extends the slow behaviour over several layers.

## `initial_layer_speed` - First layer

- **Value type**: floats (nullable, per-extruder), mm/s, min 1, advanced mode. Source default 30.
- **What it does**: Speed for the walls and brim of the first layer. The result is capped by the filament's "Max volumetric speed" and, on outer walls, "Max external volumetric speed".
- **When to change it**: Lower it (15-25) if the first layer has poor adhesion, elephant-foot-free squish is inconsistent, or brim lifts. Raise it only on a well-tuned bed to save time.
- **Tradeoffs and interactions**: Slower gives better adhesion and a more even line; costs time. Interacts with `initial_layer_volumetric_flow` (cap), `slow_down_layers` (ramp from this speed to normal), and filament max volumetric speed.
- **Typical values**: 0.4 mm nozzle: 20-30 mm/s for PLA/PETG/ASA; 0.6 mm: 20-30 (flow cap becomes relevant); TPU: 10-20. Klipper and Marlin the same; Klipper machines with input shaping can go higher.
- **Gotchas**: Label "First layer" is shared across several groups; do not confuse with the volumetric one. Per-extruder list with nullable entries. (unverified: wiki says default behaviour with volumetric speed enabled uses 25%)
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_initial_layer_speed, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `initial_layer_infill_speed` - First layer infill

- **Value type**: floats (nullable), mm/s, min 1, advanced. Source default 60.
- **What it does**: Speed for all first-layer extrusions except walls and brim: solid infill, gap fill, support. Capped by filament "Max volumetric speed".
- **When to change it**: Lower if the large solid first-layer area shows ridges, warping or poor adhesion; raise to speed large first layers on well-leveled beds.
- **Tradeoffs and interactions**: Wiki notes too-fast values can raise warping risk, reduce layer uniformity, cause adhesion failures. Interacts with `initial_layer_infill_volumetric_flow`, `slow_down_layers`, and first-layer line width/height.
- **Typical values**: 0.4 mm: 30-60 mm/s PLA/PETG; ABS/ASA 30-50; TPU 15-25. 0.6 mm: usually limited by flow, 40-60. Klipper may go higher with good flow.
- **Gotchas**: Applies to support on the first layer too. The source default (60) is much higher than the walls (30), so a large solid first layer is where most flow-limited under-extrusion shows. (unverified)
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_initial_layer_speed, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `initial_layer_volumetric_flow` - First layer volumetric speed

- **Value type**: floats or percents (nullable), mm³/s or %, min 0.1, advanced. Source default 25%.
- **What it does**: Volumetric flow limit for first-layer walls/brim when volumetric speeds are enabled. A percentage is relative to the filament's "Max volumetric speed". Result also limited by max volumetric speed and, on outer walls, max external volumetric speed.
- **When to change it**: When first-layer walls are fast enough in mm/s to overextrude/underextrude on thick first-layer lines (0.6+ nozzle, tall first layer height), or to deliberately cap flow on a weak hotend.
- **Tradeoffs and interactions**: Acts as a ceiling; whichever of mm/s and flow limit is lower wins. Depends on filament max volumetric speed (a % of 0 or unset is meaningless). Wide, tall first layers raise mm/s-equivalent flow.
- **Typical values**: 25% default. In absolute terms: PLA 2-4 mm³/s, PETG 2-3, ASA/ABS 2-4, TPU 1-2 for first layer. (unverified)
- **Gotchas**: Easily mistaken for the mm/s speed; the label is the same ("First layer") on a different page. Percent is of filament setting, so changing the filament changes the result.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_initial_layer_speed

## `initial_layer_infill_volumetric_flow` - First layer infill volumetric speed

- **Value type**: floats or percents (nullable), mm³/s or %, min 0.1, advanced. Source default 50%.
- **What it does**: Same as the walls variant but for first-layer infill, gap fill and support. Percent is of filament "Max volumetric speed"; result limited by that max.
- **When to change it**: Lower if large first-layer solid areas under-extrude or show gaps at the set mm/s; raise for fast large first layers on high-flow hotends.
- **Tradeoffs and interactions**: Ceiling over `initial_layer_infill_speed`. Depends on filament max volumetric speed.
- **Typical values**: 50% default; effective 4-8 mm³/s for PLA on standard hotends, 3-6 for PETG, 2-3 for TPU. (unverified)
- **Gotchas**: With a project value like 50% and a high mm/s, the flow cap is what actually determines speed on thick lines (0.6 mm nozzles).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_initial_layer_speed

## `initial_layer_travel_speed` - First layer travel speed

- **Value type**: floats or percents (nullable), mm/s or %, min 1, advanced. Percent is relative to `travel_speed`. Source default 100%.
- **What it does**: Speed of non-printing moves on the first layer. Does not affect extrusion quality directly.
- **When to change it**: Lower to reduce vibration, nozzle dragging/knocking over lifted first-layer lines, or if the printer loses steps on fast travel; otherwise leave at 100%.
- **Tradeoffs and interactions**: Slower travel increases time and stringing/ooze time; faster risks knocking up unadhered lines. Tied to `travel_speed` via percentage.
- **Typical values**: 100% (about 150-300 mm/s on Klipper, 120-200 on Marlin/Prusa); 50-60% for flimsy first layers or bad bed adhesion.
- **Gotchas**: Percent base is `travel_speed`, not the first-layer print speed.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_initial_layer_speed, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `slow_down_layers` - Number of slow layers

- **Value type**: int, layers, min 0, advanced. Source default 0.
- **What it does**: The first few layers print slower than normal; speed rises linearly over this many layers from the first-layer speed to the normal speed. 0 means no ramp (only the first layer uses first-layer speeds, then jumps to normal speed).
- **When to change it**: Raise (2-5) for prints with small contact area, tall thin parts, warp-prone materials (ABS/ASA), or to smooth the transition from a slow first layer to fast layers.
- **Tradeoffs and interactions**: More layers means more time; fewer risks adhesion failure from an abrupt speed jump. Interacts with all first-layer speed settings and with fan ramp (`close_fan_the_first_x_layers`, `full_fan_speed_layer`) and first-layer temperature.
- **Typical values**: 0-1 for PLA on good beds; 2-4 for ABS/ASA, PETG on small footprints; 3-5 for TPU.
- **Gotchas**: Value 0 versus 1 behaviour: the description only says gradual ramp; the exact ramp endpoints were not confirmed in the source read. (unverified)
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_initial_layer_speed, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: 2 ramps speed over layers 2 and 3 after a slow first layer; part of a +62 s change on a 1h20m box (see outer_wall_acceleration).
