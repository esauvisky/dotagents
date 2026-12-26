# filament > Setting Overrides > Retraction

Settings type: filament. Settings page: Filament > Setting Overrides > Retraction.

These are per-filament overrides of the printer's Extruder retraction and Z-hop settings. When an override is nil (unchecked) the printer preset value is used; when set, the filament value replaces it for that filament. They control how much filament is pulled back on travel, how the nozzle wipes and lifts, and how filament is retracted before cutting on multi-material changes. PETG and TPU typically need different values than PLA/ABS, which is the main reason to override per filament.

## `filament_deretraction_speed` - Deretraction speed

- **Value type**: floats, mm/s. 0 means use the retraction speed. Override value nil = inherit printer value.
- **What it does**: Speed at which filament is pushed back into the nozzle after a travel. 0 reuses the retraction speed.
- **When to change it**: Blobs/zits at travel ends (lower it) or under-extrusion right after travel (check it with extra restart length).
- **Tradeoffs and interactions**: Slower is gentler on the nozzle pressure but lengthens print time marginally. Works with `filament_retraction_speed` and `filament_retract_restart_extra`.
- **Typical values**: 0 (same as retraction) for most; 30-40 mm/s common for direct drive PLA/PETG; 20-30 mm/s for TPU (unverified).
- **Gotchas**: Value 0 is not "no deretraction". (from wiki)
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_retraction

## `filament_retract_after_wipe` - Retract amount after wipe

- **Value type**: percents, %. Expert-level in the wiki. Clamped to 100% minus the before-wipe amount.
- **What it does**: Fast retraction performed after the wipe move, as a percentage of retraction length.
- **When to change it**: When wipe leaves seam artifacts or stringy filaments need shorter wipe distances; moving more retraction after the wipe allows shorter wipe distance.
- **Tradeoffs and interactions**: Before% + after% cannot exceed 100%. Only matters when wipe is enabled (`filament_wipe`).
- **Typical values**: Default 0% in the UI (unverified); 0-50% as needed.
- **Gotchas**: Silent clamping against the before-wipe value.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_retraction

## `filament_retract_before_wipe` - Retract amount before wipe

- **Value type**: percents, %.
- **What it does**: Length of fast retraction before a wipe, relative to retraction length. Any retraction not done before is done during or after the wipe.
- **When to change it**: Oozing during the wipe move (raise it); 100% means full retraction happens before the wipe.
- **Tradeoffs and interactions**: Requires wipe enabled. Higher values retract before moving, reducing ooze on the wipe path but making the wipe less effective at removing residue.
- **Typical values**: 70-100% on Bambu-style profiles (unverified).
- **Gotchas**: None known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_retraction

## `filament_retract_lift_above` - Only lift Z above

- **Value type**: floats, mm, min 0. Absolute Z.
- **What it does**: Z-hop only occurs when the current Z is above this absolute height. 0 disables the limit.
- **When to change it**: To skip Z-hop on the first layers (e.g. set 0.2-0.4 to avoid lifts on the bed layer).
- **Tradeoffs and interactions**: Absolute Z, not offset. Combines with `filament_retract_lift_below` and `filament_retract_lift_enforce`.
- **Typical values**: 0 (off) by default.
- **Gotchas**: Absolute height, not relative to layer.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_z_hop

## `filament_retract_lift_below` - Only lift Z below

- **Value type**: floats, mm, min 0. Absolute Z.
- **What it does**: Z-hop only occurs below this absolute Z. 0 disables the limit.
- **When to change it**: To avoid Z-hop on tall prints near the top, where Z travel is wasted or near the gantry limit.
- **Tradeoffs and interactions**: Combined with `filament_retract_lift_above` forms a Z window. Also bounded by `filament_retract_lift_enforce`.
- **Typical values**: 0 (off).
- **Gotchas**: Absolute height, not offset.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_z_hop

## `filament_retract_lift_enforce` - On surfaces

- **Value type**: enums: All Surfaces, Top Only, Bottom Only, Top and Bottom.
- **What it does**: Chooses on which surfaces Z-hop is enforced. Impacted by the above/below limits.
- **When to change it**: To hop only over top surfaces (scarring risk) and save time elsewhere.
- **Tradeoffs and interactions**: Restricting surfaces reduces hops and time; may cause collisions elsewhere. Requires `filament_z_hop` > 0.
- **Typical values**: All Surfaces default.
- **Gotchas**: Interacts with above/below limits; check both when troubleshooting.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_z_hop

## `filament_retract_restart_extra` - Extra length on restart

- **Value type**: floats, mm.
- **What it does**: Extra filament pushed after a retraction is compensated. Negative values make deretraction shorter. Description says it is rarely needed.
- **When to change it**: Persistent under-extrusion after travels (positive) or blobs at travel ends (negative).
- **Tradeoffs and interactions**: Adds or removes pressure on restart; interacts with retraction length and deretraction speed.
- **Typical values**: 0.
- **Gotchas**: Rarely needed; tune after length/speed. Negative values allowed (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_retraction

## `filament_retract_when_changing_layer` - Retract on layer change

- **Value type**: bools.
- **What it does**: Forces a retraction at every layer change.
- **When to change it**: Z seam blobs/ooze at layer change (enable); to reduce retractions on flexible filament (disable).
- **Tradeoffs and interactions**: More retractions, more wear on filament (esp. TPU); slightly longer prints.
- **Typical values**: On for PLA/PETG; often off for TPU (unverified).
- **Gotchas**: None known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_retraction

## `filament_retraction_length` - Retraction Length

- **Value type**: floats, mm. 0 disables retraction.
- **What it does**: Amount of filament pulled back before long travels to avoid ooze.
- **When to change it**: Stringing (raise), clogs/under-extrusion/grinding (lower). Use the Retraction Test calibration.
- **Tradeoffs and interactions**: Too short does not stop oozing; too long can cause clogs/under-extrusion. PETG and TPU often need different values than PLA/ABS. Interacts with speed, wipe and Z-hop.
- **Typical values**: Direct drive: 0.4-1.0 mm (PLA/PETG), 0.5-1 mm TPU or disabled. Bowden: 3-6 mm. Klipper with pressure advance: similar to these (unverified). 0.6 nozzle: similar or slightly higher.
- **Gotchas**: Per-filament override replaces printer value only if checked.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_retraction

## `filament_retraction_minimum_travel` - Travel distance threshold

- **Value type**: floats, mm.
- **What it does**: Retract only when the travel is longer than this value.
- **When to change it**: Too many tiny retractions (raise); strings on short hops (lower).
- **Tradeoffs and interactions**: Travel off outer wall always retracts since "Retract after outer wall" is on by default (disabling needs Developer mode).
- **Typical values**: 1-2 mm; 0.6 nozzle often 2 mm (unverified).
- **Gotchas**: Not applied to outer wall departure.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_retraction

## `filament_retraction_speed` - Retraction speed

- **Value type**: floats, mm/s.
- **What it does**: Speed of pulling filament out of the nozzle.
- **When to change it**: Stringing despite adequate length (raise); extruder skipping/grinding (lower).
- **Tradeoffs and interactions**: Too fast can skip on weak extruders; interacts with deretraction speed.
- **Typical values**: 30-60 mm/s PLA/PETG direct drive; 20-30 TPU; Bowden 30-45.
- **Gotchas**: None known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_retraction

## `filament_wipe` - Wipe while retracting

- **Value type**: bools.
- **What it does**: Moves the nozzle along the last extrusion path while retracting to clean leaked material, minimizing blobs after travel.
- **When to change it**: Blobs/zits after travel (enable); seam gaps or visible wipe marks (disable).
- **Tradeoffs and interactions**: Uses `filament_wipe_distance` and before/after retract amounts. Can interfere with seam appearance.
- **Typical values**: On for PLA/PETG commonly; off for TPU (unverified).
- **Gotchas**: Wipe travels over already printed path; may leave a thin line on very thin walls.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_retraction

## `filament_z_hop` - Z-hop height

- **Value type**: floats, mm, 0-5. 0 disables.
- **What it does**: Lifts the nozzle on retraction to clear the print during travel. Spiral lifting can prevent stringing.
- **When to change it**: Nozzle hitting prints/curled edges (raise); stringing or slow prints from many hops (lower or 0).
- **Tradeoffs and interactions**: Adds time and can cause stringing with normal lift. Works with type, above/below limits and surfaces.
- **Typical values**: 0 to 0.4 mm; 0.2-0.4 where needed. Often 0 for TPU.
- **Gotchas**: Only the height appears in Simple mode.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_z_hop

## `filament_z_hop_types` - Z-hop type

- **Value type**: enums: Auto Lift, Normal Lift, Slope Lift, Spiral Lift (labels Auto, Normal, Slope, Spiral).
- **What it does**: Auto picks the style depending on whether the travel crosses overhangs (exact logic undocumented). Normal lifts vertically; Slope moves diagonally; Spiral lifts in a spiral. Traveling angle sets slope/spiral angle; 90 deg equals Normal.
- **When to change it**: Stringing with Normal (use Spiral or Slope).
- **Tradeoffs and interactions**: Needs z-hop height > 0.
- **Typical values**: Spiral or Slope for PETG; Normal otherwise.
- **Gotchas**: Auto behavior not documented.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_z_hop

## `filament_wipe_distance` - Wipe distance

- **Value type**: floats, mm, min 0.
- **What it does**: How far the nozzle travels along the last path while wiping. Remaining retraction is done before or after based on the before-wipe setting.
- **When to change it**: Blobs persist (raise) or visible wipe lines/seam damage (lower).
- **Tradeoffs and interactions**: Longer wipe needs wall length; works with retract before/after wipe.
- **Typical values**: 1-2 mm (0.4 nozzle) (unverified).
- **Gotchas**: Retract-before/after clamped together.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_retraction

## `filament_long_retractions_when_cut` - Long retraction when cut (beta)

- **Value type**: bools. Experimental, Developer mode in the wiki.
- **What it does**: Retracts and cuts filament at a longer distance during filament changes to minimize purge. Reduces flush but raises clog risk.
- **When to change it**: Multi-material/AMS-like setups with a cutter wanting less purge waste. Irrelevant for single-extruder single-material.
- **Tradeoffs and interactions**: Pairs with `filament_retraction_distances_when_cut`. Clog risk.
- **Typical values**: Off by default.
- **Gotchas**: Experimental.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_retraction

## `filament_retraction_distances_when_cut` - Retraction distance when cut

- **Value type**: floats, mm, 0-100.
- **What it does**: Retraction length before cutting the filament during a filament change; used with long retraction when cut.
- **When to change it**: Only when long retraction when cut is on and tuning purge.
- **Tradeoffs and interactions**: Longer = less purge, more clog risk.
- **Typical values**: Printer-specific (unverified).
- **Gotchas**: Experimental.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_retraction
