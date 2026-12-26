# process > Multimaterial > Advanced

Settings type: process. Settings page: Multimaterial > Advanced.

This group covers how adjacent filaments/volumes bond in multi-material prints and in what order filaments are printed within a layer. Interlocking comes in two unrelated mechanisms: the older painted-region overlap (`mmu_segmented_region_interlocking_depth`) and the newer Cura-ported beam structure (`interlocking_beam` and its `interlocking_*` tuning keys). Beam interlocking disables the older mechanism. `interface_shells` is independent and forces solid walls between volumes. The two `toolchange_*` keys beyond `toolchange_ordering` only matter when ordering is Cyclic.

## `interface_shells` - Interface shells

- **Value type**: bool. Default false. Mode: advanced (category Quality).
- **What it does**: Forces solid shells to be generated between adjacent materials/volumes, so each volume gets its own perimeters/skins at the contact surface instead of sharing a boundary with infill touching the neighbor.
- **When to change it**: Multi-extruder prints with translucent materials (to get clean wall separation), or manual soluble support material where the support volume must have a defined surface against the part.
- **Tradeoffs and interactions**: More perimeters/solid skin at every volume boundary: more material, more time, and a weaker mechanical blend between volumes than overlapping infill. Not needed for ordinary single-material prints.
- **Typical values**: Off for normal prints and all nozzle sizes. On only for the translucent / soluble-support cases above, any firmware.
- **Gotchas**: Inherited from the PrusaSlicer option of the same name. With beam interlocking the shell boundary and the beams compete for the same contact area (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_advanced

## `toolchange_ordering` - Toolchange ordering

- **Value type**: enum. Values: `default` (Default), `cyclic` (Cyclic). Default `default`. Mode: advanced.
- **What it does**: Default starts each layer with the last used extruder to minimize tool changes. Cyclic uses a fixed filament sequence every layer, adding extra tool changes that give each layer more time to cool.
- **When to change it**: Small multi-colour parts where layer time is short and heat creep/blobbing or poor surface quality shows; cyclic gives cooling time at the cost of speed.
- **Tradeoffs and interactions**: Cyclic means more toolchanges: more purge/wipe-tower waste and longer print time. Order is customised by `toolchange_cyclic_order` and the first layer by `toolchange_cyclic_first_layer`; both are ignored under Default.
- **Typical values**: Default for nearly everything. Cyclic is an optional quality tweak for PLA/PETG small tall prints; no nozzle or firmware specific guidance found (unverified).
- **Gotchas**: Newer option, not in older Bambu Studio/Prusa docs; profiles shared from other slicers will not carry it. None else known.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_advanced

## `toolchange_cyclic_order` - Cyclic order

- **Value type**: string, comma-separated filament numbers (1-based), e.g. `3,2,1,4`. Default empty. Mode: expert.
- **What it does**: Sequence used each layer under Cyclic ordering. Filaments not listed print last in ascending order. Empty means ascending order of all filaments. Per the wiki, invalid entries are dropped (out-of-range numbers, repeats keep only the first, non-numeric text).
- **When to change it**: When you want a specific filament to print first or last on every layer (e.g. the one that most needs cooling to go earlier in the cycle, or a filament with oozing to go last).
- **Tradeoffs and interactions**: Only used when `toolchange_ordering` = cyclic. Also honoured for the first layer only if `toolchange_cyclic_first_layer` is on.
- **Typical values**: Empty (ascending) unless you have a reason. No material/firmware dependence.
- **Gotchas**: Silent dropping of invalid entries means typos do not error.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_advanced

## `toolchange_cyclic_first_layer` - Apply cyclic order to first layer

- **Value type**: bool. Default false. Mode: expert.
- **What it does**: Applies the cyclic order to layer 1 too. By default the first layer is instead ordered for adhesion: filaments with small fragile first-layer features print last so later toolchanges and travel do not knock them loose. That first-layer order also honours a custom first layer filament sequence.
- **When to change it**: Only if you need the identical sequence on every layer including the first.
- **Tradeoffs and interactions**: Loses the adhesion-oriented ordering. Needs `toolchange_ordering` = cyclic. The cooling benefit of cyclic does not apply to the slow, hot first layer.
- **Typical values**: Off.
- **Gotchas**: None known.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_advanced

## `mmu_segmented_region_interlocking_depth` - Interlocking depth of a segmented region

- **Value type**: float, mm, min 0. Default 0 (disabled). Mode: advanced.
- **What it does**: For colour-painted (segmented) regions: on every other layer the painted region is limited to this depth instead of the "Maximum width of a segmented region", so alternate layers overlap and interlock. 0 disables. Ignored when `interlocking_beam` is on (confirmed in source: the cut is skipped if beam interlocking is enabled; even layers use this depth when nonzero, odd layers use the max width).
- **When to change it**: Painted multi-colour parts whose colour regions delaminate or split along the boundary and you do not want to use beam interlocking.
- **Tradeoffs and interactions**: Works only on painted regions (not modifiers/separate volumes, which beam interlocking covers). Pairs with `mmu_segmented_region_max_width` (not in this group). Shallow depth gives little overlap; too deep weakens the colour edge definition (unverified).
- **Typical values**: 0 default. Values of roughly 0.5-1 mm are plausible on a 0.4 mm nozzle (unverified).
- **Gotchas**: Hidden/ignored when beam interlocking is on.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/MultiMaterialSegmentation.cpp ; https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_advanced

## `interlocking_beam` - Use beam interlocking

- **Value type**: bool. Default false. Mode: advanced.
- **What it does**: Generates a beam structure (ported from Cura) where different filaments touch, improving adhesion between them, especially with dissimilar materials. Unlike the older painted-region overlap it also works with filament modifiers and separate volumes.
- **When to change it**: Multi-material parts that peel apart at the filament boundary, e.g. PETG + PLA or a TPU skin on a rigid body, where chemical bonding is weak.
- **Tradeoffs and interactions**: Adds beam geometry at the boundary (visible stripes can appear at surfaces touching air or the bed; see boundary avoidance). Overrides `mmu_segmented_region_interlocking_depth`. Tuned by the other `interlocking_*` keys, which have no effect when this is off.
- **Typical values**: Off by default; on for multi-material functional parts. The PR author demonstrates a "very strong" bond with black PETG and white PLA.
- **Gotchas**: Merged June 2024 (PR 5775); crashes with multi-colour bottom surface and boundary avoidance 0 were fixed before merge. Beams also appear on the first layer, where the build plate is not treated as air; a later PR proposed a skip-bottom-layers option (PR 17142, not confirmed merged). Issue 9416 reports it works poorly with thin walls (from search snippet only, page not opened).
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/pull/5775 ; https://github.com/OrcaSlicer/OrcaSlicer/pull/17142 ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_advanced

## `interlocking_orientation` - Interlocking direction

- **Value type**: float, degrees, 0-360. Default 22.5. Mode: advanced.
- **What it does**: Rotation angle of the beam pattern in the XY plane.
- **When to change it**: To rotate beams relative to the load direction or to avoid aliasing with infill/seam patterns; rarely needed.
- **Tradeoffs and interactions**: Only meaningful with `interlocking_beam` on. The default is non-axis-aligned, likely so beams do not line up with the grid (unverified).
- **Typical values**: Leave at 22.5 for all nozzles/materials.
- **Gotchas**: Wiki gives no further detail.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_advanced

## `interlocking_beam_layer_count` - Interlocking beam layers

- **Value type**: int, min 1. Default 2. Mode: advanced.
- **What it does**: Beam height in layers. Per the tooltip, fewer layers is stronger but more prone to defects. One interlocking cell is 2x this value tall (per PR 17142), so with 3 layers the bottom cell spans layers 1-6.
- **When to change it**: Raise it if thin one-layer-high beams cause defects or bad filament transitions; lower it for strength.
- **Tradeoffs and interactions**: Sets the vertical cell size, which also scales `interlocking_depth` and `interlocking_boundary_avoidance` vertically (cells). Needs `interlocking_beam`.
- **Typical values**: 2 default; thin layers (0.12-0.16 mm) may suit more beam layers so beams are not too short (unverified).
- **Gotchas**: None known beyond the cell-size relation.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/pull/17142 ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `interlocking_depth` - Interlocking depth

- **Value type**: int (cells), min 1. Default 2. Mode: advanced.
- **What it does**: How far from the filament boundary the interlocking structure extends, in cells. Too few cells gives poor adhesion.
- **When to change it**: Increase if the bond is weak; decrease to reduce the visible/structural footprint of beams.
- **Tradeoffs and interactions**: Larger depth means more interlock and more beam area. Cell size depends on beam width and beam layers. Needs `interlocking_beam`.
- **Typical values**: 2 default. A PR author used 1 for a thin TPU+PETG case (PR 17142). No nozzle-specific guidance found.
- **Gotchas**: Integer cell count, not mm.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/pull/17142 ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `interlocking_boundary_avoidance` - Interlocking boundary avoidance

- **Value type**: int (cells), min 0. Default 2. Mode: advanced.
- **What it does**: Distance from the outside of the model where no interlocking is generated. Removes cells touching air at the sides and top; it does not treat the build plate as air, so the first-layer row keeps beams (PR 17142).
- **When to change it**: Increase if beam stripes show on outer surfaces; decrease for more interlock near edges.
- **Tradeoffs and interactions**: Too large relative to wall/part thickness can leave no room for beams. 0 crashed before a fix in PR 5775. Needs `interlocking_beam`.
- **Typical values**: 2 default.
- **Gotchas**: Does not hide beams on the bottom/first layer.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/pull/17142 ; https://github.com/OrcaSlicer/OrcaSlicer/pull/5775 ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `interlocking_beam_width` - Interlocking beam width

- **Value type**: float, mm, min 0.01. Default 0.8. Mode: advanced.
- **What it does**: Width of each interlocking beam; also sets the horizontal cell size (cell-size relation unverified).
- **When to change it**: Match to a multiple of line width (0.8 is two 0.4 mm lines); use larger for 0.6 mm nozzles.
- **Tradeoffs and interactions**: Narrower beams give finer interlock but risk poor extrusion; wider beams are more robust but more visible. Needs `interlocking_beam`.
- **Typical values**: 0.8 for 0.4 nozzle; about 1.2 for 0.6 nozzle (unverified).
- **Gotchas**: None known.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_advanced
