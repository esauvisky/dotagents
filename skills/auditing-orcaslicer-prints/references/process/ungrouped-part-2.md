# process > Ungrouped part 2

Settings type: process. Settings page: Multimaterial > Prime tower (advanced/develop-mode extras; not shown on the wiki page).

These settings tune how the prime (wipe) tower is printed on multi-material or multi-nozzle prints: extrusion speed scaling, wipe-line widths, line ironing, and an optional "side scrape" move that drags oozed filament onto the tower side wall after a tool change. They only matter when the tower is generated (more than one filament or tool). The side-scrape settings are only effective when `prime_tower_side_scrape` is on; the wiki prime tower page does not document any of them (unverified beyond source tooltips).

## `prime_tower_feedrate_factor` - Prime tower feedrate factor

- **Value type**: float, no unit (multiplier), min 0.01, default 1.0 (advanced)
- **What it does**: Scales the feedrate of prime/wipe tower extrusion when hotends are handled as extruders (multi-nozzle/hotend-rack machines). 1.0 is unchanged, below 1.0 slower, above 1.0 faster. Source says it does not affect all tower travel moves. A helper in source resolves it per nozzle diameter with 1.0 for all sizes.
- **When to change it**: Only on multi-hotend printers if tower prints are noisy, under-extruded, or slow.
- **Tradeoffs and interactions**: Lower is more reliable adhesion/less vibration but slower tool changes; higher shortens time but risks poor flow. Interacts with the max wipe tower print speed and filament volumetric speed limits (unverified).
- **Typical values**: 1.0 for all nozzles (0.4, 0.6) and materials; same for Marlin and Klipper. Reduce to 0.6-0.8 for TPU-like flexible filament only if the tower fails (unverified).
- **Gotchas**: No effect on ordinary single-extruder MMU/toolchanger setups, per tooltip wording. Min is 0.01 so 0 is rejected.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `prime_tower_ironing_speed` - Ironing speed

- **Value type**: float, mm/s, 1-100, default 10 (advanced)
- **What it does**: Speed of the prime tower ironing movements (the line ironing passes on wipe paths). Only relevant when `prime_tower_line_ironing` is on.
- **When to change it**: Slow it down if ironing passes drag or knock the tower; raise it to shorten tool changes.
- **Tradeoffs and interactions**: Faster saves time but ironing smooths less and may nudge the tower; slower costs time on each layer with a change. Depends on `prime_tower_line_ironing`.
- **Typical values**: 10 mm/s default for all nozzle sizes and materials; Marlin and Klipper alike.
- **Gotchas**: Not related to the object ironing speed setting; it is tower-only. Effect on actual toolpath not verified in source (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `prime_tower_line_ironing` - Line ironing

- **Value type**: bool, default true (advanced); project value 1
- **What it does**: Enables line ironing for prime tower wipe paths. A source comment says it is on by default because Orca's tower always line-ironed before the option existed.
- **When to change it**: Disable if ironing passes cause tower knocks or if you want faster tool changes; keep on for a smooth wipe surface that cleans the nozzle.
- **Tradeoffs and interactions**: On: cleaner wipe, a little more time. Off: faster, rougher tower top. Speed set by `prime_tower_ironing_speed`.
- **Typical values**: On for PLA, PETG, ASA/ABS. Keep on for TPU unless it drags (unverified).
- **Gotchas**: Turning off changes behavior relative to older Orca releases, which always ironed.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `prime_tower_line_width` - Line width

- **Value type**: float, mm, 0-5, default 0 (develop mode)
- **What it does**: Line width for the tower's normal wiping paths. 0 means auto-calculated from the nozzle diameter. Source helper for multi-nozzle values uses 0.4 mm line for a 0.2 nozzle and 0.8 mm for 0.4/0.6/0.8 nozzles.
- **When to change it**: Rarely; only if the tower walls or purge lines under- or over-extrude, or to make purge lines thicker for better color purge.
- **Tradeoffs and interactions**: Wider lines purge more per pass and are sturdier; narrower lines allow finer detail but more passes. Must stay printable for the nozzle (about 1.2x nozzle typical max, unverified).
- **Typical values**: 0 (auto) is right for 0.4 and 0.6 nozzles; PLA, PETG, ASA/ABS and TPU alike.
- **Gotchas**: Develop-mode setting; the multi-nozzle table only applies to multi-nozzle machines (unverified for normal printers).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `prime_tower_ramming_line_width` - Ramming line width

- **Value type**: float, mm, 0-5, default 0 (develop mode)
- **What it does**: Line width for prime tower nozzle-change (ramming) paths. 0 uses the built-in default mapping table.
- **When to change it**: Almost never; only for experiments on multi-nozzle machines with nozzle-change ramming.
- **Tradeoffs and interactions**: Wider ramming lines push more material per move but risk blobs; 0 keeps tested defaults.
- **Typical values**: 0 for all nozzle sizes and materials.
- **Gotchas**: Applies to nozzle-change ramming, which exists only on multi-nozzle/hotend-switching machines; irrelevant on ordinary single-nozzle printers (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `prime_tower_side_scrape` - Side scrape after tool change

- **Value type**: bool, default false (advanced); project value 0
- **What it does**: After a tool change and before the wipe line, moves the nozzle to the tower side wall and does a diagonal lift scrape (travel only, no extrusion), pushing the oozed filament stub onto the side wall instead of piling it on the tower top. Enabling it always disables depth shrinkage of the tower.
- **When to change it**: Enable when ooze stubs accumulate on the tower top and cause blobs, knocks, or tower collapse during long multi-color prints.
- **Tradeoffs and interactions**: Better tower reliability and cleaner wipes versus a bigger tower footprint (no shrinkage) and extra moves per tool change. Controls: `_face`, `_height`, `_length`, `_along_length`, `_point_spacing`, `_speed`.
- **Typical values**: Off by default for all sizes; try on for 0.4/0.6 nozzles with oozy PETG or TPU multi-color prints (unverified).
- **Gotchas**: Disables tower depth shrinkage regardless of `prime_tower_side_scrape_face`. Source tooltip only; no wiki or forum confirmation found.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `prime_tower_side_scrape_along_length` - Side scrape along-wall length

- **Value type**: float, mm, 0-50, default 2 (advanced)
- **What it does**: Upper bound for the empty travel along the side wall right after the diagonal scrape, before moving to the wipe line start; it smears the stub along the wall. Actual length is limited to the straight part of the wall, which on a rib tower can be a few mm.
- **When to change it**: Increase if stubs remain at the scrape point; 0 disables the smear.
- **Tradeoffs and interactions**: Longer smear cleans more but adds travel time; clamped by wall geometry. Needs `prime_tower_side_scrape`.
- **Typical values**: 2 mm default; 0-5 mm sensible for all materials (unverified).
- **Gotchas**: Actual travel may be much shorter than configured on rib towers.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `prime_tower_side_scrape_face` - Side scrape walls

- **Value type**: enum: left_right (Left and right), front_back (Front and back); default front_back (advanced); project value front_back
- **What it does**: Chooses which pair of opposite tower walls the scrape runs on.
- **When to change it**: Pick the pair that is nearer free space, or that matches the toolhead path and avoids hitting the object or wall of the bed/clips.
- **Tradeoffs and interactions**: No quality tradeoff beyond collisions with neighbouring objects; needs `prime_tower_side_scrape`.
- **Typical values**: front_back default; left_right if objects sit in front/behind the tower.
- **Gotchas**: Enabling the scrape disables depth shrinkage regardless of the choice.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `prime_tower_side_scrape_height` - Side scrape lift height

- **Value type**: float, mm, 0.1-10, default 1.5 (advanced)
- **What it does**: How far the nozzle descends below the current wipe tower top before the diagonal scrape. Clamped so the nozzle stays above the tower's brim and first layer; layers without room get no scrape.
- **When to change it**: Raise for a bigger scrape against more of the wall; lower on short towers.
- **Tradeoffs and interactions**: Deeper scrape smears more but risks collisions with lower layers; no scrape on the first layers.
- **Typical values**: 1.5 mm default; about 1-3 mm for 0.4 and 0.6 nozzles (unverified).
- **Gotchas**: Early layers are skipped silently by design.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `prime_tower_side_scrape_length` - Side scrape length

- **Value type**: float, mm, 0.1-20, default 2 (advanced)
- **What it does**: Horizontal distance the nozzle travels inward from the side wall during the diagonal scrape.
- **When to change it**: Increase if the stub is not fully removed; decrease if the toolhead hits things.
- **Tradeoffs and interactions**: Longer scrapes cost time and may wipe the tower interior; shorter might not detach the stub.
- **Typical values**: 2 mm default; 2-5 mm for 0.6 (unverified).
- **Gotchas**: None known.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `prime_tower_side_scrape_point_spacing` - Side scrape point spacing

- **Value type**: float, mm, 0.5-50, default 1 (advanced)
- **What it does**: Target distance between consecutive scrape start points along one side wall, spreading scrapes over both walls so stubs do not pile at one spot. The point count derives from spacing and the straight wall length, so effective spacing may be smaller.
- **When to change it**: Increase if stubs still stack at specific positions is not the cause; decrease spacing to spread more finely.
- **Tradeoffs and interactions**: Smaller spacing spreads ooze more evenly; larger concentrates it. Needs `prime_tower_side_scrape`.
- **Typical values**: 1 mm default for all nozzle sizes.
- **Gotchas**: Effective spacing can be smaller on short straight walls.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `prime_tower_side_scrape_speed` - Side scrape speed

- **Value type**: float, mm/s, 1-2000, default 1400 (advanced)
- **What it does**: Movement speed of the diagonal side scrape.
- **When to change it**: Lower if the fast move shakes the tower or printer; higher is rarely needed.
- **Tradeoffs and interactions**: Fast scrapes shave time but may rattle and rely on acceleration limits; machine acceleration and max speed caps apply (unverified).
- **Typical values**: 1400 mm/s default; 200-500 on bed-slingers or weak frames (unverified).
- **Gotchas**: Default is very high; the real speed is bounded by printer limits (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

