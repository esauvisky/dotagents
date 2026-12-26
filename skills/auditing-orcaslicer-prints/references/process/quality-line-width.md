# process > Quality > Line width

Settings type: process. Settings page: Quality > Line width.

These settings set the extruded line width (mm, or % of nozzle diameter) for each feature type. "Default" is the fallback used by any specific width set to 0. Width together with layer height sets the volume per mm, so wider lines raise volumetric flow demand and affect strength, surface quality and speed. With the Arachne wall generator, wall widths are used as a reference and adjusted dynamically; Classic applies them literally.

## `line_width` - Default

- **Value type**: float_or_percent, mm or %, range 0-1000. A % is computed over the nozzle diameter.
- **What it does**: Fallback width for every line type whose own width is 0. Does not override explicitly set widths.
- **When to change it**: When you change nozzle size and use many 0 (inherit) widths, or want a uniform baseline.
- **Tradeoffs and interactions**: Wiki says to start at 100% of the nozzle; below 100% can hurt adhesion, above ~150% risks over-extrusion (blobs, poor surface). Percent values rescale automatically with nozzle swaps.
- **Typical values**: 0.4 nozzle: 0.42-0.45 mm; 0.6 nozzle: 0.62-0.68 mm. Similar across PLA/PETG/ABS/TPU; Marlin and Klipper alike.
- **Gotchas**: Only acts when specific widths are 0. A project's current value (e.g. 0.6) is a project value, not the default. Wide values on a 0.4 nozzle need high volumetric flow.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_line_width

## `initial_layer_line_width` - First layer

- **Value type**: float_or_percent, mm or %, range 0-1000.
- **What it does**: Line width of the first layer. Per the wiki it also governs brim and skirt width.
- **When to change it**: Poor bed adhesion, uneven bed, or when using a taller first layer; widen it (e.g. 120-150%) to squish more.
- **Tradeoffs and interactions**: Wider gives better adhesion and tolerates bed unevenness, but increases elephant foot and flow demand. Pairs with initial layer height and first layer speed. Changing it changes brim/skirt width too.
- **Typical values**: 0.4 nozzle: 0.45-0.5 mm; 0.6 nozzle: 0.65-0.8 mm.
- **Gotchas**: Brim and skirt follow this value.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_line_width

## `inner_wall_line_width` - Inner wall

- **Value type**: float_or_percent, mm or %, range 0-1000.
- **What it does**: Width of all walls except the outermost. 0 uses the default width.
- **When to change it**: To add strength or speed up walls with fewer, wider lines; wiki says it can be wider than the outer wall (>=120%).
- **Tradeoffs and interactions**: Wider inner walls print faster and stronger but need more flow; very wide values may cause the inner wall to bulge against the outer wall. Interacts with wall count and Arachne.
- **Typical values**: 0.4 nozzle: 0.45-0.5 mm; 0.6 nozzle: 0.65-0.8 mm.
- **Gotchas**: With Arachne, actual widths vary within min/max bead limits.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_line_width

## `outer_wall_line_width` - Outer wall

- **Value type**: float_or_percent, mm or %, range 0-1000.
- **What it does**: Width of the outermost perimeter; determines surface finish and dimensional accuracy. 0 uses default.
- **When to change it**: For finer detail or cleaner overhangs use narrower; for more robust skin use wider. Wiki recommends 105-120% of the nozzle.
- **Tradeoffs and interactions**: Too wide loses detail and accuracy; too narrow weakens the shell. Interacts with outer wall speed, flow ratio and wall order.
- **Typical values**: 0.4 nozzle: 0.42-0.45 mm; 0.6 nozzle: 0.63-0.72 mm.
- **Gotchas**: A past Orca outer-wall width bug was fixed (Bambu forum thread, not opened). The "precise wall" feature adjusts spacing related to this width.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_line_width

## `sparse_infill_line_width` - Sparse infill

- **Value type**: float_or_percent, mm or %, range 0-1000.
- **What it does**: Width of sparse infill lines. 0 uses default.
- **When to change it**: To print infill faster (wider lines, fewer passes) or save material; wiki suggests ~115%.
- **Tradeoffs and interactions**: Wider lines aid layer adhesion and speed but are limited by max volumetric speed and can ooze into walls. For stronger infill the wiki points to the infill line multiplier instead.
- **Typical values**: 0.4 nozzle: 0.45 mm; 0.6 nozzle: 0.65-0.8 mm.
- **Gotchas**: Density percentage is computed relative to this width.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_line_width

## `internal_solid_infill_line_width` - Internal solid infill

- **Value type**: float_or_percent, mm or %, range 0-1000.
- **What it does**: Width of internal solid infill, bottom surfaces and 100% infill. 0 uses default.
- **When to change it**: To speed up solid layers (wider) or fix gaps/over-extrusion in solid areas.
- **Tradeoffs and interactions**: Wiki suggests ~110%. Hidden under top layers, so wider is mostly safe; bridge width 0 falls back to this value.
- **Typical values**: 0.4 nozzle: 0.42-0.45 mm; 0.6 nozzle: 0.62-0.7 mm.
- **Gotchas**: Affects bridges when bridge_line_width is 0.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_line_width

## `top_surface_line_width` - Top surface

- **Value type**: float_or_percent, mm or %, range 0-1000.
- **What it does**: Width of visible top surface lines. 0 uses default.
- **When to change it**: Pillowing, gaps or roughness on tops; narrower lines give smoother, more precise tops.
- **Tradeoffs and interactions**: Wiki: 100-105% of nozzle. Narrower is slower and finer; too wide causes over-extrusion ridges. Interacts with ironing and top flow ratio.
- **Typical values**: 0.4 nozzle: 0.4-0.42 mm; 0.6 nozzle: 0.55-0.63 mm.
- **Gotchas**: none known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_line_width

## `support_line_width` - Support

- **Value type**: float_or_percent, mm or %, range 0-1000.
- **What it does**: Width of support structure lines. 0 uses default.
- **When to change it**: Narrower to save material and ease removal; wider for sturdier supports.
- **Tradeoffs and interactions**: Wiki recommends ~100%. Too narrow gives weak supports that break and leave debris on the model. Interacts with support speed and interface settings.
- **Typical values**: 0.4 nozzle: 0.35-0.42 mm; 0.6 nozzle: 0.5-0.6 mm. TPU/PETG supports often kept at nozzle width.
- **Gotchas**: Values below 100% trade reliability for material.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_line_width

## `bridge_line_width` - Bridge

- **Value type**: float_or_percent, mm or %, range 0-100 (max is 100% / nozzle diameter).
- **What it does**: Width of bridge lines. 0 matches internal solid infill width, or the nozzle diameter for thick bridges.
- **When to change it**: Sagging or gappy bridges; combine with higher bridge density or bridge flow ratio.
- **Tradeoffs and interactions**: Cannot exceed nozzle diameter. The wiki prefers thick bridges or bridge flow adjustment over wider lines. Interacts with bridge density, bridge flow, bridge speed and cooling.
- **Typical values**: 100% on all nozzles (0.4: 0.4 mm; 0.6: 0.6 mm).
- **Gotchas**: 0 is context dependent (see above).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_line_width
