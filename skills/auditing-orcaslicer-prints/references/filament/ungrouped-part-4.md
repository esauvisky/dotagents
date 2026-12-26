# filament > Ungrouped part 4

Settings type: filament. Settings page: not shown in the GUI (no label or page; hidden "filament_dev_*" option).

This group holds one hidden filament option from the `filament_dev_*` family (AMS and chamber drying data for Bambu Lab printers). These options have no label or tooltip and do not appear on the Filament settings tabs. They are carried inside filament presets, probably so Bambu drying features (AMS 2 Pro / AMS HT, heated chamber) can read per-filament drying parameters. They have no effect on slicing or G-code.

## `filament_dev_drying_cooling_temperature` - (no label)

- **Value type**: floats (one value per filament slot), no unit shown, default 0 in source, no range or allowed values defined, mode simple in metadata. The project's current value is 0.
- **What it does**: Declared in PrintConfig.cpp as `coFloats` with default `{0}`, with no label, tooltip, min or max. It is listed in the `filament_dev_options` set next to `filament_dev_drying_softening_temperature`, `filament_dev_ams_drying_temperature`, `filament_dev_ams_drying_time` and the chamber drying options. By name it is a drying-related cooling temperature (likely the temperature the dryer or chamber may cool to or be released at after a drying cycle). 0 is the default and presumably means "not specified". (unverified: exact semantics, since no source documents it)
- **When to change it**: Almost never by hand. It is filled in by Bambu Lab system filament presets for drying support. Leave it at 0 for custom filaments unless a Bambu preset supplies a value.
- **Tradeoffs and interactions**: No effect on print quality, speed or G-code. Part of the drying parameter set with `filament_dev_drying_softening_temperature`, `filament_dev_ams_drying_temperature`, `filament_dev_ams_drying_time`, `filament_dev_ams_drying_heat_distortion_temperature`, `filament_dev_chamber_drying_bed_temperature` and `filament_dev_chamber_drying_time`. (interaction with the drying UI is unverified)
- **Typical values**: 0 for all nozzle sizes, materials and firmware (Marlin/Prusa and Klipper ignore it). Bambu system presets may carry nonzero values for drying-capable filaments. (unverified)
- **Gotchas**: No label, so it may show as an empty name in settings listings. Not documented in the wiki or in community discussions that I could find. Searching the web for the key returned nothing.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
