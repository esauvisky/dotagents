# printer > Basic information > Extruder Clearance

Settings type: printer. Settings page: Basic information > Extruder Clearance.

These four values describe the toolhead and gantry geometry so OrcaSlicer can check collisions when printing "By object" (sequential) mode. Finished objects stay on the bed while later ones print, so the nozzle, carriage, X rod and lid must clear them. They are hardware dimensions: measure them on the real machine. They have no effect in "By layer" mode (the check never runs there).

## `extruder_clearance_radius` - Radius

- **Value type**: float, mm, min 0, Advanced mode.
- **What it does**: Radius of the keep-out circle around the nozzle. In by-object mode, objects must be spaced so the head, swept over this radius, does not touch already-printed objects. Newer builds (PR #15544) use radius/2 as the rod's Y reach around an object's footprint, and the larger of radius/2 and dist_to_rod for the above-rod range.
- **When to change it**: Head or fan duct hits finished parts in by-object mode, or the plate refuses to arrange because spacing is needlessly large. Set it from the measured toolhead footprint.
- **Tradeoffs and interactions**: Larger is safer but forces wider spacing between objects and fewer objects per plate. Works with `extruder_clearance_dist_to_rod`, `extruder_clearance_height_to_rod` and `extruder_clearance_height_to_lid`.
- **Typical values**: Profile-dependent hardware value, not by nozzle or material. Seen in profiles: 40 (old generic default per r6e reference), 65 (Bambu-style), 72.5 (Snapmaker U1), 32.5 half-value cases. Same for Marlin and Klipper (unverified for Klipper specifically).
- **Gotchas**: Values copied from another printer give false results either way. A PR reported 40 mm too low on one printer, causing head collisions on printed models. Auto-arrange uses a different rule than the checker, so it may not find a valid layout.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_extruder_clearance ; https://www.orcaslicerguide.com/blog/orca-slicer-print-by-object ; https://github.com/OrcaSlicer/OrcaSlicer/pull/15544

## `extruder_clearance_height_to_lid` - Height to lid

- **Value type**: float, mm, min 0, Advanced mode.
- **What it does**: Vertical distance from the nozzle tip to the printer lid/top frame. In by-object mode, a finished object taller than this would hit the lid when the head moves over it, so objects exceeding it are rejected ("too tall"). Meaningful on enclosed printers.
- **When to change it**: Printer has an enclosure lid or top gantry and by-object plates are refused or collide at height. Measure from nozzle tip to the lowest lid part. Open-frame machines still use it as a height cap.
- **Tradeoffs and interactions**: Lower value limits the max height of by-object prints. When the lid is lower than the rod (e.g. Ender-3 V3 KE: lid 34, rod 47), the lid value governs and rod-height analysis is skipped for such objects.
- **Typical values**: Hardware specific; 140 in this project's profile. Independent of nozzle/material/firmware.
- **Gotchas**: Underestimating real clearance wrongly blocks tall objects; overestimating risks a crash. Finished part height must stay below both rod and lid distances.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_extruder_clearance ; https://www.orcaslicerguide.com/blog/orca-slicer-print-by-object ; https://github.com/OrcaSlicer/OrcaSlicer/pull/15544

## `extruder_clearance_height_to_rod` - Height to rod

- **Value type**: float, mm, min 0, Advanced mode.
- **What it does**: Distance from the nozzle tip to the underside of the lower X gantry rod. Only material above this height can touch the rod. Objects shorter than it can be passed under; taller ones must be placed outside the rod's sweep band in Y. A raft height is subtracted from it.
- **When to change it**: Gantry-style printers (Bambu A1/P1, Ender-style, Snapmaker U1) where by-object ordering reports "too tall" or the rod strikes a finished part. Measure with a gauge.
- **Tradeoffs and interactions**: Higher lets taller prints sequence with tight spacing; too high risks the rod hitting parts. Interacts with `extruder_clearance_radius` and `extruder_clearance_dist_to_rod` (Y reach of the rod) and `height_to_lid`.
- **Typical values**: 36 in this project's profile; U1 27.5 mm (gauge measured 27.2 to 27.4); Ender-3 V3 KE 47. Hardware dependent.
- **Gotchas**: OrcaSlicer 2.5.2+ checks rod clearance more strictly; PR #15544 refined it to measure only geometry above rod height. Skirt/draft shield reaching the rod keeps the full-footprint test.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_extruder_clearance ; https://github.com/OrcaSlicer/OrcaSlicer/pull/15544 ; https://www.orcaslicerguide.com/blog/orca-slicer-print-by-object

## `extruder_clearance_dist_to_rod` - Distance to rod

- **Value type**: float, mm, min 0, Advanced mode.
- **What it does**: Horizontal distance from the nozzle tip to the rod's farther edge. Defines how far in Y the rod reaches from the nozzle, so it sets the keep-out band around objects taller than the rod height. Also sizes the keep-out band swept around a prime tower printed with no sparse layers.
- **When to change it**: Rod collides with a tall finished part despite the radius being right, or multi-material plates reserve the wrong space around the prime tower.
- **Tradeoffs and interactions**: The newer check uses max(radius/2, dist_to_rod) for above-rod objects; if it is smaller than radius/2 it has no effect. Larger values widen required spacing.
- **Typical values**: 40 in this project's profile; A1 mini 56.5 (radius/2 = 32.5 was too small). Hardware dependent.
- **Gotchas**: Older builds ignored it in favor of radius/2 only, so results differ across versions.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_extruder_clearance ; https://github.com/OrcaSlicer/OrcaSlicer/pull/15544
