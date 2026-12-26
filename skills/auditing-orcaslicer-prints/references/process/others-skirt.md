# process > Others > Skirt

Settings type: process. Settings page: Others > Skirt.

The skirt is one or more loops printed around the objects (or around each object) on the first layers, before the objects themselves. It primes the nozzle, and with a draft shield it becomes a tall wall that protects warp-prone materials from drafts. Type, loops, distance and start angle control where it goes; speed and minimum length control how it is printed; height, draft shield and single-loop control how tall and how many walls it has after layer 1.

## `skirt_type` - Skirt type

- **Value type**: enum: combined = Combined, perobject = Per object
- **What it does**: Combined prints one skirt around all objects on the plate. Per object gives each object its own skirt; nearby objects whose skirts overlap share one.
- **When to change it**: Use Per object with 'Print sequence: by object' so each object gets primed and shielded. Keep Combined otherwise.
- **Tradeoffs and interactions**: Per object uses more filament and more plate space. Since 2.4.1 per-object skirts stop at the object's own height, ignoring skirt height and draft shield extension.
- **Typical values**: Combined for all-at-once printing; Per object for by-object sequence. Same for all nozzles, materials and firmware.
- **Gotchas**: Issue #14996: per-object skirt does not honor skirt_height / draft shield beyond the object height since 2.4.1 (maintainer calls it expected; open).
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_skirt, https://github.com/OrcaSlicer/OrcaSlicer/issues/14996

## `skirt_loops` - Skirt loops

- **Value type**: int, 0 to 10, simple mode
- **What it does**: Number of skirt loops. 0 disables the skirt.
- **When to change it**: Raise to 2-3 when the nozzle needs more priming (no prime line in start gcode) or a bigger clearance buffer. Set 0 when using a brim for adhesion and a purge line in start gcode.
- **Tradeoffs and interactions**: More loops cost filament and time and enlarge the footprint. Interacts with min_skirt_length (which can add loops) and draft_shield (wall thickness of the shield).
- **Typical values**: 1-2 loops typical; wiki says two is usual. Same for 0.4 and 0.6; 1 loop with a purge line in start gcode (Klipper macros usually purge already).
- **Gotchas**: Object arrangement does not account for loops added by min_skirt_length.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_skirt

## `skirt_speed` - Skirt speed

- **Value type**: float, mm/s, min 0
- **What it does**: Print speed of the skirt. 0 uses the default layer extrusion speed (wiki: first layer uses first-layer infill speed, higher layers use support speed).
- **When to change it**: Lower it if the skirt is used to prime and looks uneven; raise only to save time.
- **Tradeoffs and interactions**: Slow gives reliable priming; very fast may not adhere and can detach. Low priority versus first-layer speed settings.
- **Typical values**: 20-50 mm/s; 0 for default behavior. Not firmware dependent.
- **Gotchas**: Label says 0 means default layer speed, wiki specifies the more exact first-layer infill / support speed split.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_skirt

## `min_skirt_length` - Skirt minimum extrusion length

- **Value type**: float, mm of filament, min 0
- **What it does**: Minimum filament length extruded for the skirt. 0 disables it. If the loops extrude less than this, more loops are added.
- **When to change it**: When the printer has no prime line in start gcode and you want a guaranteed prime amount, e.g. 10-30 mm of filament.
- **Tradeoffs and interactions**: Arrangement and object distance validation ignore the extra loops, so skirt may get close to other objects or the edge; raise skirt_loops instead in that case.
- **Typical values**: 0 by default; 5-20 mm if relying on skirt priming. Same for 0.4/0.6, slightly higher for 0.6.
- **Gotchas**: Extra loops are not considered when arranging objects.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_skirt

## `skirt_distance` - Skirt distance

- **Value type**: float, mm, 0 to 60
- **What it does**: Gap between the skirt and the brim, or the object when there is no brim.
- **When to change it**: Increase when the skirt touches brims or supports, or to leave room to remove it; decrease to save plate space.
- **Tradeoffs and interactions**: Larger gap enlarges footprint and filament use. Measured from the brim, so a draft shield does not intersect brims.
- **Typical values**: 2-5 mm typical; default 2 mm in many profiles. Same across nozzles.
- **Gotchas**: none known
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_skirt

## `skirt_start_angle` - Skirt start point

- **Value type**: float, degrees, -180 to 180
- **What it does**: Angle from the object center where the skirt begins. 0 is the most right (+X) position, counter-clockwise positive.
- **When to change it**: Move the seam of the skirt away from the front or where the nozzle oozes/primes visibly, or to match where the start gcode purge ends.
- **Tradeoffs and interactions**: Cosmetic and priming-position only; no effect on strength.
- **Typical values**: Any; -135 is common as the profile value (unverified).
- **Gotchas**: Metadata lists category 'Support', which is a labeling quirk; it belongs to the skirt.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_skirt

## `skirt_height` - Skirt height

- **Value type**: int, layers, up to 10000, simple mode
- **What it does**: Number of layers the skirt is printed. Used when Draft shield is disabled.
- **When to change it**: 1 for plain priming; 3-5 for a mild wind/ooze shield; more for a taller wall.
- **Tradeoffs and interactions**: Taller skirt costs filament and time. Ignored when draft_shield is enabled (shield follows the tallest object). With per-object skirts it is capped at the object height since 2.4.1.
- **Typical values**: 1 for priming; 3 reasonable for light shielding. Same across nozzles.
- **Gotchas**: Per-object skirts ignore larger heights (issue #14996).
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_skirt, https://github.com/OrcaSlicer/OrcaSlicer/issues/14996

## `single_loop_draft_shield` - Single loop after first layer

- **Value type**: bool
- **What it does**: Limits the skirt/draft shield to one wall after the first layer, whatever skirt_loops is. Extended to the skirt itself by PR #9298.
- **When to change it**: To save filament and time with a tall shield or tall skirt while keeping a multi-loop first layer for priming.
- **Tradeoffs and interactions**: Saves filament, but the thin single wall is less robust and may warp or crack.
- **Typical values**: Off by default; enable with ABS/ASA shields on tall prints to save material (unverified).
- **Gotchas**: Single-wall tall shields can wobble/warp.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_skirt, https://github.com/SoftFever/OrcaSlicer/pull/9298

## `draft_shield` - Draft shield

- **Value type**: enum: disabled = Disabled, enabled = Enabled
- **What it does**: Enabled makes the skirt as tall as the highest printed object; disabled uses skirt_height.
- **When to change it**: ABS/ASA (and other warp-prone materials) on open-frame printers without an enclosure, where drafts cause warping or lifting.
- **Tradeoffs and interactions**: Uses much more filament and time; can trap heat. Unnecessary on enclosed printers. Combine with single_loop_draft_shield to cut cost.
- **Typical values**: Disabled for PLA/PETG/TPU; enabled for ABS/ASA on open frames. Same in Marlin and Klipper.
- **Gotchas**: Per-object skirt with draft shield stops at each object's height since 2.4.1 (issue #14996).
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_skirt, https://github.com/OrcaSlicer/OrcaSlicer/issues/14996

