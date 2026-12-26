# process > Strength > Infill

Settings type: process. Settings page: Strength > Infill.

This group controls the interior fill of printed parts: how much (density), what shape (pattern), in which direction, and how it bonds to walls and solid layers. Locked Zag, adaptive Gyroid/TPMS and Lightning have their own sub-settings that only matter with those patterns. Density, pattern, anchors and wall overlap interact strongly with print speed, top-surface quality and strength.

## `sparse_infill_density` - Sparse infill density

- **Value type**: percent, unit %, range 0.0-100.0
- **What it does**: Percentage of the interior filled by sparse infill. 0% means no infill (hollow, walls and top/bottom only). 100% converts all sparse infill to solid infill using the internal solid infill pattern. Pattern-dependent: the same percent uses different amounts of material per pattern.
- **When to change it**: Raise for functional/load-bearing parts or when top surfaces sag over wide spans; lower for prototypes and decorative parts.
- **Tradeoffs and interactions**: Strength, stiffness and top-surface support vs print time, filament and weight. Returns diminish quickly above about 30-40%; walls and wall count contribute more strength than density. Interacts with sparse_infill_pattern, skin/skeleton density and gyroid_optimized (no effect at ~30%+).
- **Typical values**: PLA/PETG/ASA: 10-20% decorative, 20-40% functional; 0.6 nozzle similar percent but much faster; TPU: 10-20% with gyroid or lightning for flex tuning. Same for Marlin and Klipper.
- **Gotchas**: Percentages are relative to the pattern's own line spacing, so Lightning at 15% is far less material than Grid at 15%. Very low densities (<5%) with wide pattern spacing can cause poor top-surface support.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_infill

## `fill_multiline` - Fill Multiline

- **Value type**: int, range 1.0-10.0
- **What it does**: Prints each infill line as N parallel lines (1-10) while keeping overall density and material use roughly constant, by spacing the groups further apart. 1 is a normal single line.
- **When to change it**: To get more strength/speed from a sparse pattern, or to reach a minimum wall thickness for flame-retardant requirements.
- **Tradeoffs and interactions**: Fewer, thicker-looking walls give more strength per gram and fewer travel moves; crossing lines can be slower and, with the Crossing strategy and more than 3 lines, over-extrude at crossings. Works only with patterns that support it.
- **Typical values**: 2 or 3 for most materials and nozzles (wiki recommendation); 1 default.
- **Gotchas**: Over-extrusion at crossings with high counts; not all patterns support multiline.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_infill

## `sparse_infill_strategy` - Sparse infill strategy

- **Value type**: enum; values: Default (default), Crossing (crossing), Non-crossing (non_crossing)
- **What it does**: Chooses how lines of crossing patterns (Grid, Triangles, Tri-hexagon, Cubic, Quarter Cubic, Adaptive Cubic, Support Cubic) meet: Default (crossing for single line, non-crossing for multiline), Crossing (straight across, faster and stronger but over-extrudes at intersections), Non-crossing (lines turn back, no overlap, slower, allows smoothing).
- **When to change it**: If crossings bulge or rough up top surfaces, try Non-crossing; if print speed matters and extrusion is calibrated, Crossing.
- **Tradeoffs and interactions**: Crossing is faster, Non-crossing avoids overlap blobs and enables sparse_infill_smooth_factor on grid-like patterns at the cost of speed.
- **Typical values**: Default for nearly all cases.
- **Gotchas**: Only available in recent builds; no effect with non-crossing-type patterns.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_infill

## `adaptive_infill_mode` - Adaptive density (experimental)

- **Value type**: enum; values: Disabled (disabled), Distance warp (distance_warp), Smooth blend (smooth_blend), Stepped shells (stepped_shells), Lobes (lobes), Normal Z (normal_z), Normal Y (normal_y), Normal X (normal_x)
- **What it does**: Grades Gyroid and TPMS infill so cells grow from the surface (sparse infill density) toward the center (interior density). Modes: Disabled, Distance warp, Smooth blend, Stepped shells, Lobes, Normal Z/Y/X (graded along sections normal to an axis). Marked experimental.
- **When to change it**: To save material and time in thick parts while keeping dense infill near the surface for top-surface support and wall bonding.
- **Tradeoffs and interactions**: Saves filament in large solid-ish bodies; adds slicing time and complexity, patterns may be harder to predict. Depends on adaptive_infill_interior_density and adaptive_infill_gradient and only affects Gyroid/TPMS patterns.
- **Typical values**: Disabled for typical parts; try Distance warp or Smooth blend on large chunky parts.
- **Gotchas**: Experimental; behaviour per mode is only documented in the tooltip (unverified). No effect on other patterns.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `adaptive_infill_interior_density` - Interior density

- **Value type**: percent, unit %, range 1.0-100.0
- **What it does**: Infill density at the center of the object when adaptive infill is active (1-100%). The surface uses sparse_infill_density.
- **When to change it**: Lower to save material in the core of thick parts.
- **Tradeoffs and interactions**: Lower values save more filament but reduce core stiffness. Only used when adaptive_infill_mode is not Disabled.
- **Typical values**: 3-10% interior with 15-25% at the surface (unverified).
- **Gotchas**: Has no effect if adaptive mode is Disabled.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `adaptive_infill_gradient` - Adaptive gradient

- **Value type**: enum; values: Linear (linear), Quadratic (quadratic), Exponential (exponential)
- **What it does**: Shape of the density transition from surface to center: Linear (constant rate), Quadratic (stays near surface density then changes faster toward center), Exponential (changes quickly just under the surface then levels off).
- **When to change it**: Tune how quickly density drops off below the surface in adaptive infill.
- **Tradeoffs and interactions**: Exponential saves most material near the surface; quadratic keeps strength near the surface. Only matters when adaptive_infill_mode is enabled.
- **Typical values**: Linear is the safe choice.
- **Gotchas**: Only applies to adaptive Gyroid/TPMS infill.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `gyroid_optimized` - Z-buckling bias optimization (experimental)

- **Value type**: bool
- **What it does**: Experimental. Tightens the gyroid wave along Z at low density to shorten the effective vertical column length and improve Z compression buckling resistance, without changing filament use. No effect at about 30% density and above; only with the Gyroid pattern.
- **When to change it**: Gyroid parts at low density (<25%) loaded along Z (compression).
- **Tradeoffs and interactions**: Better Z strength at the same filament; may change appearance or other-axis behaviour (unverified).
- **Typical values**: Off by default; on for low-density gyroid load-bearing parts.
- **Gotchas**: Experimental and new; no effect with other patterns or high density.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `sparse_infill_pattern` - Sparse infill pattern

- **Value type**: enum; values: Rectilinear (rectilinear), Aligned Rectilinear (alignedrectilinear), Zig Zag (zigzag), Cross Zag (crosszag), Locked Zag (lockedzag), Line (line), Grid (grid), Triangles (triangles), Tri-hexagon (tri-hexagon), Cubic (cubic), Adaptive Cubic (adaptivecubic), Quarter Cubic (quartercubic), Support Cubic (supportcubic), Lightning (lightning), Honeycomb (honeycomb), 3D Honeycomb (3dhoneycomb), Lateral Honeycomb (lateral-honeycomb), Lateral Lattice (lateral-lattice), Cross Hatch (crosshatch), TPMS-D (tpmsd), TPMS-FK (tpmsfk), Gyroid (gyroid), Concentric (concentric), Hilbert Curve (hilbertcurve), Archimedean Chords (archimedeanchords), Octagram Spiral (octagramspiral)
- **What it does**: Line pattern of the internal sparse infill. Many options: Rectilinear, Aligned Rectilinear, Zig Zag, Cross Zag, Locked Zag, Line, Grid, Triangles, Tri-hexagon, Cubic, Adaptive Cubic, Quarter Cubic, Support Cubic, Lightning, Honeycomb, 3D Honeycomb, Lateral Honeycomb, Lateral Lattice, Cross Hatch, TPMS-D, TPMS-FK, Gyroid, Concentric, Hilbert Curve, Archimedean Chords, Octagram Spiral.
- **When to change it**: Gyroid or Cross Hatch for isotropic strength and fast printing; Lightning for minimal material under flat tops; Grid/Rectilinear for speed; Honeycomb for strength-to-weight; Concentric for flex parts.
- **Tradeoffs and interactions**: Gyroid: isotropic and good strength, but many direction changes and slower on weak motion systems. Grid/Triangles: crossings cause over-extrusion and bumps. Lightning: very fast, little strength. Cubic/Adaptive Cubic: save material on tall parts.
- **Typical values**: PLA/PETG/ASA: Gyroid, Cross Hatch or Grid at 10-25%; TPU: Gyroid/Concentric; Klipper with high accel handles Gyroid fine; Lightning for decorative.
- **Gotchas**: Some patterns ignore direction/rotation (Gyroid, adaptive cubic); anchors do not apply to Line and are hidden for Concentric.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_infill

## `sparse_infill_smooth_factor` - Sparse infill smooth factor

- **Value type**: percent, unit %, range 0.0-100.0
- **What it does**: Rounds sparse infill corners. 0% keeps the original sharp path; 100% creates the largest possible curves between adjacent lines. Reduces shrink-induced vibration and lets the toolhead keep speed through turns.
- **When to change it**: For fast prints where infill turnarounds are the speed bottleneck or cause ringing/noise.
- **Tradeoffs and interactions**: Faster on slow-accel machines; larger G-code. Supported for Hilbert Curve, Octagram Spiral, Lightning, Honeycomb, 3D Honeycomb, Concentric, Cross Hatch and (with Non-crossing) Grid, Triangles, Tri-hexagon, Cubic, Quarter Cubic.
- **Typical values**: 0% default; wiki suggests 100% for fastest prints.
- **Gotchas**: Larger G-code files; ineffective for unsupported patterns.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_infill

## `lateral_lattice_angle_1` - Lateral lattice angle 1

- **Value type**: float, unit °, range -75.0-75.0
- **What it does**: Angle of the first set of Lateral Lattice elements in the Z direction, -75 to 75 degrees; 0 is vertical.
- **When to change it**: Only with the Lateral Lattice pattern; to change how steeply the lattice lines lean.
- **Tradeoffs and interactions**: Steeper angles use more material per height and stay more printable; shallower angles bridge more. Pairs with angle 2.
- **Typical values**: -45 default, mirrored by +45 for angle 2 (unverified).
- **Gotchas**: Ignored for other patterns.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `lateral_lattice_angle_2` - Lateral lattice angle 2

- **Value type**: float, unit °, range -75.0-75.0
- **What it does**: Angle of the second set of Lateral Lattice elements in the Z direction, -75 to 75 degrees; 0 is vertical.
- **When to change it**: Only with the Lateral Lattice pattern.
- **Tradeoffs and interactions**: Setting both angles equal removes the crossing lattice; interacts with angle 1.
- **Typical values**: +45 default (unverified).
- **Gotchas**: Ignored for other patterns.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `infill_overhang_angle` - Infill overhang angle

- **Value type**: float, unit °, range 15.0-75.0
- **What it does**: Angle of the angled lines in the (3D/Lateral) Honeycomb style infill; 60 degrees gives a pure honeycomb. Range 15-75.
- **When to change it**: When using honeycomb-type patterns and wanting a more printable (steeper) or different cell shape.
- **Tradeoffs and interactions**: Lower angles make more overhang-y cells; changes the cell aspect ratio.
- **Typical values**: 60 (pure honeycomb).
- **Gotchas**: Only affects patterns that use angled lines; none otherwise.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `lightning_overhang_angle` - Lightning overhang angle

- **Value type**: float, unit °, range 5.0-85.0
- **What it does**: Maximum overhang angle for Lightning infill support propagation (expert). How far branches may extend from existing support per layer.
- **When to change it**: Tune how well Lightning supports top surfaces.
- **Tradeoffs and interactions**: Higher angle: fewer branches/less material but weaker top support; lower angle: more branches. Only affects Lightning.
- **Typical values**: 45 default.
- **Gotchas**: Hidden when sparse density is 0 (fixed in 2.5.1 per release notes (unverified)).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `lightning_prune_angle` - Prune angle

- **Value type**: float, unit °, range 5.0-85.0
- **What it does**: Controls how aggressively short or unsupported Lightning branches are pruned; converted internally to a per-layer distance. Higher angle prunes more.
- **When to change it**: To reduce stringy lightning branches or keep longer ones.
- **Tradeoffs and interactions**: More pruning saves material but may leave tops unsupported.
- **Typical values**: 45 default.
- **Gotchas**: Only Lightning pattern.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `lightning_straightening_angle` - Straightening angle

- **Value type**: float, unit °, range 5.0-85.0
- **What it does**: Maximum straightening angle used to simplify Lightning branches. Higher values allow more straightening: smoother, shorter branches but more lateral shift.
- **When to change it**: To simplify or smooth lightning branch paths.
- **Tradeoffs and interactions**: More straightening reduces path length but can reduce support accuracy (unverified).
- **Typical values**: 45 default.
- **Gotchas**: Only Lightning pattern.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `infill_direction` - Sparse infill direction

- **Value type**: float, unit °, range 0.0-360.0
- **What it does**: Start/main angle in degrees (0-360) of the sparse infill lines. Overridden by sparse_infill_rotate_template when set.
- **When to change it**: To align infill with load direction or to avoid aligning with walls/ringing; 45 is the usual default for rectilinear-like patterns.
- **Tradeoffs and interactions**: Mostly cosmetic and directional strength; Adaptive Cubic and Support Cubic do not support rotation.
- **Typical values**: 45 default for most profiles.
- **Gotchas**: Ignored when rotate template is set; some patterns self-orient.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_infill

## `solid_infill_direction` - Solid infill direction

- **Value type**: float, unit °, range 0.0-360.0
- **What it does**: Angle in degrees (0-360) of solid infill lines (internal solid, and top/bottom where applicable).
- **When to change it**: To orient bridging/solid layers (e.g. for bridge strength or to hide seams).
- **Tradeoffs and interactions**: Affects layer adhesion pattern and top surface look. Overridden by solid_infill_rotate_template.
- **Typical values**: 45 default; 0/90 for crisp rectangular tops.
- **Gotchas**: Ignored when rotate template set.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_infill

## `infill_shift_step` - Infill shift step

- **Value type**: float, unit mm, range 0.0-10.0
- **What it does**: Adds a small displacement to each layer's infill to create a cross texture (0-10 mm).
- **When to change it**: To break up vertical alignment of infill lines, improving layer interlocking or reducing resonance lines.
- **Tradeoffs and interactions**: Non-zero values can improve cross-layer bonding but may reduce print speed or add noise (unverified).
- **Typical values**: 0.4 mm in this profile; 0 disables.
- **Gotchas**: Rarely documented (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `sparse_infill_rotate_template` - Sparse infill rotation template

- **Value type**: string, unit °
- **What it does**: Per-layer infill direction from a comma-separated list of angles (e.g. 0,30,60,90) applied in layer order and repeating. Advanced syntax: +5 rotates 5 degrees each layer; +5#5 rotates every 5 layers. When set, infill_direction is ignored.
- **When to change it**: For anisotropic strength evening-out or avoiding vertical resonance artefacts.
- **Tradeoffs and interactions**: Better isotropy; some patterns (e.g. Gyroid) rotate themselves, so use with care.
- **Typical values**: Empty by default.
- **Gotchas**: Empty string disables; overrides infill_direction when filled.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_infill

## `solid_infill_rotate_template` - Solid infill rotation template

- **Value type**: string, unit °
- **What it does**: Per-layer solid infill direction from a comma-separated list of angles (e.g. 0,90), repeating when layers outnumber entries. Not all solid patterns support rotation.
- **When to change it**: For crossed solid layers (0,90) to strengthen solid sections.
- **Tradeoffs and interactions**: Slightly better bonding; not all patterns support it.
- **Typical values**: 0,90 or empty.
- **Gotchas**: Empty disables; overrides solid_infill_direction.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_infill

## `symmetric_infill_y_axis` - Symmetric infill Y axis

- **Value type**: bool
- **What it does**: If the model has two parts symmetric about the Y axis, enable on one part so their infill textures are mirrored. Only effective with Zig Zag, Cross Zag and Locked Zag.
- **When to change it**: Matching left/right parts (e.g. pairs, shoe soles) where symmetric texture is wanted.
- **Tradeoffs and interactions**: Mirror-consistent strength; only for the zag patterns.
- **Typical values**: Off by default.
- **Gotchas**: Does nothing with other patterns.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_infill

## `skeleton_infill_density` - Skeleton infill density

- **Value type**: percent, unit %, range 0.0-100.0
- **What it does**: Density of the skeleton, i.e. the model contour remaining after removing a skin depth from the surface (Locked Zag pattern). Defaults to the infill density. If two regions have the same sparse infill settings but different skeleton densities, skeleton areas overlap.
- **When to change it**: Only with Locked Zag, to set interior density independent of skin density.
- **Tradeoffs and interactions**: Lower skeleton density saves material while skin density maintains outside strength.
- **Typical values**: 25% in this profile; Locked Zag only (unverified).
- **Gotchas**: GitHub issue #14286: Locked Zag internal bridges can float when sparse and skeleton density differ (not opened (unverified)).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `infill_lock_depth` - Infill lock depth

- **Value type**: float, unit mm, range 0.0-100.0
- **What it does**: Overlap depth between the interior skeleton and skin in Locked Zag (0-100 mm). Larger overlap interlocks the layers more strongly.
- **When to change it**: Locked Zag strength tuning.
- **Tradeoffs and interactions**: Deeper lock = stronger structure but more material; about 50% of skin depth is a community suggestion (unverified).
- **Typical values**: 1 mm in this profile.
- **Gotchas**: Locked Zag only.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `skin_infill_depth` - Skin infill depth

- **Value type**: float, unit mm, range 0.0-100.0
- **What it does**: Thickness of the skin region (mm) in Locked Zag, measured from the model surface.
- **When to change it**: Locked Zag: set how deep the dense outer region goes.
- **Tradeoffs and interactions**: Larger skin gives a side surface closer to Cross Zag; more material.
- **Typical values**: 2 mm in this profile.
- **Gotchas**: Locked Zag only.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `skin_infill_density` - Skin infill density

- **Value type**: percent, unit %, range 0.0-100.0
- **What it does**: Density of the skin region (portion of the outer surface within skin depth) for Locked Zag. Different skin densities do not split the area into separate regions. Defaults to infill density.
- **When to change it**: Locked Zag: outer density for wall support.
- **Tradeoffs and interactions**: Higher skin density improves top surface and side stiffness; costs material.
- **Typical values**: 25% in this profile.
- **Gotchas**: Locked Zag only.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `infill_complete_top` - Fill pattern tops

- **Value type**: bool
- **What it does**: Fill pattern tops: completely fill the tops of the infill pattern (avoid open pattern tops).
- **When to change it**: To improve support for the first top layers over sparse infill.
- **Tradeoffs and interactions**: Better top surface; more material and time (unverified).
- **Typical values**: Off by default.
- **Gotchas**: Little documentation (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `separated_infills` - Separated infills

- **Value type**: bool
- **What it does**: Centers the internal infill of each part on itself, as if sliced on its own, rather than on the whole assembly; touching parts share a center. Adaptive/Support Cubic always do; Lightning is unaffected.
- **When to change it**: Assemblies of multiple objects needing consistent per-part infill.
- **Tradeoffs and interactions**: Per-part consistent infill; may alter pattern phase between parts.
- **Typical values**: Off by default.
- **Gotchas**: Expert option; no effect on Lightning.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_infill

## `internal_solid_infill_pattern` - Internal solid infill pattern

- **Value type**: enum; values: Monotonic (monotonic), Monotonic line (monotonicline), Rectilinear (rectilinear), Aligned Rectilinear (alignedrectilinear), Concentric (concentric), Contour Concentric (contourconcentric), Spiral Inset (spiralinset), Hilbert Curve (hilbertcurve), Archimedean Chords (archimedeanchords), Octagram Spiral (octagramspiral)
- **What it does**: Line pattern for internal solid infill (below top surfaces): Monotonic, Monotonic line, Rectilinear, Aligned Rectilinear, Concentric, Contour Concentric, Spiral Inset, Hilbert Curve, Archimedean Chords, Octagram Spiral. With narrow internal solid infill detection on, Concentric is used for small areas.
- **When to change it**: To change speed or strength of internal solid layers.
- **Tradeoffs and interactions**: Rectilinear is fast and strong; Monotonic gives nicer visual consistency but is mostly irrelevant internally.
- **Typical values**: Rectilinear for most profiles.
- **Gotchas**: Narrow-area detection overrides with concentric.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_infill
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: Hilbert curve gave a 1.4 MB G-code for a small lid. Switching to rectilinear, in the same step as other changes (infill first off, infill combination off, arc fitting, travel acceleration), took the lid from 33 to 16 min and the file to 433 KB; internal solid infill time on the box went from 1,467 s to 523 s. Not isolated per setting.

## `gap_fill_target` - Apply gap fill

- **Value type**: enum; values: Everywhere (everywhere), Top and bottom surfaces (topbottom), Nowhere (nowhere)
- **What it does**: Enables gap fill for selected solid surfaces: Everywhere (top, bottom and internal solid), Top and bottom surfaces, or Nowhere. The classic perimeter generator may still produce gap fill between perimeters, which is not controlled by this.
- **When to change it**: Top and bottom for most prints; Everywhere for max strength; Nowhere to prevent over-extrusion or noise.
- **Tradeoffs and interactions**: Top and bottom balances speed and avoids pinholes in top/bottom surfaces.
- **Typical values**: Wiki recommends top and bottom for most prints; Nowhere default in source.
- **Gotchas**: Using filter_out_gap_fill large also removes classic perimeter gap fill, which reduces strength.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_infill, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: topbottom on a 0.6 mm nozzle box and lid added 45 and 6 gap infill segments to top and bottom surfaces; its time cost was too small to separate from the other changes in that slice.

## `skin_infill_line_width` - Skin line width

- **Value type**: float_or_percent, unit mm, range 0.0-
- **What it does**: Line width for skin paths (Locked Zag); absolute mm or %.
- **When to change it**: Locked Zag tuning.
- **Tradeoffs and interactions**: Wider lines are stronger and faster.
- **Typical values**: 100% in this profile.
- **Gotchas**: Locked Zag only.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `skeleton_infill_line_width` - Skeleton line width

- **Value type**: float_or_percent, unit mm, range 0.0-
- **What it does**: Line width for skeleton paths (Locked Zag); absolute mm or %.
- **When to change it**: Locked Zag tuning.
- **Tradeoffs and interactions**: Wider lines are stronger and faster.
- **Typical values**: 100% in this profile.
- **Gotchas**: Locked Zag only.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `infill_wall_overlap` - Infill/wall overlap

- **Value type**: percent, unit %
- **What it does**: Enlarges the infill area slightly to overlap the walls for better bonding; percentage relative to inner wall line width (Orca tooltip) or sparse infill width in some guides.
- **When to change it**: When infill does not bond to walls (visible gaps) or when top surfaces are rough from overlap.
- **Tradeoffs and interactions**: Higher improves bonding but may cause over-extrusion and rough tops.
- **Typical values**: 10-15% typical, wiki and nozzlenotes recommend.
- **Gotchas**: Orca measures overlap relative to different widths depending on wall generator; do not use to hide under-extrusion.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_infill, https://nozzlenotes.com/articles/troubleshooting/fix-gaps-between-walls

## `filter_out_gap_fill` - Filter out tiny gaps

- **Value type**: float, unit mm
- **What it does**: Do not print gap fill shorter than this threshold in mm. Applies to top, bottom and solid infill, and to wall gap fill with the classic perimeter generator.
- **When to change it**: To remove tiny noisy gap-fill passes that cause stuttering.
- **Tradeoffs and interactions**: 0 prints all gap fill. Large values (e.g. 999999) remove all gap fill including classic perimeters, reducing strength.
- **Typical values**: 0 default; 0.5-2 mm to remove tiny gaps (unverified).
- **Gotchas**: Extreme values remove structural gap fill.
- **Sources**: https://nozzlenotes.com/articles/troubleshooting/fix-gaps-between-walls, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `infill_anchor` - Sparse infill anchor length

- **Value type**: float_or_percent, unit mm or %; values: 0 (no open anchors) (0), 1 mm (1), 2 mm (2), 5 mm (5), 10 mm (10), 1000 (unlimited) (1000)
- **What it does**: Connects an infill line end to an internal perimeter with a short additional perimeter segment of up to this length (mm or % of infill width). If no segment shorter than infill_anchor_max connects two lines, one-sided anchoring is limited to this length. 0 disables single-line anchoring.
- **When to change it**: Infill lines peeling off walls; or to reduce travel and stringing.
- **Tradeoffs and interactions**: Longer anchors bond better and reduce retractions but add perimeter-segment extrusion and can show on outer walls.
- **Typical values**: 1-5 mm typical; 2.5 in this profile; 1000 unlimited.
- **Gotchas**: Disabled for Line, hidden for Concentric; the anchor does not close wall/infill gaps (use overlap).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_infill, https://nozzlenotes.com/articles/troubleshooting/fix-gaps-between-walls

## `infill_anchor_max` - Maximum length of the infill anchor

- **Value type**: float_or_percent, unit mm or %; values: 0 (Simple connect) (0), 1 mm (1), 2 mm (2), 5 mm (5), 10 mm (10), 1000 (unlimited) (1000)
- **What it does**: Maximum length of the infill anchor (mm or %). If an anchor between two infill lines is shorter than this, they are connected. 0 uses the older connection algorithm, equal to 1000 and 0 combined.
- **When to change it**: Pair with infill_anchor.
- **Tradeoffs and interactions**: Higher values connect more lines (fewer travels) but extra material along walls.
- **Typical values**: 10-20 mm typical; 12 in this profile.
- **Gotchas**: 0 switches to the old algorithm and disables sparse infill anchor.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_infill, https://nozzlenotes.com/articles/troubleshooting/fix-gaps-between-walls
