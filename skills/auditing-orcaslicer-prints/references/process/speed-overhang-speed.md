# process > Speed > Overhang speed

Settings type: process. Settings page: Speed > Overhang speed.

This group controls how fast walls and bridges print where there is little or no support below. Bridge speeds set the pace for external and internal bridging, the overhang tiers slow walls down as the unsupported fraction of the line width grows, and the volumetric-flow keys cap bridges by flow instead of speed. Curled-perimeter slowdown and overhang speedup modify how the tiers are applied.

## `bridge_speed` - External

- **Value type**: floats, mm/s, min 1
- **What it does**: Speed of externally visible bridge extrusions. With slowdown_for_curled_perimeters off, it is also the speed of overhang walls supported by less than 13%, bridge or not. Result is capped by filament Max volumetric speed and Max external volumetric speed.
- **When to change it**: Bridges sag or look rough (slow it down), or bridges are cleanly cooled and you want faster prints.
- **Tradeoffs and interactions**: Slower bridges improve quality; faster saves time but sags. Interacts with bridge_volumetric_flow, overhang_4_4_speed (interpolates toward it at 100%), internal_bridge_speed (percent base).
- **Typical values**: Commonly 25-50 mm/s on 0.4 mm; this project uses 25. Cooling at 100% fan matters more than speed for PLA. (typical values unverified)
- **Gotchas**: Affects thin-supported walls too when curled slowdown is off.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_overhang_speed

## `internal_bridge_speed` - Internal

- **Value type**: floats_or_percents, mm/s or %, min 1
- **What it does**: Speed of internal bridges (over sparse infill). A percentage is relative to bridge_speed; default 150%. Capped by filament Max volumetric speed.
- **When to change it**: To save time on internal bridges, or if top surface shows defects from poorly bridged infill.
- **Tradeoffs and interactions**: Faster saves time; too fast can leave poor internal bridge and top surface pits. Percent ties it to bridge_speed, so changing bridge_speed moves it.
- **Typical values**: 150% default; 25 mm/s external gives ~37 mm/s internal.
- **Gotchas**: Percent is of external bridge speed, not wall speed.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_overhang_speed

## `enable_overhang_speed` - Slow down for overhangs

- **Value type**: bools (on/off)
- **What it does**: Master switch: slow walls on overhangs according to the five overhang tier speeds.
- **When to change it**: Leave on for most prints; turn off only for very well-cooled fast setups or when tier speeds cause artifacts.
- **Tradeoffs and interactions**: Quality on overhangs vs print time. Tier keys have no effect when off.
- **Typical values**: On for all materials; PLA tolerates faster tiers than ABS/ASA. (typical values unverified)
- **Gotchas**: With 0.08 mm and thinner layers, slowing may not help.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_overhang_speed

## `slowdown_for_curled_perimeters` - Slow down for curled perimeters

- **Value type**: bools (on/off)
- **What it does**: Predictively slows walls where perimeters may curl up, e.g. sharp overhang corners like a Benchy bow. When on, overhang perimeters are treated as overhangs even inside bridges, so the 75-100% speed applies up to 100%, limited by bridge speed. When off, bridge_speed governs walls supported under 13%.
- **When to change it**: Enable if tall overhangs curl and catch the nozzle; disable if wall artifacts appear at speed transitions.
- **Tradeoffs and interactions**: Wiki recommends on unless cooling is strong or speed is low. With high external wall speed it can cause artifacts from large speed variance; mitigate with Klipper PA smooth time 0.015-0.02, higher minimum speeds, or extrusion rate smoothing.
- **Typical values**: Project value is off. Klipper: smooth time 0.015-0.02 if enabled.
- **Gotchas**: It is a geometric prediction, not a sensor. Reported issues that it overrides declared tier speeds and lacks proper corner detection (from search snippets, not opened).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_overhang_speed

## `allow_overhang_speedup` - Allow overhang speeds above wall speed

- **Value type**: bools (on/off)
- **What it does**: When on, overhang tier targets above the wall speed can speed up walls, up to filament max volumetric speed. Off: overhang speeds never exceed normal wall speed. Bridges, overhang walls, fully unsupported walls, scarf seams and walls changed by small-perimeter or resonance avoidance are never sped up.
- **When to change it**: Only if you deliberately set tiers above wall speed (e.g. 0-10% or 10-25% fast).
- **Tradeoffs and interactions**: Faster overhangs vs risk; still bound by volumetric flow, cooling and curled slowdown. Resonance avoidance limits speedup.
- **Typical values**: Off by default.
- **Gotchas**: Wiki marks this as a nightly-build feature; may be missing in older releases.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_overhang_speed

## `overhang_0_4_speed` - 0-10%

- **Value type**: floats_or_percents, mm/s or %, min 0. Percent is relative to the reference wall speed (outer or inner wall).
- **What it does**: Target speed when 10% of the wall width is unsupported. Overhang up to Resolution + 0.0025 mm (or Arachne max wall deviation if larger) is treated as slicing noise at actual wall speed; from there to 10% speed interpolates to this value. 0 disables the initial interpolation.
- **When to change it**: Rarely; set it to slow gentle overhangs slightly.
- **Tradeoffs and interactions**: Needs enable_overhang_speed on. Tiers are linearly interpolated between control points. Limited by filament max volumetric speed and cooling slowdown.
- **Typical values**: 0 (disabled) is the default and the project value.
- **Gotchas**: Nightly-build feature per wiki. 0 keeps the wall speed at that point (tiers 10-25% and up). Targets above wall speed only take effect with allow_overhang_speedup on. Wiki gives no recommended tier values; below ~0.08 mm layers, faster overhang speeds can reduce curling.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_overhang_speed

## `overhang_1_4_speed` - 10-25%

- **Value type**: floats_or_percents, mm/s or %, min 0. Percent is relative to the reference wall speed (outer or inner wall).
- **What it does**: Target speed when 25% of the wall width is unsupported; between the previous control point and 25% speed is linearly interpolated. 0 uses the wall speed at that point.
- **When to change it**: Lower it if walls droop or curl at this overhang angle; raise it if overhangs print cleanly and slowly.
- **Tradeoffs and interactions**: Needs enable_overhang_speed on. Tiers are linearly interpolated between control points. Limited by filament max volumetric speed and cooling slowdown.
- **Typical values**: Slower tiers like 10-30 mm/s for PLA 0.4 mm are common; this project uses descending values (25/20/15). (typical values unverified)
- **Gotchas**: 0 keeps the wall speed at that point (tiers 10-25% and up). Targets above wall speed only take effect with allow_overhang_speedup on. Wiki gives no recommended tier values; below ~0.08 mm layers, faster overhang speeds can reduce curling.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_overhang_speed

## `overhang_2_4_speed` - 25-50%

- **Value type**: floats_or_percents, mm/s or %, min 0. Percent is relative to the reference wall speed (outer or inner wall).
- **What it does**: Target speed when 50% of the wall width is unsupported; between the previous control point and 50% speed is linearly interpolated. 0 uses the wall speed at that point.
- **When to change it**: Lower it if walls droop or curl at this overhang angle; raise it if overhangs print cleanly and slowly.
- **Tradeoffs and interactions**: Needs enable_overhang_speed on. Tiers are linearly interpolated between control points. Limited by filament max volumetric speed and cooling slowdown.
- **Typical values**: Slower tiers like 10-30 mm/s for PLA 0.4 mm are common; this project uses descending values (25/20/15). (typical values unverified)
- **Gotchas**: 0 keeps the wall speed at that point (tiers 10-25% and up). Targets above wall speed only take effect with allow_overhang_speedup on. Wiki gives no recommended tier values; below ~0.08 mm layers, faster overhang speeds can reduce curling.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_overhang_speed

## `overhang_3_4_speed` - 50-75%

- **Value type**: floats_or_percents, mm/s or %, min 0. Percent is relative to the reference wall speed (outer or inner wall).
- **What it does**: Target speed when 75% of the wall width is unsupported; between the previous control point and 75% speed is linearly interpolated. 0 uses the wall speed at that point.
- **When to change it**: Lower it if walls droop or curl at this overhang angle; raise it if overhangs print cleanly and slowly.
- **Tradeoffs and interactions**: Needs enable_overhang_speed on. Tiers are linearly interpolated between control points. Limited by filament max volumetric speed and cooling slowdown.
- **Typical values**: Slower tiers like 10-30 mm/s for PLA 0.4 mm are common; this project uses descending values (25/20/15). (typical values unverified)
- **Gotchas**: 0 keeps the wall speed at that point (tiers 10-25% and up). Targets above wall speed only take effect with allow_overhang_speedup on. Wiki gives no recommended tier values; below ~0.08 mm layers, faster overhang speeds can reduce curling.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_overhang_speed

## `overhang_4_4_speed` - 75-100%

- **Value type**: floats_or_percents, mm/s or %, min 0. Percent is relative to the reference wall speed (outer or inner wall).
- **What it does**: Target speed at 87% unsupported. With curled slowdown off, speed interpolates from this value at 87% to the external bridge speed at 100% (bridge target limited to original path speed). With it on, this value applies across 87-100%, except a value above wall speed falls back to the original path speed at 100%. 0 uses wall speed.
- **When to change it**: Tune together with bridge_speed for steep overhangs and bridge-like walls.
- **Tradeoffs and interactions**: Needs enable_overhang_speed on. Tiers are linearly interpolated between control points. Limited by filament max volumetric speed and cooling slowdown. Depends on bridge_speed and slowdown_for_curled_perimeters.
- **Typical values**: 10-20 mm/s typical for steep overhangs. (unverified)
- **Gotchas**: A very low value (e.g. 10) slows non-bridge overhangs and can make droopy bridges (Bambu forum report, search snippet only). 0 keeps the wall speed at that point (tiers 10-25% and up). Targets above wall speed only take effect with allow_overhang_speedup on. Wiki gives no recommended tier values; below ~0.08 mm layers, faster overhang speeds can reduce curling.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_overhang_speed

## `bridge_volumetric_flow` - External bridge volumetric speed

- **Value type**: floats_or_percents, mm3/s or %, min 0.1
- **What it does**: With volumetric speeds enabled, sets external bridge speed by flow. Percent is of filament Max volumetric speed. Result limited by Max volumetric speed and Max external volumetric speed.
- **When to change it**: When you want bridge speed to scale with line size/nozzle rather than fixed mm/s.
- **Tradeoffs and interactions**: Constrains bridge_speed; the lower of the two limits wins (inferred). Fixed flow keeps bridge thickness consistent across nozzle sizes.
- **Typical values**: Default 25% (wiki); project uses 25%.
- **Gotchas**: Wiki does not explain tuning; only applies when volumetric speeds are enabled.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_overhang_speed

## `internal_bridge_volumetric_flow` - Internal bridge volumetric speed

- **Value type**: floats_or_percents, mm3/s or %, min 0.1
- **What it does**: With volumetric speeds enabled, sets internal bridge speed by flow. Percent of filament Max volumetric speed; limited by Max volumetric speed.
- **When to change it**: Same as external, for internal bridges over sparse infill.
- **Tradeoffs and interactions**: Constrains internal_bridge_speed.
- **Typical values**: Default 40% (wiki); project uses 40%.
- **Gotchas**: Wiki does not explain tuning.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_overhang_speed

