# printer > Basic information > Machine frame transforms

Settings type: printer. Settings page: Basic information > Machine frame transforms.

These settings only matter for belt (conveyor) printers, where the gantry is tilted relative to the belt. After slicing, the G-code remap reassigns slicer axes to machine axes, then the machine-frame tilt applies a shear and scale so vertical walls print vertically. The remap rows need Developer mode and belt printing enabled; the tilt rows are Expert mode. On a normal Cartesian printer leave everything at the defaults shown in the metadata (+X, +Y, +Z, decouple off).

## `gcode_remap_x` - G-code remap X

- **Value type**: enum. Allowed: `pos_x` (+X), `pos_y` (+Y), `pos_z` (+Z), `neg_x` (-X), `neg_y` (-Y), `neg_z` (-Z), `rev_x` (Rev X), `rev_y` (Rev Y), `rev_z` (Rev Z). Developer mode.
- **What it does**: Chooses which slicing axis feeds machine X in the exported G-code, applied after slicing. `pos_*` copies the value v, `neg_*` writes -v, `rev_*` writes max - v (mirrored within the build volume; max is the printable X or Y extent, or the printable height for Z). Custom G-code (start/end/layer change) is not remapped.
- **When to change it**: Only when setting up a belt printer whose machine axes differ from the slicer frame, e.g. a custom profile based on Generic Belt Printer.
- **Tradeoffs and interactions**: Each input axis must be used exactly once across X/Y/Z; OrcaSlicer does not validate this, so duplicates flatten or discard an axis. With a remap active every move includes X, Y and Z, and G2/G3 arcs are only written when X and Y remain +X and +Y (arc fitting is disabled on belt printers). The machine-frame tilt is applied after the remap.
- **Typical values**: Cartesian printers (any nozzle, any material, Marlin or Klipper): `pos_x`. Shipped belt profiles: `rev_x`.
- **Gotchas**: Remap persists in the profile even when the rows are hidden. Verify with "Show raw G-code (belt only)" (key `B`) and watch the first print. Write start/end G-code in machine coordinates.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_machine_frame_transforms, https://www.orcaslicer.com/wiki/guides/belt_printing, https://github.com/OrcaSlicer/OrcaSlicer/pull/16236

## `gcode_remap_y` - G-code remap Y

- **Value type**: enum, same nine values as `gcode_remap_x` (`pos_x`..`rev_z`). Developer mode.
- **What it does**: Chooses which slicing axis becomes machine Y. Same pos/neg/rev semantics (v, -v, max - v). Applied after slicing.
- **When to change it**: Belt printer setup only. Shipped belt profiles use `pos_z`, so height above the belt becomes the gantry axis (Y).
- **Tradeoffs and interactions**: Same uniqueness requirement as X. Combined with the tilt: machine Y is then divided by sin(angle) by the machine-frame tilt.
- **Typical values**: Cartesian printers: `pos_y`. Belt profiles: `pos_z`.
- **Gotchas**: No validation of duplicate axes. Custom G-code is not remapped.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_machine_frame_transforms, https://www.orcaslicer.com/wiki/guides/belt_printing

## `gcode_remap_z` - G-code remap Z

- **Value type**: enum, same nine values as `gcode_remap_x`. Developer mode.
- **What it does**: Chooses which slicing axis becomes machine Z. Shipped belt profiles map position along the belt to Z (`pos_y`).
- **When to change it**: Belt printer setup only.
- **Tradeoffs and interactions**: Same uniqueness requirement. The tilt step then adds a shear (Z + Y*cot(angle)) to machine Z.
- **Typical values**: Cartesian printers: `pos_z`. Belt profiles: `pos_y`.
- **Gotchas**: Example from the wiki: with X=Rev X, Y=+Z, Z=+Y on a 350 mm belt, (x=20,y=100,z=5) becomes X=330, Y=5, Z=100 before tilt. Printable height limits height above the belt, not length along it.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_machine_frame_transforms, https://www.orcaslicer.com/wiki/guides/belt_printing

## `belt_frame_tilt_decouple` - Decouple machine-frame tilt

- **Value type**: bool (0/1). Expert mode.
- **What it does**: When off, the machine-frame transform derives from the belt tilt angle, so a single angle drives both pre-slice rotation and G-code shear/scale. When on, `belt_frame_tilt_angle` is used for the G-code stage instead.
- **When to change it**: Only when the physical gantry tilt differs from the slicing rotation angle (e.g. slicing at 30 degrees on a 45 degree machine).
- **Tradeoffs and interactions**: Slicing at an angle different from the gantry's changes nozzle and hotend clearance over printed layers; check clearance. Reveals the `belt_frame_tilt_angle` row.
- **Typical values**: Off (0) for essentially all machines, any nozzle/material/firmware.
- **Gotchas**: Irrelevant on non-belt printers (tilt axis None or Z applies no correction).
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_machine_frame_transforms, https://github.com/OrcaSlicer/OrcaSlicer/pull/16236

## `belt_frame_tilt_angle` - Machine-frame tilt angle

- **Value type**: float, degrees, range -89.9 to 89.9. Expert mode.
- **What it does**: Angle used to compute the G-code shear (cot) and scale (1/|sin|). Only read when `belt_frame_tilt_decouple` is on; otherwise the belt tilt angle is used. At 45 degrees, Y becomes Y*1.414 and Z becomes Z + Y; at 90 the gantry is perpendicular and coordinates are unchanged.
- **When to change it**: Only with decoupling enabled, to match the real gantry tilt.
- **Tradeoffs and interactions**: Wrong values skew parts (walls lean, dimensions along the gantry stretch). Ignored while decouple is off.
- **Typical values**: 45 is common for belt machines (the metadata value here is 45, not a default); no nozzle/material/firmware dependence.
- **Gotchas**: Value is stored but inert unless decoupled. The Klipper-side belt macro may receive the slice angle separately (e.g. BabyBelt Pro passes `ANGLE=[belt_slice_rotation_angle]`).
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_machine_frame_transforms, https://www.orcaslicer.com/wiki/guides/belt_printing
