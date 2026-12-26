# process > Multimaterial > Ooze prevention

Settings type: process. Settings page: Multimaterial > Ooze prevention.

This group controls temperature handling of inactive tools on multi-extruder or tool-changer printers. Ooze prevention lowers idle tool temperature by a delta, and preheat settings raise the next tool's temperature before a tool change so the wait is shorter. They matter only on multi-tool machines (Prusa XL, toolchangers, IDEX); single-nozzle AMS/MMU printers do not use them meaningfully.

## `ooze_prevention` - Enable

- **Value type**: bool (advanced mode).
- **What it does**: Drops the temperature of inactive extruders by `standby_temperature_delta` to prevent oozing from idle nozzles.
- **When to change it**: Enable on multi-tool printers when idle nozzles leave strings or blobs on the print.
- **Tradeoffs and interactions**: Less oozing, but tools must reheat on tool change (wait time, mitigated by `preheat_time`). Delta is ignored when the filament's idle temperature is non-zero.
- **Typical values**: Off for single-extruder printers; on for toolchangers/Prusa XL. Material-independent, though PETG/TPU ooze most.
- **Gotchas**: No effect on single-extruder machines (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_ooze_prevention

## `standby_temperature_delta` - Temperature variation

- **Value type**: int, unit delta degrees C, range -1500 to 1500 (advanced mode).
- **What it does**: Temperature offset applied to a tool when it is not active (negative lowers it). Not used when the filament setting `idle_temperature` is non-zero.
- **When to change it**: Increase magnitude if idle tools still ooze; reduce it if reheating takes too long.
- **Tradeoffs and interactions**: Larger drop means less ooze but longer reheat. Depends on `ooze_prevention`; overridden by filament `idle_temperature`; reheat lead time is set by `preheat_time`.
- **Typical values**: -5 is a mild value; -20 to -30 is commonly used for PLA/PETG toolchangers (unverified). Same for 0.4 and 0.6 nozzles. Klipper toolchangers often handle standby in macros instead.
- **Gotchas**: Positive values would raise idle temperature, which is the opposite of the intent. Silently ignored when idle temperature is non-zero.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_ooze_prevention

## `preheat_time` - Preheat time

- **Value type**: float, seconds, range 0 to 120 (advanced mode).
- **What it does**: Orca inserts an M104 this many seconds before the tool change to preheat the next tool while the current one is still printing. 0 disables preheating.
- **When to change it**: Raise if the next tool is still heating when the change happens; lower if it heats too early and oozes.
- **Tradeoffs and interactions**: Longer lead time reduces waiting but lets the idle tool sit hot longer, partly undoing ooze prevention. Works with `ooze_prevention` and `standby_temperature_delta`; the heating time depends on the heater and delta size.
- **Typical values**: 30 s is a typical default; a few tens of seconds fit a 0.4/0.6 nozzle with a 5 to 30 degree delta (unverified).
- **Gotchas**: It is an estimate based on print time, not a check of the real temperature (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_ooze_prevention

## `preheat_steps` - Preheat steps

- **Value type**: int, range 1 to 10 (develop mode only).
- **What it does**: Inserts multiple preheat commands (e.g. M104.1). Documented as only useful on the Prusa XL; set to 1 elsewhere.
- **When to change it**: Only on Prusa XL when staged preheating is wanted.
- **Tradeoffs and interactions**: More steps emit more preheat commands; unsupported firmware may not understand M104.1. Relates to `preheat_time`.
- **Typical values**: 1 for Marlin, Klipper, Bambu and everything except Prusa XL.
- **Gotchas**: Only visible in Developer mode; values above 1 on non-XL printers are not recommended.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_ooze_prevention
