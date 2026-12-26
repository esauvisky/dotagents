# process > Speed > Other layers speed

Settings type: process. Settings page: Speed > Other layers speed.

This group sets the print speed of each extrusion feature on layers after the first, plus optional flow-based (volumetric) targets and slowdown rules for small perimeters. Speeds are always clamped by the filament's max volumetric speed and by acceleration limits. Volumetric entries replace the mm/s ones only when volumetric speeds are enabled.

## `ironing_speed` - Ironing speed

- **Value type**: float, mm/s, min 1
- **What it does**: Speed of ironing passes (and support ironing) over top surfaces. Slower than the top surface speed is recommended. Not converted to volumetric flow since ironing extrudes only a tiny fraction of a full line.
- **When to change it**: Lower it if ironed surfaces show ripples, ringing or scratches; raise it to shorten ironing time on large tops.
- **Tradeoffs and interactions**: Always capped by the filament's Max volumetric speed, machine acceleration/jerk limits and cooling slowdown (min layer time). Only matters when ironing type is not 'no ironing'. Filament setting overrides can replace it per filament.
- **Typical values**: 10-20 mm/s for 0.4 mm PLA/PETG; slower (about 10) for ASA/ABS and TPU. Same on Klipper and Marlin.
- **Gotchas**: Ignores the volumetric-speed option and is excluded from the external volumetric limit.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_other_layers_speed

## `inner_wall_speed` - Inner wall

- **Value type**: floats, mm/s, min 1 (per-filament list in the config)
- **What it does**: Speed for inner (non-visible) walls.
- **When to change it**: Raise it to save time since inner walls are hidden; lower it if inner walls ghost through the outer wall or layer bonding suffers.
- **Tradeoffs and interactions**: Always capped by the filament's Max volumetric speed, machine acceleration/jerk limits and cooling slowdown (min layer time). Faster inner than outer wall saves time but large speed differences can cause visible pressure changes on the outer wall.
- **Typical values**: 0.4 mm: 60-200 mm/s on fast machines, 40-100 on modest ones. 0.6 mm: lower mm/s because of higher flow. Slow materials (TPU 15-30, ASA/ABS 60-100).
- **Gotchas**: Keep the flow well below the filament max volumetric speed or adhesion suffers.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_other_layers_speed

## `outer_wall_speed` - Outer wall

- **Value type**: floats, mm/s, min 1 (per-filament list in the config)
- **What it does**: Printing speed for the visible outer wall; usually slower than inner walls for quality.
- **When to change it**: Slow it down for surface quality, sharp corners, and to reduce ringing; speed up for draft prints.
- **Tradeoffs and interactions**: Always capped by the filament's Max volumetric speed, machine acceleration/jerk limits and cooling slowdown (min layer time). Also capped by Max external volumetric speed. Interacts with the outer wall volumetric flow (default 50%), accelerations and small perimeter speed.
- **Typical values**: 0.4 mm PLA: 60-200 depending on printer accel; PETG 40-120; ASA/ABS 50-100; TPU 15-40. Klipper machines with input shaping tolerate higher values.
- **Gotchas**: Resonance avoidance cannot push it above the external volumetric limit.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_other_layers_speed
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: Raised text: scaling the outer wall speed up in thin-layer height ranges to keep the volumetric flow constant (0.15 mm layers at 89 mm/s) printed the letters visibly worse (user report). Fine-detail guides give 30 to 60 mm/s, lower for tiny features (3dboma.com fine-details guide). For text, slow outer walls matter more than constant flow.

## `sparse_infill_speed` - Sparse infill

- **Value type**: floats, mm/s, min 1 (per-filament list in the config)
- **What it does**: Speed for internal sparse infill.
- **When to change it**: Raise for faster prints when infill is hidden; lower if infill pattern is visible through thin walls or vibrates the part.
- **Tradeoffs and interactions**: Always capped by the filament's Max volumetric speed, machine acceleration/jerk limits and cooling slowdown (min layer time). Infill is typically the biggest time sink so volumetric limits often bind first.
- **Typical values**: 0.4 mm: 100-300 on fast printers, 60-100 on stock ones. 0.6 mm: limited by flow, similar mm/s or lower.
- **Gotchas**: If the pattern is decorative/visible, set closer to outer wall speed.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_other_layers_speed

## `internal_solid_infill_speed` - Internal solid infill

- **Value type**: floats, mm/s, min 1 (per-filament list in the config)
- **What it does**: Speed for solid infill inside the part, excluding top and bottom surfaces (also used for 100% infill).
- **When to change it**: Lower if solid layers under tops look rough or under-extrude; raise to save time.
- **Tradeoffs and interactions**: Always capped by the filament's Max volumetric speed, machine acceleration/jerk limits and cooling slowdown (min layer time). Usually set faster than top surface speed.
- **Typical values**: Similar to or slightly above sparse infill; 0.4 mm PLA 80-200.
- **Gotchas**: none known
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_other_layers_speed

## `top_surface_speed` - Top surface

- **Value type**: floats, mm/s, min 1 (per-filament list in the config)
- **What it does**: Speed for solid top surface infill.
- **When to change it**: Slow it for glossy, smooth tops; set near outer wall speed for a consistent finish.
- **Tradeoffs and interactions**: Always capped by the filament's Max volumetric speed, machine acceleration/jerk limits and cooling slowdown (min layer time). Also limited by Max external volumetric speed unless the surface is ironed. Default volumetric flow 50%.
- **Typical values**: 0.4 mm: 30-120 mm/s, often equal to outer wall speed.
- **Gotchas**: Visible lines where top surface meets the outer wall can be a speed-mismatch effect; matching speeds can help.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_other_layers_speed

## `support_speed` - Support

- **Value type**: floats, mm/s, min 1 (per-filament list in the config)
- **What it does**: Speed for support structures.
- **When to change it**: Raise for faster throwaway supports; lower for tall tree supports that wobble.
- **Tradeoffs and interactions**: Always capped by the filament's Max volumetric speed, machine acceleration/jerk limits and cooling slowdown (min layer time). Supports are usually hidden so fast is fine unless unstable.
- **Typical values**: 40-150 mm/s; slower for tall slender trees.
- **Gotchas**: none known
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_other_layers_speed

## `support_interface_speed` - Support interface

- **Value type**: floats, mm/s, min 1 (per-filament list in the config)
- **What it does**: Speed for support interface layers touching the model.
- **When to change it**: Slow for better underside surface quality and easier removal; faster only when the contact finish does not matter.
- **Tradeoffs and interactions**: Always capped by the filament's Max volumetric speed, machine acceleration/jerk limits and cooling slowdown (min layer time). Default volumetric flow 50%.
- **Typical values**: 30-60 mm/s typical; 0.6 mm similar.
- **Gotchas**: none known
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_other_layers_speed

## `gap_infill_speed` - Gap infill

- **Value type**: floats, mm/s, min 1 (per-filament list in the config)
- **What it does**: Speed for gap infill, thin irregular lines between walls.
- **When to change it**: Lower if gap fill under-extrudes or tears; raise if it is rarely used.
- **Tradeoffs and interactions**: Always capped by the filament's Max volumetric speed, machine acceleration/jerk limits and cooling slowdown (min layer time). Gap lines have irregular width so slow is safer. Default volumetric flow 50%.
- **Typical values**: 30-60 mm/s; Klipper same.
- **Gotchas**: Related to gap fill threshold settings (separate group).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_other_layers_speed

## `outer_wall_volumetric_flow` - Outer wall volumetric speed

- **Value type**: floats_or_percents, mm³/s or %, min 0.1
- **What it does**: Flow target for this feature when volumetric speeds are enabled. Percent values are relative to the filament's Max volumetric speed. Line speed becomes flow divided by the line cross-section, so wide or thick lines print slower.
- **When to change it**: Use instead of mm/s when printing with several filaments or nozzle sizes, so speed follows what the hotend can melt.
- **Tradeoffs and interactions**: Replaces the mm/s speed for this feature when volumetric speeds are on (nightly/newer builds); otherwise inert. Percentages scale per filament, helpful for multi-material. Also capped by Max external volumetric speed.
- **Typical values**: Defaults: 50%. Absolute values around 5-25 mm³/s for 0.4 mm standard hotends, 15-30+ on high-flow hotends.
- **Gotchas**: Calibration prints ignore it. Ironing, travel, skirt, overhangs and absolute small-perimeter values remain in mm/s. Only active when the volumetric speed option is enabled.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_other_layers_speed

## `inner_wall_volumetric_flow` - Inner wall volumetric speed

- **Value type**: floats_or_percents, mm³/s or %, min 0.1
- **What it does**: Flow target for this feature when volumetric speeds are enabled. Percent values are relative to the filament's Max volumetric speed. Line speed becomes flow divided by the line cross-section, so wide or thick lines print slower.
- **When to change it**: Use instead of mm/s when printing with several filaments or nozzle sizes, so speed follows what the hotend can melt.
- **Tradeoffs and interactions**: Replaces the mm/s speed for this feature when volumetric speeds are on (nightly/newer builds); otherwise inert. Percentages scale per filament, helpful for multi-material. 
- **Typical values**: Defaults: 100%. Absolute values around 5-25 mm³/s for 0.4 mm standard hotends, 15-30+ on high-flow hotends.
- **Gotchas**: Calibration prints ignore it. Ironing, travel, skirt, overhangs and absolute small-perimeter values remain in mm/s. Only active when the volumetric speed option is enabled.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_other_layers_speed

## `sparse_infill_volumetric_flow` - Sparse infill volumetric speed

- **Value type**: floats_or_percents, mm³/s or %, min 0.1
- **What it does**: Flow target for this feature when volumetric speeds are enabled. Percent values are relative to the filament's Max volumetric speed. Line speed becomes flow divided by the line cross-section, so wide or thick lines print slower.
- **When to change it**: Use instead of mm/s when printing with several filaments or nozzle sizes, so speed follows what the hotend can melt.
- **Tradeoffs and interactions**: Replaces the mm/s speed for this feature when volumetric speeds are on (nightly/newer builds); otherwise inert. Percentages scale per filament, helpful for multi-material. 
- **Typical values**: Defaults: 100%. Absolute values around 5-25 mm³/s for 0.4 mm standard hotends, 15-30+ on high-flow hotends.
- **Gotchas**: Calibration prints ignore it. Ironing, travel, skirt, overhangs and absolute small-perimeter values remain in mm/s. Only active when the volumetric speed option is enabled.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_other_layers_speed

## `internal_solid_infill_volumetric_flow` - Internal solid infill volumetric speed

- **Value type**: floats_or_percents, mm³/s or %, min 0.1
- **What it does**: Flow target for this feature when volumetric speeds are enabled. Percent values are relative to the filament's Max volumetric speed. Line speed becomes flow divided by the line cross-section, so wide or thick lines print slower.
- **When to change it**: Use instead of mm/s when printing with several filaments or nozzle sizes, so speed follows what the hotend can melt.
- **Tradeoffs and interactions**: Replaces the mm/s speed for this feature when volumetric speeds are on (nightly/newer builds); otherwise inert. Percentages scale per filament, helpful for multi-material. 
- **Typical values**: Defaults: 100%. Absolute values around 5-25 mm³/s for 0.4 mm standard hotends, 15-30+ on high-flow hotends.
- **Gotchas**: Calibration prints ignore it. Ironing, travel, skirt, overhangs and absolute small-perimeter values remain in mm/s. Only active when the volumetric speed option is enabled.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_other_layers_speed

## `top_surface_volumetric_flow` - Top surface volumetric speed

- **Value type**: floats_or_percents, mm³/s or %, min 0.1
- **What it does**: Flow target for this feature when volumetric speeds are enabled. Percent values are relative to the filament's Max volumetric speed. Line speed becomes flow divided by the line cross-section, so wide or thick lines print slower.
- **When to change it**: Use instead of mm/s when printing with several filaments or nozzle sizes, so speed follows what the hotend can melt.
- **Tradeoffs and interactions**: Replaces the mm/s speed for this feature when volumetric speeds are on (nightly/newer builds); otherwise inert. Percentages scale per filament, helpful for multi-material. Also capped by Max external volumetric speed unless ironed.
- **Typical values**: Defaults: 50%. Absolute values around 5-25 mm³/s for 0.4 mm standard hotends, 15-30+ on high-flow hotends.
- **Gotchas**: Calibration prints ignore it. Ironing, travel, skirt, overhangs and absolute small-perimeter values remain in mm/s. Only active when the volumetric speed option is enabled.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_other_layers_speed

## `gap_infill_volumetric_flow` - Gap infill volumetric speed

- **Value type**: floats_or_percents, mm³/s or %, min 0.1
- **What it does**: Flow target for this feature when volumetric speeds are enabled. Percent values are relative to the filament's Max volumetric speed. Line speed becomes flow divided by the line cross-section, so wide or thick lines print slower.
- **When to change it**: Use instead of mm/s when printing with several filaments or nozzle sizes, so speed follows what the hotend can melt.
- **Tradeoffs and interactions**: Replaces the mm/s speed for this feature when volumetric speeds are on (nightly/newer builds); otherwise inert. Percentages scale per filament, helpful for multi-material. 
- **Typical values**: Defaults: 50%. Absolute values around 5-25 mm³/s for 0.4 mm standard hotends, 15-30+ on high-flow hotends.
- **Gotchas**: Calibration prints ignore it. Ironing, travel, skirt, overhangs and absolute small-perimeter values remain in mm/s. Only active when the volumetric speed option is enabled.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_other_layers_speed

## `support_volumetric_flow` - Support volumetric speed

- **Value type**: floats_or_percents, mm³/s or %, min 0.1
- **What it does**: Flow target for this feature when volumetric speeds are enabled. Percent values are relative to the filament's Max volumetric speed. Line speed becomes flow divided by the line cross-section, so wide or thick lines print slower.
- **When to change it**: Use instead of mm/s when printing with several filaments or nozzle sizes, so speed follows what the hotend can melt.
- **Tradeoffs and interactions**: Replaces the mm/s speed for this feature when volumetric speeds are on (nightly/newer builds); otherwise inert. Percentages scale per filament, helpful for multi-material. 
- **Typical values**: Defaults: 100%. Absolute values around 5-25 mm³/s for 0.4 mm standard hotends, 15-30+ on high-flow hotends.
- **Gotchas**: Calibration prints ignore it. Ironing, travel, skirt, overhangs and absolute small-perimeter values remain in mm/s. Only active when the volumetric speed option is enabled.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_other_layers_speed

## `support_interface_volumetric_flow` - Support interface volumetric speed

- **Value type**: floats_or_percents, mm³/s or %, min 0.1
- **What it does**: Flow target for this feature when volumetric speeds are enabled. Percent values are relative to the filament's Max volumetric speed. Line speed becomes flow divided by the line cross-section, so wide or thick lines print slower.
- **When to change it**: Use instead of mm/s when printing with several filaments or nozzle sizes, so speed follows what the hotend can melt.
- **Tradeoffs and interactions**: Replaces the mm/s speed for this feature when volumetric speeds are on (nightly/newer builds); otherwise inert. Percentages scale per filament, helpful for multi-material. 
- **Typical values**: Defaults: 50%. Absolute values around 5-25 mm³/s for 0.4 mm standard hotends, 15-30+ on high-flow hotends.
- **Gotchas**: Calibration prints ignore it. Ironing, travel, skirt, overhangs and absolute small-perimeter values remain in mm/s. Only active when the volumetric speed option is enabled.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_other_layers_speed

## `small_perimeter_speed` - Small perimeters

- **Value type**: floats_or_percents, mm/s or %, min 1
- **What it does**: Speed for walls whose size is at or below the small perimeter threshold (usually holes). A percentage is relative to the outer wall speed. Default 50%.
- **When to change it**: Lower for small holes/pegs that overheat, deform or lose dimensional accuracy; set equal to outer wall speed to neutralise.
- **Tradeoffs and interactions**: Always capped by the filament's Max volumetric speed, machine acceleration/jerk limits and cooling slowdown (min layer time). Only active when the threshold is above 0. Works with 'don't slow down outer walls' interplay.
- **Typical values**: 50% default; 30-70% for PLA small details; ASA/ABS 50%.
- **Gotchas**: With volumetric speeds on, a percentage is based on the resulting outer wall speed while an absolute value stays in mm/s. Produces rings around small features rather than bands.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_other_layers_speed , https://www.orcaslicer.com/wiki/releases/release_2_5_0_alpha
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: See small_perimeter_threshold: with a 2 mm radius most letter outlines of 4 to 8 mm text are not small perimeters and never get this speed.

## `small_perimeter_threshold` - Small perimeters threshold

- **Value type**: floats, mm, min 0
- **What it does**: Radius defining small walls. A closed wall loop is small when no longer than 2π x threshold (1 mm covers loops up to about 2 mm diameter). 0 disables small perimeter slowdown.
- **When to change it**: Raise to catch larger holes/features that need slow printing; 0 if you don't want the slowdown.
- **Tradeoffs and interactions**: Applies together with small_perimeter_speed. Larger values slow more features and increase print time.
- **Typical values**: Older defaults 0 (off); 2-5 mm used for small hole quality.
- **Gotchas**: The wiki's older wording calls it a radius compared to loop length; the source now uses circumference. none else known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_other_layers_speed , https://www.orcaslicer.com/wiki/releases/release_2_5_0_alpha
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: The value is a radius: 2 mm covers loops up to about 12.6 mm long. On raised labels 4 to 8 mm tall (LR621, CR2450) only about 28% of the letter outer-wall moves were slowed (905 of about 3,300); the rest ran at full outer wall speed. For text, raise the threshold or slow the outer wall in a height range.

## `small_support_perimeter_speed` - Small support perimeters

- **Value type**: floats_or_percents, mm/s or %, min 1
- **What it does**: Like Small perimeters but for support and support interface extrusions that the small support perimeters threshold classifies as small. Percent is relative to the support or support interface speed. No effect while the threshold is 0.
- **When to change it**: Use if thin support loops/lines wobble or tear when printed fast.
- **Tradeoffs and interactions**: Always capped by the filament's Max volumetric speed, machine acceleration/jerk limits and cooling slowdown (min layer time). Needs threshold > 0.
- **Typical values**: 50% typical; only matters with tall thin tree supports.
- **Gotchas**: Added in OrcaSlicer 2.5.0 alpha; absent in older builds.
- **Sources**: https://www.orcaslicer.com/wiki/releases/release_2_5_0_alpha

## `small_support_perimeter_threshold` - Small support perimeters threshold

- **Value type**: floats, mm, min 0
- **What it does**: A support line or loop is small if no longer than 2π x this value (1 mm covers lines up to about 6.28 mm). 0 (default) disables.
- **When to change it**: Set above 0 only when small support features need slowing.
- **Tradeoffs and interactions**: Enables small_support_perimeter_speed.
- **Typical values**: 0 (disabled) default; 1-3 mm if used.
- **Gotchas**: Added in OrcaSlicer 2.5.0 alpha; absent in older builds.
- **Sources**: https://www.orcaslicer.com/wiki/releases/release_2_5_0_alpha

