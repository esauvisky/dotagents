# process > Quality > Ironing

Settings type: process. Settings page: Quality > Ironing.

Ironing makes a second pass over flat top surfaces at the same height with very low flow, so the hot nozzle smooths the surface. These settings choose which layers are ironed, the line pattern and direction, the flow, the line spacing and the edge margin. Ironing speed is set on the Speed page, not here. It adds print time and can cause heat creep or clogs on long low-flow passes.

## `ironing_type` - Ironing type

- **Value type**: enum. Values: `no ironing` (No ironing), `top` (All top surfaces), `topmost` (Topmost surface only), `solid` (All solid layers).
- **What it does**: Selects which layers are ironed. `no ironing` disables the feature. `top` irons every top surface. `topmost` irons only the highest top layer of each object. `solid` irons all solid layers, including internal solid infill.
- **When to change it**: Use `topmost` for a smooth lid or flat face on a part. Use `top` when several flat top surfaces matter. Leave it off when top surfaces are round, organic or sloped.
- **Tradeoffs and interactions**: A smoother surface costs print time. `solid` adds a lot of time and little visible gain. The other ironing settings only matter when this is not `no ironing`. Speed comes from the Speed > Ironing setting.
- **Typical values**: `no ironing` by default. `topmost` is a common choice for 0.4 and 0.6 nozzles with PLA. PETG is prone to nozzle build-up, and TPU or flex is risky for clogs. Use caution with both. Klipper and Marlin behave the same.
- **Gotchas**: Large ironed areas can cause heat creep and clogs, especially with PLA. PETG and flex can build up on the nozzle and smear onto the print. Ironed edges can look slightly fuzzy. Wood-filled filaments gave poor results in the PrusaSlicer article.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_ironing, https://help.prusa3d.com/article/ironing_177488

## `ironing_pattern` - Ironing Pattern

- **Value type**: enum. Values: `rectilinear` (Rectilinear), `concentric` (Concentric).
- **What it does**: Sets the line pattern used for the ironing pass. Rectilinear uses parallel lines. Concentric follows the outline inward.
- **When to change it**: Switch to concentric when parallel lines show stripes, or when you want the lines to follow the shape of the surface. The wiki says to pick whichever gives the most efficient surface coverage.
- **Tradeoffs and interactions**: The angle settings (`ironing_angle`, `ironing_angle_fixed`) apply only to the rectilinear pattern. Concentric can lengthen the print on some shapes (unverified).
- **Typical values**: `rectilinear` is the default and is used for most nozzles, materials and firmware.
- **Gotchas**: The angle fields have no effect with concentric.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_ironing

## `ironing_flow` - Ironing flow

- **Value type**: percent, %, range 0 to 100.
- **What it does**: The amount of material extruded during ironing, as a percentage of the normal flow for the layer height. 0% extrudes nothing, so the nozzle only drags across the surface.
- **When to change it**: Raise it if shiny grooves or gaps remain after ironing. Lower it if the edges bulge, the surface looks rough or plastic is dragged to the edges.
- **Tradeoffs and interactions**: Too low leaves gaps. Too high over-extrudes and roughens the surface. It interacts with `ironing_spacing`, with ironing speed, and with layer height. Thin layers may need a higher percentage. Accurate extruder calibration matters a lot.
- **Typical values**: The wiki's CLI example uses 20%. The metadata shows 15% in this project. Calibrate for nozzles other than 0.4 mm. For a 0.6 mm nozzle, expect to retune flow and spacing (unverified). TPU, PETG and ASA/ABS need their own testing.
- **Gotchas**: The label says "flow", but it is a percentage of the layer's normal flow. The value is not an absolute rate.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_ironing, https://help.prusa3d.com/article/ironing_177488

## `ironing_spacing` - Ironing line spacing

- **Value type**: float, mm, range 0 to 1.
- **What it does**: The distance between adjacent ironing lines. The nozzle crosses the same area several times when this is a fraction of the nozzle diameter.
- **When to change it**: Reduce it for a smoother finish when grooves are visible. Increase it to save time when the surface is already smooth enough.
- **Tradeoffs and interactions**: Tighter spacing gives better smoothing but more print time and more heat on the surface. The wiki recommends a value equal to or below the nozzle diameter. It works together with `ironing_flow`.
- **Typical values**: 0.1 mm is the metadata value in this project. For a 0.4 mm nozzle, 0.1 mm is a common value (unverified). For a 0.6 mm nozzle, a slightly larger value may work (unverified). The wiki's CLI example of 1 is only an example.
- **Gotchas**: Very small values multiply the time spent ironing.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_ironing, https://help.prusa3d.com/article/ironing_177488

## `ironing_angle` - Ironing angle offset

- **Value type**: float, degrees, range 0 to 359.
- **What it does**: Rotates the ironing lines relative to the top surface's solid infill direction. With `ironing_angle_fixed` on, it is an absolute angle instead.
- **When to change it**: Change it when the ironing lines show visible striping or run parallel to the infill, which reduces the smoothing effect.
- **Tradeoffs and interactions**: It only applies to the rectilinear pattern. The wiki says 0, 45 and 90 are common and each looks different depending on the nozzle. "Align directions to model" makes the angle follow the model.
- **Typical values**: 0 by default. 45 or 90 are alternatives. The same applies to all nozzle sizes and firmware.
- **Gotchas**: It is ignored when the pattern is concentric.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_ironing

## `ironing_angle_fixed` - Fixed ironing angle

- **Value type**: bool (0 or 1).
- **What it does**: Uses `ironing_angle` as an absolute angle rather than an offset from the infill direction.
- **When to change it**: Turn it on if alternating line directions from layer to layer cause tiger striping under light.
- **Tradeoffs and interactions**: Pick an angle well away from the infill direction. The wiki suggests 0 or 90 with the default 45 solid infill. It only works with the rectilinear pattern.
- **Typical values**: Off (0) by default. Applies the same across nozzles, materials and firmware.
- **Gotchas**: Fixed angles can lie along the infill direction if you pick a bad value, which weakens the smoothing effect.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_ironing

## `ironing_inset` - Ironing inset

- **Value type**: float, mm, range 0 to 100.
- **What it does**: The distance kept clear of the top surface's edges. A value of 0 sets it to half the nozzle diameter.
- **When to change it**: Increase it if the edges bulge or look over-extruded after ironing.
- **Tradeoffs and interactions**: A larger inset leaves a thin band at the edge unironed. A smaller inset smooths up to the edge but risks edge over-extrusion.
- **Typical values**: 0 (half the nozzle diameter, so 0.2 mm for a 0.4 nozzle and 0.3 mm for a 0.6 nozzle). The same across materials and firmware.
- **Gotchas**: 0 does not mean no inset.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_ironing
