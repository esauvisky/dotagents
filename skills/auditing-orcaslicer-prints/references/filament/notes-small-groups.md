# filament > Notes > Small groups (Notes)

Settings type: filament. Settings page: Notes > Notes.

This group holds the free-text notes field of a filament preset. It has no effect on slicing geometry or motion; it is stored in the preset and in exported G-code/3MF config. Like all filament settings it is available as a placeholder name in custom G-code.

## `filament_notes` - Filament notes

- **Value type**: strings (multi-line free text, one entry per filament slot); no unit or range; advanced mode. Current project value is an empty string.
- **What it does**: Stores user notes about the filament (brand, drying time, tested temperatures, purchase link). The tooltip reads "You can put your notes regarding the filament here." It does not change any print behaviour by itself. Empty means no notes.
- **When to change it**: To document why a preset was tuned (e.g. "dry 6h at 55C", "calibrated flow 0.96 on 2025-03 spool"), or to tag presets so custom G-code conditionals can match on them (unverified).
- **Tradeoffs and interactions**: No quality or speed effect. As a config key it is written into the G-code config block and can be referenced in custom G-code as `{filament_notes}` per the wiki rule that every setting is a placeholder (unverified for this key specifically). Printer notes (`printer_notes`) are used in the same way by presets in the community, e.g. conditional matching in filament start G-code.
- **Typical values**: Empty or short text; same for all nozzle sizes, materials and firmware (Marlin/Prusa, Klipper).
- **Gotchas**: Special characters or newlines in notes may need care if you substitute the value into G-code (unverified). Not shown in the wiki's material pages; no known bugs found.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_settings_filament (opened; no mention of the key). Web search found no page naming the key; the rest is from metadata and the wiki placeholder rule.
