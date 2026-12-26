# process > Quality > Precision

Settings type: process. Settings page: Quality > Precision.

This group controls geometric accuracy of the sliced result: how the mesh is sliced and repaired (gap closing, resolution), how G-code curves are encoded (arc fitting), dimensional corrections (elephant foot, XY contour/hole compensation, precise wall, precise Z height) and the polyhole conversion of round holes. Most are corrections for a specific symptom and should stay at neutral values until calibration shows a need. Resolution and arc fitting interact: walls and surfaces are fitted to arcs within the resolution tolerance.

## `slice_closing_radius` - Slice gap closing radius

- **Value type**: float, mm, min 0 (advanced mode).
- **What it does**: Cracks narrower than 2x this radius are filled while the triangle mesh is sliced into layer polygons. It is a morphological close on the slice, used to repair non-manifold or cracked meshes.
- **When to change it**: Only when a model has hairline gaps or slivers between touching shells that slice as missing material. Not needed for clean meshes.
- **Tradeoffs and interactions**: Larger values heal bigger cracks but also close real narrow features (thin slots, fine gaps) and reduce effective resolution. Independent of `resolution`.
- **Typical values**: Project value 0.049; the commonly shipped default is about 0.049 mm (unverified). Any nozzle: keep below ~0.1 mm; same for all materials and firmware.
- **Gotchas**: The wiki says to keep it reasonably low. Raising it to hide mesh errors silently deletes small real gaps; repairing the mesh is preferable.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_precision

## `elefant_foot_compensation` - Elephant foot compensation

- **Value type**: float, mm, min 0 (advanced mode).
- **What it does**: Shrinks the first layer contour inward so the squished bottom edge does not flare outward. 0 disables it. With `elefant_foot_compensation_layers` > 1 the shrink tapers linearly: 0.25 mm over 5 layers gives 0.25, 0.2, 0.15, 0.1, 0.05 mm. Applies only when printing directly on the plate; skipped with a raft.
- **When to change it**: Bottom edge bulges, parts with a tight-fit base do not mate, or the first layer is visibly wider than the model on a hot bed (PETG, ABS, ASA with 80-110 C beds, or heavy squish).
- **Tradeoffs and interactions**: Too high shrinks the footprint so the brim looks detached in preview and bed adhesion on small contact areas drops. Wiki suggests enabling "Brim use EFC outline" for high values. It masks, rather than fixes, bad Z offset, first-layer flow or bed temperature; fix those first.
- **Typical values**: 0.1-0.2 mm for a 0.4 nozzle is the usual range reported by guides (0.15-0.2 for Bowden, 0.1-0.15 direct drive); the project value is 0.15. The wiki example uses 0.25. 0.6 nozzle: similar or slightly higher as squish is larger (unverified). PLA on cooler beds needs less than PETG/ABS. Same on Klipper and Marlin.
- **Gotchas**: Sign: positive value shrinks in OrcaSlicer/Prusa, Cura uses a negative number. Preview shows a gap between brim and part that closes in the real print. One user on the Bambu forum still had elephant foot at 0.25, cause was Z offset.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_precision, https://slicerguide.com/posts/elephant-foot-compensation/

## `elefant_foot_compensation_layers` - Elephant foot compensation layers

- **Value type**: int, layers, min 1 (advanced mode).
- **What it does**: Number of layers over which the compensation tapers. 1 means only the first layer is shrunk; N means the first layer gets the full value and it decreases linearly, reaching zero after N layers.
- **When to change it**: When the flare extends above the first layer (taller bulge, typically with large squish or hot enclosed chambers), so a single-layer correction leaves a step.
- **Tradeoffs and interactions**: More layers produce a smoother taper but shrink more of the lower wall, and weaken the bottom edge. Works with `elefant_foot_layers_density`; the bottom shell layer count should be at least this many.
- **Typical values**: 1 for most setups (project value 1); 2-3 for pronounced flare on ABS/ASA or PETG. Same for 0.4/0.6 nozzles.
- **Gotchas**: Not a distance setting; the amount is set by `elefant_foot_compensation`. Ignored with a raft.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_precision, https://slicerguide.com/posts/elephant-foot-compensation/

## `elefant_foot_layers_density` - Elephant foot layers density

- **Value type**: percent, 50-100 % (expert mode).
- **What it does**: Lowers internal solid infill density on the compensated layers above the bottom layer to reduce extra material and ripples. Density ramps linearly back to 100 % across the compensated layers. 100 % disables it. Only affects internal solid infill, not sparse infill, top surfaces or the bottom layer.
- **When to change it**: Ripples or nozzle scraping/over-extrusion just above the first layer when using multi-layer compensation with high squish.
- **Tradeoffs and interactions**: Lower density weakens the bottom solid layers slightly. Requires `elefant_foot_compensation_layers` > 1 to have an effect beyond layer 2. Bottom shell layers should be >= compensation layers.
- **Typical values**: Wiki suggests 80-90 % with 1-2 compensation layers as a start; leave at 100 % otherwise (project value 100%).
- **Gotchas**: Newer option; the wiki marks no numeric default besides 100 %.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_precision, https://slicerguide.com/posts/elephant-foot-compensation/

## `xy_contour_compensation` - X-Y contour compensation

- **Value type**: float, mm, any sign (advanced mode).
- **What it does**: Offsets all outer contours in XY on every layer. Positive grows, negative shrinks. 0 is off.
- **When to change it**: Printed outer dimensions consistently differ from the model (a 20.00 mm cube measures 20.15), e.g. after tolerance calibration for functional parts.
- **Tradeoffs and interactions**: Affects all layers, unlike elephant foot compensation (first layers). Combine with `xy_hole_compensation` for mating parts. Flow ratio and extrusion width errors should be fixed first, since they cause the same symptom.
- **Typical values**: 0 by default; real corrections are normally -0.02 to -0.15 mm for over-extruded prints, material dependent (PETG/TPU often differ from PLA) (unverified). Same for 0.4 and 0.6.
- **Gotchas**: Compensates a symptom; per-filament shrinkage (ASA/ABS) is better handled by scaling. The wiki gives no typical numbers.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_precision

## `xy_hole_compensation` - X-Y hole compensation

- **Value type**: float, mm, any sign (advanced mode).
- **What it does**: Offsets holes in XY. Positive enlarges holes, negative shrinks them. 0 is off.
- **When to change it**: Holes print undersized (bolts or pins do not fit), the usual case since holes print about 0.1-0.3 mm tight.
- **Tradeoffs and interactions**: Acts on holes only; contour has its own setting. Works with polyholes: polyhole geometry is computed from nozzle size and diameter and is a separate correction, so do not double-compensate by stacking both without testing.
- **Typical values**: 0 default; +0.05 to +0.2 mm is a typical correction for 0.4 nozzles with PLA/PETG (unverified, calibrate with a hole test).
- **Gotchas**: Large positive values can thin the wall around small holes. Applies to all holes including non-functional ones.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_precision

## `resolution` - Resolution

- **Value type**: float, mm, min 0 (advanced mode).
- **What it does**: Tolerance used to simplify model contours before G-code generation, reducing points and G-code lines. Smaller means higher fidelity and slower slicing. 0 disables simplification (project value 0), a very detailed output.
- **When to change it**: Huge G-code files, slow slicing or controller stalls on dense meshes (raise to 0.01-0.05); or loss of fine curve detail from a coarse value (lower it).
- **Tradeoffs and interactions**: With arc fitting enabled, walls and surfaces are fitted within this tolerance, so resolution also sets the arc fit error. Sparse Infill Smooth Factor corners follow resolution down to 0.005 mm. Very small values plus no arc fitting on Marlin/8-bit boards can overrun the serial/SD planner with tiny segments.
- **Typical values**: Orca default is about 0.012 mm (unverified); 0 or 0.01 for Klipper machines with strong MCUs; 0.02-0.05 for large models on weak hardware. Same for all nozzle sizes and materials.
- **Gotchas**: Value 0 is not "most accurate and free"; it may bloat G-code. The wiki says raise it for large models on weak hardware.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_precision
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: 0 against 0.012 (same slice also changed gap fill and accelerations): box G-code G1 moves 50,702 to 49,664 and arcs 1,006 to 1,484; lid G1 13,011 to 11,199, file 12% smaller. Fewer moves matter when streaming over USB serial (OctoPrint, 115200 baud).

## `enable_arc_fitting` - Arc fitting

- **Value type**: enum: `disabled` (Disabled), `enabled` (Enabled), `sparse_infill` (Sparse infill only) (advanced mode).
- **What it does**: Replaces runs of short G1 segments with G2/G3 arc moves. Enabled fits all toolpaths (walls and surfaces within `resolution`, infill, supports and wipe tower with fixed tolerances). Sparse infill only fits arcs on sparse infill, leaving walls G1. Disabled uses only G1.
- **When to change it**: Marlin/Prusa-style firmware with G2/G3 support: enable for smaller files and smoother curves. Klipper: disable (or sparse infill only). Any firmware ignoring G2/G3: disable.
- **Tradeoffs and interactions**: Klipper splits arcs back into lines at the `[gcode_arcs] resolution` (default 1.0 mm), which lowers surface quality and may increase print time; older release notes told Klipper users to set resolution: 0.1. Unavailable on belt printers and while extrusion rate smoothing is enabled (enabling smoothing turns arcs off). On 8-bit boards, arc-to-segment conversion adds CPU load, causing slowdowns. A .gcode.3mf already shrinks files more than arcs do.
- **Typical values**: Marlin: enabled. Klipper: disabled (wiki) or sparse infill only. Project value: enabled; check the project's firmware before keeping it. Independent of nozzle and material.
- **Gotchas**: Qidi profiles were changed to disable it for rougher 0.5-1.0 mm segments on Klipper. One report claims Klipper crashed mid-print with arc fitting; another a 100 % CPU stall (from search snippets, not opened).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_precision
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: Prusa MK3S firmware accepted the G2/G3 moves. With resolution 0 it fitted 39 arcs on a small lid and 1,006 on a 28 mm box; with resolution 0.012, 132 and 1,484. Effect on print quality not measured.

## `precise_z_height` - Precise Z height

- **Value type**: bool (advanced mode). Experimental.
- **What it does**: Fine-tunes the last few (about five) layer heights so the object's top matches the model height even if it is not a multiple of the layer height. A 20.1 mm cube at 0.2 mm layers would otherwise be 20.2 mm.
- **When to change it**: Exact-height parts (stacking, fit-to-gap) whose height is not a layer multiple.
- **Tradeoffs and interactions**: Top layers get non-uniform heights, which can change top surface appearance and interact with variable layer height. Experimental.
- **Typical values**: Off (project value 0) for nearly everything; on only for height-critical parts. Same across materials and nozzles.
- **Gotchas**: Marked experimental in the tooltip; the simplest alternative is adjusting model height to a layer multiple.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_precision

## `precise_outer_wall` - Precise wall

- **Value type**: bool (simple mode).
- **What it does**: Adjusts outer wall spacing to remove overlap between the outer wall and the adjacent inner wall, improving dimensional accuracy and layer consistency. Ignored for outer-inner or inner-outer-inner wall sequences.
- **When to change it**: Enable for dimensional accuracy with inner-first wall order; also recommended on the wall page when printing infill first, to stop infill pushing the outer wall out.
- **Tradeoffs and interactions**: Depends on wall order (`wall_sequence`); has no effect for outer-first orders. Slightly weaker wall bonding as overlap is removed (wiki says without weakening the part).
- **Typical values**: On for accuracy (project value 1); applies equally to 0.4/0.6 nozzles and all materials.
- **Gotchas**: Label says "Precise wall" while the key is `precise_outer_wall`. Silently inactive with the wall orders above.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_precision, https://github.com/OrcaSlicer/OrcaSlicer/wiki/quality_settings_wall_and_surfaces
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: Ignored, with a warning on every slice, when wall_sequence is outer/inner or inner/outer/inner (verified).

## `hole_to_polyhole` - Convert holes to polyholes

- **Value type**: bool (advanced mode).
- **What it does**: Detects almost-circular holes spanning more than one layer (or on the first layer) and replaces them with polygons computed from nozzle size and the largest diameter, so printed holes match the nominal diameter (polyhole technique from Hydraraptor, via SuperSlicer). Only convex holes with more than 8 points are considered.
- **When to change it**: Functional holes for bolts, pins and bearings that print undersized.
- **Tradeoffs and interactions**: Holes become visibly polygonal. Affects bridging direction on partially bridged counterbores. Controlled by the threshold, twist and max-edges settings, which only appear when this is on.
- **Typical values**: Off for aesthetic prints; on for functional parts, often with 0.4 nozzles (project value 0).
- **Gotchas**: Issue #2877: users surprised when holes became octagons; maintainers closed it as intended behavior. Issue #4890: counterbore bridging direction changed (closed not planned).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_precision, https://github.com/OrcaSlicer/OrcaSlicer/issues/2877

## `hole_to_polyhole_threshold` - Polyhole detection margin

- **Value type**: float_or_percent, mm or % of radius (advanced mode).
- **What it does**: Maximum deviation of a hole point from the estimated circle radius for the hole to count as circular. Needed since exported cylinders are triangulated unevenly.
- **When to change it**: Increase when round holes in coarse meshes are not converted; decrease when non-circular shapes (ovals) are wrongly converted.
- **Tradeoffs and interactions**: Larger margin detects more holes but risks distorting near-round shapes. Only shown when `hole_to_polyhole` is on.
- **Typical values**: Project value 0.01 mm; percent forms such as 20% appear in CLI examples (unverified for use).
- **Gotchas**: Percent is relative to radius. The wiki gives no tuning guidance.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_precision

## `hole_to_polyhole_twisted` - Polyhole twist

- **Value type**: bool (advanced mode).
- **What it does**: Rotates the polygon each layer (five orientations repeating every five layers) so corners do not stack vertically.
- **When to change it**: Leave on for holes that mate with round pins or screws; turn off if you want aligned flats (e.g. hex nut traps via polyhole, unusual).
- **Tradeoffs and interactions**: Smoother hole walls; slight visual spiral. Only shown when `hole_to_polyhole` is on.
- **Typical values**: On when polyholes are used (project value 1).
- **Gotchas**: None known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_precision

## `hole_to_polyhole_max_edges` - Maximum Polyhole edge count

- **Value type**: int, min 3 (expert mode).
- **What it does**: Caps the number of edges of a polyhole. Edge count is roughly twice the hole diameter in mm for a 0.4 nozzle (min 3), so the default 50 caps holes over about 25 mm.
- **When to change it**: Raise for large holes that should keep more sides; lower to keep holes visibly simpler.
- **Tradeoffs and interactions**: Higher gives rounder big holes; only matters for large holes. Only shown when `hole_to_polyhole` is on.
- **Typical values**: 50 (project value 50) is the default; scale with nozzle (a 0.6 nozzle yields fewer edges naturally, unverified).
- **Gotchas**: Added in a late PR (#12349), so absent in older builds (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_precision
