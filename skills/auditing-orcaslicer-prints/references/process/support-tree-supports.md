# process > Support > Tree supports

Settings type: process. Settings page: Support > Tree supports.

These settings shape tree supports. Organic style uses the `_organic` variants (and tip diameter, density, preferred angle, diameter angle); Tree Slim/Strong/Hybrid use the non-suffixed branch angle, distance and diameter, plus the tree brim settings. Branch geometry (angle, distance, diameter) trades material and removal effort against stability and reach. Several keys share labels but are separate values per style. Defaults below are from PrintConfig.cpp (main branch) and the OrcaSlicer wiki.

## `tree_support_branch_angle` - Tree support branch angle

- **Value type**: float, degrees, 0 to 60. Advanced mode. Used by Tree Slim/Strong/Hybrid.
- **What it does**: Maximum overhang angle branches may make relative to vertical. Larger values let branches lean more horizontally and reach farther. 0 forces vertical branches.
- **When to change it**: Raise if supports cannot reach distant overhangs; lower if branches look flimsy or lean too much.
- **Tradeoffs and interactions**: Higher angle gives more reach but weaker, more horizontal branches with worse underside quality. Organic style uses `tree_support_branch_angle_organic` instead.
- **Typical values**: Default 40. 30-45 for PLA/PETG at 0.4 and 0.6 nozzles; ABS/ASA similar, TPU lower (30). Same for Marlin and Klipper.
- **Gotchas**: Which key applies depends on the support style; editing the wrong one has no effect. A support threshold angle of 0 makes tree supports use 30 degrees per the wiki.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_tree, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `tree_support_angle_slow` - Preferred Branch Angle

- **Value type**: float, degrees, 10 to 85. Advanced mode. Organic style.
- **What it does**: Preferred branch angle when branches do not need to avoid the model. Lower is more vertical and stable; higher makes branches merge faster.
- **When to change it**: Lower it for wobbly tall supports; raise it to cut material and merge branches sooner.
- **Tradeoffs and interactions**: Bounded by the max branch angle (`tree_support_branch_angle_organic`); the preferred angle should stay below it. Higher values shorten paths but make leaning branches.
- **Typical values**: Source default 25 (this project uses 30). 20-30 typical for all materials; lower for tall prints.
- **Gotchas**: Internal key name "slow" is historical and misleading. Range minimum is 10, not 0.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_tree, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `tree_support_top_rate` - Branch Density

- **Value type**: percent, min 5%, soft maximum about 35% (max_literal). Advanced mode. Organic style.
- **What it does**: Density of the structure at the branch tips. Higher gives better overhang support but supports are harder to remove.
- **When to change it**: Raise for sagging overhangs; lower for easier removal and less material.
- **Tradeoffs and interactions**: The tooltip recommends enabling top support interfaces instead of high density when dense contact is needed. Interacts with tip diameter and branch distance.
- **Typical values**: Default 30%. 15-30% for PLA/PETG; low (15-20%) for PETG where adhesion to the model is strong.
- **Gotchas**: Values above the soft max trigger a warning range in the UI. Dense tips weld to the part, especially PETG.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_tree, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `tree_support_branch_distance` - Tree support branch distance

- **Value type**: float, mm, 1 to 10. Advanced mode. Tree Slim/Strong/Hybrid.
- **What it does**: Distance between neighboring tree support nodes (tip spacing).
- **When to change it**: Reduce if overhangs between tips sag; increase to save material and ease removal.
- **Tradeoffs and interactions**: Smaller gives better surface under overhangs but denser, harder-to-remove contacts. Organic uses `tree_support_branch_distance_organic`.
- **Typical values**: Default 5. 3-5 for 0.4 nozzle; up to 5-6 for 0.6. Longer for TPU is not advised.
- **Gotchas**: Separate value from the organic one; default differs (5 vs 1).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_tree, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `tree_support_tip_diameter` - Tip Diameter

- **Value type**: float, mm, 0.1 to 100. Advanced mode. Organic style.
- **What it does**: Diameter of the branch tips touching the model.
- **When to change it**: Smaller tips for easy removal and cleaner contact; larger for sturdier tips on fine overhangs that collapse.
- **Tradeoffs and interactions**: Small tips leave smaller scars but can be fragile. Works with branch density and top interface settings.
- **Typical values**: Source default 0.8 (this project uses 0.6). About 1-2x nozzle diameter: 0.4-0.8 for 0.4 nozzle, 0.6-1.0 for 0.6.
- **Gotchas**: Tip below roughly one line width may print poorly or be dropped (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_tree, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `tree_support_branch_diameter` - Tree support branch diameter

- **Value type**: float, mm, 1 to 10. Advanced mode. Tree Slim/Strong/Hybrid.
- **What it does**: Initial diameter of support nodes at the tip; branches thicken as they go down.
- **When to change it**: Increase for tall or wobbling supports; decrease to save material.
- **Tradeoffs and interactions**: Larger is more stable but uses more material and may collide with the model. Organic uses `tree_support_branch_diameter_organic`.
- **Typical values**: Source default 5; organic default 2. 2-5 mm typical.
- **Gotchas**: Separate value per style; default differs.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_tree, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `tree_support_branch_diameter_angle` - Branch Diameter Angle

- **Value type**: float, degrees, 0 to 15. Advanced mode. Organic style.
- **What it does**: How quickly branches widen toward the bottom. 0 gives uniform thickness.
- **When to change it**: Increase slightly for tall organic supports that wobble.
- **Tradeoffs and interactions**: More angle adds stability and material; interacts with branch diameter and the build plate footprint.
- **Typical values**: Source default 5 (this project uses 3). 3-7 typical.
- **Gotchas**: Large values on tall supports can make bases collide with the model.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_tree, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `tree_support_auto_brim` - Auto brim width

- **Value type**: bool. Simple mode. Tree Slim/Strong/Hybrid.
- **What it does**: Computes tree brim width automatically from branch height and base radius (minimum 2 mm; wiki example: 40 mm branch with 2 mm radius gets 10 mm). Skipped when a raft is used.
- **When to change it**: Disable to set a fixed width with `tree_support_brim_width`.
- **Tradeoffs and interactions**: Auto brim helps tall thin branches stick but costs more removal work. When on, `tree_support_brim_width` is ignored. In Hybrid, applies only to branch parts.
- **Typical values**: Default on.
- **Gotchas**: Wiki says it is for non-organic tree styles; effect on organic is unconfirmed (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_tree, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `tree_support_brim_width` - Tree support brim width

- **Value type**: float, min 0, no unit shown (mm). Simple mode.
- **What it does**: Manual brim distance from the branch to the outermost brim line, used when auto brim is off. 0 disables the brim.
- **When to change it**: Increase when tall branches detach from the bed; set 0 to remove brims.
- **Tradeoffs and interactions**: Needs `tree_support_auto_brim` off to take effect.
- **Typical values**: Default 3 mm (source). 3-5 mm for PLA/PETG; more for ABS/ASA.
- **Gotchas**: Ignored while auto brim is enabled.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_tree, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `tree_support_branch_distance_organic` - Tree support branch distance (organic)

- **Value type**: float, mm, 1 to 10. Advanced mode. Organic style.
- **What it does**: Distance between neighboring organic support nodes.
- **When to change it**: Lower for better overhang surfaces; raise to reduce material and scarring.
- **Tradeoffs and interactions**: Works with tip diameter and branch density; smaller spacing plus high density makes supports hard to remove.
- **Typical values**: Default 1 (this project 1). 1-3 for 0.4 nozzle; 1.5-4 for 0.6.
- **Gotchas**: Not the same value as `tree_support_branch_distance`.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_tree, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `tree_support_branch_diameter_organic` - Tree support branch diameter (organic)

- **Value type**: float, mm, 1 to 10. Advanced mode. Organic style.
- **What it does**: Initial diameter of organic support nodes.
- **When to change it**: Raise for stability on tall supports; lower to save material.
- **Tradeoffs and interactions**: Combined with branch diameter angle determines base thickness.
- **Typical values**: Default 2. 2-4 mm.
- **Gotchas**: Separate from `tree_support_branch_diameter`.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_tree, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `tree_support_branch_angle_organic` - Tree support branch angle (organic)

- **Value type**: float, degrees, 0 to 60. Advanced mode. Organic style.
- **What it does**: Maximum overhang angle for organic branches; larger lets them reach farther horizontally.
- **When to change it**: Raise if supports cannot reach; lower for sturdier near-vertical branches.
- **Tradeoffs and interactions**: Upper bound for `tree_support_angle_slow`.
- **Typical values**: Default 40. 35-45 for PLA/PETG/ASA; 30 for TPU.
- **Gotchas**: Separate from `tree_support_branch_angle`.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_tree, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
