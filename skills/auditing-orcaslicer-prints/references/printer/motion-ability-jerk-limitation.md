# printer > Motion ability > Jerk limitation

Settings type: printer. Settings page: Motion ability > Jerk limitation.

These are the firmware's maximum instantaneous speed changes per axis, plus Marlin 2's junction deviation. OrcaSlicer uses them as caps: per-feature jerk values (process settings) cannot exceed them, and the maximum junction deviation caps the process junction deviation. Values are stored per mode (normal, silent) as a comma list, e.g. `9,9`. Marlin 2 uses either classic jerk (X/Y/Z/E) or junction deviation (J), never both; Klipper uses neither directly.

## `machine_max_jerk_x` - Maximum jerk X

- **Value type**: floats (one per mode: normal, silent), mm/s, min 0.
- **What it does**: Upper limit for X-axis instantaneous speed change (Marlin `M205 X`, classic jerk). Orca clamps process jerk settings to it and may emit it via the machine-limits G-code when the G-code flavor supports it. On Core/Delta machines Marlin applies it per motor, not per nozzle axis.
- **When to change it**: Match the firmware's configured value, or lower it for ringing/corner bulges on a fast printer; raise it only if the printer's firmware really allows more and per-feature jerk is being clamped.
- **Tradeoffs and interactions**: Lower gives smoother corners and less vibration but slower prints; higher is faster with more ringing and possible skipped steps. Ignored by firmware using junction deviation (Marlin 2 with JD > 0) and by Klipper.
- **Typical values**: Marlin classic jerk about 5-10 mm/s for X/Y on 0.4 mm and 0.6 mm nozzles, any material; Klipper has no jerk, use square_corner_velocity (default 5) and keep this at a sane value such as 8-10 (unverified).
- **Gotchas**: With Marlin 2 junction deviation active, this value has no effect. Per-feature jerk of 0 falls back to the printer default.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_jerk_xy, https://marlinfw.org/docs/gcode/M205.html, https://www.klipper3d.org/Kinematics.html

## `machine_max_jerk_y` - Maximum jerk Y

- **Value type**: floats (normal, silent), mm/s, min 0.
- **What it does**: Same as X for the Y axis (Marlin `M205 Y`). On bed-slingers Y moves the heavy bed, so it is often set lower than or equal to X.
- **When to change it**: Same as X; lower it if bed-driven ringing or layer shifts appear on Y direction changes.
- **Tradeoffs and interactions**: Same as X. Cap for the process jerk X/Y setting (the lower of X and Y limits effectively applies).
- **Typical values**: 5-10 mm/s for Marlin classic jerk; irrelevant for Klipper.
- **Gotchas**: Same as X.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_jerk_xy, https://marlinfw.org/docs/gcode/M205.html

## `machine_max_jerk_z` - Maximum jerk Z

- **Value type**: floats (normal, silent), mm/s, min 0.
- **What it does**: Limit for Z-axis instantaneous speed change (Marlin `M205 Z`). Matters for layer changes and Z-hop.
- **When to change it**: Rarely; lower it if Z-hop or layer changes cause banding or lost steps on a leadscrew, or match the firmware.
- **Tradeoffs and interactions**: Z moves are slow, so higher values give little speed gain; too high can stall leadscrew motors or cause Z wobble. No effect with Klipper.
- **Typical values**: 0.2-0.4 mm/s on Marlin printers (the project uses 0.2 normal, 0.4 silent); Klipper n/a.
- **Gotchas**: Setting this far above the typical 0.2-0.4 can cause Z artifacts. Not used by junction deviation (Marlin still uses Z jerk with JD).
- **Sources**: https://marlinfw.org/docs/gcode/M205.html

## `machine_max_jerk_e` - Maximum jerk E

- **Value type**: floats (normal, silent), mm/s, min 0.
- **What it does**: Limit for extruder instantaneous speed change (Marlin `M205 E`). Governs how abruptly filament feed can start/stop, including retractions.
- **When to change it**: Lower if retractions are grinding or skipping on a weak extruder or with TPU; raise slightly if retractions seem sluggish.
- **Tradeoffs and interactions**: Higher gives crisper retraction but risks extruder skipping; interacts with retraction speed and pressure/linear advance.
- **Typical values**: 2.5-5 mm/s on Marlin; TPU on a direct drive can stay at defaults; Klipper n/a (uses pressure advance and max_extrude_only_velocity).
- **Gotchas**: Applies in Marlin even when junction deviation is enabled.
- **Sources**: https://marlinfw.org/docs/gcode/M205.html

## `machine_max_junction_deviation` - Maximum Junction Deviation

- **Value type**: floats (normal, silent), mm, range 0 to 0.3, advanced mode.
- **What it does**: Cap for Marlin 2's junction deviation (`M205 J`), which derives cornering speed from acceleration and corner angle. It only applies when firmware JD > 0. Set to 0 for Marlin 2 printers using classic jerk, which makes Orca use the jerk limits and settings instead; the Orca wiki approximates JD = 0.4 * jerk^2 / accel.
- **When to change it**: Set 0 when firmware runs classic jerk (or Klipper); set about 0.01-0.05 when the firmware uses JD to prevent corner bulging or ringing.
- **Tradeoffs and interactions**: Higher gives faster, more aggressive corners; lower gives smoother corners and slower prints. Toggles whether the process jerk settings or junction deviation are emitted. Interacts with acceleration (lower accel makes JD allow slower corners).
- **Typical values**: Marlin 2 JD 0.01-0.05 (firmware default 0.013 is common, unverified); 0 for classic jerk and Klipper. Project: 0.02 normal, 0 silent.
- **Gotchas**: The label hides the 0 meaning, which is in the description only. Not available on Delta/SCARA/Polar Marlin machines, which require classic jerk. Values above 0.3 are rejected by Marlin.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/speed_settings_jerk_xy, https://marlinfw.org/docs/gcode/M205.html
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: The Prusa MK3S profile has 0.02 although Prusa firmware 3.13 uses classic jerk; the exported G-code had M205 X/Y/Z/E jerk and no J term. Effect of setting 0 not verified.
