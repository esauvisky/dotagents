# filament > Cooling > Small groups (Auxiliary part cooling fan)

Settings type: filament. Settings page: Cooling > Auxiliary part cooling fan.

This group holds the per-filament speed of the printer's auxiliary (second) part cooling fan, typically a chamber/side blower. It only has an effect when the printer profile declares an auxiliary fan (`auxiliary_fan`, Printer settings > Basic information > Accessory). It is also held off during the layers set by "No cooling for the first" (`close_fan_the_first_x_layers`).

## `additional_cooling_fan_speed` - Fan speed

- **Value type**: ints (one per filament), unit %, range 0-100, simple mode.
- **What it does**: Sets the speed of the auxiliary part cooling fan during printing, emitted as `M106 P2 S(0-255)`. The fan stays off for the first layers defined by "No cooling for the first". 0 means off. It is a constant speed, not scaled by the layer-time based part-cooling logic (the min/max fan speed settings apply to the main fan). Requires `auxiliary_fan` enabled in printer settings.
- **When to change it**: Raise it for PLA and bridges/overhangs if the main fan alone cools poorly on a printer with a second blower; set 0 for ABS/ASA/PC/nylon where drafts cause warping or layer splitting, or for TPU if cooling is not needed.
- **Tradeoffs and interactions**: More cooling gives better overhangs, bridges and small features, but weaker layer adhesion and more warping on high-temperature materials. Depends on `auxiliary_fan` (printer) and `close_fan_the_first_x_layers`. Acts alongside the main part fan settings.
- **Typical values**: PLA 70-100 (the project value is 70). PETG 30-60. ASA/ABS 0-20. TPU 50-100 or lower per taste. Same for 0.4 and 0.6 nozzles; bigger nozzles with thicker layers can use more cooling. Marlin/Prusa: P2 usually unsupported, firmware must handle it. Klipper: needs an `M106` macro mapping P to a `fan_generic fanN` (see sources). (typical values unverified)
- **Gotchas**: On Klipper, `M106 P2` does nothing without a macro. The wiki macro passes S straight to `SET_FAN_SPEED SPEED=`, which expects 0-1, so verify scaling (the Snapmaker fork divides S by 255). A plain `M106 S0` / `M107` may not stop the aux fan, so add `M106 P2 S0` to end G-code. The label "Fan speed" is generic and easy to confuse with the main fan settings.
- **Sources**: https://www.orcaslicer.com/wiki/material_settings/cooling/material_cooling ; https://github.com/OrcaSlicer/OrcaSlicer/wiki/Auxiliary-fan/871bdfa566374834c71b33d080504c9d8a164bb1 ; https://github.com/JackJack3231/V0-Auxiliary-Fan/blob/main/docs/firmware_slicer.md (appeared in search results only) ; https://github.com/Polymaker3D/OrcaSlicer-snapmaker/blob/main/doc/Auxiliary-fan.md (search results only)
