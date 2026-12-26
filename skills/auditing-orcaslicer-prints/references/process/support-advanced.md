# process > Support > Advanced

Settings type: process. Settings page: Support > Advanced.

These settings shape how support touches the model: horizontal and vertical gaps, the body pattern and spacing, and the dense interface layers at the contact surface. Tighter gaps and denser interfaces give better surfaces but harder removal. Bridge settings decide when support is skipped, and tree wall count applies only to tree styles.

## `support_object_xy_distance` - Support/object XY distance

- **Value type**: float, mm, 0 to 10 (advanced)
- **What it does**: Horizontal gap between support walls and the model's sides. Source default 0.35 mm.
- **When to change it**: Supports fuse to vertical walls or are hard to remove (raise); supports leave visible gaps/poor contact or tall thin supports wobble (lower).
- **Tradeoffs and interactions**: Larger: easier removal, cleaner walls, less support contact and stability. Smaller: stronger support, more scarring. Wiki: increase for easier removal, decrease for better contact.
- **Typical values**: 0.3-0.4 for 0.4 nozzle; 0.4-0.6 for 0.6 nozzle (about 1 line width or slightly less); similar for PLA/PETG; PETG and ASA bond more, so lean larger. Same across Marlin/Klipper. (unverified for nozzle/material specifics)
- **Gotchas**: Project value 0.36 differs slightly from source default 0.35. Tree supports also use branch geometry, so effect is on the outer contact only (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_advanced, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `support_object_first_layer_gap` - Support/object first layer gap

- **Value type**: float, mm, 0 to 10 (advanced)
- **What it does**: Horizontal gap between object and support on the first layer only. Source default 0.2 mm.
- **When to change it**: Elephant-foot or bed-contact first-layer support fused to model base, or support first layer hard to separate from a model sitting on the plate.
- **Tradeoffs and interactions**: Larger avoids squished first layer merging with model; smaller improves adhesion of support footprint next to the model. Independent of the general XY distance.
- **Typical values**: 0.2 typical for 0.4; 0.2-0.3 for 0.6. Material-agnostic. (unverified for nozzle/material specifics)
- **Gotchas**: Only affects layer 1 (unverified beyond wiki wording).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_advanced, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `support_base_pattern` - Base pattern

- **Value type**: enum: default, rectilinear, rectilinear-grid, honeycomb, lightning, hollow
- **What it does**: Fill pattern of the support body. Default means Rectilinear for normal supports and Hollow (branch walls only) for tree supports. In Tree Hybrid, Default fills the normal-support portions with rectilinear and leaves branches hollow; choosing Rectilinear also fills branches. Lightning only works with Tree Slim/Strong/Hybrid; other types fall back to Rectilinear. Organic two-wall mode only works with Hollow/Default.
- **When to change it**: Normal support too slow or hard to remove (lightning/honeycomb), or tree branches too flimsy (rectilinear).
- **Tradeoffs and interactions**: Rectilinear: easy to peel, fast. Grid: stiffer, harder to remove. Honeycomb: strong, slow. Lightning: least material. Hollow: minimal material, weakest.
- **Typical values**: Rectilinear (normal) or Default (tree) for PLA/PETG/ASA on 0.4 and 0.6. Grid for tall supports. (unverified for nozzle/material specifics)
- **Gotchas**: Lightning silently becomes Rectilinear on non-tree supports; Organic wall count conflicts with non-Hollow patterns.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_advanced, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `support_base_pattern_spacing` - Base pattern spacing

- **Value type**: float, mm, min 0
- **What it does**: Distance between support lines; larger means sparser support. Source default 2.5 mm. 0 gives solid support (unverified).
- **When to change it**: Support too sparse so top interface sags, or too dense wasting time and material.
- **Tradeoffs and interactions**: Wider: less material/time, weaker. Narrower: stronger, harder to remove. Pairs with interface spacing.
- **Typical values**: 2-2.5 mm for 0.4; 2.5-3.5 for 0.6; 1.5-2 for heavy ABS/ASA parts needing rigidity (unverified). (unverified for nozzle/material specifics)
- **Gotchas**: Project value 2 is below source default 2.5. Not used for Hollow pattern.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_advanced, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `support_expansion` - Normal support expansion

- **Value type**: float, mm, may be negative
- **What it does**: Grows (+) or shrinks (-) the horizontal footprint of normal supports. Default 0.
- **When to change it**: Support misses small overhang edges (positive) or spills too far onto the model sides (negative).
- **Tradeoffs and interactions**: Positive: more coverage, more material and removal work. Negative: less contact but risk of unsupported edges.
- **Typical values**: 0 for nearly all cases; 0.5-1 to catch overhang tips; applies to normal supports only. (unverified for nozzle/material specifics)
- **Gotchas**: Does not affect tree supports (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_advanced, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `independent_support_layer_height` - Independent support layer height

- **Value type**: bool
- **What it does**: Support layers use their own height instead of matching object layers, allowing exact Z gaps and saving time. Source default on. Ignored when a prime tower is enabled; not available for the Organic style.
- **When to change it**: Turn off when multi-material with prime tower, or when support layers must sync with object layers for Z-gap rounding concerns.
- **Tradeoffs and interactions**: On: custom Z gap without rounding to object layer heights, possibly fewer layers. Off: gaps rounded to multiples of the layer height.
- **Typical values**: On for single-material prints, any nozzle; off or irrelevant with prime tower. (unverified for nozzle/material specifics)
- **Gotchas**: Wiki says the Z-distance rounds to a multiple of layer height unless this is on.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_advanced, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `support_angle` - Pattern angle

- **Value type**: float, degrees, 0 to 359
- **What it does**: Rotates the support pattern on the XY plane; interface pattern angle is measured from it. Default 0.
- **When to change it**: Support lines run parallel to a long bridge or overhang edge, or you want lines crossing the object's grain for easier peeling.
- **Tradeoffs and interactions**: Purely orientation; no cost. A mismatch with bridging direction can improve or worsen sag.
- **Typical values**: 0 default; 45 or 90 occasionally; same for all materials. (unverified for nozzle/material specifics)
- **Gotchas**: None known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_advanced, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `support_interface_top_layers` - Top interface layers

- **Value type**: int, layers, min 0 (UI choices 0-3)
- **What it does**: Number of dense interface layers directly under overhangs. 0 means none. Default 3 in typical presets (unverified); project uses 2.
- **When to change it**: Rough/saggy underside (raise) or support too hard to remove or slow (lower).
- **Tradeoffs and interactions**: More: smoother underside, better bridging, harder removal and more time. 0: fastest, roughest.
- **Typical values**: 2-3 for 0.4 PLA/PETG; 2 for 0.6; 0-1 with soluble supports is unusual; TPU 2-3. (unverified for nozzle/material specifics)
- **Gotchas**: Number of layers is counted including the layer touching the model; with a separate interface filament the number also splits materials.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_advanced, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `support_interface_bottom_layers` - Bottom interface layers

- **Value type**: int, layers, min -1 (-1 = same as top; 0..3)
- **What it does**: Dense layers where support sits on top of the model. -1 copies the top count; 0 disables. Default 0.
- **When to change it**: Bottom surface of supports resting on the model is rough (raise).
- **Tradeoffs and interactions**: More improves the underside of the resting surface but makes removal harder and uses more time.
- **Typical values**: 0 for most prints; 1-2 for visible resting surfaces; soluble supports often match top. (unverified for nozzle/material specifics)
- **Gotchas**: Bottom Z distance is ignored when top Z distance is 0 and bottom interface exists.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_advanced, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `support_interface_pattern` - Interface pattern

- **Value type**: enum: auto, rectilinear, concentric, spiralinset, rectilinear_interlaced, grid
- **What it does**: Line pattern for interface layers. Auto/Default is Rectilinear for normal support and Concentric for soluble interfaces. Concentric peels off in one piece; Interlaced alternates 45 degrees; Grid crosses lines on each layer. All measured from Pattern angle.
- **When to change it**: Interface bonds unevenly or is hard to separate; try Concentric for easy peel or Interlaced/Grid for stiffer surface.
- **Tradeoffs and interactions**: Rectilinear: good surface, standard. Concentric: easy removal, odd with small areas. Grid: stiffer, harder removal.
- **Typical values**: Auto for PLA/PETG/ASA; Concentric for dissolvable materials. (unverified for nozzle/material specifics)
- **Gotchas**: If interface spacing is wide enough that the interface is not solid, Default/Rectilinear fall back to the base pattern.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_advanced, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `support_interface_spacing` - Top interface spacing

- **Value type**: float, mm, min 0
- **What it does**: Spacing of top interface lines. 0 means solid. Forced solid when support ironing is enabled. Source default 0.5 mm.
- **When to change it**: Overhang underside has gaps (reduce or 0) or the interface bonds too well (increase).
- **Tradeoffs and interactions**: 0: best surface but hardest removal. 0.2-0.5: compromise. Larger: easier removal, rougher surface.
- **Typical values**: 0.2 (project) to 0.5 for 0.4 nozzle; 0.3-0.6 for 0.6; 0 for TPU/ironed support. (unverified for nozzle/material specifics)
- **Gotchas**: Top and bottom spacings are independent.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_advanced, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `support_top_z_distance` - Top Z distance

- **Value type**: float, mm, min 0
- **What it does**: Z gap between support top and the object above. 0 gives direct contact (intended for soluble). Rounded to layer height unless independent support layer height is on.
- **When to change it**: Support fused to overhang (raise) or overhang underside sags/drooping (lower).
- **Tradeoffs and interactions**: Smaller: better underside, harder removal. Larger: easy removal, rougher surface. Commonly layer-height-based: 0.1 semi-detachable, 0.2 detachable (from source commented labels).
- **Typical values**: 0.2 for 0.4 nozzle at 0.2 layer; 0.2-0.3 for 0.6; PETG 0.25-0.3; 0 for soluble. (unverified for nozzle/material specifics)
- **Gotchas**: 0 with bottom interface layers also zeroes the bottom gap.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_advanced, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `bridge_no_support` - Don't support bridges

- **Value type**: bool
- **What it does**: Skips support under bridges, reducing support volume. Only shown for normal supports; tree supports use Max bridge length. Default off.
- **When to change it**: Support under flat short bridges wastes material.
- **Tradeoffs and interactions**: On: less support, bridges rely on cooling and bridge settings. Off: safe for long spans.
- **Typical values**: On for spans under about 10-15 mm with good cooling (PLA); off for PETG long spans. (unverified for nozzle/material specifics)
- **Gotchas**: Normal-support only per wiki.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_advanced, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `max_bridge_length` - Max bridge length

- **Value type**: float, mm, min 0
- **What it does**: Longest bridge treated as needing no support (tree supports). 0 supports all bridges; very large value supports none. Default 10 mm.
- **When to change it**: Bridges sag (lower) or too much support under short bridges (raise).
- **Tradeoffs and interactions**: Higher: less support, more risk of drooping. Lower: more support.
- **Typical values**: 10 mm default; 15-30 for well-cooled PLA; 5-10 for PETG/ABS. (unverified for nozzle/material specifics)
- **Gotchas**: Replaces Don't support bridges for tree styles.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_advanced, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `support_bottom_z_distance` - Bottom Z distance

- **Value type**: float, mm, min 0
- **What it does**: Gap between the object and support resting on it. Ignored when Top Z distance is 0 and bottom interface layers exist (direct contact). Default 0.2.
- **When to change it**: Support bottom fused to a model surface below it.
- **Tradeoffs and interactions**: Smaller: stronger bond. Larger: easy removal.
- **Typical values**: 0.2 for 0.4; 0.2-0.3 for 0.6; same as top. (unverified for nozzle/material specifics)
- **Gotchas**: None known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_advanced, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `tree_support_wall_count` - Support wall loops

- **Value type**: int, 0 to 2 (0 = auto)
- **What it does**: Number of walls on tree supports. 0 lets slicer choose. Default 0.
- **When to change it**: Branches too thin to print or too hard to remove (reduce), or tree breaking (raise).
- **Tradeoffs and interactions**: More walls: sturdier branches, more material. Interacts with base pattern (Organic two walls only with Hollow/Default).
- **Typical values**: 0 auto; 1 for speed; 2 for tall tree supports in PETG/ASA. (unverified for nozzle/material specifics)
- **Gotchas**: Tree styles only.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_advanced, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `support_bottom_interface_spacing` - Bottom interface spacing

- **Value type**: float, mm, min 0
- **What it does**: Spacing of bottom interface lines; 0 is solid. Default 0.5.
- **When to change it**: Bottom interface layer gaps or removal difficulty.
- **Tradeoffs and interactions**: Same tradeoff as top interface spacing.
- **Typical values**: 0.5 for 0.4; 0.5-0.8 for 0.6. (unverified for nozzle/material specifics)
- **Gotchas**: Only matters when bottom interface layers > 0 (or -1 with top > 0).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_advanced, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

