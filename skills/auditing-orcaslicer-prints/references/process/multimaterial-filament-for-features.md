# process > Multimaterial > Filament for Features

Settings type: process. Settings page: Multimaterial > Filament for Features.

These settings assign a filament slot to each printed feature (outer walls, inner walls, sparse infill, internal solid infill, top surface, bottom surface, brim, wipe tower perimeter). Value 0 (Default) leaves the feature on the object's or part's filament. They are mostly used with mixed nozzle sizes or to put a special filament on visible surfaces, and each override adds filament changes.

## `outer_wall_filament_id` - Outer walls

- **Value type**: int (filament slot number), min 0; 0 = "Default" (use the object/part filament); advanced mode.
- **What it does**: Selects the filament that prints outer (visible) walls.
- **When to change it**: Translucent/frosted outer skin, or a smaller-nozzle filament for surface quality.
- **Tradeoffs and interactions**: Any value other than 0 forces filament changes on layers where the feature prints, adding tool changes and purge/wipe-tower waste. Overrides the object/part filament (including painted colors) for this feature only. Needs at least two filaments.
- **Typical values**: 0 for single-material or when no per-feature split is wanted. Mixed nozzle sizes (e.g. 0.4 for surfaces, 0.6 for inner features) are the documented use case; same-material PLA/PETG pairs are typical. Firmware-independent (Marlin/Prusa vs Klipper only affect tool-change macros).
- **Gotchas**: Before the 2.5.0 fix (PR #17058), setting infill or a surface filament could drag other features left on Default onto that filament; Default now strictly means the object/part filament; older projects may print differently.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_filament_for_features; https://github.com/OrcaSlicer/OrcaSlicer/pull/17058


## `inner_wall_filament_id` - Inner walls

- **Value type**: int (filament slot number), min 0; 0 = "Default" (use the object/part filament); advanced mode.
- **What it does**: Selects the filament that prints inner walls.
- **When to change it**: Use a larger-nozzle/faster filament for inner walls while keeping outer-wall quality.
- **Tradeoffs and interactions**: Any value other than 0 forces filament changes on layers where the feature prints, adding tool changes and purge/wipe-tower waste. Overrides the object/part filament (including painted colors) for this feature only. Needs at least two filaments.
- **Typical values**: 0 for single-material or when no per-feature split is wanted. Mixed nozzle sizes (e.g. 0.4 for surfaces, 0.6 for inner features) are the documented use case; same-material PLA/PETG pairs are typical. Firmware-independent (Marlin/Prusa vs Klipper only affect tool-change macros).
- **Gotchas**: Fixed in 2.5.0 beta: inner walls on overhangs printing with the outer wall filament (from search summary, unverified). Before the 2.5.0 fix (PR #17058), setting infill or a surface filament could drag other features left on Default onto that filament; Default now strictly means the object/part filament; older projects may print differently.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_filament_for_features; https://github.com/OrcaSlicer/OrcaSlicer/pull/17058


## `sparse_infill_filament_id` - Infill

- **Value type**: int (filament slot number), min 0; 0 = "Default" (use the object/part filament); advanced mode.
- **What it does**: Selects the filament for internal sparse infill.
- **When to change it**: Cheaper or faster material/larger nozzle for infill.
- **Tradeoffs and interactions**: Any value other than 0 forces filament changes on layers where the feature prints, adding tool changes and purge/wipe-tower waste. Overrides the object/part filament (including painted colors) for this feature only. Needs at least two filaments.
- **Typical values**: 0 for single-material or when no per-feature split is wanted. Mixed nozzle sizes (e.g. 0.4 for surfaces, 0.6 for inner features) are the documented use case; same-material PLA/PETG pairs are typical. Firmware-independent (Marlin/Prusa vs Klipper only affect tool-change macros).
- **Gotchas**: Before the 2.5.0 fix (PR #17058), setting infill or a surface filament could drag other features left on Default onto that filament; Default now strictly means the object/part filament; older projects may print differently. Infill filament option reported not working on Snapmaker U1 (Jan 2026, unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_filament_for_features; https://github.com/OrcaSlicer/OrcaSlicer/pull/17058


## `internal_solid_filament_id` - Internal solid infill

- **Value type**: int (filament slot number), min 0; 0 = "Default" (use the object/part filament); advanced mode.
- **What it does**: Selects the filament for internal solid infill. Bridges follow this filament.
- **When to change it**: Same motivation as sparse infill; solid layers under top surfaces can use a faster/larger-nozzle filament.
- **Tradeoffs and interactions**: Any value other than 0 forces filament changes on layers where the feature prints, adding tool changes and purge/wipe-tower waste. Overrides the object/part filament (including painted colors) for this feature only. Needs at least two filaments.
- **Typical values**: 0 for single-material or when no per-feature split is wanted. Mixed nozzle sizes (e.g. 0.4 for surfaces, 0.6 for inner features) are the documented use case; same-material PLA/PETG pairs are typical. Firmware-independent (Marlin/Prusa vs Klipper only affect tool-change macros).
- **Gotchas**: Before the 2.5.0 fix (PR #17058), setting infill or a surface filament could drag other features left on Default onto that filament; Default now strictly means the object/part filament; older projects may print differently. Legacy key solid_infill_filament loads into this key.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_filament_for_features; https://github.com/OrcaSlicer/OrcaSlicer/pull/17058


## `top_surface_filament_id` - Top surface

- **Value type**: int (filament slot number), min 0; 0 = "Default" (use the object/part filament); advanced mode.
- **What it does**: Selects the filament for top surfaces.
- **When to change it**: Match the outer wall filament for a consistent look, or use a special finish filament.
- **Tradeoffs and interactions**: Any value other than 0 forces filament changes on layers where the feature prints, adding tool changes and purge/wipe-tower waste. Overrides the object/part filament (including painted colors) for this feature only. Needs at least two filaments.
- **Typical values**: 0 for single-material or when no per-feature split is wanted. Mixed nozzle sizes (e.g. 0.4 for surfaces, 0.6 for inner features) are the documented use case; same-material PLA/PETG pairs are typical. Firmware-independent (Marlin/Prusa vs Klipper only affect tool-change macros).
- **Gotchas**: Before the 2.5.0 fix (PR #17058), setting infill or a surface filament could drag other features left on Default onto that filament; Default now strictly means the object/part filament; older projects may print differently.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_filament_for_features; https://github.com/OrcaSlicer/OrcaSlicer/pull/17058


## `bottom_surface_filament_id` - Bottom surface

- **Value type**: int (filament slot number), min 0; 0 = "Default" (use the object/part filament); advanced mode.
- **What it does**: Selects the filament for bottom surfaces (first-layer/bed-facing and overhang undersides).
- **When to change it**: Use a more adhesive filament for bed adhesion, or a larger nozzle for speed.
- **Tradeoffs and interactions**: Any value other than 0 forces filament changes on layers where the feature prints, adding tool changes and purge/wipe-tower waste. Overrides the object/part filament (including painted colors) for this feature only. Needs at least two filaments.
- **Typical values**: 0 for single-material or when no per-feature split is wanted. Mixed nozzle sizes (e.g. 0.4 for surfaces, 0.6 for inner features) are the documented use case; same-material PLA/PETG pairs are typical. Firmware-independent (Marlin/Prusa vs Klipper only affect tool-change macros).
- **Gotchas**: Before the 2.5.0 fix (PR #17058), setting infill or a surface filament could drag other features left on Default onto that filament; Default now strictly means the object/part filament; older projects may print differently.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_filament_for_features; https://github.com/OrcaSlicer/OrcaSlicer/pull/17058


## `brim_filament_id` - Brim

- **Value type**: int (filament slot number), min 0; 0 = "Default" (use the object/part filament); advanced mode.
- **What it does**: Selects the filament that prints the brim. 0 = first filament printing the object on the first layer. Per the wiki, the brim filament prints even if not used elsewhere on the object.
- **When to change it**: Use a cheap or easy-to-peel filament for the brim.
- **Tradeoffs and interactions**: Adds a first-layer filament change. Brims of different filaments are never merged by Combine brims.
- **Typical values**: 0 for single-material or when no per-feature split is wanted. Mixed nozzle sizes (e.g. 0.4 for surfaces, 0.6 for inner features) are the documented use case; same-material PLA/PETG pairs are typical. Firmware-independent (Marlin/Prusa vs Klipper only affect tool-change macros).
- **Gotchas**: Wiki says it is a nightly-only feature (may be absent in older releases).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_filament_for_features


## `wipe_tower_filament` - Prime tower

- **Value type**: int (filament slot number), min 0; 0 = "Default" (use the object/part filament); advanced mode.
- **What it does**: Extruder used for the wipe/prime tower perimeter. 0 = any available, non-soluble preferred.
- **When to change it**: Print the tower shell in a strong or cheap filament, or avoid soluble filament on the perimeter.
- **Tradeoffs and interactions**: Affects tower perimeter only, not purge infill. Only applies when a wipe tower is enabled with multiple filaments.
- **Typical values**: 0 in nearly all cases.
- **Gotchas**: Label says Prime tower while the wiki calls it wipe tower; same setting.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_filament_for_features

