# printer > Ungrouped part 1

Settings type: printer. Settings page: Printer > Basic information (plus hidden/preset-identity keys).

This group holds printer-preset identity (technology, model, variant), bed visuals and geometry extensions (custom texture/model, per-extruder printable area, parallel printheads), plugin references, a fan timing option, and a multi-lane feed map. Most are rarely edited by hand; they are set by vendor profiles or by the bed-shape dialog and matter mainly for profile inheritance, multi-toolhead machines and cosmetics.

## `printer_technology` - Printer technology

- **Value type**: enum; allowed values FFF, SLA (default FFF).
- **What it does**: Declares whether the preset is for filament (FFF) or resin (SLA) printing. Orca only slices FFF; the source tooltip is commented out and the default is FFF (PrintConfig.cpp).
- **When to change it**: Never in OrcaSlicer.
- **Tradeoffs and interactions**: Determines which preset collections/tabs apply; SLA is a PrusaSlicer legacy.
- **Typical values**: FFF for all nozzle sizes, materials and firmware.
- **Gotchas**: Setting SLA gives a preset Orca cannot slice (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `extruder_printable_area` - Extruder printable area

- **Value type**: other (list of point groups, one per extruder); default empty.
- **What it does**: Per-extruder printable region, for multi-extruder machines where each nozzle reaches only part of the bed. Empty means every extruder uses the full printable_area. Default is an empty point-group list (PrintConfig.cpp); no tooltip.
- **When to change it**: Dual-nozzle/IDEX style machines where each head cannot reach the whole bed.
- **Tradeoffs and interactions**: Restricts placement/arrangement per extruder; works with printable_area.
- **Typical values**: Empty for single-extruder printers (0.4 / 0.6, any material, Marlin or Klipper).
- **Gotchas**: No documentation found; semantics partly inferred (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `support_parallel_printheads` - Support parallel printheads

- **Value type**: bool (default false).
- **What it does**: Enables printer settings for machines that can use multiple printheads in parallel (tooltip, PrintConfig.cpp).
- **When to change it**: Only for machines with several independent printheads printing simultaneously.
- **Tradeoffs and interactions**: Unlocks `parallel_printheads_bed_exclude_areas`.
- **Typical values**: Off (0) for ordinary single-head printers such as the Prusa MK3S.
- **Gotchas**: Newer feature, little community discussion found (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `parallel_printheads_bed_exclude_areas` - Parallel printheads bed exclude areas

- **Value type**: strings (list); default empty.
- **What it does**: Ordered list of bed exclude areas by parallel printhead count: item 1 applies with one printhead, item 2 with two, etc. An empty item means no excluded area.
- **When to change it**: When using N parallel heads shrinks the usable bed (heads collide at edges).
- **Tradeoffs and interactions**: Only meaningful with `support_parallel_printheads` on; similar in spirit to bed_exclude_area (wiki: excluded areas block models, not toolhead travel).
- **Typical values**: Empty for single-head printers.
- **Gotchas**: Index is by head count, not extruder id.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_printable_space

## `bed_custom_texture` - Bed custom texture

- **Value type**: string (file path or asset reference); default empty.
- **What it does**: SVG or PNG image drawn on the bed in the 3D view. Cosmetic only. Can reference an installed printer asset pack so the preset is portable.
- **When to change it**: To show your actual build plate (PEI pattern, logo) in the viewport.
- **Tradeoffs and interactions**: No effect on G-code. Set via Printable space > Bed Shape dialog. Pairs with `bed_custom_model` and `printer_asset_plugins`.
- **Typical values**: Empty (vendor default).
- **Gotchas**: A local path is not portable across machines; with an asset pack not installed, the vendor bed is drawn with a notice and slicing still works. Older issue #695 reported textures not displaying (reported via search, not opened).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_printable_space, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `bed_custom_model` - Bed custom model

- **Value type**: string (STL path or asset reference); default empty.
- **What it does**: STL used to draw the bed in the 3D view (wiki: custom bed outline).
- **When to change it**: Cosmetic fidelity for unusual beds or printer frames.
- **Tradeoffs and interactions**: Visual only; same portability caveats as `bed_custom_texture`.
- **Typical values**: Empty.
- **Gotchas**: Local paths do not travel with shared presets.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information_printable_space, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `printer_asset_plugins` - Printer asset plugins

- **Value type**: strings (list); develop-mode; default empty.
- **What it does**: Lists resource printer-asset plugins whose bed model or texture this printer uses (tooltip).
- **When to change it**: Managed automatically when picking a bed model/texture from an asset pack.
- **Tradeoffs and interactions**: Gives portable references used by `bed_custom_model` / `bed_custom_texture`.
- **Typical values**: Empty.
- **Gotchas**: Develop-mode only; do not hand-edit.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `printer_plugins` - Printer plugins used

- **Value type**: strings (list), format name;uuid;capability; develop-mode; default empty.
- **What it does**: Records plugin capabilities the printer preset depends on.
- **When to change it**: Set by plugin installation/selection, not by hand.
- **Tradeoffs and interactions**: Preset may need the plugin installed on other machines.
- **Typical values**: Empty.
- **Gotchas**: Develop-mode only.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `fan_speedup_time` - Fan speed-up time

- **Value type**: float, seconds; default 0; label is empty in metadata (shown in the Cooling Fan section as "Fan speed-up time").
- **What it does**: Emits fan commands this many seconds before their target time, to compensate fan spin-up. Assumes infinite acceleration, considers only G0/G1 moves (no arc fitting), will not move commands across custom G-code (a barrier) nor into start G-code if "only custom start G-code" is on. 0 disables. (Metadata description; wiki-search summary agreed.)
- **When to change it**: Overhangs/bridges get cooled too late because the fan needs ~0.5-1 s to spin up, especially with "only overhangs" cooling.
- **Tradeoffs and interactions**: Earlier fan start improves overhang cooling; too large cools non-overhang areas. Related to fan kick-start time, `overhang_fan_speed`, and "no cooling for first layers".
- **Typical values**: 0 (off) default; ~0.5-1.0 s when used (unverified). Same for 0.4/0.6, Marlin or Klipper.
- **Gotchas**: Issue #7850 reports the initial M106 S0 can go missing when non-zero, possibly tied to "No cooling for the first N layers" > 0 (from search result snippet).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_basic_information

## `lane_feeds` - Toolhead each lane feeds

- **Value type**: string; comma list, e.g. 1,1,2,3,4; entries may be `toolhead:nozzle` like 1:3; default empty.
- **What it does**: For multi-lane feeders (MMU, AFC, nozzle-rack feeder), lists which toolhead each lane feeds, in lane order, toolheads numbered from 1 (1 = T0). Empty means every toolhead has one lane.
- **When to change it**: Multi-toolhead machines with filament switchers feeding each head (e.g. 1,1,2,2).
- **Tradeoffs and interactions**: Affects filament-to-extruder mapping and purge/flush logic.
- **Typical values**: Empty on single-extruder printers (including MK3S without MMU).
- **Gotchas**: No source definition found in the fetched part of PrintConfig.cpp (only helper mentions); newer feature.
- **Sources**: none beyond metadata description (unverified)

## `printer_model` - Printer type

- **Value type**: string; metadata description "Type of the printer."
- **What it does**: Identifies the vendor printer model (e.g. Prusa MK3S) for profile inheritance, bed/thumbnail assets and compatibility conditions in filament/process presets.
- **When to change it**: Do not; changing breaks compatible_printers matching. Cloning to a new model needs a matching vendor entry.
- **Tradeoffs and interactions**: Used with `printer_variant` (nozzle) to match compatibility conditions.
- **Typical values**: Vendor-defined string.
- **Gotchas**: Free text; a mismatch makes vendor filament/process presets disappear (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp (definition not found in the part read)

## `printer_variant` - Printer variant

- **Value type**: string, usually the nozzle diameter (project value 0.6).
- **What it does**: Names the variant of the printer model, in vendor profiles the nozzle diameter (0.4, 0.6...), used in profile naming and compatibility.
- **When to change it**: Only when creating a profile for a different nozzle; does not change the actual nozzle diameter (that is `nozzle_diameter`).
- **Tradeoffs and interactions**: Should agree with nozzle_diameter, otherwise process presets for the wrong nozzle show or hide.
- **Typical values**: 0.4, 0.6, 0.8.
- **Gotchas**: Label only; slicing uses nozzle_diameter (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp (definition not found in the part read)
