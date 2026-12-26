# process > Speed > Advanced

Settings type: process. Settings page: Speed > Advanced.

This group controls extrusion rate smoothing (ERS, called Pressure Equalizer in PrusaSlicer). It limits how fast volumetric flow may change when speed, width or layer height change abruptly, for example at overhang slowdowns. The main switch is the slope value; the segment length sets the smoothing resolution, and the external-only flag restricts smoothing to visible features. The segment length and external-only options only matter when the slope is above 0.

## `max_volumetric_extrusion_rate_slope` - Extrusion rate smoothing

- **Value type**: float, mm³/s², min 0 (no max in metadata), advanced mode. 0 disables the feature.
- **What it does**: Caps the rate of change of volumetric flow. Where the slicer requests a sharp speed or flow change, the line is split into short segments whose speeds ramp gradually before and after the transition. Any value above 0 disables arc fitting (Orca note). Only slicer-requested changes are smoothed, not firmware corner slowdowns.
- **When to change it**: Bulging or blobs where speed drops sharply (overhang walls, bridge to wall transitions), or a slow Bowden or non-pressure-advance printer showing flow lag after speed changes.
- **Tradeoffs and interactions**: Smooths flow and helps pressure advance, but lowers speed on transitions (too low a value slows the print and gives little benefit) and slightly deviates from requested extrusion. Forces arc fitting off, so G-code is larger. Interacts with acceleration, line width and layer height: the useful maximum scales with them, and above the maximum it has no effect.
- **Typical values**: Fast direct-drive (Bambu, Voron) usually 0, or 300-350 if overhang slowdowns are aggressive. Slow printers without PA: 10-15 direct drive, 5-10 Bowden. Wiki table for 0.42 line / 0.16 layer: 0.5k accel max about 30, 1k about 60, 2k about 121, 4k about 242; start at 60-80% of max. Add about 25% for 0.2 layers; a 0.6 nozzle with wider lines and taller layers needs proportionally higher values (unverified scaling). TPU: lag-prone, favors low values (wiki: soft materials lag). Klipper: lower PA smooth time (about 0.02) before tuning.
- **Gotchas**: Disables arc fitting. Does not smooth firmware-side slowdowns. Tune by test prints: reduce 10% if bulging remains, increase 10% if clean.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_advanced

## `max_volumetric_extrusion_rate_slope_segment_length` - Smoothing segment length

- **Value type**: float, mm, range 0.5-5, default 3.
- **What it does**: Length of the segments the smoothed lines are split into. Shorter segments give finer ramps.
- **When to change it**: Lower (about 1) for smoother transitions on Klipper or Bambu printers that cope; raise toward 5 if the printer stutters, stalls or reports "Timer too close".
- **Tradeoffs and interactions**: Smaller values mean much larger G-code, more MCU commands and a slower UI. Only has effect when the slope is above 0.
- **Typical values**: 3 for most setups; 1 on capable Klipper/Bambu; 3-5 on weak MCUs. Nozzle size and material do not matter much.
- **Gotchas**: Too low a value causes stutter and MCU timer errors.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_advanced

## `extrusion_rate_smoothing_external_perimeter_only` - Apply only on external features

- **Value type**: bool, default off (0).
- **What it does**: Restricts smoothing to outer walls and overhangs, leaving inner features and infill at normal flow and speed.
- **When to change it**: Enable when ERS is on but you want to avoid slowing hidden features, while still fixing visible overhang artifacts.
- **Tradeoffs and interactions**: Faster prints and smaller G-code than smoothing everything, but hidden features get no smoothing. Shown only when the slope is above 0.
- **Typical values**: Off by default. Enabling is sensible whenever the slope is non-zero and only exterior quality matters; same across nozzles, materials and firmware.
- **Gotchas**: Has no effect when the slope is 0.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_advanced
