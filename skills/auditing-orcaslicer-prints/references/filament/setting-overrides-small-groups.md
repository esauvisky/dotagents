# filament > Setting Overrides > Small groups (Retraction when switching material)

Settings type: filament. Settings page: Setting Overrides > Retraction when switching material.

These two per-filament overrides replace the printer's "Retraction when switching material" values (`retract_length_toolchange`, `retract_restart_extra_toolchange`) for one filament. They only matter on multi-tool or multi-extruder machines (Prusa XL, IDEX, toolchangers) where the nozzle is parked and the filament is retracted before a tool change and primed after it. Single-extruder, single-material prints never use them. A value of nil means "inherit the printer value".

## `filament_retract_length_toolchange` - Retraction Length (Toolchange)

- **Value type**: floats (per extruder), mm. Advanced mode. Nil = inherit the printer's toolchange retraction length.
- **What it does**: When retraction is triggered before changing tool, filament is pulled back by this amount, measured on raw filament before it enters the extruder. Overrides the printer-level "Retraction when switching material > Length" for this filament.
- **When to change it**: A toolchanger where one filament oozes or strings from the parked nozzle (raise it), or a soft/foaming filament that jams with long retracts (lower it).
- **Tradeoffs and interactions**: Longer retract reduces ooze from the idle tool but increases wear, risk of grinding or jamming flexible filament, and prime time. It is separate from the normal per-move retraction length (`filament_retract_length`). Only used with multiple extruders/tools.
- **Typical values**: Prusa XL profiles use about 20 mm for Prusament PLA/PETG (reported in issue #10352 discussion). TPU/flexible: much smaller, a few mm (unverified). Same range for 0.4 and 0.6 nozzles (unverified). Klipper toolchangers usually handle this in macros (unverified).
- **Gotchas**: A user reported in recent builds that setting 0 locks the field but does not disable the toolchange retraction, so the default length is still used and jammed Foaming TPU; check generated G-code. The override's presence in releases is only partially confirmed (issue discussion).
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/extruder/printer_extruder_retraction ; https://github.com/OrcaSlicer/OrcaSlicer/issues/10352

## `filament_retract_restart_extra_toolchange` - Extra length on restart (Toolchange)

- **Value type**: floats (per extruder), mm. Advanced mode. Nil = inherit the printer's value.
- **What it does**: When the retraction is compensated after changing tool, the extruder pushes this additional amount of filament on top of the retracted length. Overrides the printer-level toolchange "Extra length on restart" for this filament.
- **When to change it**: Under-extrusion right after a tool change (positive value), or a blob at the start of the tool's first extrusion (negative or zero).
- **Tradeoffs and interactions**: Positive values compensate for filament lost to ooze while parked; too much causes blobs. Depends on the toolchange retraction length being nonzero. Distinct from `filament_retract_restart_extra`, used for normal retractions.
- **Typical values**: 0 mm is the common default (unverified); small positive values 0.5 to 4 mm have been used by reporters (issue #11425 used 4 mm). Material and nozzle dependence not documented (unverified).
- **Gotchas**: Open bug #11425 (v2.3.1, still seen in v2.5.0): the extra length appears in the config block but the toolchange de-retraction omits it (G1 E20 instead of E24). Related reports: #7090 (IDEX, closed not planned) and #2608 (first tool change after the initial tool ignores a negative value, closed not planned). Verify in G-code or compensate in toolchange G-code.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/issues/11425 ; https://github.com/OrcaSlicer/OrcaSlicer/issues/10352 ; https://www.orcaslicer.com/wiki/printer_settings/extruder/printer_extruder_retraction
