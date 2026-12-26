# printer > Extruder > Basic information

Settings type: printer. Settings page: Extruder > Basic information.

This group holds the per-extruder hardware description: nozzle diameter, nozzle material, the internal nozzle volume used for flush calculations, the maximum Z reach of each extruder, and (in the newer collision-volume feature) keep-out volumes owned by one extruder. All are vector options with one value per extruder, so single-extruder printers only use the first entry. The nozzle diameter drives line widths, layer height limits and flow; the others matter mostly on multi-extruder, multi-material or Bambu-style machines. The list of keys in the group repeats some keys (extruder_printable_height, nozzle_type, nozzle_volume appear twice); each is documented once below.

## `extruder_bed_exclude_volumes` - Extruder collision volumes

- **Value type**: strings (one string per extruder). Polygon plus optional Z-range text in the same format as the shared "Collision volumes" (bed_exclude_volumes) option. Default: one empty string.
- **What it does**: Defines keep-out volumes that apply only to this extruder. It is only used when the printer's collision volume mode (bed_exclude_volume_mode) is "Individual per extruder" (other modes: "Shared by all nozzles", "Toolhead-relative (nozzle offsets)"). Empty means no collision volumes for that extruder. Each entry is validated against printable_height; an invalid entry raises "Invalid per-extruder collision volume definition." Automatic arrangement conservatively uses the bounding box of a non-convex volume.
- **When to change it**: Multi-extruder/toolchanger printers where different toolheads cannot reach, or collide with, different parts of the bed or frame (clips, a purge bucket, a dock). Leave empty on ordinary single-extruder printers.
- **Tradeoffs and interactions**: Ignored unless the mode is per extruder. Arrange treats non-convex shapes as bounding boxes, so concave keep-outs waste bed area. Related: bed_exclude_volumes, bed_exclude_volume_mode, extruder_offset, master_extruder_id.
- **Typical values**: Empty string for essentially all printers (0.4/0.6 nozzles, any material, Marlin or Klipper). Only toolchanger or IDEX profiles would fill it.
- **Gotchas**: Recent feature, sparsely documented; the wiki page for extruder basic information does not mention it. Format details come from the source validator only. Invalid text is rejected at validation.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_basic_information (does not cover it)

## `extruder_printable_height` - Extruder printable height

- **Value type**: floats (nullable), mm, min 0, max 214700. One value per extruder. Default 0.
- **What it does**: Maximum printable height of this extruder, limited by the printer mechanism (for example, one toolhead of a dual-extruder machine reaching less Z than the other). The GUI only shows the line when the printer has exactly 2 extruders, and it is greyed out for some geometry reasons in Tab.cpp. 0 means no per-extruder limit, so the printer-wide printable_height applies (inference from the default of 0 and the description; unverified).
- **When to change it**: Dual-extruder printers where one nozzle can't reach the full height, e.g. the idle nozzle hits the gantry or the carriage sits lower. Not for single-extruder printers.
- **Tradeoffs and interactions**: Bounds printable_height per extruder; objects using a limited extruder above that height are flagged as not printable. Used when assigning filaments to extruders (GCode.cpp passes get_extruder_printable_height to the toolchange ordering code). The wiki lists it under "Extruder layer height limits" near min/max layer height.
- **Typical values**: 0 for single-extruder; for dual-nozzle Bambu-style printers values slightly differing from the machine height. Independent of nozzle size or material; same for Marlin and Klipper.
- **Gotchas**: Hidden on single-extruder profiles, so setting it there is not possible in the GUI. Source comments say it is independent of extruder_printable_area.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_basic_information

## `nozzle_type` - Nozzle type

- **Value type**: enums (nullable), one per extruder. Values: undefine (Undefined), hardened_steel (Hardened steel), stainless_steel (Stainless steel), tungsten_carbide (Tungsten carbide), brass (Brass). Default: undefine.
- **What it does**: Records the metallic material of the nozzle, which determines abrasion resistance and which filaments can be printed. It is a label for the slicer: it does not change motion, temperature or flow. Its use is warning/validation logic (for example Bambu printer sync and abrasive-filament checks; unverified how far Orca enforces this outside Bambu printers).
- **When to change it**: When you swap to a hardened steel, tungsten carbide or stainless nozzle (needed for CF/GF or glow-in-the-dark filaments) so the profile reflects reality and any abrasive-filament warnings are correct. Set Undefined if unknown.
- **Tradeoffs and interactions**: Purely informational for most printers; no speed or quality effect. Steel/carbide nozzles conduct heat worse than brass, so you may need higher temperatures or lower flow, but that is done in the filament settings, not here.
- **Typical values**: Brass for stock 0.4 PLA/PETG/ASA/TPU; hardened steel or tungsten carbide for CF/GF filaments and often for 0.6 nozzles used with abrasive material.
- **Gotchas**: Not documented in the wiki page (page says nothing about it). Changing it does not change G-code temperatures.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_basic_information (no entry)

## `nozzle_volume` - Nozzle volume

- **Value type**: floats (nullable), mm³, one per extruder. Default 0.
- **What it does**: Volume of the nozzle between the filament cutter and the end of the nozzle. In multi-material flushing, the flush volume matrix is built from colour-pair scores plus the printer's nozzle volume (one source gives 107 mm³ for an X1 Carbon as an example), so this is the filament that must be pushed out to clear the old colour.
- **When to change it**: Multi-material printers with a filament cutter (Bambu AMS style) where purge amounts look wrong. Irrelevant for single-extruder, single-material printing.
- **Tradeoffs and interactions**: Larger value means larger default flush volumes and more waste; too small risks colour contamination. Interacts with the flush volume matrix (Recalculate), flush multiplier and wipe/prime tower.
- **Typical values**: 0 for printers without a cutter/MMU; Bambu profiles ship machine specific values (about 100 mm³ range for X1C per the source mentioned above). Same for any nozzle size and material (unverified for 0.6 nozzles, which presumably have a larger internal volume).
- **Gotchas**: Label is generic but the meaning is cutter-to-tip volume. Flush calculation caps differ by slicer (Bambu Studio 900 mm³, Orca 20000 per pair per the cited source).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_basic_information ; https://help.simplyprint.io/en/article/how-to-configure-wipe-tower-and-flush-volumes-10xp8ax/ (via search snippet) ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `nozzle_diameter` - Nozzle diameter

- **Value type**: floats, mm, max 100, one per extruder. Default 0.4.
- **What it does**: The physical orifice diameter of each nozzle. It is the reference for default line widths (percent-based widths are of nozzle diameter), allowed layer height range (layer height must not exceed about the nozzle diameter; max_layer_height is typically capped at 75-80% of it), minimum feature size, and flow volume calculations. Changing it does not change the printer: it must match the installed nozzle. The wiki also notes that different diameters per extruder can be used (mixed nozzle sizes guide).
- **When to change it**: Whenever you physically swap nozzles (0.2, 0.4, 0.6, 0.8). Also pick the correct printer/nozzle preset instead of editing when possible.
- **Tradeoffs and interactions**: Larger nozzle: faster, stronger, coarser detail; smaller: finer detail, slower. Drives line widths, min/max layer height, retraction and volumetric speed needs (a 0.6 needs higher max volumetric speed), and sparse infill/gap behaviour.
- **Typical values**: 0.4 mm standard; layer heights 0.08-0.32; 0.6 mm: layer heights 0.2-0.45, line width about 0.62-0.7, higher max volumetric speed (PLA ~20-25 mm³/s on a good hotend); PETG, ASA/ABS lower (~10-15 mm³/s); TPU much lower (about 3-8 mm³/s). Marlin and Klipper identical here.
- **Gotchas**: Mismatch with the real nozzle causes wrong extrusion width and layer-height validation errors; changing diameter does not auto-rescale speeds or retraction. Max value 100 is only a UI bound.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/printer_extruder_basic_information ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
