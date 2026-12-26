# printer > Ungrouped part 4

Settings type: printer. Settings page: Printer > (ungrouped / mostly hidden or develop-mode keys).

This group mixes network and thumbnail options (printhost_ssl_ignore_revoke, thumbnails_format), a calibration hint (extruder_type), and several multi-extruder, flush and IDEX/IQEX keys that are mostly hidden, set by vendor profiles or editors and irrelevant to single-extruder printers. Most are safe to leave at their current values unless the printer has the matching hardware.

## `printhost_ssl_ignore_revoke` - Ignore HTTPS certificate revocation checks

- **Value type**: bool. Mode advanced. Not a default; project value 0.
- **What it does**: Skips the TLS certificate revocation check when uploading to a print host over HTTPS, for cases where distribution points are missing or offline. Per PrintConfig.cpp the default is false and it is only effective on Windows (Schannel).
- **When to change it**: Upload to OctoPrint/Moonraker/etc. over HTTPS with a self-signed certificate fails with a revocation error on Windows.
- **Tradeoffs and interactions**: Enabling weakens TLS validation (revocation only, not trust chain). Only relevant when a print host with https is configured.
- **Typical values**: Off. On only for self-signed LAN hosts on Windows. Same for all nozzles, materials, firmwares.
- **Gotchas**: No effect on Linux/macOS (source marks it Windows only).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `thumbnails_format` - Format of G-code thumbnails

- **Value type**: enum. PNG, JPG, QOI, BTT_TFT (label "BTT TT"), COLPIC. Project value PNG.
- **What it does**: Chooses the encoding of the preview images embedded in G-code. Tooltip: PNG for best quality, JPG for smallest size, QOI for low memory firmware. BTT_TFT and COLPIC are encodings for BigTreeTech TFT and Colpic-style (Creality/Anycubic-type) displays.
- **When to change it**: Printer screen or web UI shows no thumbnail, or firmware runs out of memory parsing it. Choose the format the firmware documents.
- **Tradeoffs and interactions**: PNG is largest on quality but biggest file; JPG smaller, lossy; QOI is cheap to decode. Used together with the thumbnail sizes setting in the printer preset (unverified).
- **Typical values**: PNG for Klipper (Mainsail/Fluidd/Moonraker), Prusa-style Marlin firmware PNG, QOI for Prusa Mini/MK4 firmware that supports it (unverified), BTT_TFT for BTT TFT screens, COLPIC for Creality/Anycubic/Elegoo screens (unverified).
- **Gotchas**: Wrong format silently shows no image. Enum mapping confirmed in source; per-format firmware support is unverified.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `extruder_type` - Type

- **Value type**: enums (per extruder): Direct Drive, Bowden. Project value Direct Drive.
- **What it does**: Per metadata description, only used for the initial value of manual pressure advance calibration (Bowden usually has larger PA); it does not influence normal slicing.
- **When to change it**: Set to Bowden on Bowden machines so calibration starts at sensible PA values.
- **Tradeoffs and interactions**: None for slicing. Affects only calibration defaults (on Bambu multi-nozzle printers it also labels the extruder, unverified).
- **Typical values**: Direct Drive for most modern printers; Bowden for Ender 3 style/Delta setups. PA: DD roughly 0.02-0.06, Bowden 0.3-1.0 on Klipper-style K (unverified).
- **Gotchas**: Does not change retraction or any print setting.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `grab_length` - Grab length

- **Value type**: floats (per extruder), mm, min 0. Mode develop. Project value 0.
- **What it does**: No description. Develop-mode key; by name, a length of filament the extruder grabs/gripped during filament handling in multi-extruder/AMS flows (unverified).
- **When to change it**: Do not change unless a vendor profile for a multi-tool or Bambu H2-style printer specifies it.
- **Tradeoffs and interactions**: Unknown; likely tied to filament change/flush logic (unverified).
- **Typical values**: 0 on ordinary printers.
- **Gotchas**: Hidden develop-mode key; not documented anywhere I could open.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp (definition not found in the part read)

## `support_object_skip_flush` - (no label)

- **Value type**: bool. Mode simple, empty label. Project value 0.
- **What it does**: No label or description. By name: skip the filament flush (purge) when switching to a support object's filament in multi-material prints (unverified).
- **When to change it**: Only for multi-material/AMS prints wanting to save purge on support transitions; otherwise leave off.
- **Tradeoffs and interactions**: Skipping flush saves filament but risks color/material contamination in the first support moves (unverified).
- **Typical values**: Off (0). Irrelevant to single-extruder printers.
- **Gotchas**: Not visible in UI.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp (definition not found in the part read)

## `physical_extruder_map` - Map the logical extruder to physical extruder

- **Value type**: ints. Mode develop. Project value 0.
- **What it does**: Maps each logical extruder index to a physical extruder. Source shows a helper that builds sequential indices when the map length does not match the nozzle count.
- **When to change it**: Never manually; set by vendor profiles for multi-nozzle machines (e.g. dual extruder).
- **Tradeoffs and interactions**: Wrong map sends tool changes to the wrong nozzle. Depends on the extruder count.
- **Typical values**: "0" for single extruder; "0,1" for dual.
- **Gotchas**: Mismatched length falls back to a sequential map.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `default_bed_type` - Default bed type

- **Value type**: string, numeric or string format. Mode advanced. Project value empty.
- **What it does**: The bed type (plate) preselected for the printer. Source comment: for machine profile makers, not shown in the UI. Empty means no preset default.
- **When to change it**: Only when authoring a printer profile that should default to a specific plate (e.g. textured PEI).
- **Tradeoffs and interactions**: Bed type drives per-plate temperatures in filament presets (bed_temperature per plate).
- **Typical values**: Empty for most; vendor profiles use a plate name or index.
- **Gotchas**: Accepts both numeric and string; invalid names unverified.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `enable_long_retraction_when_cut` - (no label)

- **Value type**: int. Mode develop. Project value 0.
- **What it does**: Master switch for long retraction when the filament is cut (filament cutter at tool change). Related per-filament keys filament_long_retractions_when_cut and filament_retraction_distances_when_cut exist in the source's filament override list. Definition itself not read.
- **When to change it**: Only for printers with a filament cutter (Bambu A1/H2-style); set by vendor profile.
- **Tradeoffs and interactions**: Enables per-filament long retraction values to apply (unverified).
- **Typical values**: 0 without a cutter.
- **Gotchas**: Hidden develop key.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `nozzle_flush_dataset` - (no label)

- **Value type**: ints (per nozzle). Mode simple, empty label. Project value 0.
- **What it does**: No description. Appears to select the flush-volume dataset per nozzle (for Bambu dual-nozzle H2D-type flushing tables) (unverified).
- **When to change it**: Never manually; vendor-managed.
- **Tradeoffs and interactions**: Affects purge volumes in multi-nozzle machines only (unverified).
- **Typical values**: 0.
- **Gotchas**: Not shown in UI.
- **Sources**: none opened that define it

## `imex_mode_names` - IDEX/IQEX Mode Names

- **Value type**: strings. Mode advanced. Project value empty.
- **What it does**: Display names of user-defined IDEX/IQEX parallel print modes (e.g. Copy, Mirror), one per mode. Edited by the IDEX/IQEX Modes editor in the Printer preset.
- **When to change it**: Only on independent dual or quad extruder printers that print duplicates/mirrors in parallel.
- **Tradeoffs and interactions**: Entries align by index with imex_mode_active_tools and imex_mode_gcodes; the three lists must be the same length.
- **Typical values**: Empty on normal printers.
- **Gotchas**: Fork-specific; not in upstream docs I could open (unverified).
- **Sources**: none (metadata description only)

## `imex_mode_active_tools` - IDEX/IQEX Mode Active Tools

- **Value type**: strings. Mode advanced. Project value empty.
- **What it does**: Tool roles per mode, format "idx:P,idx:C,idx:M" where P=Primary, C=Copy, M=Mirror (e.g. "0:P,1:C,2:M,3:M"). Managed by the IDEX/IQEX Modes editor.
- **When to change it**: Use the editor rather than hand-editing, on IDEX/IQEX machines.
- **Tradeoffs and interactions**: Index aligns with the mode names; tool indices must exist.
- **Typical values**: Empty on normal printers.
- **Gotchas**: Malformed strings likely break parsing (unverified).
- **Sources**: none (metadata description only)

## `imex_mode_gcodes` - IDEX/IQEX Mode G-codes

- **Value type**: strings. Mode advanced. Project value empty.
- **What it does**: G-code or macro call injected at print start for each mode (e.g. Klipper macro activating copy or mirror mode).
- **When to change it**: When configuring IDEX modes, to the firmware command (Klipper SET_DUAL_CARRIAGE, Marlin M605 variants) (unverified).
- **Tradeoffs and interactions**: Executes at print start, so errors abort the print; pairs with the active tools list.
- **Typical values**: Empty on normal printers.
- **Gotchas**: Unverified firmware specifics.
- **Sources**: none (metadata description only)
