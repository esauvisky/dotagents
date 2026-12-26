# printer > Notes > Small groups (Notes)

Settings type: printer. Settings page: Notes > Notes.

Free-text notes attached to the printer preset. Besides being a memo field, the text is inherited from vendor profiles (notably Prusa-derived ones), where it carries keyword lines that other presets match in their "compatible printers" conditions.

## `printer_notes` - Printer notes

- **Value type**: string (multiline, full width, advanced mode). Default is empty. Tooltip: "You can put your notes regarding the printer here."
- **What it does**: Stores arbitrary text in the printer preset and in the project/G-code config. It does not change slicing by itself. Profiles imported from PrusaSlicer-style bundles contain lines such as `PRINTER_VENDOR_PRUSA3D` and `PRINTER_MODEL_MK3`; compatibility conditions in print and filament presets (e.g. `printer_notes=~/.*PRINTER_MODEL_MK3.*/`) test this text to decide which presets are shown for the printer. In the OrcaSlicer source (PrintConfig.cpp) `is_XL_printer()` checks that printer_notes contains both `PRINTER_VENDOR_PRUSA3D` and `PRINTER_MODEL_XL` to enable XL-specific behaviour. It is also in the preset's printer option key list (Preset.cpp).
- **When to change it**: To record printer-specific info (nozzle swaps, firmware version, bed quirks, calibration dates). Do not edit it if the profile came from a vendor bundle and print/filament presets use keyword-based compatibility; otherwise those presets vanish from the lists.
- **Tradeoffs and interactions**: Removing keyword lines breaks "compatible printers condition" matching in dependent print and filament presets. Adding text is harmless. Related: `compatible_printers_condition` in print/filament presets.
- **Typical values**: Empty for generic profiles; for Prusa-derived profiles keep the keyword lines (e.g. `PRINTER_VENDOR_PRUSA3D`, `PRINTER_MODEL_MK3`). Same for 0.4/0.6 nozzles, all materials, Marlin and Klipper.
- **Gotchas**: The text in a Prusa-derived profile warns not to remove the keywords. Newlines may appear escaped (`\n`) in stored JSON. The OrcaSlicer wiki has no page for this setting (unverified for other places that read the text, such as G-code placeholders: `{printer_notes}` is likely available as a placeholder, unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/Preset.cpp ; https://github.com/SoftFever/OrcaSlicer/wiki/printer_notes (opened, no relevant content)
