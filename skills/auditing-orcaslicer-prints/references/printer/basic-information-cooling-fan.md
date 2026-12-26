# printer > Basic information > Cooling Fan

Settings type: printer. Settings page: Basic information > Cooling Fan.

This group tunes how the part-cooling fan is commanded at the hardware level: a full-power burst to get the fan spinning, a floor under which non-zero commands are raised, and whether the early-start delay (fan speed-up time) applies only to overhangs. They are printer-level (not per-filament) because they compensate for the fan hardware and firmware. All are advanced-mode options.

## `fan_kickstart` - Fan kick-start time

- **Value type**: float, seconds, min 0. 0 disables.
- **What it does**: Before reducing to the target speed, the slicer emits a max-speed fan command held for this many seconds, so a fan that cannot start at low PWM spins up, or reaches speed faster. 0 = off.
- **When to change it**: Fan stalls or does not spin when asked for low speeds (e.g. 20-30%) from standstill, or cooling ramps too slowly.
- **Tradeoffs and interactions**: Brief noise and airflow burst at each start; can disturb a first layer if used there. Interacts with `part_cooling_fan_min_pwm` (both solve start-up) and with Klipper's own `kick_start_time` in `[fan]`, which does a similar thing firmware-side; use one mechanism, not both (unverified).
- **Typical values**: 0 for fans that start fine; about 0.1-0.5 s for stiff fans (unverified). Same for all nozzle sizes and materials; Klipper users can rely on firmware kick_start_time instead.
- **Gotchas**: Only affects fan starts/raises from the slicer's commands; none else known.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_cooling_fan

## `part_cooling_fan_min_pwm` - Minimum non-zero part cooling fan speed

- **Value type**: int, %, 0-100. 0 disables.
- **What it does**: Any non-zero part-cooling fan command is raised to at least this percentage. A command of 0 stays exactly 0. The clamp is applied after all other fan calculations (first-layer ramp, layer-time interpolation, overhang/bridge/support-interface/ironing overrides), so scaling operates within [this value, 100%].
- **When to change it**: Fan hums or does not spin at low commanded speeds, or the firmware silently drops low values.
- **Tradeoffs and interactions**: Low-speed cooling (e.g. 10% for PLA gentle cooling) is no longer possible below the floor. Should match the firmware threshold: Klipper `off_below: 0.10` pairs with 10% here, so the slicer never emits a value the firmware would drop.
- **Typical values**: 0 default; 10-30% depending on fan (fan-specific, unverified). Match Klipper `off_below`; Marlin/Prusa firmware has no equivalent, so measure the fan's real spin-up threshold.
- **Gotchas**: Newer option, present in recent builds/nightlies after 2.3.2; absent in older versions.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_cooling_fan

## `fan_speedup_overhangs` - Only overhangs

- **Value type**: bool. Checked or unchecked.
- **What it does**: Restricts the fan speed-up time (`fan_speedup_time`, which starts the fan early by N seconds) to cooling for overhangs only. Without it, the early start applies to all fan changes. Has no effect when `fan_speedup_time` is 0.
- **When to change it**: Keep on if you want early fan start only where overhang cooling needs it; turn off if the fan lag affects all cooling changes (e.g. slow-spooling fans).
- **Tradeoffs and interactions**: Depends on `fan_speedup_time`. Only G0/G1 moves count toward timing; arc fitting is unsupported and custom G-code acts as a barrier for fan commands.
- **Typical values**: Left on (metadata shows 1 in one project; not a default). Same for all nozzles, materials and firmware.
- **Gotchas**: Label "Only overhangs" is misleading out of context; it is a modifier of speed-up time. Arc fitting (G2/G3) breaks the timing.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_cooling_fan
