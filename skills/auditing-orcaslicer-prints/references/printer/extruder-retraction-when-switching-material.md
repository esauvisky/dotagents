# printer > Extruder > Retraction when switching material

Settings type: printer. Settings page: Extruder > Retraction when switching material.

These settings control how far filament is pulled back when the slicer changes tool or filament in multi-material setups (multi-tool, AMS-style, or single-extruder MMU). The toolchange retract length and restart extra apply to the ordinary retract and unretract around a change. The "long retraction when cut" pair is a separate experimental path for printers with a filament cutter. It retracts much further so the tip is cut and withdrawn, which reduces purge waste. All four are per-extruder lists. The first two are only shown in Develop mode and the last two in Advanced mode.

## `long_retractions_when_cut` - Long retraction when cut (beta)

- **Value type**: bools (one per extruder), boolean; 0 = off, 1 = on. The project's current value is 0.
- **What it does**: Experimental. During a filament change it retracts the filament a longer distance and cuts it, so less filament has to be flushed. The distance comes from `retraction_distances_when_cut`. The OrcaSlicer wiki lists it as Develop mode with the CLI flag `--long-retractions-when-cut=1`. It warns that it may raise the risk of nozzle clogs or other printing problems.
- **When to change it**: Only on a printer with a filament cutter and multi-filament changes (for example a Bambu-style AMS cutter profile) where purge waste is a problem and you accept an experimental feature. Leave it off on single-material printers and on machines without a cutter.
- **Tradeoffs and interactions**: Saves flush volume, but risks clogs, tip-forming problems and failed loads. It only makes sense with `retraction_distances_when_cut` set to a value that matches the hotend and cutter geometry. It has no effect without a multi-filament change. It can be overridden per filament (filament_long_retractions_when_cut appears in the filament extruder override keys in PrintConfig.cpp).
- **Typical values**: Off by default. 0.4 and 0.6 nozzles: no known difference. PLA, PETG, ASA/ABS, TPU: TPU is a poor candidate because a long retract of flexible filament is unreliable (unverified). Marlin and Klipper: not firmware-dependent, but the printer's change G-code must match.
- **Gotchas**: Labeled beta and Develop-only. Third-party blogs claim large filament savings, which I could not confirm in the official docs. Not relevant to printers without a cutter.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/extruder/printer_extruder_retraction ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp (only the override-key list was read)

## `retraction_distances_when_cut` - Retraction distance when cut

- **Value type**: floats (one per extruder), mm, range 0 to 100. The project's current value is 18. The unit is not in the metadata. It is mm as a retraction length (unverified).
- **What it does**: Experimental. The retraction length used before the filament is cut during a change. It applies only when `long_retractions_when_cut` is on. The wiki does not document its range or default.
- **When to change it**: Only if the long retraction is enabled. Adjust it to the length from the cut point back past the extruder or to the hotend geometry, if loads fail or filament jams after a cut.
- **Tradeoffs and interactions**: A longer retract means less purge but a higher clog risk. It does nothing while `long_retractions_when_cut` is 0, so the current 18 has no effect on this project.
- **Typical values**: A third-party blog suggests 14 to 18 mm depending on the hotend, which I could not verify (unverified). It is not specific to nozzle size, material or firmware.
- **Gotchas**: The official wiki says nothing on valid values. Do not treat the project's 18 as a default.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/extruder/printer_extruder_retraction

## `retract_length_toolchange` - Retraction Length (Toolchange)

- **Value type**: floats (one per extruder), mm, Advanced mode. The project's current value is 2.
- **What it does**: When a retraction is triggered before changing tool, the filament is pulled back by this amount. The length is measured on the raw filament, before it enters the extruder. 0 disables the toolchange retract.
- **When to change it**: Raise it for stringing or oozing on the idle tool in multi-tool setups. Lower it, or use 0, if molten filament is pulled up into the extruder gears. Issue #11640 reports such a clog in single-extruder manual filament changes. The thread concluded that the printer firmware performed that retraction.
- **Tradeoffs and interactions**: More length reduces ooze but risks heat creep and grinding. It is separate from the normal retraction length, which applies within a tool's own moves. It pairs with `retract_restart_extra_toolchange`.
- **Typical values**: The project uses 2 mm. Direct-drive toolchangers usually need about 1 to 3 mm and Bowden setups need more. Material and nozzle-specific numbers were not confirmed (unverified). Klipper and Marlin: the toolchange G-code may add its own retraction.
- **Gotchas**: In manual M600-style changes, the slicer setting may not be the source of a big retraction. The firmware or filament change macro may be doing it (from the #11640 discussion).
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/extruder/printer_extruder_retraction ; https://github.com/OrcaSlicer/OrcaSlicer/issues/11640

## `retract_restart_extra_toolchange` - Extra length on restart (Toolchange)

- **Value type**: floats (one per extruder), mm, Advanced mode. The project's current value is 0.
- **What it does**: When the retraction is compensated after a tool change, the extruder pushes this extra amount of filament on top of the retracted length. 0 restores exactly what was retracted. A negative value is not documented (unverified).
- **When to change it**: Use a small positive value if the first lines after a toolchange are under-extruded. Use a negative value, if accepted, if there is a blob at the start (unverified).
- **Tradeoffs and interactions**: It compensates for filament lost to ooze or the cut. The wiki gives only the general "Extra length on restart" description, so the toolchange variant is not documented separately. It works with `retract_length_toolchange`.
- **Typical values**: 0 is the usual value. About 0 to 0.5 mm is common for tuning, which I could not confirm (unverified). No known nozzle, material or firmware differences.
- **Gotchas**: None known. The variable is not described separately on the wiki.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/extruder/printer_extruder_retraction
