# filament > Multimaterial > Wipe tower parameters

Settings type: filament. Settings page: Multimaterial > Wipe tower parameters.

Per-filament values for the wipe (prime) tower used in multi-material prints. `filament_minimal_purge_on_wipe_tower` applies to every tool change. The five `filament_tower_interface_*` and `filament_tower_ironing_area` keys were added in OrcaSlicer 2.3.2 (ported from Bambu Studio, PR #12266) and only take effect when the print setting "Enable tower interface features" is on. They target the interface layer of the tower, where two different materials meet (for example PETG support under PLA), to stop low-adhesion tower collapse. Single-material prints ignore all of them.

## `filament_minimal_purge_on_wipe_tower` - Minimal purge on wipe tower

- **Value type**: floats (one per filament), mm³, min 0, no max. Default [15] (r6e.dev config reference).
- **What it does**: After a tool change the position of new filament in the nozzle is unknown and pressure is unstable. This amount is always primed into the wipe tower first, before the rest of the purge goes into infill or a sacrificial object. 0 removes the guaranteed minimum, so a change that purges entirely into infill/objects gets no tower prime.
- **When to change it**: Raise it if the first extrusions of infill or sacrificial objects after a change are under-extruded or inconsistent. Lower it to save waste when the tower is mostly used as a pressure-stabiliser.
- **Tradeoffs and interactions**: More purge means more waste and time per change. Only matters when "purge into infill/objects" is enabled; otherwise the full flush volume goes into the tower anyway.
- **Typical values**: 15 mm³ default for 0.4 mm nozzles. 0.6 mm nozzles with higher flow may use 20-30 (unverified). Soft materials such as TPU need more pressure stabilisation (unverified).
- **Gotchas**: Unit is volume (mm³), not length, unlike the interface purge key below.
- **Sources**: https://r6e.dev/orcaslicer/config_reference/filament.html

## `filament_tower_interface_pre_extrusion_dist` - Interface layer pre-extrusion distance

- **Value type**: floats, mm, min 0. Project value 10.
- **What it does**: Distance over which the extra pre-extrusion is performed before the nozzle engages the tower interface layer (where different materials meet), extending the extrusion path to build nozzle pressure. 0 means no extra distance.
- **When to change it**: Under-extrusion or gaps at the start of the interface layer on the tower.
- **Tradeoffs and interactions**: Longer distance gives more pressure build-up but takes more time and tower area. Works together with `filament_tower_interface_pre_extrusion_length`. Needs "Enable tower interface features" on; the filament must be treated as the interface (support-material) filament for the behaviour to apply per the release notes and community summary.
- **Typical values**: 10 mm project value; defaults not confirmed in any opened source (unverified).
- **Gotchas**: Label says "distance" while the sibling key says "length"; the exact split between the two is not documented in sources I opened. Not applied if tower interface features are off.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/releases/tag/v2.3.2-rc, https://minimal3dp.com/blog/orcaslicer-2-3-2-multi-material-infill/

## `filament_tower_interface_pre_extrusion_length` - Interface layer pre-extrusion length

- **Value type**: floats, mm, min 0. Project value 0.
- **What it does**: Amount of filament (length) pre-extruded before the interface layer of the prime tower to build nozzle pressure and reduce under-extrusion at the start. 0 disables the extra length.
- **When to change it**: Raise from 0 when interface layers start under-extruded even with a pre-extrusion distance set.
- **Tradeoffs and interactions**: More filament consumed and a slight blob risk; paired with `filament_tower_interface_pre_extrusion_dist`. Requires "Enable tower interface features".
- **Typical values**: 0 is the project value; useful non-zero values are not documented in opened sources (unverified).
- **Gotchas**: Whether 0 length disables the whole pre-extrusion regardless of distance is not confirmed (unverified).
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/releases/tag/v2.3.2-rc, https://minimal3dp.com/blog/orcaslicer-2-3-2-multi-material-infill/

## `filament_tower_ironing_area` - Tower ironing area

- **Value type**: floats, mm², min 0. Project value 4.
- **What it does**: Ironing area for the prime tower interface layer. The release notes say ironing is skipped on the interface layer itself and this parameter controls the ironing area applied on other layers, mainly to preserve PETG flow. 0 means no ironing area.
- **When to change it**: If tower surfaces are rough or PETG flow looks disturbed around interface layers.
- **Tradeoffs and interactions**: Larger area adds time and heat on the tower. Needs "Enable tower interface features".
- **Typical values**: 4 mm² project value; no recommended values found (unverified).
- **Gotchas**: Description in the UI mentions the interface layer, but release notes say ironing is skipped on it; the semantics are ambiguous.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/releases/tag/v2.3.2-rc

## `filament_tower_interface_purge_volume` - Interface layer purge length

- **Value type**: floats, mm (despite the "volume" in the key), min 0. Project value 20.
- **What it does**: Purge length added for the tower interface layer. In the Type 2 tower it is applied on every layer with a filament change and added to the normal purge. 0 adds nothing.
- **When to change it**: Colour/material bleed at the interface, or poor bonding of the interface layer because the nozzle still holds the previous material.
- **Tradeoffs and interactions**: Adds waste and print time per change. Stacks on top of the flush matrix and `filament_minimal_purge_on_wipe_tower`.
- **Typical values**: 20 mm project value; no documented defaults (unverified).
- **Gotchas**: Key says volume, UI label and unit say length in mm.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/releases/tag/v2.3.2-rc

## `filament_tower_interface_print_temp` - Interface layer print temperature

- **Value type**: ints, ℃, min -1. -1 = use the filament's maximum recommended nozzle temperature. Project value -1.
- **What it does**: Nozzle temperature for the tower interface layer, raised to improve bonding between dissimilar materials. -1 boosts to the max recommended nozzle temp. The tool may cool back to print temperature while the tower prints.
- **When to change it**: Set an explicit value if the max recommended temp is too hot (stringing, PLA colour or surface artifacts, heat creep) or too cold for adhesion.
- **Tradeoffs and interactions**: Higher temp improves interlayer bond at the interface but adds heat wait time and artifacts risk. Only active when "Enable tower interface features" is on; if off, no boost occurs.
- **Typical values**: -1 default; PLA/PETG explicit boosts of +10 to 20 ℃ over print temp are a reasonable choice (unverified).
- **Gotchas**: Boost preheat G-code is injected even when little time remains before the toolchange.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/releases/tag/v2.3.2-rc, https://minimal3dp.com/blog/orcaslicer-2-3-2-multi-material-infill/
