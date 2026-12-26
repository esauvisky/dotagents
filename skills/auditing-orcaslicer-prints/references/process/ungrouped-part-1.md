# process > Ungrouped part 1

Settings type: process. Settings page: Others (height range modifier) / Support / Multimaterial > Prime tower / internal (no page).

This group mixes three things. The `range_spiral_*` keys are the per-height-range version of spiral vase mode, shown on a height range modifier on an object. `travel_speed_z`, `enforce_support_layers`, `support_interface_loop_pattern`, `prime_tower_flat_ironing` and `prime_tower_acceleration` are develop-mode or hidden options that have no (or a commented-out) GUI line in recent builds. `print_extruder_id` and `print_extruder_variant` are internal columns that map a process preset onto the printer's extruder variants. Most of these should be left alone on a single-extruder printer.

## `range_spiral_mode` - Spiral vase

- **Value type**: bool (0/1). Mode: simple. Category: Others. Only offered on a height range modifier. Default false.
- **What it does**: When enabled on a height range modifier, that Z band is printed in spiral vase mode: one continuous wall, no infill, no top solid layers. Unlike the global Spiral vase, there are no solid bottom layers in the band; spiral slicing starts on the first layer of the modifier. The slicer adds top solid layers on the last normal layer before the band. The global Spiral vase option in print settings overrides this one. The source tooltip says to use it with wall loops = 1 and zero infill.
- **When to change it**: To print only part of a model as a vase (for example a solid base followed by a spiral vase body) without making it a separate object.
- **Tradeoffs and interactions**: You must supply solid floors and walls below the band yourself through normal print settings. Needs a single filament per object; since PR 17143 (2.5.1) the check uses the object's assigned filament ids, so height-range overrides of wall speed, width or flow no longer cause a false multi-material error. Combine with `range_spiral_mode_smooth` for seamless walls.
- **Typical values**: 0 (off) for almost everything. When on: wall loops 1, sparse infill 0, 0.4 mm nozzle with ~0.4-0.5 mm line width, 0.6 nozzle with ~0.6-0.8 mm. Same for PLA, PETG, ASA/ABS; TPU works but spiral transitions are touchier. Firmware does not matter.
- **Gotchas**: Behaviour was reworked in 2.5.x; older builds errored with a false multi-material message. Upstream issue #4625 asked for ranged vase mode and was closed as not planned, so support is recent and the tooltip text is the main documentation. Global spiral vase wins if both are set.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_special_mode ; https://github.com/OrcaSlicer/OrcaSlicer/pull/17143 ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `range_spiral_mode_smooth` - Smooth Spiral

- **Value type**: bool (0/1). Mode: simple. Default false.
- **What it does**: Smooths X and Y moves too (not only the Z ramp), so there is no visible seam even in XY on walls that are not vertical.
- **When to change it**: When a ranged spiral band has a shaped (curved or tapering) wall and you still see a vertical seam or a step at the start/end of each loop.
- **Tradeoffs and interactions**: Slightly alters the geometry by moving points up to `range_spiral_max_xy_smoothing`. The wiki warns it may not work as expected with absolute E distances. Requires `range_spiral_mode`.
- **Typical values**: Off for straight-walled cylinders (nothing to smooth); on for organic vases. Same across nozzles, materials and firmware (Klipper and Marlin both fine with relative E).
- **Gotchas**: Absolute extruder addressing breaks it. Otherwise none known.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_special_mode ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `range_spiral_max_xy_smoothing` - Max XY Smoothing

- **Value type**: float_or_percent, unit mm or %, range 0-1000 (percent computed over nozzle diameter; max literal 10 mm). Mode: advanced. Default 200%.
- **What it does**: Maximum distance, in XY, that points may be moved to achieve a smooth spiral. As a percent it is relative to the nozzle diameter (200% on a 0.4 nozzle = 0.8 mm).
- **When to change it**: Raise it if the smooth spiral still shows a seam or kinks on strongly sloped walls; lower it if fine detail (text, sharp features) gets visibly distorted.
- **Tradeoffs and interactions**: Higher means smoother but more deviation from the model (wiki: slightly distorts the model). Only matters when `range_spiral_mode_smooth` is on.
- **Typical values**: Default 200% for 0.4 and 0.6 nozzles (0.8 mm / 1.2 mm). Same for all materials and firmware.
- **Gotchas**: Percent is nozzle-relative, so the same percent moves further on a bigger nozzle. Otherwise none known.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_special_mode ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `range_spiral_starting_flow_ratio` - Spiral starting flow ratio

- **Value type**: float, range 0-1 (fraction of full flow). Mode: advanced. Default 0.
- **What it does**: Flow ratio at the transition from the last bottom layer into the spiral. Normally flow ramps 0% to 100% over the first loop, which can under-extrude at the start. This sets the starting value of that ramp (0 keeps the legacy 0 to 100% ramp).
- **When to change it**: When the first spiral loop is thin, gappy or has a hole where the vase body begins.
- **Tradeoffs and interactions**: Too high can cause a small bulge/blob where the spiral begins. Wiki says it only applies with relative E distances enabled (use relative extrusion; default in Klipper profiles and most Orca profiles).
- **Typical values**: 0 default; 0.2-0.5 is a reasonable experiment range (unverified, from a rejected/related PR example of starting around 20%). Same for 0.4 and 0.6 nozzles, all materials.
- **Gotchas**: Ignored with absolute E. A related upstream PR (#8333) proposed minimum flow rates for spiral transitions; its merge status was not confirmed.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_special_mode ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `range_spiral_finishing_flow_ratio` - Spiral finishing flow ratio

- **Value type**: float, range 0-1. Mode: advanced. Default 0.
- **What it does**: Flow ratio at the end of the spiral. Normally flow ramps from 100% to 0% during the last loop, which can under-extrude the top. This sets the end value of the ramp.
- **When to change it**: When the top rim of a ranged spiral band is thin, torn or incomplete (especially if solid layers follow above the band).
- **Tradeoffs and interactions**: Higher values keep the last loop fuller but can leave a blob/step where the spiral stops. Only with relative E distances. Interacts with the solid top layers placed after the band.
- **Typical values**: 0 default; small non-zero values (0.2-0.5) when under-extrusion shows (unverified). Same across nozzles, materials, firmware.
- **Gotchas**: Ignored with absolute E.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_special_mode ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `travel_speed_z` - Z travel speed

- **Value type**: floats (nullable, per extruder), mm/s, min 0. Mode: develop. Label empty, tooltip commented out in source. Default 0.
- **What it does**: Speed of vertical (Z-only) travel moves, used for Z lift and lowering. The source (GCodeWriter) uses it directly; if it is 0, it falls back to `initial_layer_travel_speed` on the first layer and `travel_speed` otherwise. The old commented tooltip said Z moves are typically slower because the bed or gantry is heavy, and that 0 uses the travel speed in G-code, limited by the printer.
- **When to change it**: Printers with a slow Z (bed-slingers with leadscrews, CoreXY with heavy gantry) where fast Z hops cause skipped steps, banging, or the firmware's own Z limit makes the move clamp anyway. Also to quiet loud Z hops.
- **Tradeoffs and interactions**: Lower means slower z-hops and longer print times when many retractions with Z hop occur. Interacts with `z_hop`, `travel_speed`, and firmware max Z feedrate (Klipper `max_z_velocity`, Marlin `M203 Z`), which clamp the speed anyway.
- **Typical values**: Project value is 12 mm/s. 0 (use travel speed, firmware clamps) is common; 5-20 mm/s typical when set (unverified). Same for all nozzles and materials; firmware limits matter more.
- **Gotchas**: Develop-mode only, not visible in normal GUI. A source comment notes a function not using the separate Z speed (FIXME), and with axis remapping a different path is used, so it may not be honoured everywhere.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; source of GCodeWriter.cpp (from an Orca source checkout, local)

## `enforce_support_layers` - Enforce support for the first n layers

- **Value type**: int, layers, range 0-5000. Mode: develop. Default 0. Label empty; GUI line is commented out in Tab.cpp.
- **What it does**: Generates support for the specified number of layers from the bottom, regardless of whether normal support is enabled or of any angle threshold (original tooltip). Useful for objects with a thin or poor footprint on the plate. Slicing.cpp treats `enforce_support_layers > 0` like support enabled when computing layer setup.
- **When to change it**: Almost never; use a brim, raft or support blocker/enforcer painting instead. Consider it for tiny footprints that fall over or detach at the start.
- **Tradeoffs and interactions**: Adds support material and removal work on the first layers. Spiral vase mode validation rejects a nonzero value ("Invalid value when spiral vase mode is enabled"). Plates/auto settings reset it to 0 when support is not used.
- **Typical values**: 0 for everything (all nozzles, materials, firmwares).
- **Gotchas**: Hidden from the UI; renamed from `support_material_enforce_layers` (old PrusaSlicer key). Setting it with spiral vase errors out.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; Orca source checkout (Slicing.cpp, ConfigManipulation.cpp)

## `print_extruder_id` - Print extruder id

- **Value type**: ints (per variant column), no CLI. Mode: simple in metadata, internal in practice. Default [1].
- **What it does**: Internal bookkeeping: for each column of the process preset, which printer extruder (1-based) it belongs to. Used with `print_extruder_variant` to expand per-extruder process values for multi-extruder printers (Bambu H2D style). The source comment says "internal use only".
- **When to change it**: Never by hand. Orca synthesizes the columns from the printer's `extruder_variant_list` for custom multi-extruder printers.
- **Tradeoffs and interactions**: Wrong values break per-extruder lookups for variant-aware options. Paired with `print_extruder_variant`.
- **Typical values**: 1 for single-extruder printers (project value 1); [1,2] style for dual extruders.
- **Gotchas**: Custom multi-extruder printers could end up with a degenerate length-1 map, which Orca fixes at load time (ensure_process_variant_columns).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `print_extruder_variant` - Print's extruder variant

- **Value type**: strings. Mode: simple in metadata, internal in practice. Default "Direct Drive Standard".
- **What it does**: Names the extruder variant (for example "Direct Drive Standard", "Direct Drive High Flow", "Bowden") that each process column applies to. Selects which per-variant values (speeds, accelerations, flow limits) are used.
- **When to change it**: Never by hand; it follows the printer preset's extruder variant list.
- **Tradeoffs and interactions**: Must match a variant in the printer's `extruder_variant_list`. Changing it changes which per-variant column values apply.
- **Typical values**: "Direct Drive Standard" on typical single-nozzle printers; "Direct Drive High Flow" on high-flow hotends of Bambu printers (unverified for this key; inferred from variant naming).
- **Gotchas**: Internal key; mismatched names fall into the expansion fix-up code. Not shown in the GUI.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `support_interface_loop_pattern` - Loop pattern interface

- **Value type**: bool. Mode: advanced. Category: Support. Default false. Its GUI line is commented out in Tab.cpp but it remains in presets and is greyed/enabled by ConfigManipulation with other interface options.
- **What it does**: Covers the top contact layer of the supports with loops (concentric perimeters) instead of only the interface pattern. In SupportCommon it sets one contact loop around the contact area. It is PrusaSlicer's "Interface loops".
- **When to change it**: When the underside surface of an overhang needs a tidier perimeter edge, or for soluble/dissolvable supports where loops seal the contact layer.
- **Tradeoffs and interactions**: A third-party guide notes it adds contact between support and part, so removal is harder. Depends on support being enabled and interface layers > 0. The Default interface pattern already uses concentric loops when interface touches the model.
- **Typical values**: Off (0) for PLA, PETG, ASA/ABS, TPU with 0.4 and 0.6 nozzles; on only for special cases.
- **Gotchas**: Not exposed in the current GUI, so it only changes via preset editing/JSON. No Reddit discussion found.
- **Sources**: https://3dx.info/support-interface-settings/ ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `prime_tower_flat_ironing` - Prime tower flat ironing

- **Value type**: bool. Mode: advanced. Label and tooltip empty. Default false.
- **What it does**: In WipeTower.cpp the flag (m_flat_ironing) is only kept when the tower uses a gap wall (`m_flat_ironing = flat_ironing && m_use_gap_wall`). When on, the tower does a flat ironing pass over the cleaning box during a tool change, besides the line ironing; it is skipped for solid-tool toolchanges without contact ironing. It is not documented on the wiki.
- **When to change it**: Multi-material prints on Bambu-style prime towers where the top of the tower is rough and causes nozzle collisions or blobs.
- **Tradeoffs and interactions**: Extra tower time. Needs a prime tower enabled and the gap-wall tower variant; irrelevant for single-material prints.
- **Typical values**: false for single material; leave default for multi-material (unverified).
- **Gotchas**: Undocumented; no label so it may be invisible in the GUI. Behaviour inferred from source only (unverified in practice).
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/multimaterial/multimaterial_settings_prime_tower (opened, setting not listed) ; Orca source checkout (WipeTower.cpp)

## `prime_tower_acceleration` - Prime tower acceleration

- **Value type**: float, mm/s², min 0. Mode: develop. Label "Acceleration". Default 0.
- **What it does**: Acceleration used for prime tower extrusions; does not affect the first layer. 0 means the global default acceleration.
- **When to change it**: When a tall prime tower wobbles or collapses, lower it; or raise it to print the tower faster on a rigid machine.
- **Tradeoffs and interactions**: Lower is more stable but slower tower layers. Related to `prime_tower_feedrate_factor`, `wipe_tower_max_purge_speed`, and the default acceleration setting. Only matters with prime tower enabled (multi-material or a prime tower for single-material).
- **Typical values**: 0 default; 2000-5000 mm/s² if set on a 0.4 nozzle (unverified). Marlin and Klipper both honour it via M204/SET_VELOCITY_LIMIT.
- **Gotchas**: Develop mode only, so invisible unless develop mode is on. Not described on the wiki page.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://www.orcaslicer.com/wiki/print_settings/multimaterial/multimaterial_settings_prime_tower
