# printer > Multimaterial > Advanced

Settings type: printer. Settings page: Multimaterial > Advanced.

Three constants that tell the slicer how long a filament swap or tool change takes, so the estimated total print time is closer to reality. They are for statistics only and never change the G-code. Load and unload times suit single-extruder multi-material machines (AMS, MMU, ERCF); tool change time suits tool changers and multi-tool machines.

## `machine_load_filament_time` - Filament load time

- **Value type**: float, seconds, min 0 (Advanced mode). Project value is 17, not a default.
- **What it does**: Time added to the estimate for each load of new filament on a filament switch. Applies to single-extruder multi-material machines; typically 0 for tool changers. It only feeds the print time estimate and statistics; it emits no G-code and changes no motion. 0 adds nothing.
- **When to change it**: The estimate for multi-colour prints is far from the real time: time one real swap and enter the load part. If the profile's unload/toolchange G-code already does the loading, put the whole swap time in one field.
- **Tradeoffs and interactions**: Higher values raise the estimated time only. The slicer adds a constant per swap, so it cannot model purge time that depends on purge volume or firmware (issue 15194 proposes a purge-rate setting, closed not planned).
- **Typical values**: 0 for tool changers/IDEX; roughly 15-70 s for AMS/MMU/ERCF class machines depending on the profile (community AD5X profile uses 66 s with unload 0) (unverified beyond that example). Same logic on Marlin and Klipper.
- **Gotchas**: Reported hidden in the UI in some builds (issue 6190, closed not planned); editing the printer JSON was reported not to change the estimate for that user. The wiki page lists it under Advanced mode.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/multimaterial/printer_multimaterial_advanced, https://github.com/SoftFever/OrcaSlicer/issues/6190, https://github.com/OrcaSlicer/OrcaSlicer/issues/15194

## `machine_unload_filament_time` - Filament unload time

- **Value type**: float, seconds, min 0 (Advanced mode). Project value is 16, not a default.
- **What it does**: Time added to the estimate for each unload of the old filament on a switch. Applies to single-extruder multi-material machines; typically 0 for tool changers. It only feeds the print time estimate and statistics; it emits no G-code and changes no motion. 0 adds nothing.
- **When to change it**: Same as load time: calibrate the estimate against a stopwatch of a real swap.
- **Tradeoffs and interactions**: Estimate only. Load plus unload are added per swap, so double counting with a macro-based swap inflates the estimate.
- **Typical values**: 0 for tool changers; about 15-40 s for AMS/MMU-like systems (unverified, typical profile range).
- **Gotchas**: Same visibility issue as load time (issue 6190).
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/multimaterial/printer_multimaterial_advanced, https://github.com/SoftFever/OrcaSlicer/issues/6190, https://github.com/OrcaSlicer/OrcaSlicer/issues/15194

## `machine_tool_change_time` - Tool change time

- **Value type**: float, seconds, min 0 (Advanced mode). Project value is 0, not a default.
- **What it does**: Time added for each tool switch on tool changers or multi-tool machines. Typically 0 for single-extruder multi-material machines. It only feeds the print time estimate and statistics; it emits no G-code and changes no motion. 0 adds nothing.
- **When to change it**: Only on toolchangers (Prusa XL, Voron Stealthchanger, etc.): time one tool swap and enter it.
- **Tradeoffs and interactions**: Estimate only; independent of load/unload times, which should stay 0 on a toolchanger.
- **Typical values**: 0 for single-extruder MMU/AMS; several seconds to ~30 s for toolchangers (unverified).
- **Gotchas**: none known
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/multimaterial/printer_multimaterial_advanced, https://github.com/OrcaSlicer/OrcaSlicer/issues/15194

