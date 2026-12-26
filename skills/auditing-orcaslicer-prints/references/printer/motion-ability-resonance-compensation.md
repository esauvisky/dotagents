# printer > Motion ability > Resonance Compensation

Settings type: printer. Settings page: Motion ability > Resonance Compensation.

This group offers two independent ways to fight ringing (ghosting). Resonance avoidance is slicer-side: it rewrites outer-wall speeds so they skip the printer's resonant speed band. Input shaping is firmware-side: OrcaSlicer can emit the shaper type, frequencies and damping to the firmware at print start, overriding what the firmware has stored. Use one approach at a time; with proper input shaping, avoidance is normally unnecessary.

## `resonance_avoidance` - Resonance avoidance

- **Value type**: bool (advanced mode). Off/on.
- **What it does**: Slows the outer wall to avoid the printer's resonance speed zone. Per the wiki, speeds between min and max are pushed to the min (lower half of the range) or to the max (upper half); speeds above max are unchanged. Walls limited by the filament max volumetric speed drop to min instead, so they never exceed that limit. Only wall speed changes; overhang speeds are not kept within the range, and walls adjusted this way are not sped up by "Allow overhang speeds above wall speed".
- **When to change it**: Enable if you see ringing on outer walls at certain speeds and the printer has no input shaping (e.g. no accelerometer or firmware support). Calibrate the band with the VFA calibration. Turn it off when running ringing tests (per the description).
- **Tradeoffs and interactions**: Removes ringing at the cost of some walls running slower or faster than the profile's outer wall speed. Interacts with min/max speed below, outer wall speed, and max volumetric speed. Redundant when input shaping is tuned.
- **Typical values**: Off by default in most profiles (this project: 0). Same across nozzles, materials and firmware; the speed band is machine-specific.
- **Gotchas**: Must be off while calibrating ringing/input shaping. Does not affect overhangs.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/motion%20ability/printer_motion_ability

## `min_resonance_avoidance_speed` - Min

- **Value type**: float, mm/s, min 0 (advanced mode).
- **What it does**: Lower bound of the resonance speed band that avoidance steers around. Speeds in the lower half of [min, max] are set to this value.
- **When to change it**: Set to the speed where VFA/ringing begins on your machine. Only matters when `resonance_avoidance` is on.
- **Tradeoffs and interactions**: Higher min means more walls slowed down. Pairs with `max_resonance_avoidance_speed`; keep min < max.
- **Typical values**: Project value 70. Bambu-style profiles use roughly 70 min; machine-specific (unverified).
- **Gotchas**: Ignored when avoidance is disabled.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/motion%20ability/printer_motion_ability

## `max_resonance_avoidance_speed` - Max

- **Value type**: float, mm/s, min 0 (advanced mode).
- **What it does**: Upper bound of the avoided band. Speeds in the upper half of [min, max] are raised to this value; speeds above it are untouched.
- **When to change it**: Set to the speed above which ringing/VFA fades on your machine. Only matters when `resonance_avoidance` is on.
- **Tradeoffs and interactions**: Raising it can push walls to speeds the printer or filament volumetric limit cannot sustain (the volumetric limit then forces min instead). Pairs with the min value.
- **Typical values**: Project value 120. Machine-specific (unverified).
- **Gotchas**: Ignored when avoidance is disabled.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/motion%20ability/printer_motion_ability

## `input_shaping_emit` - Emit input shaping

- **Value type**: bool (expert mode). Off/on.
- **What it does**: When on, OrcaSlicer writes input shaping commands (type, frequency, damping) into the G-code, overriding firmware settings. When off, firmware settings are used and the other input_shaping_* values are not emitted.
- **When to change it**: Enable when you want the profile to carry the shaper values (Marlin M593, RepRap M593) instead of relying on firmware EEPROM, or want per-printer-profile values. The wiki says to enter the results under Printer settings > Motion ability > Resonance Compensation for Marlin and RepRap, and to use SET_INPUT_SHAPER in start G-code for Klipper.
- **Tradeoffs and interactions**: Makes the profile the source of truth, but you must keep it consistent with the firmware. Depends on the type/freq/damp keys below. Wiki advises saving values in both firmware and the profile.
- **Typical values**: Off unless calibrated. Klipper users usually keep it off and use printer.cfg [input_shaper] or SET_INPUT_SHAPER in start G-code (unverified for how Orca emits on Klipper; the wiki points to start G-code).
- **Gotchas**: Emitted commands depend on firmware support; the wiki notes support varies by firmware and version. A fork report (EdgeSlicer PR #500, not official) says Klipper SET_INPUT_SHAPER persists until restart after calibration prints.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/motion%20ability/printer_motion_ability, https://www.orcaslicer.com/wiki/calibration/input_shaping_calib, https://github.com/aceRage/EdgeSlicer/pull/500 (search result only, not opened)

## `input_shaping_type` - Input shaper type

- **Value type**: enum (expert mode): Default, MZV, ZV, ZVD, ZVDD, ZVDDD, EI, EI2, 2HUMP_EI, EI3, 3HUMP_EI, DAA, Disable.
- **What it does**: Chooses the shaper algorithm. Default uses the firmware default (Klipper: MZV; Marlin: ZV; RepRap: MZV from 3.4, DAA before). Disable turns input shaping off in the firmware.
- **When to change it**: After calibration, if your accelerometer/ringing test favors a different shaper. Wiki recommends MZV, EI (especially for delta printers) or ZV as simple, effective choices.
- **Tradeoffs and interactions**: More aggressive shapers (ZVD, EI2, 3HUMP_EI...) cancel more resonance error but add smoothing and lose corner sharpness/ allow lower max acceleration (general Klipper knowledge, unverified here). Support varies by firmware and version.
- **Typical values**: MZV for Klipper; ZV on Marlin; EI for deltas. Same across nozzle sizes and materials.
- **Gotchas**: "Default" is not a fixed shaper; it depends on firmware. "Disable" actively turns shaping off, different from leaving emit off. Only effective if `input_shaping_emit` is on.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/motion%20ability/printer_motion_ability, https://www.orcaslicer.com/wiki/calibration/input_shaping_calib

## `input_shaping_freq_x` - X (frequency)

- **Value type**: float, Hz, 0 to 1000 (expert mode).
- **What it does**: Resonant frequency for the X axis shaper. 0 uses the firmware frequency. To disable shaping use type Disable. RepRap Firmware takes one frequency for both axes (X and Y equal).
- **When to change it**: Set to the measured X resonance from an accelerometer or the Orca Input Shaping calibration (ringing tower; default scan range 15-110 Hz).
- **Tradeoffs and interactions**: Wrong frequency worsens ringing. Needs `input_shaping_emit` on and a type other than Default/Disable to be meaningful. Recalibrate yearly or after belt/motor/frame changes.
- **Typical values**: Commonly 30-80 Hz on cartesian/bedslingers; machine-specific. Marlin saves with M593 X F.. D.. then M500; RepRap 3.3+ M593 P F S.
- **Gotchas**: 0 means "firmware value", not "no shaping". On RepRap only one frequency is used.
- **Sources**: https://www.orcaslicer.com/wiki/calibration/input_shaping_calib, https://www.orcaslicer.com/wiki/printer_settings/motion%20ability/printer_motion_ability

## `input_shaping_freq_y` - Y (frequency)

- **Value type**: float, Hz, 0 to 1000 (expert mode).
- **What it does**: Resonant frequency for the Y axis shaper. 0 uses the firmware frequency. Disable via type Disable.
- **When to change it**: Same as X, with the measured Y resonance. Bed-slinger Y (heavy bed) is typically lower than X.
- **Tradeoffs and interactions**: As X. On RepRap the X value is used for both.
- **Typical values**: Machine-specific; often lower than X on bedslingers (unverified).
- **Gotchas**: 0 means firmware value.
- **Sources**: https://www.orcaslicer.com/wiki/calibration/input_shaping_calib

## `input_shaping_damp_x` - X (damping)

- **Value type**: float, unitless, 0 to 1 (expert mode).
- **What it does**: Damping ratio for the X shaper. 0 uses the firmware damping ratio. RepRap: X and Y equal.
- **When to change it**: Tune with the Orca damping test after setting frequencies. Wiki suggests 0.1 to 0.2 as a start.
- **Tradeoffs and interactions**: Needs emit on. Klipper default damping ratio is 0.1 (general knowledge, unverified here).
- **Typical values**: 0.1-0.2; project value 0.1.
- **Gotchas**: Value is ignored for the firmware while emit is off.
- **Sources**: https://www.orcaslicer.com/wiki/calibration/input_shaping_calib, https://www.orcaslicer.com/wiki/printer_settings/motion%20ability/printer_motion_ability

## `input_shaping_damp_y` - Y (damping)

- **Value type**: float, unitless, 0 to 1 (expert mode).
- **What it does**: Damping ratio for the Y shaper. 0 uses the firmware damping ratio.
- **When to change it**: As X, with the Y result of the damping test.
- **Tradeoffs and interactions**: As X; RepRap uses X value for both axes.
- **Typical values**: 0.1-0.2; project value 0.1.
- **Gotchas**: 0 means firmware default, not "no damping".
- **Sources**: https://www.orcaslicer.com/wiki/calibration/input_shaping_calib
