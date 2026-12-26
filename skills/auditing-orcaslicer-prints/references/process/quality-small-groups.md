# process > Quality > Small groups (Layer height)

Settings type: process. Settings page: Quality > Layer height.

This group sets the vertical thickness of the printed layers: the first layer separately, and every following layer. Layer height is the main trade between surface quality/detail and print time, and it must stay in a sane fraction of the nozzle diameter. The first layer is usually thicker than the rest to improve bed adhesion and hide bed unevenness.

## `layer_height` - Layer height

- **Value type**: float, mm, min 0 (no max in the source). The project's current value is 0.3 (a project value, not a default).
- **What it does**: Thickness of each layer after the first. Smaller values give greater accuracy and smoother curves but take longer. Value 0 is not usable. Variable layer height and per-object/height-range overrides can replace it locally.
- **When to change it**: Visible stair-stepping on curves or shallow slopes (lower it); long prints that do not need fine detail (raise it); overhangs sagging (lower it); weak layer bonding at very tall layers (lower it).
- **Tradeoffs and interactions**: Lower: better detail, better overhangs, steeper supportless angles, much longer time. Higher: faster, bigger unsupported gaps, weaker layer adhesion. Interacts with nozzle diameter, line widths, volumetric flow limit (thicker layers need more flow), and the first-layer height. Printer-profile min/max layer height limits also apply.
- **Typical values**: The wiki advises 20% to 80% of nozzle diameter. 0.4 mm nozzle: 0.08 to 0.32, common 0.16 to 0.20 for quality, 0.20 to 0.28 for general use. 0.6 mm nozzle: 0.12 to 0.48, common 0.24 to 0.36. Material and firmware do not change the rule much; TPU usually prints at 0.2 or more on 0.4 mm. (Material/firmware ranges unverified.)
- **Gotchas**: Below about 20% of the nozzle diameter, flow inconsistencies and "fish scale" patterns appear, especially at high speed. Above about 80%, adhesion and quality drop. A value of 0.3 on a 0.4 mm nozzle is 75%, near the upper edge.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_layer_height ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: A variable layer height profile on an object overrides its height range modifiers: the ranges had no effect until the profile was reset (verified). A height range does not start a layer at its exact min_z: Orca keeps the base height until a layer crosses the boundary (a range from Z 22.8 over a 0.3 mm base gave a 22.7 to 23.0 layer). Adding a short range below (22.4 to 22.8 at 0.2 mm) put a boundary exactly on 22.8 (verified in the Preview layer Z).

## `initial_layer_print_height` - First layer height

- **Value type**: float, mm, min 0. The project's current value is 0.2 (a project value, not a default).
- **What it does**: Thickness of the first layer. A thicker first layer can improve build plate adhesion and tolerate a slightly uneven bed or a nonideal Z offset.
- **When to change it**: First layer not sticking or showing gaps on a rough or slightly warped bed (raise it); elephant foot or a first layer that is too squished/over-extruded (lower it); fine-detail parts needing a thin first layer.
- **Tradeoffs and interactions**: Thicker: more forgiving, better adhesion, but a taller elephant-foot tendency and a less crisp bottom edge. Thinner: sharper bottom, more sensitive to bed leveling and Z offset. Interacts with first-layer line width, first-layer speed and flow, bed/nozzle temperature of the first layer, and `layer_height` (the following layers should step up reasonably).
- **Typical values**: Wiki: about 0.25 mm for a 0.4 mm nozzle (about 62.5%), with a recommended maximum of 65% of nozzle diameter. 0.4 mm: 0.2 to 0.25. 0.6 mm: roughly 0.3 to 0.35 (extrapolated from the 65% rule, unverified).
- **Gotchas**: Going above 65% of nozzle diameter is not recommended. The label says "First layer height" while the key is `initial_layer_print_height`. The tooltip and default of this key were not found in the portion of PrintConfig.cpp that was read, so its description rests on the metadata and the wiki.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_layer_height
