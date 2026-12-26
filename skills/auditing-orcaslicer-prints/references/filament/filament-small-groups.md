# filament > Filament > Small groups (Print temperature)

Settings type: filament. Settings page: Filament > Print temperature.

These two settings set the hotend target temperature per filament: one for the first layer and one for every layer after it. Both are per-extruder integer lists. A slightly hotter first layer improves bed adhesion, while the main temperature is normally chosen with a temperature tower and governs layer bonding, stringing, flow and surface finish.

## `nozzle_temperature` - Nozzle temperature

- **Value type**: ints (one per filament slot), unit ℃, range 0 to 1500, simple mode. This project's current value: 215.
- **What it does**: Hotend target temperature for all layers after the first (the "Other layers" field). The first layer uses `nozzle_temperature_initial_layer`. Entering the same value in both gives one temperature throughout. 0 is not a meaningful print temperature (heater off) (unverified).
- **When to change it**: Layer splitting or weak parts (raise); stringing, oozing, drooping bridges or overhangs (lower); high speed or high volumetric flow causing under-extrusion (raise); after a temp tower shows a better band.
- **Tradeoffs and interactions**: Hotter gives better layer bonding and higher max volumetric flow but more stringing, worse bridges and overhangs, and heat creep. Cooler gives cleaner surfaces but weaker parts. Interacts with `filament_max_volumetric_speed`, fan cooling settings and print speed. Keep within the filament maker's range.
- **Typical values**: Wiki ranges: PLA 180-220, TPU 220-245, HIPS 220-250, ABS 230-250, Nylon 6 230-260, ASA 240-260, PC-ABS 260-280, PC 270-310. PETG is commonly about 230-250 (unverified). The same values apply to 0.4 and 0.6 nozzles, though 0.6 at high flow leans to the warmer end. Klipper and Marlin do not differ for this setting.
- **Gotchas**: Preset values vary between vendors. Tower results depend on speed and fan, so re-tune at a very different speed. In OrcaSlicer 2.5.2 the temp tower step is fixed at 5 ℃ (per SlicerGuide).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_temperatures ; https://slicerguide.com/posts/calibration-flow-temperature-towers/

## `nozzle_temperature_initial_layer` - First layer nozzle temperature

- **Value type**: ints (one per filament slot), unit ℃, range 0 to 1500, simple mode. This project's current value: 220.
- **What it does**: Hotend target temperature while printing the first layer with this filament. Subsequent layers switch to `nozzle_temperature`.
- **When to change it**: First layer not sticking or looking dry and rough (raise by 5 ℃); first layer overly squished, elephant foot, or material collecting on the nozzle (lower by 5 ℃ and recheck Z offset).
- **Tradeoffs and interactions**: Hotter improves adhesion and flow on the first layer but can cause elephant foot. Works together with first layer bed temperature, first layer speed and Z offset, which usually matter more than temperature. The temperature change after layer 1 means the hotend must cool, so a large gap adds a short wait or cooldown.
- **Typical values**: Docs advise keeping it only slightly higher than other layers. Community guides suggest +5 to +10 ℃. PLA about 215-220, PETG about 230-245 (per blog guides). ABS/ASA are usually equal or a few degrees above the main value (unverified). TPU is usually the same as the main value (unverified).
- **Gotchas**: Some presets use the same value for both layers. Do not set it far above the main value (per the wiki).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_temperatures ; https://slicerguide.com/posts/calibration-flow-temperature-towers/
