# printer > Basic information > Adaptive bed mesh

Settings type: printer. Settings page: Basic information > Adaptive bed mesh.

These settings let OrcaSlicer compute a bed mesh area that covers only the objects on the plate, then expose it to Machine Start G-code as variables (adaptive_bed_mesh_min/max, bed_mesh_probe_count, bed_mesh_algo). The min/max point limits clamp the area to what the probe can physically reach, the probe distance decides the grid density, and the margin pads the area. Nothing happens unless the start G-code (typically a Klipper BED_MESH_CALIBRATE call) actually uses those variables.

## `bed_mesh_min` - Bed mesh min

- **Value type**: point (X,Y), mm. Advanced mode. Default (-99999,-99999) means no limit.
- **What it does**: Lower-left bound of the area the probe may measure. OrcaSlicer clamps adaptive_bed_mesh_min/max so they never go below this point. With -99999 the whole bed is allowed, even where the probe XY offset would push the probe off the bed.
- **When to change it**: When adaptive meshing produces probe points outside the reachable region (probe offset makes the nozzle-to-probe travel exceed bed or gantry limits), or Klipper errors with "mesh_min out of range". Set it to the lowest probe-reachable coordinate, usually from the Klipper bed_mesh mesh_min or the manufacturer.
- **Tradeoffs and interactions**: Too tight excludes edge objects from the mesh area (mesh is extrapolated there); too loose risks probe moves off-bed. Pairs with bed_mesh_max. Coordinates are probe positions, not nozzle positions, in Klipper's mesh_min. (unverified whether Orca converts for the probe offset; check against your macro.)
- **Typical values**: Klipper: match mesh_min in printer.cfg (e.g. 15,15 or probe offset values). Marlin/Prusa: reachable-area minimum from MESH_INSET. Same for 0.4/0.6 nozzles and all materials; not material dependent.
- **Gotchas**: Only effective if the start G-code passes the adaptive variables; with a stock Klipper BED_MESH_CALIBRATE it has no effect. Default of -99999 is intentional, not a bug.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_adaptive_bed_mesh ; https://www.klipper3d.org/Bed_Mesh.html

## `bed_mesh_max` - Bed mesh max

- **Value type**: point (X,Y), mm. Advanced mode. Default (99999,99999) means no limit.
- **What it does**: Upper-right bound of the allowed probing area; adaptive_bed_mesh_max is clamped to it. 99999 means unrestricted.
- **When to change it**: Same as bed_mesh_min: probe offset prevents reaching the far edges, or the probe collides with clips or the bed edge. Use the highest reachable probe coordinate.
- **Tradeoffs and interactions**: See bed_mesh_min. Must be greater than bed_mesh_min on both axes or the mesh area is empty/invalid.
- **Typical values**: Klipper: mesh_max from printer.cfg (e.g. bed size minus probe offset minus a few mm). Not nozzle or material dependent.
- **Gotchas**: Setting min/max in Orca but different values in printer.cfg gives inconsistent behavior; keep both aligned. Has no effect unless the macro consumes the variables.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_adaptive_bed_mesh ; https://www.klipper3d.org/Bed_Mesh.html

## `bed_mesh_probe_distance` - Probe point distance

- **Value type**: point (X,Y), mm, min 0. Advanced mode. Default 50,50.
- **What it does**: Preferred spacing between probe points. Orca derives bed_mesh_probe_count from the adaptive area size divided by this spacing. Per the wiki, algorithm is lagrange when the count is below 4 and bicubic otherwise.
- **When to change it**: Smaller (25-40) for warped beds or large printers needing finer meshes; larger (60-100) to shorten probing on flat beds.
- **Tradeoffs and interactions**: Denser meshes take longer and, with lagrange, Klipper caps at 6 points per axis (oscillation risk); bicubic needs at least 4 per axis. Small adapted areas get few points (minimum Klipper mesh is 3x3). 0 is not meaningful (min is 0; division issue, unverified).
- **Typical values**: 50 default is fine for 220-256 mm beds on 0.4 or 0.6 nozzles; 350 mm beds may use 60-70. Same for all materials. Klipper and Marlin both consume the computed count via the macro.
- **Gotchas**: Count is rounded from area, so effective spacing differs from the set value. Ignored if the macro does not use PROBE_COUNT.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_adaptive_bed_mesh ; https://www.klipper3d.org/Bed_Mesh.html

## `adaptive_bed_mesh_margin` - Mesh margin

- **Value type**: float, mm. Advanced mode. Default 0.
- **What it does**: Expands the adaptive mesh area beyond the objects' bounding box in X and Y by this distance (then clamped by bed_mesh_min/max).
- **When to change it**: When the first layer near object edges is off because the mesh stops right at the object edge; use 5-10 mm. Raise for skirts or brims you want covered.
- **Tradeoffs and interactions**: Larger margin means a bigger area, more probe points, longer probing. Clamped by bed_mesh_min/max. If the macro also uses Klipper ADAPTIVE=1 with its own margin, the margin is applied twice.
- **Typical values**: 0-10 mm (5 common), independent of nozzle size and material. Klipper: pass ADAPTIVE=0 and ADAPTIVE_MARGIN=0 to BED_MESH_CALIBRATE since Orca already applies it.
- **Gotchas**: The wiki says to set Klipper's own margin to 0 to avoid double margin. Brim/skirt must fit inside margin to be meshed (unverified whether Orca includes them in bounds).
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_adaptive_bed_mesh ; https://www.klipper3d.org/Bed_Mesh.html
