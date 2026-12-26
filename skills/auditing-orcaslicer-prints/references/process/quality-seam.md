# process > Quality > Seam

Settings type: process. Settings page: Quality > Seam.

This group controls where each outer-wall loop starts and ends (the seam), how the nozzle leaves the loop (wipe, retract), and the scarf joint feature that ramps the loop start and end to hide the seam. Seam position picks the location; seam gap, wipe and scarf settings shape how the join looks and holds. Scarf settings only act when `seam_slope_type` is not none, and the conditional/overhang options further gate where the scarf is applied.

## `seam_position` - Seam position

- **Value type**: enum: nearest (Nearest), aligned (Aligned), aligned_back (Aligned back), back (Back), random (Random); default per source: aligned
- **What it does**: Chooses where each outer-wall loop starts. Nearest starts at the point closest to the previous position (least travel, seams scatter); Aligned lines seams up vertically in a column; Aligned back does the same biased to the rear; Back puts them at the rear of the object; Random scatters them.
- **When to change it**: Seam column visible on the front: switch to Back/Aligned back or paint seams. Want strength/no visible line: Random. Round objects with a visible stripe: Random or scarf.
- **Tradeoffs and interactions**: Aligned gives a clean line that is easy to sand or hide in corners; Random spreads blobs as speckle but weakens nothing in particular; Nearest minimizes travel. Seam painting overrides this. Scarf joint works best with Aligned/Back.
- **Typical values**: Aligned (default) for most; Aligned back or Back for display parts; same for 0.4 and 0.6 mm, all materials, both firmwares.
- **Gotchas**: Aligned seams on smooth round shapes show as a visible line; Random is not truly invisible. Nearest can place seams on visible faces.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `staggered_inner_seams` - Staggered inner seams

- **Value type**: bool; default false
- **What it does**: Shifts the seam of each inner wall backwards in proportion to its depth, forming a zigzag so inner and outer seams do not stack in the same spot.
- **When to change it**: Parts that must be watertight or strong along the seam line, or where inner seams show through thin outer walls.
- **Tradeoffs and interactions**: Can improve strength and water tightness; no known cost beyond slightly different seam placement.
- **Typical values**: Off by default; on for functional parts. Not material dependent.
- **Gotchas**: Minor effect on appearance; no known bugs.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `seam_gap` - Seam gap

- **Value type**: float_or_percent, mm or % of nozzle diameter, min 0; default 10%
- **What it does**: Interrupts and shortens the closed loop by this amount before it ends so the end does not overlap the start. 0 means the loop is fully closed (more bulge/blob).
- **When to change it**: Seam has a blob or bulge: increase. Visible gap/dent at the seam: decrease.
- **Tradeoffs and interactions**: Larger gap reduces bulging but may leave a visible notch; smaller makes the seam less visible if pressure advance and retraction are tuned. Interacts with scarf joints (scarf uses its own ramp, gap still applies).
- **Typical values**: Wiki recommends 0-15% for a well-tuned printer. Community scarf guides report about 6-10% (unverified, from search snippets). Klipper with tuned pressure advance can go lower; Marlin without linear advance prefers higher.
- **Gotchas**: Percentage is of nozzle diameter, so it changes when you change nozzle.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `role_based_wipe_speed` - Role based wipe speed

- **Value type**: bool; default true
- **What it does**: Wipe speed follows the speed of the extrusion role just printed (e.g. outer wall speed after an outer wall) instead of the fixed `wipe_speed`.
- **When to change it**: Leave on; turn off only to force a fixed wipe speed via `wipe_speed`.
- **Tradeoffs and interactions**: When on, `wipe_speed` is ignored. Slower outer walls give slower, gentler wipes.
- **Typical values**: On for all setups.
- **Gotchas**: Makes `wipe_speed` appear to do nothing while on.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `wipe_speed` - Wipe speed

- **Value type**: float_or_percent, mm/s or % of travel speed, min 0; default 80%
- **What it does**: Speed of the wipe move at the end of a loop when role based wipe speed is off. A percentage is relative to the travel speed.
- **When to change it**: Only if you disabled `role_based_wipe_speed` and see wipe artifacts or stringing.
- **Tradeoffs and interactions**: Faster wipes are shorter in time but may under-wipe; slower wipes drag more. Depends on `role_based_wipe_speed` being off, and on wipe-on-loops/wipe-inward being active.
- **Typical values**: Default 80% for 0.4 and 0.6 mm; no material-specific guidance found (unverified).
- **Gotchas**: Ignored while role-based wipe speed is on.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `wipe_on_loops` - Wipe on loops

- **Value type**: bool; default false
- **What it does**: Before leaving a closed loop, the nozzle makes a small inward move (about 20% of nozzle diameter per wiki) to tuck the seam end in and reduce stringing/blob at the seam.
- **When to change it**: Visible seam blob or zits at the seam end, stringing at the seam.
- **Tradeoffs and interactions**: Reduces seam visibility; only applies with wall loops greater than 1. Overlaps in purpose with wipe_inward, and seam_gap.
- **Typical values**: Off by default; on for visible-seam problems with PLA/PETG. Same for Klipper and Marlin.
- **Gotchas**: Does nothing on single-wall prints.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `wipe_inward` - Wipe inward

- **Value type**: bool; default false (expert)
- **What it does**: For external walls including hole boundaries, wipes the hot nozzle toward the inner walls rather than along the outer surface to reduce reheating of fresh plastic and wipe marks. Falls back to regular wipe where no adjacent inner wall exists or no valid inward path is found.
- **When to change it**: Fine layer heights (below 0.1 mm) where wipe marks show.
- **Tradeoffs and interactions**: Cleaner outer surface at low layer heights; falls back silently at tight corners and seam gaps. Uses `wipe_inward_distance`. Newer option, may not exist in older builds.
- **Typical values**: Off for 0.2 mm layers on 0.4 and 0.6 mm nozzles; consider on for sub-0.1 mm layers.
- **Gotchas**: Not present in older OrcaSlicer versions (unverified which). Offset limited to 50% of outer width with Outer/Inner wall orders.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `wipe_inward_distance` - Wipe inward distance

- **Value type**: float_or_percent, mm or % of outer-wall width, 0-100; default 50%
- **What it does**: How far the wipe path is shifted away from the external perimeter. Effective offset is capped by the outer wall width and spacing to the adjacent wall; 0 disables the offset. With Outer/Inner or Inner/Outer/Inner order it is limited to 50%.
- **When to change it**: Tune only if wipe_inward is on and you see wipe marks or the wipe cutting into walls.
- **Tradeoffs and interactions**: Larger shift means less surface contact but may hit the inner wall; values above 100% have no extra effect.
- **Typical values**: 50% default for all nozzle sizes.
- **Gotchas**: Has no effect unless `wipe_inward` is enabled.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `wipe_before_external_loop` - Wipe before external loop

- **Value type**: bool; default false
- **What it does**: Does the de-retraction slightly inside the model before the external perimeter starts, so any over-extrusion at the start is hidden from the outside surface.
- **When to change it**: Blobs at the start of outer walls when using Outer/Inner or Inner/Outer/Inner wall order.
- **Tradeoffs and interactions**: Hides start blobs; only useful for those wall orders where the outer wall comes right after a de-retraction.
- **Typical values**: On when wall order prints the outer wall first; otherwise off.
- **Gotchas**: Little benefit with the default Inner/Outer order.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `retract_after_outer_wall` - Retract after outer wall

- **Value type**: bool; default true (develop mode)
- **What it does**: Always retracts when the nozzle leaves an outer wall, even if the travel is shorter than the retraction travel threshold. Prevents very short travels (e.g. to gap infill inside a thin wall) from dragging the wall end inward and denting the seam.
- **When to change it**: Leave on; turn off only to reduce retraction count when seam dents are not an issue.
- **Tradeoffs and interactions**: More retractions (slight time and wear cost, stringing risk reduced); overrides minimum travel threshold at outer wall exits.
- **Typical values**: On for all nozzles, materials; for TPU with direct drive consider off to limit retractions (unverified).
- **Gotchas**: Visible only in develop mode; documented as nightly feature on the wiki.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `seam_slope_type` - Scarf joint seam (beta)

- **Value type**: enum: none (None), external (Contour), all (Contour and hole); default none
- **What it does**: Enables scarf joint seams: the start and end of each loop are ramped in height and flow so they overlap smoothly, hiding the seam and strengthening it. Contour applies to outer contours; Contour and hole also to hole boundaries.
- **When to change it**: Visible seam line on smooth/round parts, especially with vase-like or cylindrical prints.
- **Tradeoffs and interactions**: Better seam visibility and strength; slightly more print time. Not applied on the first layer, in spiral vase mode or on belt printers; less effective at sharp corners and overhangs (see conditional options). Enables the other scarf settings.
- **Typical values**: None by default; community guides use Contour and hole (unverified from search snippets).
- **Gotchas**: Labeled beta. Reports that slope z-hop may not work with scarf on in 2.2 (unverified). Some filament profiles may carry a per-filament scarf setting that must also be enabled (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `seam_slope_conditional` - Conditional scarf joint

- **Value type**: bool; default false
- **What it does**: Applies scarf joints only to smooth perimeters, keeping the normal seam where sharp corners already hide it.
- **When to change it**: When scarf looks bad at corners or on mixed geometry.
- **Tradeoffs and interactions**: Uses `scarf_angle_threshold` and `scarf_overhang_threshold`. Fewer slowdowns and artifacts.
- **Typical values**: On is commonly recommended for mixed geometry.
- **Gotchas**: Does nothing if scarf type is None.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `scarf_angle_threshold` - Conditional angle threshold

- **Value type**: int, degrees, 0-180; default 155
- **What it does**: If the maximum angle within the loop exceeds this value (no sharp corners), a scarf joint is used.
- **When to change it**: Raise to apply scarf on fewer shapes, lower to apply on more.
- **Tradeoffs and interactions**: Only used when conditional scarf is on.
- **Typical values**: 155 default.
- **Gotchas**: Only active with conditional scarf.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `scarf_joint_speed` - Scarf joint speed

- **Value type**: float_or_percent, mm/s or % of wall speed, min 1; default 100%
- **What it does**: Print speed for scarf joint segments. If higher than the wall speed, the slower of the two is used. Percent is relative to the respective outer or inner wall speed.
- **When to change it**: Slow it for a cleaner join, or if extrusion artifacts appear at the ramp.
- **Tradeoffs and interactions**: Under 100 mm/s recommended; enable extrusion rate smoothing (pressure-advance-like smoothing) if it differs much from wall speed.
- **Typical values**: 100% default; guides report 30 mm/s for quality (unverified from snippets).
- **Gotchas**: Cannot exceed wall speed.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `scarf_joint_flow_ratio` - Scarf joint flow ratio

- **Value type**: float, 0-2; default 1 (expert)
- **What it does**: Scales the amount of material extruded in the scarf joint.
- **When to change it**: Seam shows a dent (raise slightly) or bulge (lower).
- **Tradeoffs and interactions**: Lower values risk under-extrusion at the join.
- **Typical values**: 1 for all.
- **Gotchas**: Tune in small steps.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `seam_slope_start_height` - Scarf start height

- **Value type**: float_or_percent, mm or % of layer height, min 0; default 0
- **What it does**: Height at which the scarf ramp begins relative to the layer top. 0 starts from the full layer height, higher values start partway.
- **When to change it**: A visible step at the scarf start.
- **Tradeoffs and interactions**: Guides report 10% (unverified); interacts with layer height when percent.
- **Typical values**: 0 default; ~10% in community guides (unverified).
- **Gotchas**: None known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `seam_slope_entire_loop` - Scarf around entire wall

- **Value type**: bool; default false
- **What it does**: Extends the scarf over the entire length of the wall rather than a fixed length.
- **When to change it**: Rarely; for round parts where a long ramp helps.
- **Tradeoffs and interactions**: Can add print time with little seam benefit per wiki; overrides scarf length.
- **Typical values**: Usually off.
- **Gotchas**: Slower prints.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `seam_slope_min_length` - Scarf length

- **Value type**: float, mm, min 0; default 20
- **What it does**: Length of the scarf ramp. 0 effectively disables the scarf.
- **When to change it**: Longer for more gradual blend, shorter for small parts.
- **Tradeoffs and interactions**: Longer scarf is smoother but needs a long straight enough path; limited by loop size.
- **Typical values**: 20 mm for 0.4 and 0.6 mm.
- **Gotchas**: Setting 0 disables scarf silently.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `seam_slope_steps` - Scarf steps

- **Value type**: int, min 1; default 10
- **What it does**: Minimum number of segments in each scarf.
- **When to change it**: Raise if the ramp looks stepped.
- **Tradeoffs and interactions**: More steps means more G-code and segment moves.
- **Typical values**: 10 sufficient for most cases.
- **Gotchas**: None known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `seam_slope_inner_walls` - Scarf joint for inner walls

- **Value type**: bool; default false
- **What it does**: Also applies scarf joints to inner walls.
- **When to change it**: When inner seam quality or strength matters.
- **Tradeoffs and interactions**: More print complexity and slight time increase.
- **Typical values**: Usually off.
- **Gotchas**: Some community guides turn on (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `scarf_overhang_threshold` - Conditional overhang threshold

- **Value type**: percent, min 0; default 40%
- **What it does**: Scarf joints are applied only if the unsupported portion of the perimeter is below this threshold (percent of external wall width). The overhang degree is estimated for performance.
- **When to change it**: Raise to scarf more overhang areas, lower to avoid scarf on overhangs.
- **Tradeoffs and interactions**: Only used with conditional scarf; estimated, not exact.
- **Typical values**: 40% default.
- **Gotchas**: Scarf does not play well with steep overhangs.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_seam ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

