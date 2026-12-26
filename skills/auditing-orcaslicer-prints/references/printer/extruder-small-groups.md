# printer > Extruder > Small groups (Position, Layer height limits)

Settings type: printer. Settings page: Extruder > Position and Extruder > Layer height limits.

These settings describe per-extruder geometry and the layer-height envelope the slicer may use for that extruder. The offset only matters on multi-extruder machines (toolchangers, IDEX, dual nozzle). Min and max layer height bound adaptive/variable layer height and are also sanity limits for the nozzle.

## `extruder_offset` - Extruder offset

- **Value type**: points (X x Y pair per extruder), mm. Advanced mode. Default 0x0 (source default `Vec2d(0,0)`).
- **What it does**: Displacement of this extruder's nozzle relative to the first extruder. Per the commented-out source tooltip, it is for firmware that does not handle extruder displacement itself; positive coordinates are subtracted from the XY coordinate. The tooltip is disabled in current source, so the GUI shows no description.
- **When to change it**: Only on multi-extruder printers whose firmware does not apply tool offsets itself, or when the printer profile requires the slicer to compensate. Single-extruder printers keep 0x0.
- **Tradeoffs and interactions**: A wrong value shifts all moves of that tool and misaligns multi-material prints. If firmware (Klipper tool offsets, Marlin M218) already applies offsets, setting it here as well double-compensates. Interacts with the printable area and extruder clearance checks.
- **Typical values**: 0x0 for the first/only extruder on any nozzle size, material or firmware. Other extruders: measured physical nozzle distance (unverified).
- **Gotchas**: Label has no tooltip in the GUI; risk of double-applying offsets with firmware-side tool offsets (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `max_layer_height` - Max

- **Value type**: floats (one per extruder), mm, min 0. Advanced mode.
- **What it does**: The highest printable layer height for the extruder. Limits the maximum layer height when adaptive layer height is enabled. Source default is 0, which the source gives no special meaning for in the tooltip; presets commonly set it to about the nozzle diameter or slightly under (unverified).
- **When to change it**: Adaptive/variable layer height produces layers thicker than you want, or your layer height setting exceeds this value and gets flagged or clamped. Raise for larger nozzles.
- **Tradeoffs and interactions**: Lower max gives finer detail but slower prints. Should be at most about 75-80 percent of the nozzle diameter for good adhesion (common slicer guidance, unverified). Process layer_height should lie within min..max.
- **Typical values**: 0.4 nozzle: 0.28-0.32; 0.6 nozzle: 0.42-0.48; PLA/PETG/ASA/TPU same, as it is a printer limit. Same for Marlin and Klipper. The project's value is 0.4 (equal to a 0.4 nozzle diameter).
- **Gotchas**: A max equal to the nozzle diameter is aggressive for real printing (unverified). Default of 0 in source may mean no usable range until the printer preset sets it.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder

## `min_layer_height` - Min

- **Value type**: floats (one per extruder), mm, min 0. Advanced mode. Source default 0.07.
- **What it does**: The lowest printable layer height for the extruder. Limits the minimum layer height when adaptive layer height is enabled.
- **When to change it**: Adaptive layers go thinner than the extruder or Z axis can reliably do, or you want finer layers on small nozzles (0.25 nozzle: lower).
- **Tradeoffs and interactions**: Lower min allows more detail on curves but adds print time and risk of under-extrusion at very thin layers. Must not exceed max and should be compatible with the process layer height.
- **Typical values**: 0.4 nozzle: 0.06-0.08 (default 0.07), some profiles 0.08-0.16; 0.6 nozzle: 0.10-0.15. Same for all materials and firmwares. The project's value is 0.15.
- **Gotchas**: A min above your desired layer height will conflict with the process layer height (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder
