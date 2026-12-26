# process > Speed > Small groups (Travel speed, Speed definition, Junction Deviation)

Settings type: process. Settings page: Speed > Travel speed / Speed definition / Junction Deviation.

These three settings control non-extruding move speed, how per-feature speeds are expressed (linear mm/s vs. volumetric mm³/s), and the Marlin cornering behaviour. Travel speed and junction deviation affect only motion, while volumetric speeds changes how every extrusion speed is computed and still respects the filament's max volumetric speed.

## `travel_speed` - Travel

- **Value type**: floats, mm/s, minimum 1, advanced mode.
- **What it does**: Speed of moves where the nozzle is not extruding. Firmware acceleration and the printer's max speed limits still cap the achieved speed.
- **When to change it**: Raise it to cut print time on parts with many travel moves; lower it if you see missed steps, ringing, loud belts, or the toolhead shaking the bed/part off on tall thin objects.
- **Tradeoffs and interactions**: Faster travel reduces oozing/stringing time exposure but increases vibration risk. Effective travel speed is bounded by travel acceleration and by the machine limits (max speed X/Y in Printer settings, Klipper max_velocity).
- **Typical values**: 150-250 mm/s for Marlin and Klipper cartesian printers; CoreXY machines often 300+ (Bambu defaults ~500 mm/s); bedslingers 100-150 mm/s. Nozzle size has little effect. Material has little effect, though TPU/stringy PETG sometimes benefit from faster travel (unverified).
- **Gotchas**: The wiki gives no numeric recommendation, only a warning that too high causes missed steps or ringing. The "value" in a project is not a default.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_travel

## `enable_volumetric_speeds` - Volumetric speeds

- **Value type**: bool (0/1), advanced mode.
- **What it does**: When on, feature speeds are specified as volumetric flow (mm³/s) instead of linear speed (mm/s). Each line is printed at flow divided by its cross-section, so lines with different width or height extrude the same flow. A volumetric speed given as a percentage is a percentage of the filament "Max volumetric speed", which still caps everything; "Max external volumetric speed" caps visible features. Small perimeter, overhang, ironing and travel speeds keep their own settings applied on top. Calibration prints ignore this option.
- **When to change it**: Enable when you vary layer height or line width a lot (e.g. 0.6 mm nozzle with variable layers, adaptive layer heights) and want consistent flow and surface quality instead of tuning mm/s per layer height.
- **Tradeoffs and interactions**: Makes speed tuning independent of line geometry, but all per-feature speed fields change meaning (mm³/s), so existing mm/s profiles need re-entering. Depends on correct filament max volumetric speed (from the flow-rate calibration). Related: filament_max_volumetric_speed, filament_max_external_volumetric_speed.
- **Typical values**: Off (0) for most presets. If on, filament flow limits are typically PLA 15-25 mm³/s, PETG 10-15, ASA/ABS 12-18, TPU 3-8 on a 0.4 mm standard hotend; 0.6 mm nozzle with high-flow hotend can be higher. Firmware does not matter (slicer-side). (limits unverified)
- **Gotchas**: Newer option; wiki pages fetched did not document it, so behaviour comes from the metadata description. (unverified)
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_volumetric_speed_limitation

## `default_junction_deviation` - Junction Deviation

- **Value type**: floats, mm, range 0 to 0.3, advanced mode.
- **What it does**: Marlin 2 junction deviation (the replacement for classic XY jerk), emitted as M205 J. Controls how fast the toolhead may take a corner without slowing to a stop; larger values allow faster corners but more ringing/vibration. 0 means disabled: the classic jerk is used instead (OrcaSlicer only uses JD in the cornering test when this is above 0). Marlin 2 itself only accepts 0.01-0.3.
- **When to change it**: When corners look rounded/bulged (too high) or the printer is slow and stuttery on curves (too low), on Marlin firmware with JD enabled. Calibrate using the Cornering test.
- **Tradeoffs and interactions**: Higher = faster, less blobbing from acceleration at corners, but more ringing and potential layer shifts. Interacts with acceleration. Marlin only: Marlin needs CLASSIC_JERK disabled for JD to apply. Klipper ignores it (uses square_corner_velocity, e.g. 5 mm/s). Duet uses M566.
- **Typical values**: Marlin common 0.008-0.02 (wiki example M205 J0.012); 0 to disable. Same across nozzles and materials. Klipper: leave 0.
- **Gotchas**: OrcaSlicer cannot read what the firmware applies; above firmware limits higher values have no effect. Test calibration values can linger in firmware (restore with M500/M503 checks). Leave at 0 on Klipper.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/cornering_calib
