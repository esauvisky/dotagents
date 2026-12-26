# filament > Cooling > Cooling for specific layer

Settings type: filament. Settings page: Cooling > Cooling for specific layer.

These three settings shape the part-cooling fan over the first layers. The fan is held off for the first N layers, then ramps linearly to its normal speed by a chosen layer. A separate first-layer override can run the fan at a fixed low percentage instead of off. The first-layer override only works when "No cooling for the first" is 0.

## `close_fan_the_first_x_layers` - No cooling for the first

- **Value type**: ints (per filament), unit layers, range 0 to 1000. Metadata mode: simple.
- **What it does**: Turns the part-cooling fan off for the first N layers. 0 means the fan may run from layer 1. Fan speed ramps up from 0 after these layers (see `full_fan_speed_layer`).
- **When to change it**: Raise it for warping, corner lift or poor bed adhesion on PETG, ABS, ASA, PA or other warp-prone materials. Set it to 0 if you want `initial_layer_fan_speed` to apply.
- **Tradeoffs and interactions**: More layers without a fan gives better adhesion and less warping. It can also cause heat creep, drooping or poor bridging and overhangs on early layers. It disables `initial_layer_fan_speed` when it is above 0. It sets the starting layer of the `full_fan_speed_layer` ramp.
- **Typical values**: PLA 1 to 3 (1 is a common default). PETG 3 or more. ABS/ASA 3 to 5, or the fan off entirely. TPU 1 to 3. The same for 0.4 and 0.6 mm nozzles. Klipper and Marlin use the same values. (unverified)
- **Gotchas**: A GitHub issue reports that on Marlin, a non-zero machine "fan speed-up time" breaks this setting, so the fan runs in the first layers anyway. Klipper was reported fine. The issue was closed as not planned, with no fix. The reporter also saw first-layer fan speeds change after restarting Orca.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling ; https://github.com/SoftFever/OrcaSlicer/issues/7025

## `full_fan_speed_layer` - Full fan speed at layer

- **Value type**: ints (per filament), unit layer, range 0 to 1000. Metadata mode: advanced.
- **What it does**: The fan ramps linearly from 0 at layer `close_fan_the_first_x_layers` to the maximum allowed speed at this layer. If the value is lower than `close_fan_the_first_x_layers`, it is ignored, and the fan runs at maximum from layer `close_fan_the_first_x_layers` + 1. 0 disables the ramp. If `initial_layer_fan_speed` is set, the ramp starts from that value on layer 1.
- **When to change it**: Set it to smooth the fan start. This helps when a sudden full-speed fan on layer 2 or 3 causes lifting or shrinkage, or when you want a gradual transition.
- **Tradeoffs and interactions**: A longer ramp is gentler on adhesion, but cooling is weaker for the first layers. It depends on `close_fan_the_first_x_layers`, and on `initial_layer_fan_speed` as the ramp's starting point.
- **Typical values**: 0 (off) or 3 to 5 for PLA and PETG, higher for ABS/ASA. A blog quotes 3 as an Orca default (unverified). The same for 0.4 and 0.6 mm nozzles.
- **Gotchas**: The label says "layer", but the value counts layers, not height (a request exists to set it by height: issue 12420, not opened). The ramp reaches the filament's maximum fan speed, not 100%. The Marlin issue above may also affect first-layer fan behaviour.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling ; https://github.com/SoftFever/OrcaSlicer/issues/7025

## `initial_layer_fan_speed` - First layer fan speed

- **Value type**: ints (per filament), unit %, range -1 to 100. -1 disables it. Metadata mode: advanced.
- **What it does**: Sets an exact fan speed for the first layer, overriding all other cooling settings. Normal cooling resumes from layer 2. If `full_fan_speed_layer` is set, the fan ramps from this value on layer 1 up to the target by that layer. It is only available when `close_fan_the_first_x_layers` is 0, and the UI greys it out otherwise.
- **When to change it**: Set a small value such as 10 to 30% to protect printed toolhead ducts (Voron-style ABS/ASA) from a hot bed without hurting first-layer adhesion. Leave it at -1 otherwise.
- **Tradeoffs and interactions**: A little airflow cools the ducts, but even a small value can reduce adhesion on warp-prone materials. Needs `close_fan_the_first_x_layers` = 0. Works with the `full_fan_speed_layer` ramp.
- **Typical values**: -1 for most filaments. 10 to 30% for a hot enclosure with printed ducts. The same for all nozzle sizes and firmwares. (unverified)
- **Gotchas**: It silently does nothing when `close_fan_the_first_x_layers` is above 0. The default of -1 is not "0%", it means disabled.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling
