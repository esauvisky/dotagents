# process > Quality > Walls and surfaces

Settings type: process. Settings page: Quality > Walls and surfaces.

This group controls perimeter order and direction, travel detours around walls, single-wall behaviour on top/bottom/first layers, and the flow multipliers for each extrusion role. The flow ratios stack: role ratio x filament flow ratio x print flow ratio. Wall order, infill-first and the one-wall options mainly trade surface finish against overhang quality and fill coverage.

## `reduce_crossing_wall` - Avoid crossing walls

- **Value type**: bool (on/off)
- **What it does**: When on, travel moves detour along the inside of the part instead of crossing perimeters, to avoid blobs/stringing on the surface. Cost is longer travel and print time.
- **When to change it**: Stringing or blobs/zits on surfaces from travel across walls, especially PETG and TPU; aesthetic prints.
- **Tradeoffs and interactions**: Better surface and less stringing vs more travel time and possible complex travel paths. Limited by max_travel_detour_distance.
- **Typical values**: On for PETG/TPU/detailed parts; off for speed-oriented or functional PLA prints. Same for 0.4/0.6; Klipper and Marlin alike.
- **Gotchas**: Can noticeably slow prints with many islands/holes; combine with a detour cap.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: Interaction: it makes top_surface_global_fill's extra travel much longer (+4.5 min on a small box, see that setting).

## `wall_direction` - Wall loop direction

- **Value type**: enum: ccw (Counter clockwise), cw (Clockwise)
- **What it does**: Direction contour loops are extruded viewed from above; holes run the opposite way to stay aligned with layers whose contours are incomplete. A hole whose outer wall touches the contour with nothing between (2-line narrow wall) runs with the contour. Disabled in spiral vase mode.
- **When to change it**: Rarely; to influence seam/scarf behaviour or to match a direction known to print a specific overhang or corner better.
- **Tradeoffs and interactions**: Mostly cosmetic and seam-related; no speed cost. Interacts with seam position and wall order.
- **Typical values**: Default ccw for all materials, nozzles and firmwares.
- **Gotchas**: Greyed out in spiral vase mode.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `wall_sequence` - Walls printing order

- **Value type**: enum: inner wall/outer wall (Inner/Outer), outer wall/inner wall (Outer/Inner), inner-outer-inner wall (Inner/Outer/Inner)
- **What it does**: Order in which perimeters are printed. Inner/Outer: best overhangs (outer wall leans on inner) but outer wall is squashed slightly. Inner/Outer/Inner: inner walls from the 3rd on first, then outer, then first inner; best finish and dimensional accuracy, needs 3+ walls, sides with fewer use Outer/Inner, first layer prints Inner/Outer. Outer/Inner: same accuracy benefit, but seams less consistent since each layer starts on a visible surface. With Outer, Outer and Inner, or Leading edge only brims, layer 1 prints outer first regardless.
- **When to change it**: Dimensional accuracy or surface finish problems (use Inner/Outer/Inner with 3+ walls); poor overhangs (Inner/Outer).
- **Tradeoffs and interactions**: Finish and accuracy vs overhang quality. Requires wall count >= 3 for Inner/Outer/Inner to differ. Related to precise wall and seam settings.
- **Typical values**: Inner/Outer for general PLA/PETG; Inner/Outer/Inner for ASA/ABS and cosmetic parts at 3+ walls. Same for 0.4 and 0.6.
- **Gotchas**: Inner/Outer/Inner silently behaves as Outer/Inner on sides with only 2 walls. Wiki says Inner/Outer/Inner is recommended over Outer/Inner in most cases.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: Outer/inner with precise_outer_wall on raises a warning on every slice and precise outer wall is ignored; inner/outer lets precise outer wall work (verified: the warning disappeared).

## `is_infill_first` - Print infill first

- **Value type**: bool (default off: walls first)
- **What it does**: When on, infill and top/bottom shells print before walls. First layer always prints walls first.
- **When to change it**: Extreme overhangs where infill can support walls; rarely otherwise.
- **Tradeoffs and interactions**: Infill pushes walls outward and can show through surfaces (ghosting), worsening finish. Wiki suggests Precise Wall, Inner/Outer/Inner or reduced infill/wall overlap when enabled.
- **Typical values**: Off for all materials and nozzles.
- **Gotchas**: Walls-first is best in most cases per the tooltip.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `max_travel_detour_distance` - Avoid crossing walls - Max detour length

- **Value type**: float_or_percent, mm or %, min 0 (max literal 1000); default 0
- **What it does**: Caps how long a detour to avoid wall crossing may be. Absolute mm or % of the direct travel path. 0 means no limit on detour length per the wiki (the in-app tooltip says 0 'disables this', and the wiki clarifies it permits any detour).
- **When to change it**: When avoid-crossing makes travel moves excessively long and slow.
- **Tradeoffs and interactions**: Smaller cap = faster but more crossings; only meaningful when reduce_crossing_wall is on.
- **Typical values**: 0 (unlimited) default; 50% or 5-20 mm are common caps (unverified).
- **Gotchas**: The tooltip and wiki wording on 0 differ; check behaviour in preview.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `only_one_wall_top` - Only one wall on top surfaces

- **Value type**: bool
- **What it does**: Uses a single wall on flat top surfaces so the top infill pattern gets more room. Needs top shell layers > 0. Helps small features like letters.
- **When to change it**: Top surfaces show concentric wall lines or gaps between the last wall and top infill.
- **Tradeoffs and interactions**: Smoother tops vs possible artifacts on thin features above; threshold set by min_width_top_surface.
- **Typical values**: Commonly on for cosmetic PLA/PETG; any nozzle.
- **Gotchas**: Thin features on the next layer (letters) can create artifacts; set threshold to 0 to remove them.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `min_width_top_surface` - One wall threshold

- **Value type**: float_or_percent, mm or %, min 0
- **What it does**: A partly covered top surface narrower than this is not treated as top, so one-wall-on-top does not trigger. Percentage is of wall line width. Also used for bottom surfaces to keep walls on overhanging slopes. 0 removes the threshold.
- **When to change it**: Artifacts from one-wall-on-top near thin upper features; tune together with only_one_wall_top/bottom.
- **Tradeoffs and interactions**: Higher: walls kept more often (stronger, fewer artifacts). Lower: more single-wall areas.
- **Typical values**: 300% is the project value; the in-source default is unverified.
- **Gotchas**: Wiki warns of artifacts with thin features like letters; set 0 to avoid.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `top_solid_infill_flow_ratio` - Top surface flow ratio

- **Value type**: floats, 0 to 2
- **What it does**: Flow multiplier for top solid infill; final = this x filament flow ratio (x object ratio).
- **When to change it**: Top surface shows over-extrusion ridges or pillowing; lower slightly (e.g. 0.95-0.98) for a smoother top.
- **Tradeoffs and interactions**: Lower = smoother but risks gaps; higher = fuller coverage with ridges.
- **Typical values**: 1.0 default; 0.95-1.0 typical.
- **Gotchas**: Calibrate filament flow ratio before using a value other than 1 (wiki).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces, https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_advanced

## `bottom_solid_infill_flow_ratio` - Bottom surface flow ratio

- **Value type**: float, 0 to 2
- **What it does**: Flow multiplier for bottom solid infill (over support or air); final = this x filament flow ratio (x object ratio).
- **When to change it**: Bottom skin over supports is rough or gappy.
- **Tradeoffs and interactions**: Higher can close gaps on bridges' neighbours; lower reduces sagging/bulge.
- **Typical values**: 1.0.
- **Gotchas**: Does not affect bridge flow, which has its own settings (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces, https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_advanced

## `only_one_wall_first_layer` - Only one wall on first layer

- **Value type**: bool
- **What it does**: Uses one wall on layer 1 so the bottom infill pattern gets more space.
- **When to change it**: Elephant foot or poor first layer fill on small parts; better bed adhesion area coverage.
- **Tradeoffs and interactions**: More infill area on layer 1 vs less perimeter definition on first layer.
- **Typical values**: Off by default; on is common for large-area adhesion tuning. Same for 0.4/0.6.
- **Gotchas**: Needs bottom shell layers > 0 (wiki).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces

## `only_one_wall_bottom` - Only one wall on bottom surfaces

- **Value type**: bool, advanced
- **What it does**: Uses one wall on bottom surfaces above layer 1 (undersides, ledges on supports). Walls are generated before supports, so unsupported overhangs and bridges also lose inner walls. Surfaces narrower than the threshold keep walls.
- **When to change it**: Support-interface undersides with visible wall lines.
- **Tradeoffs and interactions**: Cleaner undersides vs weaker/less defined overhangs.
- **Typical values**: Off by default.
- **Gotchas**: Wiki marks this as nightly; unsupported overhangs lose inner walls too. Enable first-layer option separately for layer 1.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces

## `print_flow_ratio` - Flow ratio

- **Value type**: float, 0.01 to 2, wiki-recommended range 0.95-1.05
- **What it does**: Object/print-level flow multiplier applied to all extrusion; final object flow = this x filament flow ratio.
- **When to change it**: Slight over/under-extrusion for one print profile without editing filament flow.
- **Tradeoffs and interactions**: Applies everywhere, so errors affect everything; prefer calibrating the filament flow ratio instead.
- **Typical values**: 1.0.
- **Gotchas**: Multiplies with the filament flow ratio; do not correct the same error in both places.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces, https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_advanced

## `set_other_flow_ratios` - Set other flow ratios

- **Value type**: bool
- **What it does**: Unlocks per-role flow ratios: first layer, outer wall, inner wall, overhang, sparse infill, internal solid infill, gap fill, support, support interface.
- **When to change it**: Only when a specific role needs separate compensation.
- **Tradeoffs and interactions**: Adds tuning complexity; all roles default to 1.
- **Typical values**: Off.
- **Gotchas**: Calibrate the main flow ratio first (wiki).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces, https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_advanced

## `first_layer_flow_ratio` - First layer flow ratio

- **Value type**: float, factor, range 0 to 2 (metadata)
- **What it does**: Multiplier on extrusion flow for the first layer (does not affect brims and skirts). Final flow = this value x filament flow ratio x print_flow_ratio (x object flow ratio if set). 1 = no change, 0 would extrude nothing.
- **When to change it**: First layer is too thin/gappy or too squished and ridged on a good-flow filament.
- **Tradeoffs and interactions**: Raising fills gaps but risks blobs, pressure and ridges; lowering reduces bulging but risks gaps and weak bonding. Calibrate the filament flow ratio first and leave these at 1 unless a specific path role shows a defect. The per-role ratios are only editable when set_other_flow_ratios is enabled (unverified for the gating of each field).
- **Typical values**: All materials and nozzles: 1.0. Small deviations (0.9 to 1.05) only for a visible, role-specific defect.
- **Gotchas**: Easy to compound errors with the filament flow ratio; change only one at a time and re-test.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces, https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_advanced

## `outer_wall_flow_ratio` - Outer wall flow ratio

- **Value type**: float, factor, range 0 to 2 (metadata)
- **What it does**: Multiplier on extrusion flow for outer walls. Final flow = this value x filament flow ratio x print_flow_ratio (x object flow ratio if set). 1 = no change, 0 would extrude nothing.
- **When to change it**: Outer wall surface shows bulging or gaps while other roles are fine.
- **Tradeoffs and interactions**: Raising fills gaps but risks blobs, pressure and ridges; lowering reduces bulging but risks gaps and weak bonding. Calibrate the filament flow ratio first and leave these at 1 unless a specific path role shows a defect. The per-role ratios are only editable when set_other_flow_ratios is enabled (unverified for the gating of each field).
- **Typical values**: All materials and nozzles: 1.0. Small deviations (0.9 to 1.05) only for a visible, role-specific defect.
- **Gotchas**: Easy to compound errors with the filament flow ratio; change only one at a time and re-test.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces, https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_advanced

## `inner_wall_flow_ratio` - Inner wall flow ratio

- **Value type**: float, factor, range 0 to 2 (metadata)
- **What it does**: Multiplier on extrusion flow for inner walls. Final flow = this value x filament flow ratio x print_flow_ratio (x object flow ratio if set). 1 = no change, 0 would extrude nothing.
- **When to change it**: Inner walls cause outer-wall bulging or gaps; slight reduction can reduce pressure on the outer wall.
- **Tradeoffs and interactions**: Raising fills gaps but risks blobs, pressure and ridges; lowering reduces bulging but risks gaps and weak bonding. Calibrate the filament flow ratio first and leave these at 1 unless a specific path role shows a defect. The per-role ratios are only editable when set_other_flow_ratios is enabled (unverified for the gating of each field).
- **Typical values**: All materials and nozzles: 1.0. Small deviations (0.9 to 1.05) only for a visible, role-specific defect.
- **Gotchas**: Easy to compound errors with the filament flow ratio; change only one at a time and re-test.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces, https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_advanced

## `overhang_flow_ratio` - Overhang flow ratio

- **Value type**: float, factor, range 0 to 2 (metadata)
- **What it does**: Multiplier on extrusion flow for overhang extrusions. Final flow = this value x filament flow ratio x print_flow_ratio (x object flow ratio if set). 1 = no change, 0 would extrude nothing.
- **When to change it**: Overhangs droop or have gaps.
- **Tradeoffs and interactions**: Raising fills gaps but risks blobs, pressure and ridges; lowering reduces bulging but risks gaps and weak bonding. Calibrate the filament flow ratio first and leave these at 1 unless a specific path role shows a defect. The per-role ratios are only editable when set_other_flow_ratios is enabled (unverified for the gating of each field).
- **Typical values**: All materials and nozzles: 1.0. Small deviations (0.9 to 1.05) only for a visible, role-specific defect.
- **Gotchas**: Easy to compound errors with the filament flow ratio; change only one at a time and re-test.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces, https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_advanced

## `sparse_infill_flow_ratio` - Sparse infill flow ratio

- **Value type**: float, factor, range 0 to 2 (metadata)
- **What it does**: Multiplier on extrusion flow for sparse infill. Final flow = this value x filament flow ratio x print_flow_ratio (x object flow ratio if set). 1 = no change, 0 would extrude nothing.
- **When to change it**: Infill shows through walls or is weak.
- **Tradeoffs and interactions**: Raising fills gaps but risks blobs, pressure and ridges; lowering reduces bulging but risks gaps and weak bonding. Calibrate the filament flow ratio first and leave these at 1 unless a specific path role shows a defect. The per-role ratios are only editable when set_other_flow_ratios is enabled (unverified for the gating of each field).
- **Typical values**: All materials and nozzles: 1.0. Small deviations (0.9 to 1.05) only for a visible, role-specific defect.
- **Gotchas**: Easy to compound errors with the filament flow ratio; change only one at a time and re-test.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces, https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_advanced

## `internal_solid_infill_flow_ratio` - Internal solid infill flow ratio

- **Value type**: float, factor, range 0 to 2 (metadata)
- **What it does**: Multiplier on extrusion flow for internal solid infill. Final flow = this value x filament flow ratio x print_flow_ratio (x object flow ratio if set). 1 = no change, 0 would extrude nothing.
- **When to change it**: Internal solid layers cause pillowing or ridges under tops.
- **Tradeoffs and interactions**: Raising fills gaps but risks blobs, pressure and ridges; lowering reduces bulging but risks gaps and weak bonding. Calibrate the filament flow ratio first and leave these at 1 unless a specific path role shows a defect. The per-role ratios are only editable when set_other_flow_ratios is enabled (unverified for the gating of each field).
- **Typical values**: All materials and nozzles: 1.0. Small deviations (0.9 to 1.05) only for a visible, role-specific defect.
- **Gotchas**: Easy to compound errors with the filament flow ratio; change only one at a time and re-test.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces, https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_advanced

## `gap_fill_flow_ratio` - Gap fill flow ratio

- **Value type**: float, factor, range 0 to 2 (metadata)
- **What it does**: Multiplier on extrusion flow for gap fill. Final flow = this value x filament flow ratio x print_flow_ratio (x object flow ratio if set). 1 = no change, 0 would extrude nothing.
- **When to change it**: Gap fill is too thin or blobby.
- **Tradeoffs and interactions**: Raising fills gaps but risks blobs, pressure and ridges; lowering reduces bulging but risks gaps and weak bonding. Calibrate the filament flow ratio first and leave these at 1 unless a specific path role shows a defect. The per-role ratios are only editable when set_other_flow_ratios is enabled (unverified for the gating of each field).
- **Typical values**: All materials and nozzles: 1.0. Small deviations (0.9 to 1.05) only for a visible, role-specific defect.
- **Gotchas**: Easy to compound errors with the filament flow ratio; change only one at a time and re-test.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces, https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_advanced

## `support_flow_ratio` - Support flow ratio

- **Value type**: float, factor, range 0 to 2 (metadata)
- **What it does**: Multiplier on extrusion flow for support material. Final flow = this value x filament flow ratio x print_flow_ratio (x object flow ratio if set). 1 = no change, 0 would extrude nothing.
- **When to change it**: Supports are too hard to remove or too weak (lower for easier removal).
- **Tradeoffs and interactions**: Raising fills gaps but risks blobs, pressure and ridges; lowering reduces bulging but risks gaps and weak bonding. Calibrate the filament flow ratio first and leave these at 1 unless a specific path role shows a defect. The per-role ratios are only editable when set_other_flow_ratios is enabled (unverified for the gating of each field).
- **Typical values**: All materials and nozzles: 1.0. Small deviations (0.9 to 1.05) only for a visible, role-specific defect.
- **Gotchas**: Easy to compound errors with the filament flow ratio; change only one at a time and re-test.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces, https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_advanced

## `support_interface_flow_ratio` - Support interface flow ratio

- **Value type**: float, factor, range 0 to 2 (metadata)
- **What it does**: Multiplier on extrusion flow for support interface. Final flow = this value x filament flow ratio x print_flow_ratio (x object flow ratio if set). 1 = no change, 0 would extrude nothing.
- **When to change it**: Interface fuses too much to the part or leaves a rough underside.
- **Tradeoffs and interactions**: Raising fills gaps but risks blobs, pressure and ridges; lowering reduces bulging but risks gaps and weak bonding. Calibrate the filament flow ratio first and leave these at 1 unless a specific path role shows a defect. The per-role ratios are only editable when set_other_flow_ratios is enabled (unverified for the gating of each field).
- **Typical values**: All materials and nozzles: 1.0. Small deviations (0.9 to 1.05) only for a visible, role-specific defect.
- **Gotchas**: Easy to compound errors with the filament flow ratio; change only one at a time and re-test.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces, https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_advanced

## `small_area_infill_flow_compensation` - Small area flow compensation (beta)

- **Value type**: bool
- **What it does**: Adaptive flow for short extrusions in small infill areas, scaled by path length via a curve. Applies only to internal solid infill, top surfaces and first-layer bottom surfaces, and only with Rectilinear, Aligned Rectilinear, Monotonic or Monotonic line patterns.
- **When to change it**: Tops of tiny features/letters over-extrude or look rough.
- **Tradeoffs and interactions**: Better small-area surfaces vs beta behaviour; pattern restrictions apply.
- **Typical values**: Off by default; on is optional for fine detail.
- **Gotchas**: Beta; ignored for other infill patterns.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces

## `small_area_infill_flow_compensation_model` - Flow Compensation Model

- **Value type**: strings; list of 'extrusion length mm, flow factor' pairs
- **What it does**: Curve (PCHIP) mapping extrusion length to flow factor. Defaults: 0,0; 0.2,0.4444; 0.4,0.6145; 0.6,0.7059; 0.8,0.7619; 1.5,0.8571; 2,0.8889; 3,0.9231; 5,0.952; 10,1. Rules: >=2 points, first length 0, last factor 1, strictly increasing lengths and factors; empty model applies nothing; max 50 points when adding/importing. Edited with a graph/table editor (CSV import/export). Active only when small_area_infill_flow_compensation is on.
- **When to change it**: Only to fine-tune short-extrusion flow after testing; otherwise keep default.
- **Tradeoffs and interactions**: Lower factors on short paths reduce over-extrusion at the cost of possible under-fill.
- **Typical values**: Default curve; the project value equals it.
- **Gotchas**: Model editor changes only save on OK.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_and_surfaces

