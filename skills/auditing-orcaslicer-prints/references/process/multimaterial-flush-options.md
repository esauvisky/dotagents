# process > Multimaterial > Flush options

Settings type: process. Settings page: Multimaterial > Flush options.

These three booleans let the purge material that a filament change must push through the nozzle be deposited into the print itself (object walls and infill, object infill, or support) instead of only into the prime tower. This reduces waste and print time, but the purged colors mix inside the part. All three only take effect when the prime tower is enabled; whatever the parts cannot absorb still goes to the tower. They matter only for multi-filament plates (AMS, MMU, toolchangers).

## `flush_into_infill` - Flush into objects' infill

- **Value type**: bool (checkbox). 0 = off, 1 = on. Simple mode. Project's current value: 0.
- **What it does**: Purging after a filament change is done inside the objects' infill rather than only in the prime tower. Lowers waste and may shorten print time. Requires the prime tower to be enabled.
- **When to change it**: Enable on multicolor prints with opaque walls where the infill is hidden and purge waste (AMS) is large.
- **Tradeoffs and interactions**: Less filament waste and time; mixed-color infill becomes visible if walls are transparent/translucent. No effect without the prime tower. Excess purge still goes to the tower. Interacts with `flush_into_objects` (objects marked for flushing are used first, before other objects' infill).
- **Typical values**: On for opaque PLA/PETG multicolor prints; off for transparent or thin-walled parts, and lightbox-style prints. Same across 0.4 / 0.6 nozzles and firmware.
- **Gotchas**: Infill must exist where the change happens (very low or 0% infill gives little room). Community guides note a minimum flush amount can remain in the tower regardless. Bambu forum users question why the tower is required at all (it is by design).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_flush_options, https://www.orcaslicer.com/wiki/print_settings/multimaterial/multimaterial_settings_flush_options (search result only), https://omnitechs.nl/en/knowledge-base/reduce-purge-waste-multicolour (search result only), https://forum.bambulab.com/t/why-is-prime-tower-required-to-enable-flushing-into-objects/67995 (search result only)

## `flush_into_objects` - Flush into this object

- **Value type**: bool (checkbox), per-object setting. 0 = off, 1 = on. Simple mode. Project's current value: 0.
- **What it does**: The object's walls and infill are printed with the new filament to purge the nozzle, saving filament and time. The object's colors are mixed as a result. Objects with this flag are used for purging before other objects' infill; leftovers go to the prime tower. Requires the prime tower. Set via right-click on the object > Flush Options > Flush into this object (menu appears only when the plate uses more than one filament), or by switching process settings from Global to Objects. With a Type 2 wipe tower it applies only to single-extruder multi-material printers with "Purge in prime tower" enabled.
- **When to change it**: Enable on a sacrificial/hidden object (e.g. a cheap purge block or a part whose color does not matter) placed on the plate with a multicolor model.
- **Tradeoffs and interactions**: Big waste savings at the cost of that object's color fidelity. Depends on the prime tower; pairs with `flush_into_infill` and `flush_into_support`.
- **Typical values**: Off for normal color-critical objects; on only for dedicated purge/filler objects. Independent of nozzle size, material, firmware.
- **Gotchas**: Label is per-object, so enabling it globally would mix colors on every object. No effect without the prime tower.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_flush_options

## `flush_into_support` - Flush into objects' support

- **Value type**: bool (checkbox). 0 = off, 1 = on. Simple mode. Project's current value: 1.
- **What it does**: Purging after a filament change is done inside the objects' support material. Lowers waste and may shorten print time. Requires the prime tower.
- **When to change it**: Leave on generally (no visual cost since support is removed); turn off only if you want support color/material purity, e.g. a dedicated support interface filament you do not want contaminated.
- **Tradeoffs and interactions**: Free savings when supports exist; no benefit without supports. Leftover purge goes to the prime tower. Needs the prime tower enabled.
- **Typical values**: On for all materials; effect is small unless there are large support areas.
- **Gotchas**: A guide notes support volume is often insufficient to absorb much of the purge. Does nothing without supports or the prime tower.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/multimaterial_settings_flush_options, https://3dx.info/reduce-multicolor-purge-waste/ (search result only)
