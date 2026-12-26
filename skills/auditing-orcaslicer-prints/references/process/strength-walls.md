# process > Strength > Walls

Settings type: process. Settings page: Strength > Walls.

This group controls how many perimeter loops are printed per layer and how special cases are handled: alternating an extra wall to wedge infill, and handling features too thin for two lines. Wall count is the main driver of part strength and surface quality; the other two are Advanced-mode tweaks that depend on the wall generator (Classic vs Arachne) and on shell settings.

## `wall_loops` - Wall loops

- **Value type**: int, unit: loops, range 0 to 1000, mode Simple.
- **What it does**: Number of walls (perimeters) per layer. 0 prints no walls (infill/skin only, useful for special cases like vase-like setups handled elsewhere); each wall is about one line width (about 0.45 mm on a 0.4 mm nozzle).
- **When to change it**: Raise to 3-4 for brackets, clips, mounts, and anything with screws (threads bite into wall plastic, not infill); raise to reduce infill ghosting or improve layer adhesion; keep at 2 for decorative or unloaded parts to save time.
- **Tradeoffs and interactions**: More walls give strength, rigidity and cleaner top surfaces over sparse infill, at the cost of time and filament (a 40 mm cube gained roughly 2+ minutes and about 2.4 g per extra wall). Adding walls is more efficient for strength than raising infill. Interacts with `alternate_extra_wall`, line width, and the wall generator (Arachne may vary widths to fit the wall count).
- **Typical values**: 0.4 mm nozzle: 2 (default/decorative), 3-4 functional, 5 in the Strength preset. 0.6 mm nozzle: 2 usually suffices since lines are wider (about 0.65 mm); 3 for functional. Material: PLA/PETG 2-3; ASA/ABS 3 for enclosure-thickness parts; TPU 2-3 (fewer, wider lines). Same on Klipper and Marlin.
- **Gotchas**: Count is a ceiling in thin regions; walls may be dropped or merged by the generator where geometry is too thin. None other known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_walls, https://thecoldpull.com/guides/orcaslicer-strength-settings/

## `alternate_extra_wall` - Alternate extra wall

- **Value type**: bool, mode Advanced. 0 = off, 1 = on.
- **What it does**: Adds one extra wall to every other layer so infill is wedged vertically between walls, giving a stronger print without the full cost of an extra wall on every layer.
- **When to change it**: Enable for functional parts where you want extra strength and sparse infill is anchored between walls, as a compromise between N and N+1 walls.
- **Tradeoffs and interactions**: Needs Ensure vertical shell thickness not set to All; if both are enabled Orca offers to switch it to Moderate. Not recommended with Lightning infill, which has too little infill to anchor the extra perimeters. Adds time and filament roughly half an extra wall's worth.
- **Typical values**: Off by default; on for strength-oriented profiles with gyroid/cubic infill. Material and nozzle independent; firmware independent.
- **Gotchas**: Conflict with Ensure vertical shell thickness = All (sources describe it as a soft prompt in the UI). Interplay with Lightning infill gives poor anchoring.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_walls, https://thecoldpull.com/guides/orcaslicer-strength-settings/

## `detect_thin_wall` - Detect thin walls

- **Value type**: bool, mode Advanced. 0 = off, 1 = on.
- **What it does**: Detects walls too thin to contain two lines and prints them with a single extrusion line instead of dropping them. The single line is not a closed loop.
- **When to change it**: Enable with the Classic wall generator when thin fins or small features disappear from the slice and you want them printed. Leave off when using Arachne.
- **Tradeoffs and interactions**: Single-line walls can be weaker and have rougher surfaces; on large prints it can cause defects, and Bambu notes it can cause small parts to break off the wall line since it also collects small areas as thin walls. It is greyed out/unavailable when the Arachne wall generator (`wall_generator`) is active, because Arachne varies line width to handle thin features.
- **Typical values**: Off by default. Use Arachne instead for 0.4 and 0.6 mm nozzles in PLA/PETG/ASA/TPU; Classic plus this option only when you specifically want single-line thin walls. Firmware independent.
- **Gotchas**: Checkbox disabled under Arachne is expected, not a bug. A missing thin wall in Preview may also be bad geometry or minimum feature size settings, not this option.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/strength_settings_walls, https://www.orcaslicerguide.com/blog/orca-slicer-detect-thin-walls, https://thecoldpull.com/guides/orcaslicer-strength-settings/, https://wiki.bambulab.com/en/software/bambu-studio/wall-generator (search-result snippet only, not opened) (unverified)
