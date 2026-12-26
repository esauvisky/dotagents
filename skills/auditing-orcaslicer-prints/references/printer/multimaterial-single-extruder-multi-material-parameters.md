# printer > Multimaterial > Single extruder multi-material parameters

Settings type: printer. Settings page: Multimaterial > Single extruder multi-material parameters.

These settings describe the geometry of the filament path for single-extruder multi-material (SEMM) machines such as the Prusa MMU family, where the slicer generates the tip-forming, cooling, unload and load moves itself. They are inherited from PrusaSlicer. They only matter when the printer uses a single extruder with several filaments and the slicer-driven (not firmware/AMS-driven) filament change sequence; on single-material printers, multi-extruder printers and Bambu AMS they have no effect. The distances must match the real hotend and the firmware's own parking value.

## `cooling_tube_retraction` - Cooling tube position

- **Value type**: float, mm, min 0, advanced mode. Source default 91.5.
- **What it does**: Distance of the centre of the "cooling tube" (the section of the melt path where the filament is cooled by slow back-and-forth moves during unload) from the extruder tip. The slicer retracts the filament by this amount so the tip-formed end sits in the middle of the cooling tube.
- **When to change it**: When using a custom SEMM hotend or MMU-like setup whose cooling zone is at a different distance than the Prusa MK3 default; symptoms are blobs or stringy tips on unload.
- **Tradeoffs and interactions**: Works with cooling_tube_length (the move range around this centre) and parking_pos_retraction (final park depth). Wrong values cause jams or oozing.
- **Typical values**: 91.5 mm is the source default (MK3 + MMU2 geometry). Forum posts report values from roughly 15 to 65 mm for other setups (unverified for current slicer versions). Same for 0.4 and 0.6 nozzles; material independent.
- **Gotchas**: Irrelevant unless a SEMM sequence is used. Label says "position" but the key is named retraction.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://forum.prusa3d.com/forum/original-prusa-i3-mmu2s-mmu2-assembly-and-first-prints-troubleshooting/mmu2s-petg-success/ (found in search results only, not opened; treat values as unverified)

## `cooling_tube_length` - Cooling tube length

- **Value type**: float, mm, min 0, advanced mode. Source default 5.
- **What it does**: Length of the cooling tube; limits the space available for the cooling moves inside it. The cooling moves oscillate within this length.
- **When to change it**: When the cooling zone of your hotend is longer or shorter than the default, or when cooling moves cause the tip to enter the heat zone.
- **Tradeoffs and interactions**: Longer allows more cooling moves per unload (slower change, better tip); shorter is faster but cools less. Centred on cooling_tube_retraction. Setting 0 may produce degenerate moves (unverified, a search result mentioned an illegal F0 G1 with zeroed values in PrusaSlicer 2.5, not confirmed).
- **Typical values**: 5 mm default; forum values about 5 to 30 mm (unverified).
- **Gotchas**: Only applies to SEMM.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `high_current_on_filament_swap` - High extruder current on filament swap

- **Value type**: bool (0/1), advanced mode. Source default 0 (off).
- **What it does**: Emits G-code to raise the extruder motor current during the filament exchange sequence, allowing fast ramming feed rates and overcoming resistance when loading a filament with a badly shaped tip. Current is restored afterward.
- **When to change it**: Enable if the extruder skips steps during ramming or loading on a SEMM printer.
- **Tradeoffs and interactions**: More motor heat and noise during swaps; needs driver support for runtime current change (Prusa firmware M907-style). Depends on firmware honoring the emitted command (unverified).
- **Typical values**: Off by default; on for Prusa MK3 + MMU profiles (unverified).
- **Gotchas**: No effect on single-material prints or non-SEMM printers.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `parking_pos_retraction` - Filament parking position

- **Value type**: float, mm, min 0, advanced mode. Source default 92.
- **What it does**: Distance of the extruder tip from the position where the filament is parked when unloaded. Tooltip states it should match the value in printer firmware.
- **When to change it**: When the firmware parks the filament at a different depth (MMU firmware setting) or the filament leaves the extruder gears or reaches the melt zone at park.
- **Tradeoffs and interactions**: Too small risks oozing; too large pulls the filament out of the hotend tube and causes jams (a forum tutorial reported this, not opened, unverified). Combined with extra_loading_move to determine the load distance. Keep consistent with cooling_tube_retraction.
- **Typical values**: 92 mm default (MK3/MMU2); other setups use very different values reported on forums from 12 to 85 mm (unverified).
- **Gotchas**: Must match firmware, otherwise tool changes mis-load.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `extra_loading_move` - Extra loading distance

- **Value type**: float, mm, no minimum, advanced mode. Source default -2.
- **What it does**: 0 loads exactly the distance that was retracted on unload; positive loads further; negative loads a shorter distance than unload.
- **When to change it**: When after a swap the new filament stops short of the nozzle (increase) or oozes/purges too much at the tip (decrease).
- **Tradeoffs and interactions**: Adds to parking_pos_retraction on load; interacts with the purge/wipe tower volume.
- **Typical values**: -2 default; forum reports from -2 to -18 for other hardware (unverified).
- **Gotchas**: Negative values are normal, not a mistake.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
