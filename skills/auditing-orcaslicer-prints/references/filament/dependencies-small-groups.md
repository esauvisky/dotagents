# filament > Dependencies > Small groups (Compatible process profiles, Compatible printers)

Settings type: filament. Settings page: Filament > Dependencies (groups "Compatible process profiles" and "Compatible printers").

These four settings decide in which printer/process combinations a filament profile is offered in the filament dropdown. Each side has an explicit list (compatible_printers, compatible_prints) and a Boolean condition expression evaluated against the active printer or process profile. Incompatible filament profiles are hidden from the selector unless "show incompatible" is toggled. They restrict visibility only; they never change slicing output.

## `compatible_prints` - Select profiles

- **Value type**: strings (list of process profile names). Advanced mode. Empty in the project.
- **What it does**: Restricts the filament profile to the named process (print) profiles. Empty means no list restriction (unverified for the exact empty-list semantics; consistent with the wiki describing it as an optional "set of process profiles").
- **When to change it**: When a filament only works with specific process profiles, for example a TPU profile that should only appear with a slow, low-retraction process profile.
- **Tradeoffs and interactions**: Works together with `compatible_prints_condition`. Renaming or deleting a listed process profile leaves a dangling name and the filament may vanish from the list (unverified).
- **Typical values**: Empty for nearly all materials (PLA, PETG, ASA/ABS, TPU, 0.4 and 0.6 nozzles, Marlin and Klipper alike). Vendor profiles use conditions rather than lists.
- **Gotchas**: Not available through the CLI setting overrides per the wiki. Hidden profiles can look like "my filament disappeared".
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_dependencies

## `compatible_prints_condition` - Condition

- **Value type**: string (Boolean expression). Advanced mode. Empty in the project.
- **What it does**: A Boolean expression over the active print profile's configuration values. If it evaluates to true, the filament profile is considered compatible with that process profile. Empty means no condition.
- **When to change it**: To tie a filament to process traits instead of names, for example `layer_height <= 0.2` or a check on `nozzle_diameter`-related process values (expression syntax from PrusaSlicer-style placeholders; unverified).
- **Tradeoffs and interactions**: More robust than a name list because it survives profile renames and covers user-created profiles. A syntax error or reference to a missing key can make the profile disappear or error (unverified).
- **Typical values**: Empty for user profiles. Vendor system profiles use it sparingly.
- **Gotchas**: Not available via CLI per the wiki. The wiki gives no examples.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_dependencies

## `compatible_printers` - Select printers

- **Value type**: strings (list of printer profile names, semicolon-separated quoted names). Advanced mode. The project value lists Prusa MK3S and MINI profiles at 0.25, 0.4, 0.6 and 0.8 nozzle.
- **What it does**: Limits the filament profile to the listed printer profiles. The filament is only shown when one of those printers is active. Empty means all printers (subject to the condition) (unverified).
- **When to change it**: Add the printer when a filament profile does not show up for a new printer or nozzle variant. Clear the list to make the profile available everywhere. Note the list is nozzle-specific: a 0.5 mm or other custom printer profile is not covered by this project value.
- **Tradeoffs and interactions**: A non-empty list is typically also what keeps vendor presets scoped to their machines. Interacts with `compatible_printers_condition`; when the list is non-empty it is generally the effective restriction and the condition is ignored (PrusaSlicer behaviour; unverified for Orca).
- **Typical values**: Empty for user-created filaments; vendor presets list their machines or use the condition. Same for Marlin and Klipper.
- **Gotchas**: Renamed printer profiles silently drop out of the match. Names must match exactly including nozzle suffix.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_dependencies

## `compatible_printers_condition` - Condition

- **Value type**: string (Boolean expression). Advanced mode. Empty in the project.
- **What it does**: A Boolean expression over the active printer profile's configuration values. If true, the filament profile is compatible with that printer. Empty means no condition.
- **When to change it**: To scope a filament to printer traits, for example `printer_notes=~/.*PRINTER_VENDOR_PRUSA3D.*/` or a nozzle diameter check such as `nozzle_diameter[0]>0.35` (PrusaSlicer-style syntax; unverified).
- **Tradeoffs and interactions**: Flexible but opaque; expression mistakes hide the filament. Ignored when `compatible_printers` is non-empty (unverified for Orca).
- **Typical values**: Empty for personal profiles; vendor profiles use `printer_notes` regexes or nozzle checks.
- **Gotchas**: Not available via CLI per the wiki. The wiki page provides no expression examples.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_dependencies
