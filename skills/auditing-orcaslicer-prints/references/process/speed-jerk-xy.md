# process > Speed > Jerk(XY)

Settings type: process. Settings page: Speed > Jerk(XY).

These settings set the instantaneous XY speed change (jerk) the printer may use at direction changes, per feature type. Lower values reduce ringing and vibration but slow cornering; higher values print faster. Orca caps values at the Printer motion limits, and firmware maps them differently (Marlin classic jerk, Marlin 2 junction deviation, Klipper square corner velocity, RRF instantaneous speed change).

## `default_jerk` - Default

- **Value type**: floats, mm/s, min 0 (advanced mode)
- **What it does**: Base XY jerk used for features without their own value. 0 means the printer's firmware default is used (no jerk command emitted).
- **When to change it**: Lower for ringing/ghosting on a fast printer; leave 0 to let firmware decide.
- **Tradeoffs and interactions**: Per-feature values below override it. Capped by Printer > Motion ability max jerk.
- **Typical values**: Typical: 0 (firmware) or 8-10 on Marlin classic jerk; Klipper maps to square corner velocity (commonly 5-8).
- **Gotchas**: Only effective on Marlin classic jerk or Klipper/RRF mapping; on Marlin 2 it shows only when Maximum Junction Deviation is 0. Project value 0 is not the default. (partly unverified: 0 semantics from wiki, wording summarised)
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_jerk_xy

## `outer_wall_jerk` - Outer wall

- **Value type**: floats, mm/s, min 0 (advanced mode)
- **What it does**: XY jerk while printing outer walls. Lower values reduce vibration and ringing on the visible surface.
- **When to change it**: Visible ringing/ghosting or corner bulges on outer walls.
- **Tradeoffs and interactions**: Lower = better finish, slightly slower corners. Overrides default_jerk for this feature; capped by machine limits.
- **Typical values**: Typically lowest of the print features: 5-9 mm/s on Marlin; Klipper 5-6 SCV. Same for 0.4 and 0.6.
- **Gotchas**: Ignored on Marlin 2 with junction deviation active. Material differences are minor; TPU usually keeps low values (unverified). 
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_jerk_xy

## `inner_wall_jerk` - Inner wall

- **Value type**: floats, mm/s, min 0 (advanced mode)
- **What it does**: XY jerk for inner walls, normally a bit higher than outer wall since surface quality is hidden.
- **When to change it**: When you want faster inner walls without touching outer wall quality.
- **Tradeoffs and interactions**: Higher = faster, risk of vibration transmitting to outer wall when printed in same pass order. Overrides default_jerk.
- **Typical values**: Typically 8-12 mm/s (Marlin); equal to or above outer wall.
- **Gotchas**: None known beyond firmware dependence. 
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_jerk_xy

## `infill_jerk` - Infill

- **Value type**: floats, mm/s, min 0 (advanced mode)
- **What it does**: XY jerk for infill extrusion, usually higher than walls for speed.
- **When to change it**: Shorten print time on infill-heavy parts; reduce if the printer shakes or skips on gyroid/cubic.
- **Tradeoffs and interactions**: Higher = faster, noisier, can cause layer shift or visible infill pattern on thin walls. Overrides default_jerk.
- **Typical values**: Typically 10-15 mm/s (Marlin); Klipper SCV 5-8.
- **Gotchas**: None known. 
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_jerk_xy

## `top_surface_jerk` - Top surface

- **Value type**: floats, mm/s, min 0 (advanced mode)
- **What it does**: XY jerk for top surface solid infill, lower than infill for finish quality.
- **When to change it**: Top surface shows ripples or pattern artifacts.
- **Tradeoffs and interactions**: Lower = smoother tops, slower. Overrides default_jerk.
- **Typical values**: Typically equal to outer wall value (5-9 mm/s).
- **Gotchas**: None known. 
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_jerk_xy

## `initial_layer_jerk` - First layer

- **Value type**: floats, mm/s, min 0 (advanced mode)
- **What it does**: XY jerk for the first layer, kept low for adhesion and accuracy.
- **When to change it**: First layer lines not sticking or elephant-foot/shaking on bed.
- **Tradeoffs and interactions**: Lower = better adhesion, slower. Overrides default_jerk.
- **Typical values**: Typically 5-9 mm/s on all nozzles.
- **Gotchas**: None known. 
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_jerk_xy

## `travel_jerk` - Travel

- **Value type**: floats, mm/s, min 0 (advanced mode)
- **What it does**: XY jerk for travel moves, normally higher to cut travel time.
- **When to change it**: Reduce time spent on travels or, conversely, reduce noise/vibration from fast travels.
- **Tradeoffs and interactions**: Higher = faster travels, more vibration (can cause ghosting at start of next extrusion). Overrides default_jerk.
- **Typical values**: Typically 10-15 mm/s (Marlin).
- **Gotchas**: None known. 
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_jerk_xy

## `initial_layer_travel_jerk` - First layer travel

- **Value type**: floats, mm/s, min 0 (advanced mode) or % of travel jerk (floats_or_percents)
- **What it does**: XY jerk for travel moves on the first layer. Accepts mm/s or a percentage of Travel jerk; 100% means identical to travel jerk.
- **When to change it**: Lower it (e.g. 50%) if first layer travels knock loose lines or disturb adhesion.
- **Tradeoffs and interactions**: Percentage is relative to travel_jerk, so it follows that setting. Lower = gentler, slightly slower.
- **Typical values**: Default 100%; 50-100% typical.
- **Gotchas**: Percent semantics are specific to this key; other jerk keys are plain mm/s. 
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_jerk_xy
