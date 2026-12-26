# printer > Motion ability > Speed limitation

Settings type: printer. Settings page: Motion ability > Speed limitation.

These are per-axis maximum speeds (mm/s) for the printer. Per the wiki, they are a safeguard that caps the speed set by the process if it exceeds these values. Each is a list with two entries here (normal mode and silent mode variants). They pair with the acceleration and jerk limitation groups and with "Emit limits to G-code" (ignored for Klipper flavor).

## `machine_max_speed_x` - Maximum speed X

- **Value type**: floats (one per variant: Direct Drive Standard normal / silent), mm/s, min 0. Maximum speed of the X axis. Project's current value: 200,200.
- **What it does**: Upper bound for X-axis speed used as a safeguard; the wiki says it caps process speeds exceeding it. With G-code flavors that support it (not Klipper) it can be emitted to G-code (M203) when "Emit limits to G-code" is on. 0 means no meaningful limit is defined (unverified).
- **When to change it**: Set to the mechanical limit of the printer (what firmware M203 / Klipper max_velocity allows), e.g. after tuning or if you see skipped steps at high speeds.
- **Tradeoffs and interactions**: Too low can clamp speeds and lengthen times and distorts time estimates; too high gives no protection. Works with machine acceleration and jerk limits and with process speed settings.
- **Typical values**: Cartesian bed-slinger: 200-500 (Marlin) ; CoreXY Klipper: 300-500+ ; limited by motors/belts, not the slicer (unverified except as noted by wiki sample values for other profiles).
- **Gotchas**: Issue #7947 comment: a 100 mm/s slice was accepted with a 1 mm/s machine limit, so enforcement is not guaranteed in sliced output; the firmware must enforce real limits. Klipper: SET_VELOCITY_LIMIT emitted by Orca overrides max_velocity/max_accel, but max_z_velocity if set is kept.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/printer_motion_ability , https://github.com/OrcaSlicer/OrcaSlicer/issues/7947

## `machine_max_speed_y` - Maximum speed Y

- **Value type**: floats (one per variant: Direct Drive Standard normal / silent), mm/s, min 0. Maximum speed of the Y axis. Project's current value: 200,200.
- **What it does**: Upper bound for Y-axis speed used as a safeguard; the wiki says it caps process speeds exceeding it. With G-code flavors that support it (not Klipper) it can be emitted to G-code (M203) when "Emit limits to G-code" is on. 0 means no meaningful limit is defined (unverified).
- **When to change it**: Set to the mechanical limit of the printer (what firmware M203 / Klipper max_velocity allows), e.g. after tuning or if you see skipped steps at high speeds.
- **Tradeoffs and interactions**: Too low can clamp speeds and lengthen times and distorts time estimates; too high gives no protection. Works with machine acceleration and jerk limits and with process speed settings.
- **Typical values**: Same as X; bed-slingers are often lower on Y (heavy bed) e.g. 150-250 (unverified except as noted by wiki sample values for other profiles).
- **Gotchas**: Issue #7947 comment: a 100 mm/s slice was accepted with a 1 mm/s machine limit, so enforcement is not guaranteed in sliced output; the firmware must enforce real limits. Klipper: SET_VELOCITY_LIMIT emitted by Orca overrides max_velocity/max_accel, but max_z_velocity if set is kept.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/printer_motion_ability , https://github.com/OrcaSlicer/OrcaSlicer/issues/7947

## `machine_max_speed_z` - Maximum speed Z

- **Value type**: floats (one per variant: Direct Drive Standard normal / silent), mm/s, min 0. Maximum speed of the Z axis. Project's current value: 12,12.
- **What it does**: Upper bound for Z-axis speed used as a safeguard; the wiki says it caps process speeds exceeding it. With G-code flavors that support it (not Klipper) it can be emitted to G-code (M203) when "Emit limits to G-code" is on. 0 means no meaningful limit is defined (unverified).
- **When to change it**: Set to the mechanical limit of the printer (what firmware M203 / Klipper max_velocity allows), e.g. after tuning or if you see skipped steps at high speeds.
- **Tradeoffs and interactions**: Too low can clamp speeds and lengthen times and distorts time estimates; too high gives no protection. Works with machine acceleration and jerk limits and with process speed settings.
- **Typical values**: Leadscrew printers 5-15 mm/s (Ender-class 5-10, Prusa MK3 12); belt/multi-motor Z up to ~20-30 (unverified except as noted by wiki sample values for other profiles).
- **Gotchas**: Z limit matters for Z-hop and layer-change moves: issue #7947 reports Z-hops done at travel speed (200 mm/s) ignoring a 10 mm/s Z limit, causing missed steps; fix by setting max_z_velocity in Klipper firmware. Klipper: SET_VELOCITY_LIMIT emitted by Orca overrides max_velocity/max_accel, but max_z_velocity if set is kept.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/printer_motion_ability , https://github.com/OrcaSlicer/OrcaSlicer/issues/7947

## `machine_max_speed_e` - Maximum speed E

- **Value type**: floats (one per variant: Direct Drive Standard normal / silent), mm/s, min 0. Maximum speed of the E axis. Project's current value: 120,120.
- **What it does**: Upper bound for E-axis speed used as a safeguard; the wiki says it caps process speeds exceeding it. With G-code flavors that support it (not Klipper) it can be emitted to G-code (M203) when "Emit limits to G-code" is on. 0 means no meaningful limit is defined (unverified).
- **When to change it**: Set to the mechanical limit of the printer (what firmware M203 / Klipper max_velocity allows), e.g. after tuning or if you see skipped steps at high speeds.
- **Tradeoffs and interactions**: Too low can clamp speeds and lengthen times and distorts time estimates; too high gives no protection. Works with machine acceleration and jerk limits and with process speed settings.
- **Typical values**: Direct drive 0.4 mm: 50-120 mm/s of filament; Bowden lower. Flow-limited by hotend: 0.4 mm ~15-25 mm3/s is only ~6-10 mm/s of 1.75 mm filament, so E limit is rarely hit (unverified except as noted by wiki sample values for other profiles).
- **Gotchas**: Issue #7947 comment: a 100 mm/s slice was accepted with a 1 mm/s machine limit, so enforcement is not guaranteed in sliced output; the firmware must enforce real limits. Klipper: SET_VELOCITY_LIMIT emitted by Orca overrides max_velocity/max_accel, but max_z_velocity if set is kept.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/printer_motion_ability , https://github.com/OrcaSlicer/OrcaSlicer/issues/7947

