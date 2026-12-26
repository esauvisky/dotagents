# filament > Filament > Basic information

Settings type: filament. Settings page: Filament > Basic information.

This page holds the identity and bookkeeping data of a filament profile (color, type, vendor, density, price), a few physical properties the slicer uses for decisions (diameter, softening temperature, recommended temperature range, shrinkage), and multi-tool fields (idle temperature, ramming length). Only diameter, type, shrinkage and idle temperature change generated G-code or geometry; most other fields drive UI warnings or statistics.

## `default_filament_colour` - Default color

- **Value type**: strings (per filament); color hex string such as `#RRGGBB`; default `""`. Mode: advanced.
- **What it does**: Default color of the filament profile. Right click resets it to the system default. An empty string means no default color set. Its use is UI-only.
- **When to change it**: When you want a new project using this profile to start with the right color on the plate preview.
- **Tradeoffs and interactions**: No effect on G-code. The per-project `filament_colour` ("Only used as a visual help on UI") is the live value; this one seeds it.
- **Typical values**: Not material dependent. Empty is fine.
- **Gotchas**: Easily confused with `filament_colour`, which is the per-project slot color. None otherwise known.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://github.com/SoftFever/OrcaSlicer/wiki/material_basic_information

## `required_nozzle_HRC` - Required nozzle HRC

- **Value type**: ints, 0 to 500, default 0. Mode: develop (hidden unless developer mode is on).
- **What it does**: Minimum Rockwell C hardness of the nozzle required for this filament. 0 means no check. Compared against the printer's nozzle HRC (Bambu-style nozzle info) to warn or block.
- **When to change it**: For abrasive filaments (CF, GF, glow, metal-filled) on printers that expose a nozzle hardness setting. Bambu profiles use values around 40 for abrasive filaments (unverified).
- **Tradeoffs and interactions**: Only a safety check, it does not alter the print. Useful only if the printer profile declares its nozzle hardness (mainly Bambu printers).
- **Typical values**: 0 for PLA/PETG/ABS/ASA/TPU on any nozzle size; about 40 for CF/GF filaments (unverified).
- **Gotchas**: Hidden in non-developer mode. Does nothing on Klipper/Marlin printers without nozzle hardness data (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://www.orcaslicer.com/wiki/material_settings/filament/material_basic_information

## `filament_diameter` - Diameter

- **Value type**: floats, mm, min 0, default 1.75.
- **What it does**: Filament diameter used to convert volumetric flow into E-axis lengths in G-code. Wrong values scale all extrusion by (real/entered)^2.
- **When to change it**: Use 2.85 / 3.0 for 3 mm filament systems. Otherwise leave 1.75. If your spool measures consistently off (say 1.72), prefer tuning flow ratio instead.
- **Tradeoffs and interactions**: Interacts with flow ratio and pressure advance calibration: calibrate after fixing diameter. Ignored when the printer uses volumetric extrusion (`use_volumetric_e`) in G-code, where the firmware applies its own diameter.
- **Typical values**: 1.75 for virtually all 0.4 and 0.6 nozzle setups, any material; Klipper and Marlin identical.
- **Gotchas**: The tooltip says it must be precise, but real spool variance is usually handled via flow ratio.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://www.orcaslicer.com/wiki/material_settings/filament/material_basic_information

## `filament_type` - Type

- **Value type**: strings, open enum with show_value; default PLA. Allowed: ABS, ABS-CF, ABS-GF, ASA, ASA-CF, ASA-GF, ASA-AERO, BVOH, CoPE, EVA, FLEX, HIPS, PA, PA-CF, PA-GF, PA6(-CF/-GF), PA11(-CF/-GF), PA12(-CF/-GF), PAHT(-CF/-GF), PC, PC-ABS, PC-CF, PC-PBT, PCL, PCTG, PE(-CF/-GF), PEI-1010(-CF/-GF), PEI-9085(-CF/-GF), PEEK(-CF/-GF), PEKK(-CF), PES, PET(-CF/-GF), PETG(-CF/-GF), PHA, PI, PLA, PLA-AERO, PLA-CF, POM, PP(-CF/-GF), PPA-CF, PPA-GF, PPS(-CF), PPSU, PSU, PVA, PVB, PVDF, SBS, TPI, TPS, TPU.
- **What it does**: Declares the base material. The slicer uses it for coefficients such as brim width and temperature warnings, for compatibility checks between filaments sharing a plate (mixing incompatible types in one print is warned), and for material-dependent behaviors such as chamber/bed temperature warnings and default handling of enclosed-printer features.
- **When to change it**: When you create a custom profile; pick the nearest type. Wrong type produces wrong warnings or brim/adhesion defaults.
- **Tradeoffs and interactions**: Works with `temperature_vitrification` and print-side checks (e.g. high-temp materials in an open printer). Profile-name or custom G-code conditions often test `filament_type` (e.g. `{if filament_type[0]=="PLA"}`), so changing it can change start G-code behavior.
- **Typical values**: PLA, PETG, ABS/ASA, TPU as named; use PLA-CF/PETG-CF for fibre-filled.
- **Gotchas**: Free-text allowed (open enum); a misspelled type will not match G-code conditions or material tables (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://www.orcaslicer.com/wiki/material_settings/filament/material_basic_information

## `filament_soluble` - Soluble material

- **Value type**: bools, default false. Mode: advanced.
- **What it does**: Marks the filament as soluble (PVA, BVOH, HIPS in limonene). Soluble filaments are offered for support and support-interface filament selection and treated specially for multi-material prints.
- **When to change it**: Enable for PVA/BVOH/HIPS profiles.
- **Tradeoffs and interactions**: Used with `filament_is_support`. Requires multi-material hardware (AMS, MMU, toolchanger) to be useful.
- **Typical values**: false for PLA/PETG/ABS/ASA/TPU; true for PVA, BVOH.
- **Gotchas**: Does not change temperatures or speeds itself. None known.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://github.com/SoftFever/OrcaSlicer/wiki/material_basic_information

## `filament_is_support` - Support material

- **Value type**: bools, default false. Mode: advanced.
- **What it does**: Flags the filament as a support material, so it is suggested for support and interface filament selection and can be excluded from regular object assignment.
- **When to change it**: Enable for dedicated support filaments (e.g. PLA support, PETG breakaway, HIPS, PVA).
- **Tradeoffs and interactions**: Pairs with `filament_soluble`, `filament_adhesiveness_category`; only meaningful with more than one filament.
- **Typical values**: false by default; true for dedicated support filaments.
- **Gotchas**: Single-extruder printers see no effect. None known.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://github.com/SoftFever/OrcaSlicer/wiki/material_basic_information

## `filament_density` - Density

- **Value type**: floats, g/cm³, min 0, default 0. Mode: advanced.
- **What it does**: Used only for statistics: filament weight estimates (grams) from extruded volume.
- **When to change it**: To get correct weight estimates. Does not affect print quality.
- **Tradeoffs and interactions**: Together with `filament_cost` gives the cost estimate. A 0 density gives 0 g weight.
- **Typical values**: PLA 1.24, PETG 1.27, ABS 1.04, ASA 1.07, TPU 1.20 to 1.22; CF blends somewhat higher. Same for any nozzle and firmware.
- **Gotchas**: Source default is 0, so custom profiles with no density report zero weight/cost (inferred from source default).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://www.orcaslicer.com/wiki/material_settings/filament/material_basic_information

## `filament_adhesiveness_category` - Adhesiveness Category

- **Value type**: ints, min 0, default 0. Mode: develop.
- **What it does**: Tooltip is only "Filament category." It is a Bambu-derived grouping used to decide whether materials stick to each other (e.g. for support interface/multi-material pairing) (unverified).
- **When to change it**: Rarely; hidden in non-developer mode. Leave at the profile's value.
- **Tradeoffs and interactions**: Related to support/interface material pairing and `filament_is_support` (unverified).
- **Typical values**: 0 or system profile value.
- **Gotchas**: Almost undocumented; do not change without a reason.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp (unverified meaning)

## `filament_cost` - Price

- **Value type**: floats, money/kg, min 0, default 0. Mode: advanced.
- **What it does**: Price per kg, statistics only; used for cost estimates in the slice summary.
- **When to change it**: Set to what you paid per kg (a 1 kg spool price).
- **Tradeoffs and interactions**: Needs `filament_density` for weight, so cost = weight x price.
- **Typical values**: Any currency; generic 15 to 30 per kg for PLA/PETG.
- **Gotchas**: Price is per kg even for 750 g or 500 g spools. Currency is not labeled.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://www.orcaslicer.com/wiki/material_settings/filament/material_basic_information

## `temperature_vitrification` - Softening temperature

- **Value type**: ints, °C, default 100 in source. Mode: simple.
- **What it does**: Temperature at which the material softens (about the glass transition/Vicat). If the bed temperature is at or above this value, OrcaSlicer recommends opening the front door and/or removing the top glass to avoid clogs (heat creep).
- **When to change it**: In custom profiles set it near the manufacturer's heat-deflection/Vicat value. Lower it for PLA (about 45 to 60) so hot-bed warnings trigger properly.
- **Tradeoffs and interactions**: Only a warning, no G-code change. Interacts with bed temperature and chamber temperature settings.
- **Typical values**: PLA 45 to 60, PETG 70 to 80, ABS/ASA 100 to 110, PA/PC higher. Source default 100.
- **Gotchas**: Source default is 100 while the metadata project value is 60. A too-low value causes needless warnings on enclosed printers.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://www.orcaslicer.com/wiki/material_settings/filament/material_basic_information

## `filament_vendor` - Vendor

- **Value type**: strings, default Generic. Mode: advanced.
- **What it does**: Display only; the vendor name in preset lists and grouping.
- **When to change it**: Set to the brand for clarity when you create a custom profile.
- **Tradeoffs and interactions**: None on printing; may be used to filter and group filaments in the selection dialog (unverified).
- **Typical values**: Brand name or "Generic".
- **Gotchas**: None known.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://github.com/SoftFever/OrcaSlicer/wiki/material_basic_information

## `nozzle_temperature_range_low` - Min

- **Value type**: ints, °C, 0 to the max temperature (1500 in metadata), default 190. Mode: simple. No tooltip in source.
- **What it does**: Lower end of the recommended nozzle temperature range. Used for UI hints and validation warnings if a nozzle temperature falls outside the range, and as limits in temperature calibration tools (temp tower defaults).
- **When to change it**: Set per the manufacturer's spool label (e.g. PLA 190, PETG 220).
- **Tradeoffs and interactions**: Does not set the actual print temperature (`nozzle_temperature`); only constrains/advises. Keep low <= high.
- **Typical values**: PLA 190 to 200, PETG 220 to 230, ABS/ASA 230 to 240, TPU 210 to 220. Same for 0.4/0.6 (high-flow 0.6 usually near the top).
- **Gotchas**: Having no tooltip, easy to miss. Actual-temperature warnings use this range (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://www.orcaslicer.com/wiki/material_settings/filament/material_basic_information

## `nozzle_temperature_range_high` - Max

- **Value type**: ints, °C, 0 to 1500, default 240. Mode: simple. No tooltip in source.
- **What it does**: Upper end of the recommended nozzle temperature range; same role as the Min value (warnings, calibration defaults).
- **When to change it**: Set to the manufacturer's max. Raise it if you run high-flow prints near the limit and see out-of-range warnings.
- **Tradeoffs and interactions**: Does not itself change print temperature. Should be >= Min.
- **Typical values**: PLA 230 to 240, PETG 250 to 260, ABS/ASA 260 to 270, TPU 230 to 240.
- **Gotchas**: Source default 240 vs metadata 230 for the project's profile; do not treat the project value as a default.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://www.orcaslicer.com/wiki/material_settings/filament/material_basic_information

## `filament_shrink` - Shrinkage (XY)

- **Value type**: percents, %, 50 to 150, default 100%. Mode: advanced.
- **What it does**: Percentage the part measures after cooling (enter 94% if 100 mm prints as 94 mm). The part is scaled in XY by 100/value to compensate. Based on the perimeter filament in multi-material prints. Compensation happens after collision/spacing checks, so leave extra space between objects.
- **When to change it**: When printed parts are consistently small in XY, typical for ABS, ASA, PA, PC. Measure a large calibration square (150 to 200 mm) and set value = measured/nominal x 100.
- **Tradeoffs and interactions**: Scales the whole model, so it also affects holes and small features; tune it before hole/contour compensation (X-Y hole compensation, elephant foot). In multi-material prints, keep it identical across filaments used together.
- **Typical values**: PLA 100%; PETG 99.8 to 100%; ABS/ASA about 99.4 to 99.5% (0.5 to 0.7% shrink); PA/PC 99 to 99.5%; TPU 100%. Not nozzle-size dependent; same on Klipper and Marlin.
- **Gotchas**: Introduced in 1.5.0 (issue #360, ABS 0.6% case). Do not enter 100.5 to mean shrinkage; values below 100 mean shrinkage (one blog shows 100.5%, which conflicts with the wiki convention). Objects near the bed edge can exceed the bed after scaling up.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/issues/360, https://www.orcaslicer.com/wiki/material_settings/filament/material_basic_information, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_shrinkage_compensation_z` - Shrinkage (Z)

- **Value type**: percents, %, 50 to 150, default 100%. Mode: advanced.
- **What it does**: Same as the XY version but scales the part in Z by 100/value.
- **When to change it**: If parts come out short or tall in Z consistently after tuning XY (large Z error is more often from first-layer squish or flow than shrink).
- **Tradeoffs and interactions**: Scaling in Z changes layer-height alignment of the model slightly. Independent of XY shrink.
- **Typical values**: 100% for nearly everything. A part that grew in Z needs a value above 100% (per one calculator article).
- **Gotchas**: Rarely needed; first confirm that the Z error is not from Z offset or flow. Misleading for Z-compression effects (unverified).
- **Sources**: https://www.orcaslicer.com/wiki/material_settings/filament/material_basic_information, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `idle_temperature` - Idle temperature

- **Value type**: ints, °C, 0 to 1500, default 0. Mode: simple.
- **What it does**: Nozzle temperature for a tool that is not currently used, in multi-tool setups. Only applies when Ooze prevention is on in Print Settings. 0 disables it.
- **When to change it**: Only on toolchangers / IDEX / multi-extruder printers, to cool unused nozzles and cut oozing, e.g. 150 to 170 for PLA.
- **Tradeoffs and interactions**: Lower idle temp reduces ooze but increases reheat time on toolchange. Depends on `ooze_prevention`; the print-side standby temperature delta is not used when this is set (per a source comment, unverified).
- **Typical values**: 0 (off) for single-nozzle; 140 to 170 PLA, 170 to 200 PETG/ABS in multi-tool.
- **Gotchas**: No effect on single-extruder or AMS/MMU printers. None known otherwise.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://www.orcaslicer.com/wiki/material_settings/filament/material_basic_information

## `filament_change_length` - Filament ramming length

- **Value type**: floats, mm, min 0, default 10. Mode: advanced.
- **What it does**: When changing the extruder (multi-tool), extrudes this length from the outgoing extruder to minimize nozzle oozing.
- **When to change it**: Multi-extruder printers with string or blob problems at the tool change; increase if ooze, decrease if wasteful.
- **Tradeoffs and interactions**: More length gives cleaner nozzle but more waste; related to the wipe tower and `filament_change_length_nc` (the variant in source for non-changing case, unverified).
- **Typical values**: 10 mm default; 5 to 20 mm reasonable. Irrelevant for single-extruder printers.
- **Gotchas**: Not the same as the AMS/MMU ramming settings of the Multimaterial page. None known otherwise.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp, https://www.orcaslicer.com/wiki/material_settings/filament/material_basic_information
