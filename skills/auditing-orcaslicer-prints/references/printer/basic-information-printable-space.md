# printer > Basic information > Printable space

Settings type: printer. Settings page: Basic information > Printable space.

This group defines the machine's usable build volume and the regions inside it that models, generated material or the toolhead must avoid. It also holds placement and orientation defaults used on import and auto-arrange, a global Z offset, and the multi-bed-type toggle. Bed shape and height drive arrange, clearance checks and out-of-bounds warnings, so wrong values here cause misplaced or rejected objects.

## `printable_area` - Printable area

- **Value type**: points (polygon list "XxY,XxY,..."), mm. Edited via the Bed Shape dialog (rectangular, circular or custom with an STL model); source default is a 200x200 square at origin.
- **What it does**: Defines the bed outline and the origin (position of G-code 0,0 relative to the front-left corner). Objects must fit inside it; arrange uses it. The texture and model in the dialog are visual only.
- **When to change it**: When setting up a custom printer, or when objects are rejected or placed off-center, or the origin is wrong (e.g. centre-origin delta printers).
- **Tradeoffs and interactions**: Too large lets you slice prints that crash the toolhead or exceed travel; too small wastes bed. Interacts with `best_object_pos`, `bed_exclude_area` and the skirt/brim extents.
- **Typical values**: Matches the real usable area, e.g. 250x210 (example project value "0x0,250x0,250x210,0x210"), 256x256 Bambu, 220x220 Ender, 350x350 Voron-class. Same for all nozzles/materials. Klipper and Marlin both use it the same way, but the origin must match the firmware's coordinates.
- **Gotchas**: Wrong size or origin makes arrange and clearance checks inaccurate. Use the safe usable area, not the nominal frame size, when clips or purge lines intrude.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_printable_space, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `parallel_printheads_count` - Parallel printheads count

- **Value type**: int, range 1 to 4, default 1.
- **What it does**: Number of parallel printheads for machines like the OrangeStorm Giga, where several heads print copies side by side.
- **When to change it**: Only on such multi-head machines. Leave at 1 for ordinary printers.
- **Tradeoffs and interactions**: Values above 1 change how the bed is partitioned/printed for those machines; wrong values would break placement. (unverified for exact behaviour)
- **Typical values**: 1 for all common printers (0.4/0.6, any material, Marlin or Klipper).
- **Gotchas**: Niche; label and tooltip are the only documentation found. Not covered on the wiki page.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `bed_exclude_area` - Excluded bed area

- **Value type**: points (XY polygon "XxY, XxY, ..."), mm. Default is a single point at the origin (no area).
- **What it does**: Marks an unprintable XY region. It keeps models and generated material (skirt, prime tower, etc.) out of it, but travel moves through it are still allowed. Example from the tooltip: the X1 series front-left filament cutter corner.
- **When to change it**: When a fixed obstacle occupies part of the bed (filament cutter, clips, purge bucket, camera mount) that nothing should be printed on.
- **Tradeoffs and interactions**: Does not stop toolhead travel; use `bed_exclude_volumes` for that. A single point like "0x0" means nothing is excluded. Affects arrange.
- **Typical values**: Empty/"0x0" on most printers; a small corner rectangle on cutter-equipped machines. Independent of nozzle, material and firmware.
- **Gotchas**: Does not block travel or collisions. Pasting a valid collision volume string here prompts Orca to move it to the volumes field.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_printable_space, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `bed_exclude_volumes` - Toolhead collision volumes

- **Value type**: string. "XxY, XxY, ..." for a full-height polygon or "ZMIN..ZMAX;XxY, XxY, ..." for a Z-limited volume; volumes separated by "|". Default empty.
- **What it does**: Collision volumes used for model and generated-material exclusion, G-code checking and travel avoidance. They are in addition to the excluded bed area. Auto-arrange conservatively uses the bounding box of a non-convex volume.
- **When to change it**: When the toolhead can hit bed clips, a fixed bracket or a tall part of the machine, and you want travel rerouted and models flagged.
- **Tradeoffs and interactions**: Z ranges let low obstacles (clips) avoid blocking full height. Z limits are capped by `printable_height`. Mode of use depends on `bed_exclude_volume_mode`.
- **Typical values**: Empty on most machines. Obstacle-specific otherwise; not nozzle/material dependent.
- **Gotchas**: Models entering a volume are reported as errors; travel is rerouted but extrusions are not; moves inside firmware macros (e.g. PRINT_START) are not checked; non-convex volumes use a bounding box in arrange, leaving extra spacing; volumes reduce risk but do not guarantee safe G-code.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_printable_space, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `bed_exclude_volume_mode` - Collision volume behavior

- **Value type**: enum. Values: `shared` ("Shared by all nozzles"), `toolhead_offset` ("Toolhead-relative (nozzle offsets)"), `per_extruder` ("Individual per extruder"). Default `shared`.
- **What it does**: Chooses whether all nozzles use the same collision volumes, whether volumes are derived from each nozzle's XY offset, or whether each extruder gets independent volumes (configured on the Extruder page).
- **When to change it**: Only on multi-nozzle or toolchanger/IDEX machines where each head has a different footprint.
- **Tradeoffs and interactions**: Matters only if `bed_exclude_volumes` is set. `per_extruder` is most flexible but needs configuring each extruder.
- **Typical values**: `shared` for single-nozzle printers (any nozzle size, material, firmware).
- **Gotchas**: No effect on single-extruder printers without volumes.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_printable_space, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `printable_height` - Printable height

- **Value type**: float, mm, range 0 to 214700, source default 100.
- **What it does**: Maximum printable Z height, limited by the build area. Objects taller than this are flagged; collision-volume Z ranges are limited to it.
- **When to change it**: Set to the real usable Z travel, reduced if a gantry, enclosure lid or Z-offset-induced limit cuts it short.
- **Tradeoffs and interactions**: Too high lets you slice unprintable tall models; too low blocks valid prints. Affects `bed_exclude_volumes`.
- **Typical values**: 210 (example), 250 for Bambu A1/P1/X1, 180-400 for others. Not nozzle or material dependent.
- **Gotchas**: Use real reachable Z, accounting for a negative `z_offset` or probe hardware.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_printable_space, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `best_object_pos` - Best object position

- **Value type**: point "x,y" in [0,1] relative to the bed shape. Example "0.5,0.5".
- **What it does**: The preferred position for auto-arranged objects as a fraction of the bed (0.5,0.5 is centre).
- **When to change it**: To keep single objects away from a purge area or edge that is hard to reach, or toward a bed region with better thermal behaviour.
- **Tradeoffs and interactions**: Only guides arrange; uses `printable_area` and exclusions.
- **Typical values**: 0.5,0.5 for most printers; delta or specialised machines may differ.
- **Gotchas**: Does not constrain manual placement.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_printable_space

## `z_offset` - Z offset

- **Value type**: float, mm.
- **What it does**: Added to (or subtracted from) every Z coordinate in the output G-code to compensate for a bad Z endstop position. E.g. if zero leaves the nozzle 0.3 mm from the bed, set -0.3.
- **When to change it**: Only as a stopgap for an endstop that cannot be fixed; first layer consistently too high or too low across all prints.
- **Tradeoffs and interactions**: Bakes the offset into the G-code, so it stacks with firmware offsets (Klipper `SET_GCODE_OFFSET`, Marlin probe offset/babystep), risking double compensation. Reduces effective max height.
- **Typical values**: 0 on correctly calibrated Marlin, Klipper and Bambu machines.
- **Gotchas**: Sign matters; check direction before printing. Preferably fix the endstop or firmware offset instead.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_printable_space

## `preferred_orientation` - Preferred orientation

- **Value type**: float, degrees, range -360 to 360, default 0.
- **What it does**: Automatically orients imported STL files about the Z axis on first import.
- **When to change it**: When models consistently import facing the wrong way relative to a machine (e.g. a bed where the front matters for seam or access).
- **Tradeoffs and interactions**: Only a rotation about Z; no effect on already-placed objects.
- **Typical values**: 0 in nearly all profiles.
- **Gotchas**: Applies only on initial import, so it will not reorient existing models.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_printable_space, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `support_multi_bed_types` - Support multi bed types

- **Value type**: bool, default off.
- **What it does**: Enables the bed-type dropdown so you can select among several plate types, each with its own bed temperature in the filament settings.
- **When to change it**: When you swap build plates (smooth PEI, textured PEI, cool plate, engineering plate) with differing temperature needs.
- **Tradeoffs and interactions**: Per-plate bed temperatures live in filament settings. Custom G-code can read `curr_bed_type` (e.g. for Klipper offset changes).
- **Typical values**: On for Bambu-like multi-plate machines; off for a single fixed bed.
- **Gotchas**: The bed type list is fixed, so a custom plate not listed cannot be selected directly.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_printable_space
