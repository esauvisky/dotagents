# process > Others > Brim

Settings type: process. Settings page: Others > Brim.

The brim is a flat, single-layer-high set of extra first-layer loops printed around (or inside, or at corners of) a part to increase bed contact and resist warping or knocking over. `brim_type` selects the strategy, `brim_width` sizes it, `brim_object_gap` and `brim_flow_ratio` tune removability and grip, and the ear settings only matter for mouse-ear/painted brims. The leading/extra width keys are for belt printers only.

## `brim_width` - Brim width

- **Value type**: float, mm, 0 to 100.
- **What it does**: Distance from the model to the outermost brim line. 0 means no brim (for outer/inner types). With Mouse Ears selected the field is relabeled "Brim ear radius" and sets each ear's radius. With Painted, ear size comes from the Brim ears painting tool. On belt printers it is the base width that leading/extra widths add to.
- **When to change it**: Corners lifting, tall thin parts, small footprints, ABS/ASA/PA warping: raise it. Part adheres fine: keep 0.
- **Tradeoffs and interactions**: Wider = better adhesion, more material, more time, harder cleanup, more bed area. Ignored by `no_brim`. Auto type computes its own width.
- **Typical values**: 0.4 nozzle: 3-5 mm for PLA/PETG when needed, 5-10 mm for ASA/ABS/PA. 0.6 nozzle: similar width (loops are wider so fewer lines). TPU rarely needs one. Same for Marlin and Klipper. (unverified)
- **Gotchas**: Relabeled under Mouse Ears. Neighbouring objects need spacing for the brim or brims overlap/skip.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/others_settings_brim

## `leading_brim_length` - Leading brim length

- **Value type**: float, mm, 0 to 100. 0 disables.
- **What it does**: Belt printers only. Extends the brim ahead of the object along the belt on downhill-facing contact edges, as an apron laid down before the object arrives. Total forward reach = gap + leading length + width.
- **When to change it**: Only on belt (e.g. IdeaFormer/Blackbelt style) printers when the leading edge peels. Irrelevant on bed printers.
- **Tradeoffs and interactions**: Needs `brim_object_gap` = 0 or the apron does not touch the part. Thickness of the brim sheet is set by flow, tune with `brim_flow_ratio`. Auto arrange does not reserve room for it.
- **Typical values**: Leave 0 on non-belt printers; belt: several mm to 10+ mm (unverified).
- **Gotchas**: Silently has no effect on non-belt printers. Belt tilt must be 1-85 degrees for any brim.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/others_settings_brim

## `extra_brim_width` - Extra brim width

- **Value type**: float, mm, 0 to 100. 0 disables.
- **What it does**: Belt printers only. Widens the brim sideways across the belt, added to `brim_width` on each side, without extending ahead or behind.
- **When to change it**: Belt printer parts needing more lateral grip. Not on normal printers.
- **Tradeoffs and interactions**: More material and spacing needed between objects. Use `leading_brim_length` for forward extension.
- **Typical values**: 0 on non-belt printers.
- **Gotchas**: No effect on non-belt printers.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/others_settings_brim

## `brim_object_gap` - Brim-object gap

- **Value type**: float, mm, 0 to 2.
- **What it does**: Gap between the innermost brim loop and the object, making the brim easier to peel off. 0 touches the part.
- **When to change it**: Brim fuses to the part or leaves marks/scars on removal: add 0.05-0.2 mm. Brim lifts off the part: reduce.
- **Tradeoffs and interactions**: Larger gap = easier removal, less adhesion; very large gaps remove contact entirely. Must be 0 for belt leading brims.
- **Typical values**: 0.1 mm common (the project's 0.1 is a typical-style value); 0.1-0.2 for PETG which bonds strongly; 0 for belt printers. (unverified for per-material numbers)
- **Gotchas**: Elephant foot compensation can shrink the first layer so effective gap differs; see `brim_use_efc_outline`.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/others_settings_brim

## `brim_flow_ratio` - Brim flow ratio

- **Value type**: float, unitless factor, 0 to 2.
- **What it does**: Scales extrusion for brim lines. Effective flow = this x filament flow ratio x object flow ratio (if set). Not affected by first-layer flow ratio.
- **When to change it**: Slightly above 1.0 to press the brim down more; below 1.0 for easier removal or to reduce squish.
- **Tradeoffs and interactions**: Higher holds better but is harder to remove. On belt printers it controls brim sheet thickness.
- **Typical values**: 1.0 default; 0.9-1.1 range sensible. (unverified)
- **Gotchas**: First-layer flow ratio does not apply to the brim, so brims can look different from the first layer.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/others_settings_brim

## `brim_use_efc_outline` - Brim follows compensated outline

- **Value type**: bool.
- **What it does**: Aligns the brim to the first-layer perimeter after Elephant Foot Compensation, instead of the uncompensated outline.
- **When to change it**: Only when elephant foot compensation is large and leaves a visible gap/overlap between brim and first layer.
- **Tradeoffs and interactions**: Can fuse the brim with upper layers if enabled unnecessarily. Disabled on belt printers.
- **Typical values**: Off. 
- **Gotchas**: Leave off if the current setup works.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/others_settings_brim

## `combine_brims` - Combine brims

- **Value type**: bool.
- **What it does**: Off: each object's brim is printed completely before that object. On: touching/close brims merge into longer continuous loops.
- **When to change it**: Many small or closely spaced objects on a plate with brims.
- **Tradeoffs and interactions**: Better adhesion and fewer travel moves for clusters; objects become harder to separate. Disabled on belt printers.
- **Typical values**: Off for single objects; on for batches of small parts.
- **Gotchas**: none known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/others_settings_brim

## `brim_type` - Brim type

- **Value type**: enum. Values: `auto_brim` (Auto), `brim_ears` (Mouse ear), `painted` (Painted), `outer_only` (Outer brim only), `inner_only` (Inner brim only), `outer_and_inner` (Outer and inner brim), `no_brim` (No-brim), `leading_edge_only` (Leading edge only).
- **What it does**: Auto computes width from height, first-layer shape, speed and material (capped 18 mm and 1.5x thermal length; under 5 mm produces none). Painted: only painted areas. Outer: around outer contour. Inner: in holes. Outer and inner: both. Mouse ears: small discs at sharp corners. No-brim: none for that object (neighbors keep a brim-line spacing). Leading edge only: belt printers; on other printers prints as Outer.
- **When to change it**: Outer only is the standard choice. Mouse ears for large flat parts with lifting corners (saves material). No-brim as a per-object override. Painted for hand-picked spots.
- **Tradeoffs and interactions**: Inner brim is harder to remove and can obscure details. Width key meaning changes with type.
- **Typical values**: Outer only for most materials; ears for PLA large flat parts; ASA/ABS outer 5-8 mm.
- **Gotchas**: On belt printers Auto/Ears/Painted fall back to Outer; cannot combine brim with spiral vase.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/others_settings_brim, https://github.com/SoftFever/OrcaSlicer/wiki/prepare_brim_ears_painting

## `brim_ears_max_angle` - Brim ear max angle

- **Value type**: float, degrees, 0 to 180.
- **What it does**: Corners sharper than this get an ear. 0 creates no ears; near 180 creates ears everywhere except straight sections.
- **When to change it**: Applies to Mouse ear type (and painted Auto-generate). Lower to restrict ears to sharp corners; raise for more ears.
- **Tradeoffs and interactions**: More ears = more adhesion and cleanup. Depends on `brim_ears_detection_length`.
- **Typical values**: ~125 as in the project; 90-135 reasonable. (unverified)
- **Gotchas**: Ignored unless brim type is Mouse ear/Painted.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/others_settings_brim, https://github.com/SoftFever/OrcaSlicer/wiki/prepare_brim_ears_painting

## `brim_ears_detection_length` - Brim ear detection radius

- **Value type**: float, mm, min 0.
- **What it does**: Corner direction change is measured over a window of this length along the outline; the window grows while the outline keeps curving so a rounded corner counts as one corner. 0 measures every vertex unsmoothed. Wiki describes it as the decimation length (Ramer-Douglas-Peucker) before sharp-angle detection.
- **When to change it**: Ears appearing along curved/tessellated edges (raise it); missing ears on small corners (lower it).
- **Tradeoffs and interactions**: Smaller finds more candidates. Works with max angle.
- **Typical values**: ~1 mm. (unverified)
- **Gotchas**: Label says "radius" but it is a length along the outline.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/others_settings_brim, https://github.com/SoftFever/OrcaSlicer/wiki/prepare_brim_ears_painting

## `brim_ears_outer_only` - Brim ears outer only

- **Value type**: bool.
- **What it does**: Generates ears only on the outer contour, excluding holes and enclosed sections. Works with Mouse ear and Painted types.
- **When to change it**: Painted or auto ears appear inside holes where you do not want them.
- **Tradeoffs and interactions**: Ignored for other brim types.
- **Typical values**: On when using painted ears; otherwise irrelevant.
- **Gotchas**: none known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/others_settings_brim, https://github.com/SoftFever/OrcaSlicer/wiki/prepare_brim_ears_painting
