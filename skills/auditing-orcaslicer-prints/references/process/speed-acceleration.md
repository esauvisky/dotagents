# process > Speed > Acceleration

Settings type: process. Settings page: Speed > Acceleration.

These settings set the acceleration (M204 or Klipper SET_VELOCITY_LIMIT) used per feature type. They only take effect when Normal printing (`default_acceleration`) is greater than 0; at 0 Orca emits no acceleration commands and the firmware value is used. Per-feature values are capped by the printer's Motion Ability limits. Some options accept percentages relative to another option (bridge to outer wall, infills to normal, first layer travel to travel).

## `outer_wall_acceleration` - Outer wall

- **Value type**: floats (per-extruder list, nullable), mm/s², min 0
- **What it does**: Acceleration used while printing outer walls. Default in source is 500. A value of 0 on a per-feature option is expected to fall back to Normal printing (unverified; confirm by checking G-code for M204 lines).
- **When to change it**: Ghosting, ringing or layer-line wobble visible on outer surfaces; lower it. Raise it if outer walls are the print-time bottleneck.
- **Tradeoffs and interactions**: Lower values improve surface quality and cost time. Bridge acceleration percentages derive from this value. All values are capped by the printer's Motion Ability limits (wiki).
- **Typical values**: 0.4: 2000-5000 on fast CoreXY with input shaping, 500-1500 on bedslingers or without shaping. 0.6: similar or slightly lower. PLA/PETG same; ABS/ASA same; TPU 500-1000. Klipper tolerates higher values with input shaping.
- **Gotchas**: Project value is 0 (not a default). A value of 0 on a per-feature option is expected to fall back to Normal printing (unverified; confirm by checking G-code for M204 lines).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_acceleration ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: 0 means default_acceleration: outer walls ran at M204 S1000 (verified). 800 emitted M204 S800 around outer walls. Together with top_surface_acceleration 500, slow_down_layers 2 and gap fill on top and bottom, a 1h20m box took 62 s longer.

## `initial_layer_acceleration` - First layer

- **Value type**: floats (per-extruder list, nullable), mm/s², min 0
- **What it does**: Acceleration for all moves on the first layer. Default in source is 300.
- **When to change it**: First layer adhesion problems, dragging or knocked-off lines, or first layer too slow.
- **Tradeoffs and interactions**: Lower improves adhesion and squish consistency and costs a little time. All values are capped by the printer's Motion Ability limits (wiki).
- **Typical values**: 300-1000 typical; 500-800 common on tuned machines. TPU 300-500.
- **Gotchas**: Travel on the first layer is governed separately by `initial_layer_travel_acceleration`.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_acceleration ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `top_surface_acceleration` - Top surface

- **Value type**: floats (per-extruder list, nullable), mm/s², min 0
- **What it does**: Acceleration for top surface infill. Default in source is 500. A value of 0 on a per-feature option is expected to fall back to Normal printing (unverified; confirm by checking G-code for M204 lines).
- **When to change it**: Top surface shows ripples, gaps or inconsistent gloss.
- **Tradeoffs and interactions**: Lower gives smoother tops, slower top layers. Wiki recommends keeping it close to the outer wall value. All values are capped by the printer's Motion Ability limits (wiki).
- **Typical values**: 500-2000, typically equal to or near outer wall.
- **Gotchas**: Project value is 0 (not a default). A value of 0 on a per-feature option is expected to fall back to Normal printing (unverified; confirm by checking G-code for M204 lines).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_acceleration ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: 0 means default_acceleration (top surfaces ran at M204 S1000, verified). 500 emitted M204 S500 around top surfaces; see outer_wall_acceleration for the combined time cost.

## `default_acceleration` - Normal printing

- **Value type**: floats (per-extruder list, nullable), mm/s², min 0
- **What it does**: Base acceleration for normal printing and for travel after the first layer. Default in source is 500. At 0, Orca sends no acceleration commands and every other option in this group is ignored (wiki). It is the baseline for sparse and internal solid infill percentages.
- **When to change it**: Set to what the machine can do cleanly; raise for speed on input-shaped machines, lower for resonance or skipped steps.
- **Tradeoffs and interactions**: Higher shortens print time but increases ringing, vibration and noise. Changing it moves any percentage-based option. All values are capped by the printer's Motion Ability limits (wiki).
- **Typical values**: Marlin/Prusa bedslinger: 500-2000. Klipper CoreXY with input shaper: 3000-10000. Same for 0.4 and 0.6, large nozzles can go slightly higher since extrusion is the limit.
- **Gotchas**: Setting 0 silently disables the whole group. Travel after layer 1 is also governed by `travel_acceleration`; which wins is not clear from docs (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_acceleration ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `travel_acceleration` - Travel

- **Value type**: floats (per-extruder list, nullable), mm/s², min 0
- **What it does**: Acceleration of non-printing travel moves. Default in source is 10000.
- **When to change it**: Travel is a significant fraction of print time, or the machine shakes/skips on fast travel.
- **Tradeoffs and interactions**: Higher cuts time, causes noise and frame shake and may cause layer shifts on weak machines. Capped by Motion Ability. Base for `initial_layer_travel_acceleration` percentage.
- **Typical values**: 2000-5000 on bedslingers, 10000+ on tuned CoreXY.
- **Gotchas**: The source default (10000) is far above common stock-printer limits, so the machine limit is what applies.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_acceleration ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: On Marlin/Prusa G-code the value is sent as 'M204 S<value>' before travel moves (verified: M204 S2000 with 2000). At 0, travel uses default_acceleration.

## `inner_wall_acceleration` - Inner wall

- **Value type**: floats (per-extruder list, nullable), mm/s², min 0
- **What it does**: Acceleration for inner walls. Default in source is 10000, effectively limited by the machine limit.
- **When to change it**: Raise to speed up prints (inner walls are hidden); lower if inner wall vibration shows through thin outer walls.
- **Tradeoffs and interactions**: Usually higher than outer wall for speed. Too high can leave artifacts that print through the outer wall. All values are capped by the printer's Motion Ability limits (wiki).
- **Typical values**: 1500-5000 typical on fast machines; 500-2000 on bedslingers.
- **Gotchas**: Large gap between inner and outer acceleration causes frequent speed changes, offering diminishing returns.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_acceleration ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `accel_to_decel_enable` - Enable accel_to_decel

- **Value type**: bool
- **What it does**: Klipper only. When enabled, Orca adds `ACCEL_TO_DECEL=` to SET_VELOCITY_LIMIT commands so Klipper's max_accel_to_decel follows the acceleration. Default is on. When off, the parameter is not sent.
- **When to change it**: Disable if your Klipper config sets max_accel_to_decel (or minimum_cruise_ratio) deliberately and you do not want it overridden; irrelevant on Marlin.
- **Tradeoffs and interactions**: Enabled: smoother, more consistent motion profile tied to acceleration. Disabled: Klipper's configured value applies. Enables editing of `accel_to_decel_factor`.
- **Typical values**: Klipper: on, factor 50%. Marlin/Prusa: not applicable.
- **Gotchas**: Newer Klipper deprecates max_accel_to_decel in favour of minimum_cruise_ratio (unverified; check Klipper docs). Only shown for Klipper flavour.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_acceleration ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `accel_to_decel_factor` - accel_to_decel

- **Value type**: percent, %, range 1-100, default 50
- **What it does**: Sets Klipper's max_accel_to_decel to this percentage of the current acceleration. Example: 5000 mm/s² at 50% sends ACCEL_TO_DECEL=2500 (wiki). Only editable when `accel_to_decel_enable` is on.
- **When to change it**: Tune when Klipper motion looks jerky at the top of fast moves or you want longer cruise phases.
- **Tradeoffs and interactions**: Lower factor means shorter peak, more cruise time but gentler decel; 100% gives the full triangle profile. Depends on `accel_to_decel_enable`.
- **Typical values**: 50% (default). 100% mimics older behaviour.
- **Gotchas**: Klipper only; no effect on other firmware.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_acceleration ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `bridge_acceleration` - Bridge

- **Value type**: floats or percents, mm/s² or %, min 0
- **What it does**: Acceleration for bridges. A percentage is relative to the outer wall acceleration; absolute values are mm/s². Default in source is 50%.
- **When to change it**: Bridges sag or curl at corners; lower acceleration reduces jerks that break the strand.
- **Tradeoffs and interactions**: Lower improves bridging reliability slightly; higher saves time. With percentage, it changes when outer wall changes. Note: percentage of 0 (outer wall 0) would yield 0 (unverified).
- **Typical values**: 50% default; absolute 500-2000. Same for PLA/PETG; ABS/ASA unaffected.
- **Gotchas**: Project value is 1000 absolute, so it does not follow outer wall. Bridge speed and fan have far larger effect than acceleration.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_acceleration ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `sparse_infill_acceleration` - Sparse infill

- **Value type**: floats or percents, mm/s² or %, min 0
- **What it does**: Acceleration of sparse infill. A percentage is relative to Normal printing (`default_acceleration`). Default in source is 100%.
- **When to change it**: Infill vibration, noise or print through; or raise it to save time since infill is hidden.
- **Tradeoffs and interactions**: Higher saves time on large infill areas; too high shakes the printer and may print through thin walls. Linked to `default_acceleration` when a percentage.
- **Typical values**: 100% default; 2000-10000 absolute on tuned CoreXY; 500-2000 on bedslingers.
- **Gotchas**: Absolute value (project uses 1000) ignores later changes to Normal printing.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_acceleration ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `internal_solid_infill_acceleration` - Internal solid infill

- **Value type**: floats or percents, mm/s² or %, min 0
- **What it does**: Acceleration for internal solid infill (layers below top surfaces). A percentage is relative to Normal printing. Default in source is 100%. A value of 0 on a per-feature option is expected to fall back to Normal printing (unverified; confirm by checking G-code for M204 lines).
- **When to change it**: Raise for speed, lower if solid infill quality under the top surface shows through.
- **Tradeoffs and interactions**: Similar to sparse infill; higher is faster but may show on top layers if too aggressive. Linked to `default_acceleration` when a percentage.
- **Typical values**: 100% default; absolute 1000-5000.
- **Gotchas**: Project value is 0 (not a default). A value of 0 on a per-feature option is expected to fall back to Normal printing (unverified; confirm by checking G-code for M204 lines).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_acceleration ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `initial_layer_travel_acceleration` - First layer travel

- **Value type**: floats or percents, mm/s² or %, min 0
- **What it does**: Travel acceleration for the first layer. A percentage is relative to `travel_acceleration`. Default in source is 100%.
- **When to change it**: Low-adhesion first layer being knocked loose by fast travel, or travel noise on layer 1.
- **Tradeoffs and interactions**: Lower is gentler on the first layer and costs a little time. Follows `travel_acceleration` when a percentage.
- **Typical values**: 100% default; 500-2000 absolute for caution.
- **Gotchas**: Not under a Speed category in the metadata (no category field), but appears under Speed > Acceleration.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_acceleration ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

