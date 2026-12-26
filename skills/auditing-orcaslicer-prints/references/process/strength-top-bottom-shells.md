# process > Strength > Top/bottom shells

Settings type: process. Settings page: Strength > Top/bottom shells.

This group controls the solid skins above and below the sparse infill: how many layers or how much thickness they have, what pattern and density the outermost skin uses, how far surfaces are expanded to bridge gaps, in what order center-based patterns are laid, and at what angle lines run. Shell layers and shell thickness work together (the larger result wins); pattern, fill order, global fill and center settings only affect the single outermost surface layer, while layers beneath use the internal solid infill pattern.

## `top_shell_layers` - Top solid layers

- **Value type**: int, layers, min 0.
- **What it does**: Number of solid layers in the top shell, including the visible top surface layer. If layers x layer height is below `top_shell_thickness`, extra layers are added automatically. 0 means no top solid layers (only the thickness setting can still add some, unless it is also 0).
- **When to change it**: Pillowing, holes or visible infill pattern through the top skin (raise it); wanting faster or lighter prints for hidden tops (lower it); after changing layer height to keep skin thickness similar.
- **Tradeoffs and interactions**: More layers give a smoother, stronger top and hide infill, at the cost of time and material. The thickness setting overrides it upward only. Sparse infill below only needs enough layers to bridge it.
- **Typical values**: 0.4 nozzle at 0.2 mm layers: 4-5 (about 0.8-1.0 mm); at 0.1 mm layers 6-9; 0.6 nozzle at 0.3 mm: 3-4. Wiki recommends at least 3. Same across PLA/PETG/ABS/TPU; low infill density and heavy cooling (PLA) need more. Firmware independent.
- **Gotchas**: One top layer is a bridge over infill, so effective smooth layers are count minus one. Count is not thickness: lowering layer height without raising count makes thin skins (the thickness setting guards this).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells ; https://www.orcaslicerguide.com/blog/orca-slicer-top-surface-pattern
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: Raised features move the shells: under raised letters the shell count is already met by the letter layers, so a few layers down the area under them goes back to sparse infill while the floor around them stays solid. Result: letter-shaped sparse islands too thin for infill lines (see minimum_sparse_infill_area).

## `top_shell_thickness` - Top shell thickness

- **Value type**: float, mm, min 0.
- **What it does**: Minimum top skin thickness. If top layers x layer height is smaller, the slicer adds layers. 0 disables it so only the layer count matters.
- **When to change it**: When you use variable layer height or small layer heights and want skin thickness to stay constant without retuning layer count.
- **Tradeoffs and interactions**: Can only add layers, never remove them. Effective layers = max(top_shell_layers, ceil(thickness / layer height)).
- **Typical values**: 0.6-1.0 mm for 0.4 nozzle; 0.8-1.2 mm for 0.6 nozzle; 0 to rely on layer count. Material and firmware independent.
- **Gotchas**: A value of 0.7 at 0.2 mm layers gives 4 layers (rounds up), so it can silently exceed a lower layer count you set.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells

## `top_surface_density` - Top surface density

- **Value type**: percent, %, 0-100.
- **What it does**: Fill density of the outermost top layer. 100% is fully solid. Lower values give a textured, sparse top following the chosen pattern. 0% leaves only the walls on the top layer.
- **When to change it**: Aesthetic or functional textures (grip, lattice look, soft-touch tops). Leave at 100% otherwise.
- **Tradeoffs and interactions**: Lowers material use and time but exposes the layer below; ironing and top surface expansion do nothing at 0% (expansion needs a usable fill). Not a fix for over-extrusion (per its own description).
- **Typical values**: 100% in all cases; 40-80% only for decorative texture.
- **Gotchas**: Does not change the layers beneath; with a low value the visible texture mixes pattern and gaps.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells ; https://www.orcaslicerguide.com/blog/orca-slicer-top-surface-pattern

## `bottom_surface_density` - Bottom surface density

- **Value type**: percent, %, 10-100.
- **What it does**: Fill density of the outermost bottom layer (the first layer on the bed, and underside surfaces above supports; bridge infill excluded).
- **When to change it**: Rarely; textured undersides, or saving material on sacrificial faces.
- **Tradeoffs and interactions**: Lowering hurts bed adhesion and the first-layer finish. Cannot go below 10%.
- **Typical values**: 100% always.
- **Gotchas**: Metadata warns lowering may negatively affect bed adhesion. Not meant to cure elephant foot or over-extrusion.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells

## `bottom_shell_layers` - Bottom shell layers

- **Value type**: int, layers, min 0.
- **What it does**: Number of solid layers at the bottom, including the first layer. More are added if thickness would be below `bottom_shell_thickness`. 0 gives no bottom solid layers.
- **When to change it**: Infill showing through the underside, weak bottoms, or to save time on parts where bottom strength is irrelevant.
- **Tradeoffs and interactions**: Time and material vs. a robust base; also affects first-layer rigidity and elephant foot visibility. Interacts with `bottom_shell_thickness`.
- **Typical values**: 0.4 nozzle at 0.2 mm: 3-4; 0.6 nozzle: 3. Same for PLA, PETG, ABS, TPU.
- **Gotchas**: Bottom layers over supports use the same count, so supported undersides get solid skins too.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells

## `bottom_shell_thickness` - Bottom shell thickness

- **Value type**: float, mm, min 0.
- **What it does**: Minimum thickness of the bottom skin; adds layers if the count is too thin. 0 disables.
- **When to change it**: Keep skin thickness constant across layer height changes.
- **Tradeoffs and interactions**: Only raises the layer count. Works like the top counterpart.
- **Typical values**: 0 to 0.6 mm for 0.4 nozzle; 0.6-0.8 for 0.6 nozzle.
- **Gotchas**: Can silently override a lower bottom layer count.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells

## `top_surface_pattern` - Top surface pattern

- **Value type**: enum: monotonic (Monotonic), monotonicline (Monotonic line), rectilinear (Rectilinear), alignedrectilinear (Aligned Rectilinear), concentric (Concentric), contourconcentric (Contour Concentric), spiralinset (Spiral Inset), hilbertcurve (Hilbert Curve), archimedeanchords (Archimedean Chords), octagramspiral (Octagram Spiral).
- **What it does**: Line pattern of the outermost top layer only; layers below use the internal solid infill pattern. Monotonic orders lines so neighbors are always printed in the same direction, giving even light reflection.
- **When to change it**: Monotonic line for flat tops (wiki's usual recommendation); concentric/contour concentric for round parts; Archimedean/Octagram/Hilbert as decorative choices.
- **Tradeoffs and interactions**: Monotonic line keeps fill off the perimeter (possible fine gap at wall edge). Concentric on rectangles repeats corners. Fill order, global fill and center settings apply only to some patterns. Ironing follows the top direction.
- **Typical values**: monotonicline or monotonic for all nozzles and materials; rectilinear for speed. Klipper with pressure advance prints the same, but high-accel firmware may show ringing on dense monotonic zigzags.
- **Gotchas**: Issue #2892 (1.8.0): user reported Monotonic line looking like Monotonic; maintainer found correct G-code and suspected ooze/gap fill/PA, no confirmed fix. Always check Preview.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells ; https://www.orcaslicerguide.com/blog/orca-slicer-top-surface-pattern ; https://github.com/OrcaSlicer/OrcaSlicer/issues/2892

## `top_surface_expansion` - Top surface expansion

- **Value type**: float, mm, min 0 (Advanced).
- **What it does**: Grows top surfaces by this distance to merge separate top areas and fill holes, e.g. text on a plane, so the top is one continuous path. Applied to the original top surface before bridging/overhang detection. 0 disables. Requires top layers > 0 and density > 0%. With "Only one wall on top", expansion removes inner walls over the top rather than rerouting around features.
- **When to change it**: Raised text or small features on a flat top that leave holes or seams; lattice-like tops.
- **Tradeoffs and interactions**: Better continuity and finish; surfaces may now touch outer walls and leave contraction (hull-line) marks, countered by the margin setting. Interacts with only-one-wall-on-top and Arachne.
- **Typical values**: 0 default; 0.4-1.0 mm (about one nozzle width up) when needed. (unverified for exact ranges)
- **Gotchas**: Related bugs around one wall on top with expansion were reported and fixed (issue #17300, PR #17597, per search snippets only; pages not opened). Feature comes from PR #14296 (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells

## `top_surface_expansion_margin` - Top expansion wall margin

- **Value type**: float, mm, 0-10 (Advanced).
- **What it does**: Clearance kept between an expanded top surface and the walls, measured from the band the walls occupy, preventing contraction marks on outer walls.
- **When to change it**: When expansion is on and you see a visible line on the outer wall at the top surface edge.
- **Tradeoffs and interactions**: Larger margin leaves a gap near walls (less merging). No effect when expansion is 0.
- **Typical values**: 0 with expansion off; 0.1-0.4 mm when expansion is used. (unverified)
- **Gotchas**: none known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells

## `top_surface_expansion_direction` - Top expansion direction

- **Value type**: enum: inward_and_outward (Inward and Outward), inward (Inward), outward (Outward).
- **What it does**: Inward grows into holes left by features rising from the top; Outward grows the outer edge to connect surfaces split by features such as a lattice; both does both.
- **When to change it**: Inward for text or embossed features; outward for lattice or divided tops.
- **Tradeoffs and interactions**: Only matters when expansion > 0.
- **Typical values**: inward_and_outward (default).
- **Gotchas**: none known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells

## `bottom_surface_expansion` - Bottom surface expansion

- **Value type**: float, mm, min 0 (Advanced).
- **What it does**: Expands bottom surfaces above the first layer (bridges included) so bottom or bridge infill runs continuously across supporting features such as posts. Never grows into a top surface; a narrow overhang strip (under two infill lines) is excluded. 0 disables. Needs bottom layers > 0. Wiki says it is a nightly-build feature.
- **When to change it**: Plates printed over posts or pillars, where split bridges look messy.
- **Tradeoffs and interactions**: Continuous anchored bridging vs. altered bridge geometry; margin prevents wall marks.
- **Typical values**: 0 default; about one line width when needed. (unverified)
- **Gotchas**: Not in stable builds at time of the wiki page; availability depends on version.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells

## `bottom_surface_expansion_margin` - Bottom expansion wall margin

- **Value type**: float, mm, 0-10 (Advanced).
- **What it does**: Keeps expanded bottom surfaces away from walls to avoid contraction marks on outer walls.
- **When to change it**: Marks on walls where an expanded bottom surface meets them.
- **Tradeoffs and interactions**: Only matters with bottom expansion > 0.
- **Typical values**: 0; 0.1-0.4 with expansion. (unverified)
- **Gotchas**: none known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells

## `bottom_surface_expansion_direction` - Bottom expansion direction

- **Value type**: enum: inward_and_outward, inward, outward.
- **What it does**: Inward fills holes under supporting parts (posts under a plate); outward extends the surface edge further over the supporting part; both does both.
- **When to change it**: Tune bridging over posts; otherwise leave default.
- **Tradeoffs and interactions**: Only active with bottom expansion > 0.
- **Typical values**: inward_and_outward.
- **Gotchas**: none known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells

## `bottom_surface_pattern` - Bottom surface pattern

- **Value type**: enum, same ten options as top_surface_pattern (monotonic, monotonicline, rectilinear, alignedrectilinear, concentric, contourconcentric, spiralinset, hilbertcurve, archimedeanchords, octagramspiral).
- **What it does**: Line pattern of the outermost bottom layer (first layer on the bed or underside over supports), excluding bridge infill.
- **When to change it**: Rectilinear or monotonic for adhesion and speed; concentric patterns for round bases or a decorative bed side (use inward fill order for adhesion).
- **Tradeoffs and interactions**: Affects first-layer adhesion and the look of the bed-side face; center-based patterns pair with bottom fill order.
- **Typical values**: monotonic or rectilinear for all nozzles and materials; textured PEI users sometimes choose concentric for appearance.
- **Gotchas**: Only the outermost layer follows it.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells

## `top_surface_fill_order` - Top surface fill order

- **Value type**: enum: default (Default), outward (Outward), inward (Inward).
- **What it does**: For center-based patterns (Concentric, Contour Concentric, Spiral Inset, Archimedean Chords, Octagram Spiral): outward starts at the center and pushes excess material to the edge; inward starts at the edge ending in tight center curves; default is shortest path, either direction.
- **When to change it**: Outward for top surfaces with concentric-type patterns to hide defects.
- **Tradeoffs and interactions**: Outward and inward already behave like global fill. No effect on rectilinear/monotonic patterns.
- **Typical values**: outward for center-based top patterns; default otherwise.
- **Gotchas**: Irrelevant for line-based patterns.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells

## `bottom_surface_fill_order` - Bottom surface fill order

- **Value type**: enum: default, outward, inward.
- **What it does**: Same as the top counterpart for bottom surfaces. Inward begins with wide outer curves, which adhere better; outward starts at the center.
- **When to change it**: Inward when a concentric-style bottom has center adhesion problems.
- **Tradeoffs and interactions**: Only for center-based patterns.
- **Typical values**: inward for center-based bottom patterns; default otherwise.
- **Gotchas**: Irrelevant for line-based patterns.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells

## `top_surface_global_fill` - Top surface global fill

- **Value type**: bool (0/1), Advanced.
- **What it does**: Fills each top surface in one sweep across holes instead of filling areas around holes separately, avoiding a visible seam where areas meet. Works with Monotonic line, Rectilinear, Aligned Rectilinear, Contour Concentric, Archimedean Chords, Octagram Spiral; the checkbox shows only with default fill order for the last three.
- **When to change it**: Tops with holes or pillars crossing them where a seam line is visible.
- **Tradeoffs and interactions**: More travel and longer print and slicing time (slower with Avoid crossing walls); separate non-touching surfaces still fill separately. Printing infill before walls can reduce marks on hole walls.
- **Typical values**: off by default; on for cosmetic tops with holes.
- **Gotchas**: Nightly-build feature per the wiki; Bambu Studio's "Global monotonic line" imports as Monotonic line with global fill on.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: Measured cost on a 57 x 54 x 28 mm box with pockets, with reduce_crossing_wall on: travel went from 31.6 m / 423 s to 54.5 m / 661 s and the print from 1h21m07s to 1h25m34s; turning it off restored the time. The gain was cosmetic only, so it was dropped.

## `bottom_surface_global_fill` - Bottom surface global fill

- **Value type**: bool (0/1), Advanced.
- **What it does**: Same as top global fill, for bottom surfaces.
- **When to change it**: Bottoms with holes where a seam is visible.
- **Tradeoffs and interactions**: More travel; first layer always prints walls first, so infill-first ordering does not reduce hole-wall marks on the bed layer.
- **Typical values**: off.
- **Gotchas**: Nightly-build feature; availability depends on version.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells

## `top_layer_direction` - Top layer direction

- **Value type**: float, degrees, -1 to 360.
- **What it does**: Fixed angle for top solid infill and ironing lines. -1 follows the default solid infill direction (alternating per layer).
- **When to change it**: To align top lines with the part's long edge for appearance, or to set ironing angle.
- **Tradeoffs and interactions**: Fixed angle ignores per-layer rotation; affects the visible grain. Wiki mentions aligning directions to the model.
- **Typical values**: -1 default; 0, 45 or 90 for a deliberate look.
- **Gotchas**: Not for center-based patterns, which have no line angle (inferred, unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells

## `bottom_layer_direction` - Bottom layer direction

- **Value type**: float, degrees, -1 to 360.
- **What it does**: Fixed angle for bottom solid infill lines; -1 follows the default solid infill direction.
- **When to change it**: Aligning first-layer lines with the bed's texture or part geometry.
- **Tradeoffs and interactions**: Only affects the bottom layer.
- **Typical values**: -1.
- **Gotchas**: none known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells

## `center_of_surface_pattern` - Center surface pattern on

- **Value type**: enum (Expert): each_surface (Each Surface), each_model (Each Model), each_assembly (Each Assembly).
- **What it does**: Chooses the centering point for Archimedean Chords and Octagram Spiral: per surface region, per connected body (touching parts share), or one shared center for the whole assembly.
- **When to change it**: each_assembly for articulated or multi-part models needing a continuous pattern across parts.
- **Tradeoffs and interactions**: Only relevant for the two centered patterns.
- **Typical values**: each_surface.
- **Gotchas**: Irrelevant with all other patterns.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells

## `top_bottom_infill_wall_overlap` - Top/Bottom solid infill/wall overlap

- **Value type**: percent, % (Advanced).
- **What it does**: Enlarges top solid infill slightly so it overlaps the walls for bonding and fewer pinholes where infill meets walls. Percentage relative to inner wall line width (Classic: half inner-wall spacing plus half internal-solid-infill spacing; Arachne: inner-wall spacing; one wall: outer-wall spacing). Monotonic line behaves differently from Monotonic and Rectilinear.
- **When to change it**: Pinholes or gaps at the top-surface/wall junction (raise); bulging or blobs at wall edges (lower).
- **Tradeoffs and interactions**: Better bonding vs. possible over-extrusion marks on walls. Depends on the top pattern.
- **Typical values**: 25-30% starting point per wiki; same for 0.4 and 0.6.
- **Gotchas**: Percent is not of nozzle diameter.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_top_bottom_shells
