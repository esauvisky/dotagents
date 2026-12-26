# process > Quality > Wall generator

Settings type: process. Settings page: Quality > Wall generator.

These settings control how OrcaSlicer builds perimeters. `wall_generator` picks Classic (constant width, gap fill for thin areas) or Arachne (variable-width beads). All other keys except where noted tune Arachne only: when walls change count (transition length, filter margin, angle), how width variation is spread (distribution count), which thin features are printed or dropped (min feature size, min wall width, min wall length, first layer min width), and how much the wall paths are simplified (max resolution, max deviation). Percent values are relative to nozzle diameter. Defaults below come from PrintConfig.cpp on main.

## `wall_generator` - Wall generator

- **Value type**: enum; allowed values `classic` (Classic), `arachne` (Arachne). Advanced mode. Source default: arachne.
- **What it does**: Classic emits as many constant-width loops as Wall loops allows and fills thin leftovers with gap fill. Arachne varies bead width along each wall to follow the geometry, and splits/joins walls as the part thickens or thins. Selecting Arachne disables the separate "Detect thin walls" option.
- **When to change it**: Use Classic for functional parts that need sharp inside corners, or when Arachne produces visible width wobble, seam oddities or over/under-extrusion in tapered areas. Use Arachne for text, thin ribs, tapered features and miniatures.
- **Tradeoffs and interactions**: Arachne handles thin walls and gives smoother wall-count transitions but rounds sharp inner corners and varies flow, which can matter for pressure-sensitive materials. Classic is predictable and fast. All other keys in this group (except none) only apply to Arachne.
- **Typical values**: arachne is the default for all nozzles (0.4 / 0.6) and materials; Classic is a common choice for TPU or tolerance-critical parts (unverified). Klipper and Marlin behave the same.
- **Gotchas**: Bambu Studio's shared preset used Classic while Orca defaults to Arachne, so profiles imported across slicers may differ. Arachne disables Detect thin walls.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_generator ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://slicerguide.com/posts/arachne-perimeter-generator-explained/

## `wall_transition_length` - Wall transition length

- **Value type**: percent of nozzle diameter, min 0, advanced. Source default: 100%.
- **What it does**: Length allotted to split one wall into two (or join two into one) as a part gets thinner or thicker. 0 means abrupt transitions.
- **When to change it**: Rarely. Shorten if transitions leave visible bulges over a long distance; lengthen if width changes feel too abrupt and cause under/over-extrusion.
- **Tradeoffs and interactions**: Longer = gentler width ramps but affects more path. Interacts with the filter margin and threshold angle, which decide whether a transition happens at all.
- **Typical values**: 100% default for 0.4 and 0.6 nozzles; no material or firmware dependence known (unverified).
- **Gotchas**: Arachne only. The tooltip's percentage is of nozzle diameter, not of line width.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_generator ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `wall_transition_filter_deviation` - Wall transitioning filter margin

- **Value type**: percent of nozzle diameter, min 0, advanced. Source default: 25%.
- **What it does**: Hysteresis that stops flip-flopping between N and N+1 walls. Extends the allowed bead width range to [min wall width - margin, 2 * min wall width + margin].
- **When to change it**: Raise if you see many tiny wall starts/stops and travel moves in a slowly varying thickness; lower if widths get too extreme.
- **Tradeoffs and interactions**: Higher = fewer transitions and less travel, but larger width variation (risk of under/over-extrusion). Depends on `min_bead_width`.
- **Typical values**: 25% default; wiki CLI example uses 20% (illustrative only).
- **Gotchas**: Large margins produce extrusion widths well beyond nozzle-friendly ranges.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_generator ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `wall_transition_angle` - Wall transitioning threshold angle

- **Value type**: float, degrees, range 1 to 59, advanced. Source default: 10.
- **What it does**: Wedges narrower than this angle get transitions between even and odd wall counts. Wedges with a larger angle get no transition and no center wall fills the leftover space.
- **When to change it**: If thin wedges show a short center wall that causes blobs, lower it; if you see gaps in wedges, raise it.
- **Tradeoffs and interactions**: Lower = fewer/shorter center walls but possible gaps or overextrusion. Works with transition length and filter margin.
- **Typical values**: 10 default for all nozzles and materials.
- **Gotchas**: The tooltip wording "greater than" is easy to misread; the wiki mirror describes it as the minimum angle for a transition. Both statements are from the sources and are not fully consistent (unverified which is exact).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_generator ; https://slicerguide.com/posts/arachne-perimeter-generator-explained/ ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `wall_distribution_count` - Wall distribution count

- **Value type**: int, min 1, advanced. Source default: 1.
- **What it does**: Number of walls, counted from the center, across which width variation is spread. 1 puts all variation in the innermost wall so the outer walls keep constant width.
- **When to change it**: Raise it if the single inner wall becomes too wide or thin and you accept slight outer-wall width change; keep at 1 for best surface quality.
- **Tradeoffs and interactions**: Higher spreads variation (smoother flow) but outer surfaces vary in width. Needs enough Wall loops to matter.
- **Typical values**: 1 for 0.4 and 0.6 nozzles; 2 to 3 occasionally for thick walls (unverified).
- **Gotchas**: Sources disagree on whether counting is from center or from the outer wall; the tooltip and source say from the center.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_generator ; https://slicerguide.com/posts/arachne-perimeter-generator-explained/ ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `min_feature_size` - Minimum feature size

- **Value type**: percent of nozzle diameter, min 0, advanced. Source default: 25%.
- **What it does**: Features thinner than this are not printed. Features thicker are widened to at least the minimum wall width. 0 prints everything.
- **When to change it**: Lower it when thin text strokes, fine details or hairlines go missing; raise it to drop unprintable slivers.
- **Tradeoffs and interactions**: Lower recovers detail but can print weak, under-extruded lines. Pair with `min_bead_width`.
- **Typical values**: 25% default; lower (10 to 15%) for fine text on 0.4 mm (unverified).
- **Gotchas**: Missing thin strokes are usually this setting, not the wall count.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_generator ; https://slicerguide.com/posts/arachne-perimeter-generator-explained/ ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `min_bead_width` - Minimum wall width

- **Value type**: percent of nozzle diameter, min 0, advanced. Source default: 85%.
- **What it does**: Width of the wall that replaces thin features (above min feature size). If the feature is thinner than this, the wall is as thick as the feature itself.
- **When to change it**: If retained thin strokes look too wide, lower it; to guarantee rounder, better-bonded thin walls, set nearer 100%.
- **Tradeoffs and interactions**: Defines the base of the transition range (see filter margin). Does not apply to the first layer (see `initial_layer_min_bead_width`).
- **Typical values**: 85% default for 0.4 and 0.6 nozzles.
- **Gotchas**: Applies to layers above the first only.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_generator ; https://slicerguide.com/posts/arachne-perimeter-generator-explained/ ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `min_length_factor` - Minimum wall length

- **Value type**: float, multiple of wall width, range 0 to 25, advanced. Source default: 0.5.
- **What it does**: Removes short unclosed wall segments. Higher values remove more and longer walls. A short wall that is the whole island (spike tip) is always kept. Top and bottom surface walls are exempt.
- **When to change it**: Raise to cut many tiny extrusions and print time on noisy geometry; keep low for fine detail.
- **Tradeoffs and interactions**: Raising above 0.5 reveals "One wall threshold" on the Walls and surfaces page.
- **Typical values**: 0.5 default; 1 appears in the wiki CLI example (illustrative).
- **Gotchas**: Too high can leave gaps at thin features.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_generator ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `wall_maximum_resolution` - Maximum wall resolution

- **Value type**: float, mm, range 0.005 to 0.5, expert mode. Source default: 0.5.
- **What it does**: Smallest wall line segment length kept when Arachne simplifies paths. Smaller means more accurate, larger means fewer segments.
- **When to change it**: Lower for curved, high-detail models if facets show; raise to shrink G-code for controllers that stutter on dense segments.
- **Tradeoffs and interactions**: Limited by `wall_maximum_deviation`, which wins on conflict.
- **Typical values**: 0.5 default; 0.1 to 0.2 for detail work (unverified). Klipper handles dense G-code better than slow-SD Marlin boards (unverified).
- **Gotchas**: Lower values bloat G-code.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_generator ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `wall_maximum_deviation` - Maximum wall deviation

- **Value type**: float, mm, range 0.005 to 0.05, expert mode. Source default: 0.025.
- **What it does**: Maximum geometric error allowed while simplifying walls under the resolution setting. Takes precedence over `wall_maximum_resolution`.
- **When to change it**: Raise for smaller G-code, lower for tighter accuracy on curves.
- **Tradeoffs and interactions**: Higher = smaller G-code, less accurate walls.
- **Typical values**: 0.025 default for all nozzles; no known material dependence.
- **Gotchas**: Effectively caps how much the resolution setting can simplify.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_generator ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `initial_layer_min_bead_width` - First layer minimum wall width

- **Value type**: percent of nozzle diameter, min 0, advanced. Source default: 85%.
- **What it does**: Minimum Arachne wall width on the first layer. Recommended equal to the nozzle size (100%) to improve adhesion.
- **When to change it**: Set to 100% if thin first-layer walls (brim-less thin features, text bases) lift or look weak.
- **Tradeoffs and interactions**: Higher = fatter, better-stuck first-layer lines; may overflow tiny details.
- **Typical values**: 85% default; 100% per wiki recommendation, on 0.4 and 0.6 nozzles.
- **Gotchas**: Separate from `min_bead_width`, which does not apply to layer one.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_wall_generator ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
