# process > Multimaterial > Prime tower

Settings type: process. Settings page: Multimaterial > Prime tower.

This group controls the prime (wipe) tower that purges nozzles during filament changes in multi-material prints. Tower size and shape come from width, prime volume, wall type and rib options; sparse-layer options trade stability for filament savings. Many options apply only to one of the two tower implementations (Type 1 Bambu-style versus Type 2 classic).

## `enable_prime_tower` - Enable

- **Value type**: bool
- **What it does**: Prints a tower at a fixed XY position that absorbs the purge after each filament change and stabilises nozzle pressure, so ooze and colour bleed do not land on the model. Off means no tower.
- **When to change it**: Any multi-colour or multi-material print (AMS, MMU, toolchanger). Keep off for single-filament prints.
- **Tradeoffs and interactions**: Costs filament and print time (scaled by flushing volumes). Most other settings in this group are inert when it is off.
- **Typical values**: On for multi-filament, off otherwise; same for all nozzles, materials and firmware.
- **Gotchas**: Bambu printers always use the Type 1 tower; several options below are Type 2 only. Smooth timelapse and clumping detection force a tower on every layer.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `prime_tower_enable_framework` - Internal ribs

- **Value type**: bool
- **What it does**: Adds internal ribs so each purge section keeps full size to the top instead of shrinking as the tower grows. Type 1 tower only per the wiki.
- **When to change it**: Tall towers that wobble, detach or collapse.
- **Tradeoffs and interactions**: More filament and time for a stiffer tower.
- **Typical values**: On for tall (>100 mm) towers, off for short ones (unverified).
- **Gotchas**: No effect on Type 2 towers.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `prime_tower_width` - Width

- **Value type**: float, mm, min 2
- **What it does**: Side length of the tower. With the Rib wall type the tower is square and width is not user-settable per the wiki.
- **When to change it**: Raise when purge lines do not fit or the tower is unstable; lower to save bed space and filament.
- **Tradeoffs and interactions**: Wider: more stable, more material and bed area. Interacts with prime_volume, infill gap and rib options.
- **Typical values**: About 35-60 mm at 0.4 nozzle; 60+ for 0.6 nozzle with large flushes (unverified). Same across PLA/PETG/ASA.
- **Gotchas**: Ignored with Rib wall type. The tower must fit on the plate or slicing errors.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `prime_tower_brim_width` - Brim width

- **Value type**: float, mm, min -1; -1 = Auto
- **What it does**: Brim around the tower base for adhesion. -1 means width is auto-calculated from tower height; 0 disables it.
- **When to change it**: Tall or narrow towers that detach; slippery beds.
- **Tradeoffs and interactions**: Larger brim: better adhesion, more filament and bed area.
- **Typical values**: Auto (-1) or 3-8 mm (unverified).
- **Gotchas**: Brim may touch nearby objects; exact auto formula not confirmed (unverified).
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `prime_tower_skip_points` - Skip points

- **Value type**: bool
- **What it does**: Leaves a gap in the tower outer wall where each purge starts, so the start blob is not part of the wall. Default on. No effect on the Cone wall.
- **When to change it**: Turn off if the wall gaps weaken the tower.
- **Tradeoffs and interactions**: Cleaner purge starts versus a slightly weaker wall.
- **Typical values**: Leave on.
- **Gotchas**: No effect with Cone wall type.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `prime_volume` - Prime volume

- **Value type**: float, mm³, min 1
- **What it does**: Material extruded on the tower per tool change (default 45). Type 2 towers use this fixed volume instead of the flushing matrix unless single-extruder multi-material purge-in-tower is on; Type 1 uses it only as a fallback.
- **When to change it**: Raise if the new colour is streaked after a swap; lower to cut waste.
- **Tradeoffs and interactions**: Bigger: cleaner colours, more waste and time. On Bambu (Type 1) the flushing matrix dominates.
- **Typical values**: 45 default; 0.6 nozzle and PETG/TPU may need more (unverified).
- **Gotchas**: On Bambu printers changing it often has no visible effect.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `prime_tower_infill_gap` - Infill gap

- **Value type**: percent, %, min 100
- **What it does**: Purge line spacing in the tower as a percentage of line width (default 150%). Higher gives a larger tower for the same purge volume. Type 1 only.
- **When to change it**: Purge lines too dense and blobbing, or tower too big.
- **Tradeoffs and interactions**: Higher: more bridging, bigger footprint; lower: denser, can blob.
- **Typical values**: 150% for all materials.
- **Gotchas**: Type 2 ignores it; use wipe_tower_extra_spacing there.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `belt_purge_tower_width` - Belt purge tower width

- **Value type**: float, mm, min 1
- **What it does**: Width (machine X, across the belt) of the purge prism auto-generated on belt printers when the belt purge tower is enabled and several filaments are used. Purging goes into this prism instead of a classic wipe tower; height is computed from worst-case purge volume, so wider means shorter. Only the metadata and wiki mention it.
- **When to change it**: Only on belt printers with multiple filaments.
- **Tradeoffs and interactions**: Wider: shorter prism; narrower: taller, less belt width used.
- **Typical values**: Belt printers only (unverified).
- **Gotchas**: Does nothing on normal bed printers.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `enable_tower_interface_features` - Enable tower interface features

- **Value type**: bool
- **What it does**: Optimised behaviour where different materials meet: heats the nozzle to an interface temperature on interface layers and can pre-extrude filament. Type 1 applies it where material categories start/stop; Type 2 on every filament change plus interface purge length.
- **When to change it**: Mixed-material prints where the interface bonds poorly.
- **Tradeoffs and interactions**: Better interface bonding versus extra heating and purge time/waste.
- **Typical values**: Off for same-material colour prints.
- **Gotchas**: Needs interface temperature settings to be meaningful (unverified).
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `enable_tower_interface_cooldown_during_tower` - Cool down from interface boost during prime tower

- **Value type**: bool
- **What it does**: With interface temperature boost active, sets the nozzle back to print temperature at the start of the tower so it cools while printing it. Type 2 only; only shown with interface features on.
- **When to change it**: When the boosted temperature causes ooze or wasted wait time after the interface.
- **Tradeoffs and interactions**: Saves cooldown wait, but the tower is printed while the nozzle is still cooling.
- **Typical values**: Follow the interface features setting.
- **Gotchas**: Only available when enable_tower_interface_features is on.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `wipe_tower_no_sparse_layers` - No sparse layers (beta)

- **Value type**: bool
- **What it does**: The tower is printed only on layers with a tool change; on those layers the head travels down to the shorter tower, so it ends below the model. Layouts that would collide with printed objects are rejected. No effect with smooth timelapse or clumping detection.
- **When to change it**: Colour changes concentrated low in the model, where a full-height tower wastes filament and time.
- **Tradeoffs and interactions**: Saves filament and travel; risks rail/nozzle collisions, and is beta.
- **Typical values**: Useful for low colour changes; avoid when changes occur near the top.
- **Gotchas**: Z-offset bug reported in OrcaSlicer 2.3.1 (first tower layer too low, clog/bed risk). Tool changers in 2.3.x may not return to original Z after purge. Floating mid-air layers reported. Enabling it with smooth timelapse switches to traditional timelapse.
- **Sources**:
  - https://3dbite.com/no-sparse-layers-prime-tower-orcaslicer-explained/
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `wipe_tower_sparse_layers_combination` - Combine sparse layers

- **Value type**: bool
- **What it does**: Consecutive layers with no filament change are printed as one thicker tower layer at the top of the run. Only whole layers merge and never beyond the nozzle maximum layer height (3/4 nozzle diameter if 0). Hidden when No sparse layers is on.
- **When to change it**: Alternative to No sparse layers when its collision rules reject the layout; the tower keeps following the model.
- **Tradeoffs and interactions**: Saves tower time and filament; thicker tower layers.
- **Typical values**: 0.1 mm layers merge three at a time; at 0.2 mm under a 0.3 maximum nothing merges.
- **Gotchas**: No effect with smooth timelapse or clumping detection.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `wipe_tower_cone_angle` - Stabilization cone apex angle

- **Value type**: float, deg, 0-90
- **What it does**: Apex angle of the cone that stabilises the tower; larger means a wider base. 0 disables the cone. Applies to the Cone wall type (Type 2).
- **When to change it**: Tall narrow towers that tip.
- **Tradeoffs and interactions**: Wider base: more stable, more filament and bed space.
- **Typical values**: About 25-35 deg (unverified).
- **Gotchas**: Type 1 prints a rectangle instead; Bambu printers revert Cone to Rectangle.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `wipe_tower_extra_spacing` - Wipe tower purge lines spacing

- **Value type**: percent, %, 100-300
- **What it does**: Spacing of purge lines on the Type 2 tower; 100% is nominal.
- **When to change it**: Purge lines overlapping, or a sparser tower wanted.
- **Tradeoffs and interactions**: Larger: less dense purge, bigger tower for the same volume.
- **Typical values**: 100% default; higher only for special cases (unverified).
- **Gotchas**: Type 2 only.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `wipe_tower_max_purge_speed` - Maximum wipe tower print speed

- **Value type**: float, mm/s, min 10
- **What it does**: Cap on speed when purging and printing sparse tower layers; the lower of sparse infill speed or the volumetric-limit speed wins. Tower external walls use internal perimeter speed, also capped. Default 90.
- **When to change it**: Raise to shorten tool changes if bridging is good; lower if blobs or collapse.
- **Tradeoffs and interactions**: Faster: less time, less tower stability, harder nozzle collisions with blobs.
- **Typical values**: 90 default; lower for TPU (unverified).
- **Gotchas**: Check bridging and ooze control before raising above 90. Type 2 only.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `wipe_tower_wall_type` - Wall type

- **Value type**: enum: rectangle=Rectangle, cone=Cone, rib=Rib
- **What it does**: Outer wall style: Rectangle (fixed size), Cone (filleted bottom, uses cone angle), Rib (default; four ribs for stability).
- **When to change it**: Cone or Rib for tall unstable towers; Rectangle for minimal material.
- **Tradeoffs and interactions**: Rib: stable but width is derived; Rectangle: simplest.
- **Typical values**: Rib default.
- **Gotchas**: Cone is Type 2 only; Bambu printers revert to Rectangle.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `wipe_tower_extra_rib_length` - Extra rib length

- **Value type**: float, mm, max 300
- **What it does**: Positive values enlarge the rib wall, negative shrink it, never below the size set by the purge volume.
- **When to change it**: Resize the tower for stability or bed space.
- **Tradeoffs and interactions**: Longer: more stable, more material and space.
- **Typical values**: 0 default.
- **Gotchas**: Cannot shrink below purge-volume size.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `wipe_tower_rib_width` - Rib width

- **Value type**: float, mm, 0-300
- **What it does**: Width of the ribs; always less than half the tower side length.
- **When to change it**: Sturdier or lighter ribs.
- **Tradeoffs and interactions**: Wider: sturdier, more material.
- **Typical values**: 8 mm is the project's value; typical range unconfirmed (unverified).
- **Gotchas**: Clamped below half the side length.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `wipe_tower_fillet_wall` - Fillet wall

- **Value type**: bool
- **What it does**: Rounds the corners of the rib wall.
- **When to change it**: Corner artifacts at sharp tower corners (unverified).
- **Tradeoffs and interactions**: Smoother toolpath, minor effect.
- **Typical values**: On.
- **Gotchas**: Applies to the rib wall.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `wipe_tower_bridging` - Maximal bridging distance

- **Value type**: float, mm
- **What it does**: Maximum distance between supports on sparse infill sections of the tower (Type 2).
- **When to change it**: Sagging bridged lines in sparse tower layers: lower it.
- **Tradeoffs and interactions**: Lower: more supports, stronger; higher: less material, bridging risk.
- **Typical values**: 10 mm default.
- **Gotchas**: Type 2 only.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `wipe_tower_extra_flow` - Extra flow for purging

- **Value type**: percent, %, 100-300
- **What it does**: Extra flow for purge lines, making them thicker; spacing adjusts automatically. Type 2 only.
- **When to change it**: Weak or poorly adhering tower lines; rarely needed.
- **Tradeoffs and interactions**: Thicker lines: sturdier, higher extrusion pressure.
- **Typical values**: 100% default.
- **Gotchas**: Type 2 only.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `single_extruder_multi_material_priming` - Prime all printing extruders

- **Value type**: bool
- **What it does**: Primes every used extruder along the front bed edge before the first layer. Type 2 only; hidden with Single Extruder Multi Material.
- **When to change it**: Multi-nozzle printers whose nozzles ooze or are dry at start.
- **Tradeoffs and interactions**: Cleaner starts versus extra time at the bed edge.
- **Typical values**: Off for single-nozzle printers.
- **Gotchas**: With Marlin the printer beeps and pauses; other firmware gets a proximity warning.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower

## `wipe_tower_rotation_angle` - Wipe tower rotation angle

- **Value type**: float, deg
- **What it does**: Rotates the Type 2 wipe tower relative to the X axis.
- **When to change it**: Placement constraints around obstacles (unverified).
- **Tradeoffs and interactions**: Placement only.
- **Typical values**: 0.
- **Gotchas**: Type 2 only.
- **Sources**:
  - https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_prime_tower
