# printer > Extruder > Z-Hop

Settings type: printer. Settings page: Extruder > Z-Hop.

These settings control lifting the nozzle during retracted travel moves so it clears the print. `z_hop` sets the height, `z_hop_types` and `travel_slope` set the lift path shape, and `retract_lift_enforce`, `retract_lift_above` and `retract_lift_below` restrict where the lift happens. A lift only occurs on a travel that retracts, so retraction must be enabled and the travel must exceed the retraction travel threshold. All values are per-extruder.

## `z_hop_types` - Z-hop type

- **Value type**: enum list. Allowed values: Auto (Auto Lift), Normal (Normal Lift), Slope (Slope Lift), Spiral (Spiral Lift). Advanced mode.
- **What it does**: Chooses the lift path. Normal rises vertically. Slope moves diagonally while rising, at `travel_slope`. Spiral rises along a helical path. Auto picks between them depending on whether the travel crosses overhangs; the wiki does not fully specify the logic (Spiral over overhangs and Normal elsewhere, per a search summary).
- **When to change it**: Switch from Normal to Slope or Spiral when vertical hops leave strings or blobs, or when the vertical drop/rise leaves marks. Use Normal if slope moves collide with nearby walls.
- **Tradeoffs and interactions**: Slope/Spiral reduce stringing and are smoother, but add horizontal movement during the lift. They depend on `travel_slope` (at 90 degrees they equal Normal). No effect if `z_hop` is 0.
- **Typical values**: Slope or Spiral for PLA/PETG at 0.4 and 0.6 nozzles; Normal is the simplest for TPU. Same on Marlin and Klipper.
- **Gotchas**: Preview may show slope lifts as nearly flat; check the G-code. Edit must be in the preset used for slicing and the file re-sliced.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/printer_extruder_z_hop, https://www.orcaslicerguide.com/blog/orca-slicer-z-hop

## `travel_slope` - Traveling angle

- **Value type**: float list, degrees, range 1 to 90. Advanced mode.
- **What it does**: Angle of the diagonal lift for Slope and Spiral types. 90 results in Normal Lift. Lower angles give a longer, shallower ramp.
- **When to change it**: Increase the angle if the ramp hits nearby features or clips walls; decrease for gentler moves and less ooze-dragging.
- **Tradeoffs and interactions**: Shallower is smoother but travels further horizontally during the hop, raising collision risk with close features. Ignored for Normal type.
- **Typical values**: Roughly 3 to 15 degrees is common for slope lifts (unverified); 0.4 and 0.6 similar.
- **Gotchas**: No effect unless the type is Slope or Spiral (or Auto choosing them).
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/printer_extruder_z_hop, https://www.orcaslicerguide.com/blog/orca-slicer-z-hop

## `retract_lift_enforce` - On surfaces

- **Value type**: enum. Allowed values: All Surfaces, Top Only, Bottom Only, Top and Bottom. Advanced mode.
- **What it does**: Limits Z-hop to travels on the chosen surface types. It is also affected by the Only lift Z above/below limits.
- **When to change it**: Use Top Only to avoid hop time and marks on the rest of the print while protecting top surfaces from nozzle drag. Use All Surfaces if the nozzle catches on walls or infill.
- **Tradeoffs and interactions**: Fewer hops means faster prints but less protection and possibly more stringing on excluded surfaces. Combined with `retract_lift_above`/`below`.
- **Typical values**: All Surfaces as default; Top Only is a common speed-oriented choice (unverified). Same across nozzle sizes and firmware.
- **Gotchas**: Observing a bottom surface with Top Only makes the hop look broken.
- **Sources**: https://www.orcaslicerguide.com/blog/orca-slicer-z-hop, https://github.com/OrcaSlicer/OrcaSlicer/wiki/printer_extruder_z_hop

## `retract_lift_above` - Only lift Z above

- **Value type**: float list, mm, min 0. Advanced mode.
- **What it does**: With a positive value, lifting happens only above that absolute Z. 0 disables the limit.
- **When to change it**: Set to a small value (for example the first layer height) to avoid hopping on the first layer, where it can disturb adhesion.
- **Tradeoffs and interactions**: Works with `retract_lift_below` to form a Z window. Absolute Z, not relative to layer.
- **Typical values**: 0 by default; 0.2 to 1 mm to skip first layers (unverified).
- **Gotchas**: Issue #16185 reported per-filament values not being kept separate in 2.4.2. Issue #3108: Z-hop misbehaves with very low Z offset.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/issues/16185, https://github.com/OrcaSlicer/OrcaSlicer/issues/3108, https://www.orcaslicerguide.com/blog/orca-slicer-z-hop

## `retract_lift_below` - Only lift Z below

- **Value type**: float list, mm, min 0. Advanced mode.
- **What it does**: With a positive value, lifting happens only below that absolute Z. 0 disables the limit.
- **When to change it**: Rarely; use to stop hopping on tall parts where only the lower portion risks collisions, or to save time.
- **Tradeoffs and interactions**: Combined with `retract_lift_above` it defines a window. Layers outside get no hop.
- **Typical values**: 0 (disabled) in almost all cases.
- **Gotchas**: Absolute Z; if hops are missing, check this value against the layer height.
- **Sources**: https://www.orcaslicerguide.com/blog/orca-slicer-z-hop, https://github.com/OrcaSlicer/OrcaSlicer/wiki/printer_extruder_z_hop

## `retract_lift_enforce` - On surfaces

- **Value type**: enum. Allowed values: All Surfaces, Top Only, Bottom Only, Top and Bottom. Advanced mode. (Key listed twice in the group; same setting as above.)
- **What it does**: See the first `retract_lift_enforce` section: restricts Z-hop to the selected surface types, interacting with the above/below Z limits.
- **When to change it**: See above.
- **Tradeoffs and interactions**: See above.
- **Typical values**: See above.
- **Gotchas**: See above.
- **Sources**: https://www.orcaslicerguide.com/blog/orca-slicer-z-hop

## `travel_slope` - Traveling angle

- **Value type**: float list, degrees, range 1 to 90. Advanced mode. (Key listed twice in the group; same setting as above.)
- **What it does**: See the first `travel_slope` section: lift angle for Slope and Spiral; 90 equals Normal Lift.
- **When to change it**: See above.
- **Tradeoffs and interactions**: See above.
- **Typical values**: See above.
- **Gotchas**: See above.
- **Sources**: https://www.orcaslicerguide.com/blog/orca-slicer-z-hop

## `z_hop` - Z-hop height

- **Value type**: float list, mm, range 0 to 5. Simple mode.
- **What it does**: Height the nozzle lifts on each retraction. 0 disables Z-hop.
- **When to change it**: Raise if the nozzle hits curled edges or blobs during travel; lower or zero if hops cause stringing, slow prints or artifacts.
- **Tradeoffs and interactions**: Taller hops add time and can increase stringing and oozing. Requires retraction enabled and travel above the retraction threshold. Not a fix for first-layer Z offset or for stringing.
- **Typical values**: 0.2 to 0.4 mm for PLA/PETG at 0.4 mm nozzle; 0.4 to 0.6 mm at 0.6 (unverified). Use 0 for TPU/direct drive with little risk. Guides advise the smallest value that clears the obstruction.
- **Gotchas**: Must be non-zero in the preset actually used and the file re-sliced. Z-hop is not a stringing fix.
- **Sources**: https://www.orcaslicerguide.com/blog/orca-slicer-z-hop, https://github.com/OrcaSlicer/OrcaSlicer/wiki/printer_extruder_z_hop

## `z_hop_types` - Z-hop type

- **Value type**: enum list. Allowed values: Auto, Normal, Slope, Spiral. Advanced mode. (Key listed twice in the group; same setting as above.)
- **What it does**: See the first `z_hop_types` section: selects the lift path shape.
- **When to change it**: See above.
- **Tradeoffs and interactions**: See above.
- **Typical values**: See above.
- **Gotchas**: See above.
- **Sources**: https://www.orcaslicerguide.com/blog/orca-slicer-z-hop
