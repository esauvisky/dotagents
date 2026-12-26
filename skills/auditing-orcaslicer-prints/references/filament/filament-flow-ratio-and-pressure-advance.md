# filament > Filament > Flow ratio and Pressure Advance

Settings type: filament. Settings page: Filament > Flow ratio and Pressure Advance.

This group scales how much plastic is extruded (flow ratio, pellet flow coefficient) and how the extruder compensates for nozzle pressure lag during speed changes (pressure advance, PA). Static PA is a single value; adaptive PA replaces it with a model of PA versus volumetric flow and acceleration, with extra options for overhangs and bridges. Flow ratio and PA are calibrated in order: PA first, then flow ratio, per the Orca calibration guide.

## `pellet_flow_coefficient` - Pellet flow coefficient

- **Value type**: floats (per-filament list), min 0.0, no unit shown; simple mode.
- **What it does**: Empirically derived coefficient for pellet (granule) extruder printers. Internally converted to an equivalent filament diameter: filament_diameter = sqrt(4 * coefficient / PI). All other volume calculations are unchanged. The default 0.4157 corresponds to a diameter of about 0.73 mm (unverified, computed from the formula).
- **When to change it**: Only on pellet-fed printers, when the extruded volume per E-mm is off and you calibrate it by measuring real output. Irrelevant for normal filament printers.
- **Tradeoffs and interactions**: Acts like changing the filament diameter, so it scales all E values; use flow ratio for fine tuning afterwards. Not meaningful when the printer is not a pellet printer.
- **Typical values**: Printer/material specific; no general guidance (unverified).
- **Gotchas**: Not described on the wiki flow ratio page; no community pitfalls found.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/material_flow_ratio_and_pressure_advance (page does not mention this key; description comes from the metadata) (unverified)

## `filament_flow_ratio` - Flow ratio

- **Value type**: floats (per-filament), min 0.0, max 2.0; advanced mode. Recommended 0.95 to 1.05.
- **What it does**: Scales all extrusion for this filament proportionally in G-code, compensating for volume change between molten and solid states and for slicer/extruder error. The final per-object ratio is the object flow ratio multiplied by this value.
- **When to change it**: Top surfaces look pitted/gappy (too low) or ridged/overfilled with rough, blobby surfaces (too high); after switching to a new filament brand or colour; after an extruder (e-steps/rotation_distance) change.
- **Tradeoffs and interactions**: Higher flow gives stronger parts and fills gaps, but causes over-extrusion, bulging and dimensional growth. Calibrate after PA. Orca's flow calibration (pass 1/pass 2) yields: new = old * (100 + modifier) / 100. Save the filament profile after each pass. On Bambu printers, leave the "Flow calibration" option unchecked in the calibration dialog.
- **Typical values**: Usually 0.95 to 1.0 for PLA, PETG about 0.93 to 0.98, ABS/ASA about 0.95 to 1.0, TPU 0.95 to 1.05; same for 0.4 and 0.6 nozzles, and Klipper vs Marlin (typical values from general knowledge, unverified).
- **Gotchas**: Wiki examples start from 0.98. Do not mix the legacy multiplicative formula with the newer additive (YOLO) method. Dimensional errors are not fixed by flow; use it only for surface quality.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/flow_ratio_calib ; https://github.com/OrcaSlicer/OrcaSlicer/wiki/material_flow_ratio_and_pressure_advance
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: The Prusa MK3S machine start G-code sends 'M221 S95' (95% flow for layers of 0.075 mm and up), which multiplies with this ratio: 0.98 gave about 93% net (M221 S95 verified in the G-code). Prusa's own profiles pair M221 S95 with a ratio of 1.0. Check the start G-code before lowering the ratio.

## `enable_pressure_advance` - Enable pressure advance

- **Value type**: bools (per-filament); simple mode.
- **What it does**: When on, Orca emits the filament's PA value into G-code (M900 K for Marlin, SET_PRESSURE_ADVANCE for Klipper, depending on printer flavor), overriding any auto-calibrated or printer-start value. When off, the firmware/start G-code PA stays in effect.
- **When to change it**: Turn on when you calibrated PA per filament and want it applied from the profile. Leave off when your firmware or start G-code already sets PA and you don't want Orca to override it (e.g. Bambu auto calibration).
- **Tradeoffs and interactions**: Enabling overwrites auto calibration results. `pressure_advance` and the adaptive keys only take effect when this is on (adaptive depends on it, per metadata inference).
- **Typical values**: On for Klipper users with calibrated PA; Marlin needs Linear Advance compiled in and enabled.
- **Gotchas**: Marlin: Linear Advance may be disabled by default in firmware. Bambu printers: leave Flow calibration unchecked in calibration dialogs.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/material_flow_ratio_and_pressure_advance ; https://github.com/OrcaSlicer/OrcaSlicer/wiki/pressure_advance_calib
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: Orca writes 'M900 K<value>; Override pressure advance value' only once, at print start (verified). See pressure_advance for how the filament start G-code can override it.

## `pressure_advance` - Pressure advance

- **Value type**: floats (per-filament), max 2.0; advanced mode. Klipper "pressure advance" = Marlin "linear advance K factor".
- **What it does**: Sets the PA/K value emitted when enable_pressure_advance is on. Compensates for filament compression in the nozzle: pushes extra on acceleration and retracts on deceleration to cut corner bulges, and gaps at line starts.
- **When to change it**: Bulging corners or blobs at line ends (too low), or gaps/thin starts after corners and cracked/underfilled corners (too high). Re-calibrate per filament and nozzle/hotend.
- **Tradeoffs and interactions**: Too high causes under-extrusion at starts of lines; too low leaves bulges. It is the fallback and tool-change value when adaptive PA is on. Calibrate before flow ratio. Use the Orca tower, pattern or line methods (direct drive vs bowden variants).
- **Typical values**: Klipper direct drive about 0.02 to 0.06 (PLA ~0.03 to 0.05, PETG ~0.04 to 0.08, ABS/ASA ~0.03 to 0.05, TPU ~0.1 to 0.5 or often off); bowden 0.3 to 1.0+; Marlin K 0.02 to 0.1 direct drive (general knowledge, unverified). Nozzle size changes it modestly; 0.6 often slightly different, so recalibrate.
- **Gotchas**: Pattern method depends on a good first layer (use bed mesh). Belt printers support only the tower method. Wiki's only example value is 0.016.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/pressure_advance_calib ; https://github.com/OrcaSlicer/OrcaSlicer/wiki/material_flow_ratio_and_pressure_advance
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: Orca's 'M900 K<value>' override comes only at print start. The Generic PLA @Prusa filament start G-code also has a linear advance 1.0 line ('M900 K18' for 0.6 nozzles); after a tool change that G-code runs again without Orca's override, so K18 was the last value sent (verified in the exported G-code; the Preview's pressure advance range showed 0 to 18). Whether Prusa firmware 3.13 accepts K18 was not verified. Grep '^M900' in the exported G-code.

## `adaptive_pressure_advance` - Enable adaptive pressure advance (beta)

- **Value type**: bools (per-filament); advanced mode; beta.
- **What it does**: Uses the measured model (`adaptive_pressure_advance_model`) to pick PA per feature from current volumetric flow and acceleration, overriding the static `pressure_advance`. The static value is still used as fallback and at tool changes.
- **When to change it**: High-speed printers with a wide flow/acceleration range, where one PA compromise gives bulges on slow features or gaps on fast ones.
- **Tradeoffs and interactions**: Better corners across speeds, but requires a good calibration (12+ test points typical) and keeps emitting PA changes. Needs enable_pressure_advance on and a reasonable static `pressure_advance` fallback. Mainly tested on Klipper; Marlin and Bambu untested. Klipper older than 2024-07-11 may produce artifacts (fixed in stable 0.13.0 or later dev builds; host Python update only).
- **Typical values**: Off by default. On Klipper fast printers: on after calibration. Marlin: off, because each M900 K change flushes the move queue causing hesitations.
- **Gotchas**: Marlin hesitation and uneven walls; old Klipper artifacts; do not calibrate at accelerations beyond input-shaper limits.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/adaptive_pressure_advance_calib

## `adaptive_pressure_advance_model` - Adaptive pressure advance measurements (beta)

- **Value type**: strings (multi-line text); advanced mode; beta. One line per measurement: `PA,flow_mm3_per_s,acceleration`. Metadata example: `0.04,3.96,3000`. The project value `0,0,0` lines is an unfilled placeholder.
- **What it does**: Data points from which Orca fits the PA model. If you did not vary flow or acceleration, keep that value constant across lines and the model ignores that dimension. At least three points are needed per varied dimension.
- **When to change it**: After running the adaptive PA calibration for your filament; fill and save the filament profile.
- **Tradeoffs and interactions**: Only used when adaptive_pressure_advance is on. PA should decrease as flow rises; if not, check the extruder. Wiki example grid: accelerations 1k, 2k, 4k times speeds 50, 100, 150, 200 mm/s (12 tests), PA step about 0.001.
- **Typical values**: Printer/filament specific. Example from tooltip: 0.04,3.96,3000 / 0.033,3.96,10000 / 0.029,7.91,3000 / 0.026,7.91,10000.
- **Gotchas**: Keep acceleration at or below the input shaper recommendation (shaper smoothing looks like PA error). Short segments at high speed/low acceleration may never reach target flow. In 2.2.0 and older the test speed/accel/jerk fields must match across boxes. Placeholder zeros mean not calibrated.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/adaptive_pressure_advance_calib

## `adaptive_pressure_advance_overhangs` - Enable adaptive pressure advance within features (beta)

- **Value type**: bools (per-filament); advanced mode; experimental.
- **What it does**: Applies adaptive PA whenever flow changes within a feature (line width changes in corners, overhangs), not just per feature.
- **When to change it**: Only after the core adaptive PA is well calibrated and you see PA artifacts around overhangs.
- **Tradeoffs and interactions**: Requires adaptive_pressure_advance. Inaccurate profile causes uniformity issues on external surfaces before and after overhangs. Not compatible with Prusa printers, which pause to process PA changes, causing delays and defects (per tooltip).
- **Typical values**: Off by default; enable only on calibrated Klipper machines.
- **Gotchas**: Start with it off. Do not use on Prusa firmware.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/adaptive_pressure_advance_calib ; https://github.com/OrcaSlicer/OrcaSlicer/wiki/material_flow_ratio_and_pressure_advance

## `adaptive_pressure_advance_bridges` - Static pressure advance for bridges

- **Value type**: floats (per-filament), max 2.0; advanced mode. 0 means use the same PA as equivalent walls (adaptive if enabled).
- **What it does**: Fixed PA value applied while printing bridges, replacing the normal/adaptive value.
- **When to change it**: Slight under-extrusion right after a bridge, caused by pressure drop while printing in air.
- **Tradeoffs and interactions**: Lower value counters the pressure drop. Wiki suggests about half the normal PA as a starting point. Applies with static or adaptive PA.
- **Typical values**: 0 (off) by default; about 0.5 x pressure_advance when used.
- **Gotchas**: Value is absolute, not a multiplier; re-derive it after changing the base PA.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/adaptive_pressure_advance_calib ; https://github.com/OrcaSlicer/OrcaSlicer/wiki/material_flow_ratio_and_pressure_advance
