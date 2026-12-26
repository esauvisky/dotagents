# process > Support > Support

Settings type: process. Settings page: Support > Support.

This group decides whether supports exist, which generator builds them (normal or tree, automatic or enforcer-only), which overhangs trigger them, and how the first support/raft layer is laid down. The threshold angle and overlap decide what counts as an overhang. Type and style choose the structure, and "on build plate only", "critical regions only" and "ignore small overhangs" prune where supports may start or be created.

## `enable_support` - Enable support

- **Value type**: bool (checkbox), simple mode.
- **What it does**: Turns support generation on. With it off, no supports are generated, and painted enforcers do nothing either.
- **When to change it**: Enable for models with overhangs below the threshold angle, bridges too long to span, or floating islands. Leave off for models that print cleanly flat or with gentle slopes.
- **Tradeoffs and interactions**: More time, filament and post-processing and possible surface scarring, in exchange for printable overhangs. All other settings in this group (and the whole Support page) only matter when it is on. Enforcers require it to be ticked.
- **Typical values**: Off by default (project value 0). Same for all nozzles, materials and firmware; enable per model.
- **Gotchas**: Enforcers/blockers have no effect unless enabled. Check Preview, since a blocker can remove supports a part needs.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/support_settings_support, https://nozzlenotes.com/articles/software/orca-slicer-supports

## `support_type` - Type

- **Value type**: enum. Values: `normal(auto)` (Normal (auto)), `tree(auto)` (Tree (auto)), `normal(manual)` (Normal (manual)), `tree(manual)` (Tree (manual)).
- **What it does**: Normal projects straight-down pillars from overhangs; tree branches from trunks and uses less material. Auto generates supports wherever overhangs need them (plus enforcers); manual generates only at enforcers painted in the Prepare view.
- **When to change it**: Tree for organic models, figurines, scattered small overhangs. Normal for large flat overhangs needing a flat underside or stable base. Manual when you want full control and only a few spots need support.
- **Tradeoffs and interactions**: Tree saves material and leaves fewer scars but can be slower to slice/print and less stable under big flat areas; normal is sturdier. Type determines which `support_style` values apply, and whether threshold overlap and critical-regions-only are available.
- **Typical values**: normal(auto) for mechanical parts; tree(auto) for models with organic shapes. Same on 0.4 and 0.6 nozzles; PETG and TPU often prefer less contact, so tree or snug is common (unverified).
- **Gotchas**: Manual types produce nothing without painted enforcers. Mismatched style (e.g. grid with tree type) falls back to the default style for the type.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/support_settings_support, https://thecoldpull.com/guides/orcaslicer-support-settings/

## `support_threshold_angle` - Threshold angle

- **Value type**: int, degrees, 0 to 90.
- **What it does**: Overhangs whose slope angle (measured from horizontal) is below the threshold get support. The smaller the value, the steeper an overhang can be printed without support. At 0, normal supports use `support_threshold_overlap` instead, and tree supports fall back to 30.
- **When to change it**: Lower to 20-25 if supports appear under overhangs your printer handles fine; raise (40-45) if overhangs droop or print poorly, especially in PLA with weak cooling.
- **Tradeoffs and interactions**: Higher value means more support, more material and scarring but better overhang quality. Value 0 switches normal supports to the overlap rule.
- **Typical values**: 30 default; 25-30 for PLA with good cooling; 40-45 for materials or printers with poor overhang performance (ASA/ABS often need higher, unverified). Independent of nozzle size.
- **Gotchas**: Value 0 does not mean "no supports": tree uses 30. Guides disagree on defaults; the project's 30 matches the tooltip fallback.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/support_settings_support, https://thecoldpull.com/guides/orcaslicer-support-settings/, https://nozzlenotes.com/articles/software/orca-slicer-supports

## `support_threshold_overlap` - Threshold overlap

- **Value type**: float_or_percent, mm or %, 0 to 100.
- **What it does**: Used only when threshold angle is 0 and support is normal. Support is created where the overlap with the layer below is smaller than this (a percentage is relative to the line width). Smaller value means steeper overhangs print unsupported.
- **When to change it**: Only if you deliberately set threshold angle to 0 and want overlap-based detection.
- **Tradeoffs and interactions**: Ignored (greyed out) while the angle is non-zero; hidden for tree supports.
- **Typical values**: 50% default; irrelevant unless angle is 0.
- **Gotchas**: Appears to do nothing because it is greyed out at angle 30.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/support_settings_support, https://thecoldpull.com/guides/orcaslicer-support-settings/, https://nozzlenotes.com/articles/software/orca-slicer-supports

## `raft_first_layer_density` - First layer density

- **Value type**: percent, 10 to 100, advanced mode.
- **What it does**: Density of the first raft or support layer. Tooltip: "This is the density of the first raft or support layer."
- **When to change it**: Raise toward 100% if supports detach from the bed or the raft's first layer is weak; lower to ease removal.
- **Tradeoffs and interactions**: Denser means stronger adhesion but harder removal and more material. Works with `raft_first_layer_expansion`.
- **Typical values**: 90% default. 100% for strong adhesion with tall tree supports; 50-70% for easy peeling (unverified).
- **Gotchas**: Applies to the first layer of supports on the bed and to raft; does not affect supports starting on the model.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://github.com/OrcaSlicer/OrcaSlicer/wiki/support_settings_support

## `raft_first_layer_expansion` - First layer expansion

- **Value type**: float, mm, min 0, advanced mode.
- **What it does**: Widens the first raft or support layer outward to improve bed adhesion. 0 disables expansion.
- **When to change it**: Increase if tall or thin supports tip over or peel off; decrease if the expanded footprint collides with nearby parts or wastes bed space.
- **Tradeoffs and interactions**: More adhesion and footprint versus material and plate space. The wiki says it is disabled for Tree Slim and Tree Strong unless a raft is used.
- **Typical values**: Source default is 2.0 mm; this project uses 3. 2-5 mm typical (unverified). Independent of nozzle.
- **Gotchas**: No effect with Tree Slim/Strong without a raft.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://github.com/OrcaSlicer/OrcaSlicer/wiki/support_settings_support

## `support_style` - Style

- **Value type**: enum. Values: `default` (Default (Grid/Organic)), `grid` (Grid), `snug` (Snug), `organic` (Organic), `tree_slim` (Tree Slim), `tree_strong` (Tree Strong), `tree_hybrid` (Tree Hybrid).
- **What it does**: Shapes the support. Grid and Snug are for normal supports: grid projects onto a regular grid (stable); snug follows the overhang with towers, saving material and reducing scarring. Organic, Tree Slim, Tree Strong, Tree Hybrid are for tree supports: organic merges branches aggressively; slim is delicate; strong is sturdier; hybrid adds normal-style support under large flat overhangs.
- **When to change it**: Snug for fewer marks on normal supports; organic for figurines; hybrid for tree supports under large flat overhangs.
- **Tradeoffs and interactions**: Grid is sturdier, snug uses less material. In one test organic used less filament but was the slowest print (21m33s). Must match `support_type`.
- **Typical values**: Default for most; snug for visible-surface normal supports; organic for 0.4 nozzle models. 0.6 nozzles tolerate tree_strong better (unverified).
- **Gotchas**: Tree Slim/Strong disable first-layer expansion without a raft.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/support_settings_support, https://thecoldpull.com/guides/orcaslicer-support-settings/

## `support_on_build_plate_only` - On build plate only

- **Value type**: bool, simple mode.
- **What it does**: Generates only supports that start on the build plate; nothing rests on the model surface.
- **When to change it**: Enable when supports scar visible surfaces or are hard to remove from the model.
- **Tradeoffs and interactions**: Cleaner model surfaces, but overhangs that cannot be reached from the plate go unsupported and may print badly.
- **Typical values**: Off by default (project value 0). On for display parts with simple shapes.
- **Gotchas**: Silently leaves internal overhangs unsupported; check Preview.
- **Sources**: https://thecoldpull.com/guides/orcaslicer-support-settings/, https://nozzlenotes.com/articles/software/orca-slicer-supports

## `support_critical_regions_only` - Support critical regions only

- **Value type**: bool, advanced mode.
- **What it does**: Only creates support for critical regions such as sharp tails and cantilevers. The wiki says it is available only with Tree (auto).
- **When to change it**: When tree supports add towers under overhangs that would print fine.
- **Tradeoffs and interactions**: Saves material and time but risk of missing needed support elsewhere. Needs tree(auto).
- **Typical values**: Off by default. Consider on for tree models with mostly benign overhangs.
- **Gotchas**: Has no effect with normal supports.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/support_settings_support, https://thecoldpull.com/guides/orcaslicer-support-settings/

## `support_remove_small_overhang` - Ignore small overhangs

- **Value type**: bool, advanced mode.
- **What it does**: Skips small overhangs that probably do not need support.
- **When to change it**: Leave on to avoid tiny useless supports; turn off if small overhangs droop and you want them supported.
- **Tradeoffs and interactions**: Less clutter and time versus occasional droop on small features. Interacts with threshold angle.
- **Typical values**: On (project value 1).
- **Gotchas**: Small features that do need support (tiny bridges) may be dropped.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/support_settings_support
