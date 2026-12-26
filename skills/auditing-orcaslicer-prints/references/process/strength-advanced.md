# process > Strength > Advanced

Settings type: process. Settings page: Strength > Advanced.

This group controls how internal solid infill, sparse infill and bridges are laid out beyond the basic wall and infill settings. Shell thickness assurance, solid-layer insertion and the minimum sparse area decide where solid infill replaces sparse infill. Infill combination trades strength for speed. The bridge angle keys and "Align directions to model" decide the direction of bridge and fill lines, and the relative bridge angle changes how the angle keys are read.

## `ensure_vertical_shell_thickness` - Ensure vertical shell thickness

- **Value type**: enum. Values: `none` (None), `ensure_critical_only` (Critical Only), `ensure_moderate` (Moderate), `ensure_all` (All). Default is All.
- **What it does**: Adds solid infill near sloping surfaces so the top and bottom solid layer thickness is also guaranteed measured horizontally (vertical shell thickness). None adds nothing. Critical Only avoids adding solid infill for walls. Moderate adds it only for heavily sloping surfaces. All adds it for every suitable sloping surface.
- **When to change it**: Switch to Moderate or Critical Only to cut material and time on models with many gentle slopes (domes, organic shapes) where the extra solid infill is not needed. Keep All when sloped top surfaces look thin or pillowed.
- **Tradeoffs and interactions**: More solid infill means stronger, better-covered sloped surfaces but more time and filament. Related to top/bottom shell layers and thickness. The coldpull guide reports that "Alternate extra wall" conflicts with All and OrcaSlicer suggests Moderate in that case.
- **Typical values**: All is the default for 0.4 and 0.6 mm nozzles and all materials; firmware does not matter.
- **Gotchas**: The tooltip talks about slopes, but a GitHub issue (#14151) found the setting changed how internal solid infill above an external bridge was covered on a model with only vertical and horizontal faces, so it can affect more than slopes. Setting None on sloped models can leave thin shells.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_advanced, https://www.orcaslicer.com/wiki/print_settings/strength/strength_settings_advanced, https://github.com/OrcaSlicer/OrcaSlicer/issues/14151, https://thecoldpull.com/guides/orcaslicer-strength-settings/

## `align_infill_direction_to_model` - Align directions to model

- **Value type**: bool (0/1). Default off.
- **What it does**: Rotates infill, bridge, ironing and top/bottom surface fill directions together with the model's rotation on the plate, so the lines keep their orientation relative to the part rather than to the bed.
- **When to change it**: Enable when you rotate parts on the plate (for example, to fit or arrange) but want consistent line direction relative to part features, for strength or surface appearance. Also needed if you want a fixed bridge angle to follow the model.
- **Tradeoffs and interactions**: Makes results independent of plate placement but arranged or rotated copies will have different absolute directions. It changes how `bridge_angle` and `internal_bridge_angle` are read (absolute plus model rotation).
- **Typical values**: Off by default; no material or nozzle dependency.
- **Gotchas**: none known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_advanced, https://www.orcaslicer.com/wiki/print_settings/strength/strength_settings_advanced

## `extra_solid_infills` - Insert solid layers

- **Value type**: string. Empty means disabled. Syntax: `N` (one solid layer every Nth layer), `N#K` (K consecutive solid layers every N layers; `5#` equals `5#1`), or a comma-separated list such as `1,7,9`; list entries may use `#K` (`5,9#2,18`). Layers are 1-based.
- **What it does**: Forces solid infill on the chosen layers inside the sparse infill region. Empty means no inserted layers. Added in OrcaSlicer 2.3.1 beta.
- **When to change it**: To add periodic solid layers for strength across layer lines, to make a sparse-infill part airtight or stiffer at certain heights, or to create a solid plane at a known layer (for example, for embedding a nut or for a plateau under a bridge).
- **Tradeoffs and interactions**: More time and filament, and less flex. Works with the sparse infill pattern: other layers keep the normal pattern. The wiki says solid infill replaces sparse infill on those layers, while release notes describe them as added on top (unverified which is exact; check in preview).
- **Typical values**: Empty by default; `10#2` is the wiki example. No nozzle or material specific values documented.
- **Gotchas**: A third-party guide shows a dash syntax (`50-2`) that is not the official `#` syntax. A feature request (discussion #13302) asks for a total solid layer count instead of interval; the setting is interval-based only. The official wiki strength-advanced page does not document it; it is on the Infill wiki page.
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/strength/strength_settings_advanced

## `minimum_sparse_infill_area` - Minimum sparse infill threshold

- **Value type**: float, mm², min 0.
- **What it does**: Sparse infill regions smaller than this area are replaced with internal solid infill. 0 disables the replacement.
- **When to change it**: Raise it when small pockets of sparse infill leave weak or poorly supported spots, or cause tiny, slow, stringy infill islands. Lower to 0 to maximize savings on infill.
- **Tradeoffs and interactions**: Higher values mean more solid infill (stronger, slower, heavier). Interacts with the sparse infill density and pattern.
- **Typical values**: The Elegoo profile described by the coldpull guide uses 15 mm². The value in OrcaSlicer's own default profiles is commonly 15 (unverified). Same for 0.4 and 0.6 nozzles and all materials.
- **Gotchas**: none known.
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/strength/strength_settings_advanced, https://thecoldpull.com/guides/orcaslicer-strength-settings/
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: At 0, the letter-shaped islands under raised text (narrower than the ~4 mm line spacing of 15% infill) got no infill line at all, leaving letter-shaped voids one layer below the solid shells (lid layer 4). 15 mm2 made them solid infill (verified in the Preview), for about +6 s on a 16 min lid.

## `detect_narrow_internal_solid_infill` - Detect narrow internal solid infills

- **Value type**: bool (0/1). Default on.
- **What it does**: Detects narrow internal solid infill areas and prints them with the concentric pattern to speed up printing. When off, the chosen internal solid infill pattern (for example rectilinear) is used everywhere.
- **When to change it**: Turn off if narrow solid areas show messy concentric loops, gaps, or slower printing than a continuous rectilinear fill; turn on for speed and tidier narrow strips.
- **Tradeoffs and interactions**: Depends on the internal solid infill pattern setting. Concentric fill in thin strips avoids many short back-and-forth lines.
- **Typical values**: On for all nozzles, materials and firmware.
- **Gotchas**: In issue #14151 a user reported that, even after the fix, the option switched parts of the layer to concentric too early, giving a messier and slightly slower result (26.6 vs 25.9 layer time) than monotonic infill across the whole area.
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/strength/strength_settings_advanced, https://github.com/OrcaSlicer/OrcaSlicer/issues/14151

## `infill_combination` - Infill combination

- **Value type**: bool (0/1). Default off.
- **What it does**: Prints sparse infill of several layers together in one thicker pass to save time. Walls still print at the original layer height.
- **When to change it**: Enable on fine layer heights (0.1 to 0.16 mm) for large, mostly sparse-infill parts to shorten print time.
- **Tradeoffs and interactions**: Faster, but less layer bonding between infill and thicker lines needing more flow and cooling; the number of layers combined depends on `infill_combination_max_layer_height`. Top and bottom solid layers are not combined.
- **Typical values**: Off by default. Mostly useful with 0.4 mm nozzles at low layer heights; at 0.6 mm and 0.3 mm layers there is little room to combine.
- **Gotchas**: Thick infill lines may need slower speed or higher volumetric flow capacity; check the preview. Other community specifics (unverified).
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/strength/strength_settings_advanced, https://thecoldpull.com/guides/orcaslicer-strength-settings/
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: With infill_combination_max_layer_height 100% (the nozzle diameter, 0.6 mm), sparse infill printed 0.6 mm tall every other 0.3 mm layer: at 44 mm/s and 0.6 mm width that asks about 15.8 mm3/s, twice the walls' flow and above a 15 mm3/s cap (calculated from the settings, not read from the G-code). Turn it off, or cap the height (e.g. 0.45 mm), when an even volumetric flow matters.

## `infill_combination_max_layer_height` - Infill combination - Max layer height

- **Value type**: float or percent, mm or %, min 0. Default 100%. Must not exceed the nozzle diameter.
- **What it does**: The maximum height of combined infill. Layers combined = floor(this value / layer height). 0 or 100% uses the nozzle diameter (maximum time saving); about 80% maximizes sparse infill strength. Percent is relative to the nozzle diameter.
- **When to change it**: Lower to about 80% (for example 0.32 mm on a 0.4 nozzle) if combined infill is weak or underextruded; keep 100% for speed.
- **Tradeoffs and interactions**: Only used when `infill_combination` is on. Higher means fewer passes and shorter time but heavier lines.
- **Typical values**: 0.4 nozzle: 0.32 mm (80%) to 0.4 mm (100%). 0.6 nozzle: 0.48 to 0.6 mm. All materials; TPU is better left uncombined (unverified).
- **Gotchas**: Values above the nozzle diameter are invalid.
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/strength/strength_settings_advanced

## `bridge_angle` - External bridge infill direction

- **Value type**: float, degrees, 0 to 180. Default 0.
- **What it does**: Overrides the external bridge direction. 0 means automatic per bridge. Non-zero is an absolute angle (plus model rotation if `align_infill_direction_to_model` is on, or added to the automatic angle if `relative_bridge_angle` is on). Use 180 for a true 0 degree absolute angle. External bridges using Contour Concentric or Spiral Inset bridge patterns ignore it.
- **When to change it**: When automatic bridges run in a poor direction (long span across instead of anchored short span), or when you want all bridges the same direction for strength or appearance.
- **Tradeoffs and interactions**: A fixed angle may be wrong for some bridges in a model with varied geometry. Combined with the two toggles above it changes meaning.
- **Typical values**: 0 (auto) for all nozzles, materials and firmware.
- **Gotchas**: 0 does not mean 0 degrees; it means automatic, use 180 for zero.
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/strength/strength_settings_advanced, https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_advanced

## `internal_bridge_angle` - Internal bridge infill direction

- **Value type**: float, degrees, 0 to 180. Default 0.
- **What it does**: Same as `bridge_angle` but for internal bridges (the bridging layer over sparse infill under top solid layers). 0 is automatic; the angle is absolute, plus model rotation with align on, or added to the automatic angle with relative on. 180 is true 0 degrees.
- **When to change it**: When top surfaces show internal bridge sagging or pillowing and a different direction relative to the sparse infill helps; for example, to run perpendicular to sparse lines.
- **Tradeoffs and interactions**: Interacts with the internal bridge related settings and sparse infill pattern.
- **Typical values**: 0 (auto) is the norm.
- **Gotchas**: Same 0 versus 180 trap. Specific community advice (unverified).
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/strength/strength_settings_advanced

## `relative_bridge_angle` - Relative bridge angle

- **Value type**: bool (0/1). Default off.
- **What it does**: Adds the bridge angle values to the automatically calculated bridge direction instead of overriding it.
- **When to change it**: Enable with a small angle (under 10 degrees) to improve bridge coverage in closed shapes, so lines are slightly skewed against the optimal direction.
- **Tradeoffs and interactions**: Only affects bridges when `bridge_angle` or `internal_bridge_angle` is non-zero. Takes priority in how the angle is interpreted over the absolute reading.
- **Typical values**: Off; with it on, below 10 degrees.
- **Gotchas**: none known.
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/strength/strength_settings_advanced
