# process > Others > Special mode

Settings type: process. Settings page: Others > Special mode.

This group holds whole-print behaviour switches: spiral (vase) mode and its smoothing and flow-ramp tuning, how the mesh is interpreted when slicing, whether multiple objects print layer-by-layer or one-by-one and in what order, and Bambu-oriented timelapse and clumping-detection features. Spiral options only matter when spiral_mode is on; smoothing options depend on spiral_mode_smooth; timelapse and clumping detection need a prime tower and conflict with by-object sequence and spiral mode.

## `spiral_mode` - Spiral vase

- **Value type**: bool (0/1). Simple mode.
- **What it does**: Turns the model into a single-wall print with solid bottom layers; the outer contour rises continuously in Z so there is no seam and no layer changes. Top layers are forced to zero. A global spiral vase overrides height-range spiral modifiers (range_spiral_mode in the source is the per-Z-band variant).
- **When to change it**: Vases, cups, lampshades, decorative shells where a seamless single-wall look or very fast print is wanted. Keep it off for anything needing infill, top surfaces or multiple walls.
- **Tradeoffs and interactions**: Very fast, no seam, minimal retraction/travel; but no infill, no top surface, weak and only as watertight as the single line. Needs Traditional timelapse (wiki). Clumping detection is disabled when it is on. Wall count, bottom layers and line width determine the result.
- **Typical values**: Off by default. When used: 0.4 nozzle for decorative parts; 0.6 or 0.8 nozzle gives thicker, stronger, more watertight walls (obico). PLA often printed 5-10 C hotter for better fusion in water-holding vases; PETG gives better layer adhesion. Same on Marlin and Klipper.
- **Gotchas**: Users report a Z seam when retraction is enabled that is not visible in preview (issue #4298). On Bambu A1/A1 mini no timelapse video is generated in spiral mode (wiki). Two-wall vases are not supported (unverified, from a search snippet).
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/others/others_settings_special_mode ; https://www.obico.io/blog/orca-slicers-spiral-vase-vase-mode-a-deep-dive/ ; https://github.com/SoftFever/OrcaSlicer/issues/4298

## `spiral_mode_smooth` - Smooth Spiral

- **Value type**: bool (0/1). Simple mode. Only meaningful with spiral_mode.
- **What it does**: Also smooths X and Y moves of the spiral, so there is no visible seam even on non-vertical walls (the plain spiral only smooths Z). Reveals Max XY Smoothing.
- **When to change it**: Organic, rounded vases where a small seam/step remains where the contour start drifts. Leave off for hard-edged or faceted models.
- **Tradeoffs and interactions**: Smoother outer surface versus possible geometry distortion bounded by spiral_mode_max_xy_smoothing. Wiki warns it may not work as expected with absolute E distances; the flow-ramp options need relative E.
- **Typical values**: On for round vases, off for hard edges; independent of nozzle size and firmware (use relative extrusion on Klipper and Marlin).
- **Gotchas**: Issue #4298 (closed not planned): with smoothing on, hard-edged models came out as a "complete mess" even at default 200%; contributors traced it to tiny extrusions near segment starts and found no complete fix. Workaround: enable only on rounded models.
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/others/others_settings_special_mode ; https://github.com/SoftFever/OrcaSlicer/issues/4298

## `spiral_mode_max_xy_smoothing` - Max XY Smoothing

- **Value type**: float or percent, mm or % (of nozzle diameter), range 0 to 1000. Advanced mode. Default 200% (source and wiki search result; PrintConfig range variant confirmed 200%, 0-1000).
- **What it does**: Maximum distance a point may be moved in XY to achieve a smooth spiral. A % is computed against nozzle diameter (200% on 0.4 = 0.8 mm). 0 allows no movement, i.e. effectively no smoothing.
- **When to change it**: Lower it (e.g. 20%, the wiki CLI example, or tens of %) when smooth spiral distorts detail or sharp corners; raise it only for very gentle curves needing stronger smoothing.
- **Tradeoffs and interactions**: Higher = smoother but more shape distortion. Only applies when spiral_mode and spiral_mode_smooth are on.
- **Typical values**: 200% default; 20-100% for models with features. Scales with nozzle diameter when given as %, so 0.4 and 0.6 behave proportionally.
- **Gotchas**: Default 200% was reported destructive on hard-edged models (issue #4298).
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/others/others_settings_special_mode ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://github.com/SoftFever/OrcaSlicer/issues/4298

## `spiral_starting_flow_ratio` - Spiral starting flow ratio

- **Value type**: float, 0 to 1. Advanced mode. Default 0.
- **What it does**: Flow ratio at the start of the transition from the last bottom layer into the spiral. Normally flow ramps 0% to 100% across the first loop, which can under-extrude there. 0 keeps the old full ramp from nothing; a higher value (e.g. 1) starts at that fraction of full flow.
- **When to change it**: Gap, hole or thin spot where the spiral begins above the solid bottom.
- **Tradeoffs and interactions**: Too high can cause a blob at the transition. Wiki says it applies only with relative E distances enabled.
- **Typical values**: 0 default; try 0.5-1 if under-extrusion at the start (unverified, no source gave tuned values). Same for all nozzles and firmware.
- **Gotchas**: Does nothing with absolute extrusion.
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/others/others_settings_special_mode ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `spiral_finishing_flow_ratio` - Spiral finishing flow ratio

- **Value type**: float, 0 to 1. Advanced mode. Default 0.
- **What it does**: Flow ratio at the end of the spiral. Normally flow ramps 100% to 0% over the last loop, which can leave under-extrusion at the top rim. A higher value keeps more flow through the end.
- **When to change it**: Thin, gappy or ragged top rim of a vase.
- **Tradeoffs and interactions**: Higher gives a fuller final loop but may leave a small bump at the end. Only with relative E distances.
- **Typical values**: 0 default; 0.5-1 if the rim is under-extruded (unverified). Same across nozzles/firmware.
- **Gotchas**: Ineffective with absolute E.
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/others/others_settings_special_mode ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `slicing_mode` - Slicing Mode

- **Value type**: enum. Regular (`regular`), Even-odd (`even_odd`), Close holes (`close_holes`). Advanced mode.
- **What it does**: Regular slices normally. Even-odd applies the even-odd fill rule so nested/overlapping outlines alternate between solid and hole; made for 3DLabPrint airplane models whose overlapping bodies are not valid solids. Close holes fills every hole in each layer's outlines, including intended ones.
- **When to change it**: Even-odd for 3DLabPrint thin-wall airplane STLs or meshes with overlapping shells that slice wrongly. Close holes when holes are mesh defects/artifacts.
- **Tradeoffs and interactions**: Close holes destroys intentional openings. Even-odd can invert wrongly-overlapped geometry on ordinary models. Regular is correct for nearly everything.
- **Typical values**: Regular always, except the cases above. Material, nozzle and firmware independent.
- **Gotchas**: Even-odd alone does not guarantee a good thin-wall plane print (3DLabPrint FAQ, from search snippet, unverified). Inherited from PrusaSlicer 2.4 "Slicing Mode" (Positive / Even-Odd / Close holes) and Bambu Studio special slicing modes.
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/others/others_settings_special_mode

## `print_sequence` - Print sequence

- **Value type**: enum. By layer (`by layer`), By object (`by object`). Simple mode.
- **What it does**: By layer prints all objects layer by layer. By object finishes each object before the next, in object-list order.
- **When to change it**: By object to cut stringing between separate parts, to keep a failed object from ruining others, or per-object settings; also when objects need cooling time between layers is not wanted. By layer for speed, many parts, multi-colour.
- **Tradeoffs and interactions**: By object needs larger spacing between objects and obeys extruder clearance radius and height-to-lid/height-to-rod; only the last object can use full height, earlier ones must stay under the clearance height. More total time (more travel). Not supported with Smooth timelapse or clumping detection with more than one object; Traditional timelapse unsupported with by-object on A1/A1 mini. In by-layer mode the clearance check never runs.
- **Typical values**: By layer default. By object on Klipper/Marlin works the same but depends on gantry geometry; set clearance values correctly. Same for 0.4/0.6.
- **Gotchas**: Tall earlier objects collide with the gantry; sort objects by Height so the tallest is last (wiki Order By). Open PRs #15195 and #15544 refine the height check (unverified).
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/others/others_settings_special_mode

## `print_order` - Intra-layer order

- **Value type**: enum. Default (`default`), As object list (`as_obj_list`), Best of all (shortest path) (`best_of`), Snake (`snake`). Advanced mode.
- **What it does**: Order in which instances/islands are visited within a layer. Default: shortest closed path for up to ten instances, nearest-neighbor with 2-opt refinement for more. As object list: no optimisation, object-list order (by object also uses this). Best of all: tries all strategies, keeps the shortest; instance order fixed once per print, island order per layer; slower slicing. Snake: serpentine rows for grids of small parts. With several filaments, minimising tool changes takes priority.
- **When to change it**: Snake for grids of many small parts; As object list for predictable manual order or debugging; Best of all to squeeze travel on dense plates.
- **Tradeoffs and interactions**: Shorter travel means less ooze and may make z-hop and avoid-crossing-walls unnecessary. Best of all costs slicing time. Reorder the list via drag or right-click plate > Order By (Name, Filament, Height, Size).
- **Typical values**: Default for most plates; independent of nozzle, material and firmware.
- **Gotchas**: Ordering applies per island except in As object list. Sorting by filament reduces swaps with by-object.
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/others/others_settings_special_mode

## `timelapse_type` - Timelapse

- **Value type**: enum. Traditional (`0`), Smooth (`1`). Simple mode. Shown only for Bambu Lab printers.
- **What it does**: With timelapse recording on, the chamber camera takes a snapshot after each layer. Traditional takes it without a prime tower (movement depends on the printer's Timelapse G-code). Smooth moves the head to the excess chute for the snapshot and wipes leaked filament on the prime tower the next layer.
- **When to change it**: Smooth if Traditional leaves blobs/surface flaws from the pause. Traditional for speed or for spiral vase.
- **Tradeoffs and interactions**: Smooth requires a prime tower on every layer even for one filament; selecting it offers to enable the tower, turns off No sparse layers, and is not supported with by-object and multiple objects. Smooth is slower and uses more filament (forum report, unverified). Spiral vase requires Traditional.
- **Typical values**: Traditional default. Non-Bambu (Klipper/Marlin): option is hidden; use Timelapse G-code (e.g. TIMELAPSE_TAKE_FRAME) in machine settings; it parks but does not handle ooze (issue #4146 snippet, unverified).
- **Gotchas**: The wiki does not state the 0/1 mapping explicitly; labels here follow metadata order (0 Traditional, 1 Smooth). Issue #9029: lines from prime tower to model in Traditional multicolour (status unverified).
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/others/others_settings_special_mode

## `enable_wrapping_detection` - Enable clumping detection

- **Value type**: bool (0/1). Advanced mode. Shown only for supported Bambu printers (H2D, H2D Pro, H2C, P2S).
- **What it does**: Inserts the printer's Clumping detection G-code every layer (Bambu profiles check only a few early layers, e.g. 4, 11, 20 on H2D per Bambu docs, unverified here) to probe whether filament has clumped around the nozzle. Internal key name is "wrapping_detection".
- **When to change it**: Enable on supported printers for unattended prints prone to nozzle blobs; disable if it causes failed prints or you do not want a prime tower.
- **Tradeoffs and interactions**: Requires a prime tower even for single filament. Detection area is reserved on the plate; slicing errors if an object or tower overlaps it. Unsupported with by-object and more than one object; turned off by spiral vase; No sparse layers has no effect when enabled. Reported not to work with TPU and not fail-proof (unverified, search snippets).
- **Typical values**: Off on non-Bambu printers (hidden). Material and nozzle size not documented beyond the above.
- **Gotchas**: A forum user needed it off to finish a PETG-CF print because of the added tower (unverified). No effect on Klipper/Marlin machines.
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/others/others_settings_special_mode
