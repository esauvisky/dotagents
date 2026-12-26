# printer > Motion ability > Small groups (Advanced)

Settings type: printer. Settings page: Motion ability > Advanced.

This group holds the machine-limits switch that decides whether the printer profile's acceleration, speed and jerk limits are written into the G-code header. The limits themselves live in the Motion ability > Machine limits settings. The switch has no effect with Klipper flavor, which takes limits from its own config.

## `emit_machine_limits_to_gcode` - Emit limits to G-code

- **Value type**: bool (0/1), advanced mode. Machine limits category.
- **What it does**: When enabled, the machine limits (max feedrates, accelerations, jerk and similar) are emitted into the G-code file, as M201/M203/M204/M205 commands on Marlin-style firmware (unverified). The tooltip says it is ignored when the G-code flavor is Klipper. When disabled, the file contains no such limit commands and the firmware keeps its own limits.
- **When to change it**: Enable on Marlin, RepRapFirmware or similar firmware when you want the slicer profile to set limits per print, or when the time estimate should match the limits the printer will use. Disable if the firmware's tuned limits (EEPROM, config) must not be overridden by the profile. Irrelevant on Klipper.
- **Tradeoffs and interactions**: Enabled gives reproducible limits and better time estimates, but overrides firmware settings for that print. Depends on the G-code flavor (ignored for Klipper) and on the Machine limits values being correct. Limits that are too high in the profile can then be pushed to firmware.
- **Typical values**: Marlin/Prusa-style: commonly on. Klipper: no effect, any value. Not dependent on nozzle size or material.
- **Gotchas**: Silently does nothing on Klipper; set limits there via printer.cfg or `SET_VELOCITY_LIMIT` in start G-code. Wrong profile limits get written to the printer when enabled (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_motion_ability
