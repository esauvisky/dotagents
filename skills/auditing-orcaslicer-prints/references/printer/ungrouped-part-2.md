# printer > Ungrouped part 2

Settings type: printer. Settings page: Printer (ungrouped, mostly internal and Bambu-specific keys).

These keys are mostly profile plumbing rather than print-quality knobs. They describe the extruder layout (multi-extruder / variant machinery inherited from Bambu Studio), link a machine profile to its parent and default process profile, and hold a few Bambu-specific features (clumping detection, cooling filter). On a single-nozzle Prusa-style machine such as an MK3S, almost none of them has any effect on the G-code.

## `printer_extruder_id` - Printer extruder id

- **Value type**: ints (list), no unit; default `1`
- **What it does**: Per-extruder index list used by the multi-extruder config machinery to map this printer profile's per-extruder values to extruder slots. Internal-use option (PrintConfig.cpp comment: "internal use only, don't need translation"); not shown in the normal GUI and registered as nocli. (PrintConfig.cpp)
- **When to change it**: Never by hand. Only relevant when authoring profiles for multi-extruder printers.
- **Tradeoffs and interactions**: Interacts with `printer_extruder_variant` and `extruder_variant_list`, which are parallel per-extruder lists.
- **Typical values**: `1` for single-extruder machines.
- **Gotchas**: Changing it on a single-extruder profile is not meaningful and can desync the per-extruder vectors (inferred, unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `printer_extruder_variant` - Printer's extruder variant

- **Value type**: strings (list); default `Direct Drive Standard`
- **What it does**: Names the extruder variant (drive type plus flow class, e.g. `Direct Drive Standard`, `Direct Drive High Flow`, Bowden variants on Bambu profiles) that this printer profile instance represents. Tooltip: "Printer's extruder variant." Internal-use option (PrintConfig.cpp comment: "internal use only, don't need translation"); not shown in the normal GUI and registered as nocli. (PrintConfig.cpp)
- **When to change it**: Never by hand; set by profile authors when a profile ships several extruder/nozzle-flow variants.
- **Tradeoffs and interactions**: Must match an entry of `extruder_variant_list`; filament and process profiles with per-variant vectors select values by this name.
- **Typical values**: `Direct Drive Standard` for third-party and Prusa-style direct drive profiles.
- **Gotchas**: Typos make variant-indexed values fail to match (inferred, unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `extruder_variant_list` - Extruder variant list

- **Value type**: strings (list); default `Direct Drive Standard`
- **What it does**: Lists all extruder variants the printer profile offers; per-variant vectors in filament/process presets are sized by it. Internal-use option (PrintConfig.cpp comment: "internal use only, don't need translation"); not shown in the normal GUI and registered as nocli. (PrintConfig.cpp)
- **When to change it**: Never by hand.
- **Tradeoffs and interactions**: `printer_extruder_variant` must be one of its entries.
- **Typical values**: Single entry `Direct Drive Standard` for single-variant machines; Bambu H2D-class profiles list several.
- **Gotchas**: Not a user feature; editing does not change the printer hardware behaviour.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `default_nozzle_volume_type` - Default Nozzle Volume Type.

- **Value type**: enums (list); allowed: Standard, High Flow, Hybrid, TPU High Flow, TPU285, E3D High Flow, Extra High Flow; default per option definition; mode develop
- **What it does**: Default nozzle flow class (volumetric-flow capability class) assumed per extruder when this printer profile is selected. Tooltip: "Default Nozzle volume type for extruders in this printer." Also marked internal-use. The nozzle volume type chooses which per-variant filament values (max volumetric speed etc.) apply on Bambu profiles. (PrintConfig.cpp)
- **When to change it**: Only when authoring a profile for a printer that ships with a high-flow hotend; otherwise leave at `Standard`.
- **Tradeoffs and interactions**: Selecting a high-flow class on a printer with a standard hotend would let profiles pick higher volumetric limits than the hardware sustains (inferred, unverified).
- **Typical values**: `Standard` for ordinary 0.4/0.6 hotends (including Prusa MK3S 0.6 profiles); `High Flow` only for Bambu high-flow nozzles.
- **Gotchas**: Values `TPU285`, `E3D High Flow`, `Extra High Flow` exist in the enum list but are only meaningful for profiles that define them (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `nozzle_height` - Nozzle height

- **Value type**: float, mm, min 0; default 2.5; mode develop
- **What it does**: Height of the nozzle tip below the carriage/heatsink block. Used for collision checks when printing by object (sequential printing): the extruder-clearance logic needs to know how far the tip protrudes. Tooltip: "The height of nozzle tip." Config validation rejects values <= 0 (`invalid value`). (PrintConfig.cpp lines for definition and validation)
- **When to change it**: Rarely. Adjust if sequential (by-object) printing collides or is over-restrictive and the real tip length differs. Related to extruder clearance settings.
- **Tradeoffs and interactions**: Larger value is more conservative for by-object ordering and arranges; smaller allows tighter object spacing but risks the gantry hitting finished objects.
- **Typical values**: 2.5 mm default; no per-nozzle-size guidance found.
- **Gotchas**: Value must stay > 0 or validation fails. Exact use in collision logic not confirmed by me beyond the source definition (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `master_extruder_id` - Master extruder id

- **Value type**: int; default `1`
- **What it does**: Default extruder used to place the filament (which physical extruder is the primary one) in multi-extruder machines. Tooltip: "Default extruder id to place filament." Internal-use option (PrintConfig.cpp comment: "internal use only, don't need translation"); not shown in the normal GUI and registered as nocli. (PrintConfig.cpp)
- **When to change it**: Never on single-extruder printers; only for profile authors of multi-extruder machines.
- **Tradeoffs and interactions**: Pairs with `printer_extruder_id`.
- **Typical values**: `1`.
- **Gotchas**: Index is 1-based like filament slots (inferred, unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `default_print_profile` - Default process profile

- **Value type**: string, profile name; default empty
- **What it does**: When the user switches to this machine profile, OrcaSlicer selects the process profile named here (e.g. `0.30mm Quality @MK3S 0.6`). Tooltip: "Default process profile when switching to this machine profile." Registered nocli. (PrintConfig.cpp)
- **When to change it**: When you want a different process profile preselected for this printer, e.g. a draft profile for a 0.6 nozzle machine.
- **Tradeoffs and interactions**: Must name an existing, compatible process preset; otherwise the app falls back to another preset (inferred, unverified). It does not change any slicing parameter itself.
- **Typical values**: Name matching the nozzle: `0.20mm Quality` style for 0.4, `0.30mm Quality ... 0.6` for 0.6 nozzles.
- **Gotchas**: The name must match the preset name exactly, including the `@printer` suffix.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `inherits` - Inherits profile

- **Value type**: string, parent preset name; default empty
- **What it does**: Name of the parent system profile this user preset derives from. Only differences from the parent are stored; the rest comes from the parent and updates when system profiles update. Empty means standalone. Tooltip: "Name of parent profile." (PrintConfig.cpp)
- **When to change it**: Not edited in normal use. Clear it only when deliberately detaching a preset from its parent (e.g. to keep behaviour stable across updates).
- **Tradeoffs and interactions**: Detaching freezes all values; changing to another parent silently changes every non-overridden value.
- **Typical values**: Value in this project: `Prusa MK3S 0.6 nozzle`.
- **Gotchas**: If the parent is renamed or removed in a profile update, the preset can lose its parent (inferred, unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `wrapping_detection_layers` - Clumping detection layers

- **Value type**: int, min 0; default 20; mode develop
- **What it does**: Number of layers the clumping (material wrapping around nozzle) detection feature acts over. Tooltip: "Clumping detection layers." Only used when `enable_wrapping_detection` is on and the printer supports it (Bambu Lab printers: the `wrapping_detection_gcode` field is only shown for printer types supporting it, per Tab.cpp). On other printers it has no effect. 0 presumably means no layers checked (unverified).
- **When to change it**: Only on Bambu printers with a clumping-detection probe, if detection triggers false positives or must cover more layers.
- **Tradeoffs and interactions**: Fewer layers means less probing time; more layers means longer coverage but more probe moves.
- **Typical values**: 20 default.
- **Gotchas**: Does nothing on a Prusa MK3S profile. Probe positions are controlled by `wrapping_exclude_area`.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/slic3r/GUI/Tab.cpp

## `wrapping_exclude_area` - Probing exclude area of clumping

- **Value type**: points (polygon of X,Y), mm; default empty; mode advanced
- **What it does**: Polygon area of the bed that the clumping-detection probing must avoid. Tooltip: "Probing exclude area of clumping." Empty means no exclusion. Only relevant to Bambu printers that support clumping detection. (PrintConfig.cpp)
- **When to change it**: If the probe move would hit something on the bed (e.g. a fixed accessory or purge area) on a supported machine.
- **Tradeoffs and interactions**: Larger exclusion shrinks probe area; interacts with `enable_wrapping_detection`.
- **Typical values**: Empty for nearly all profiles.
- **Gotchas**: Inert on printers without the feature.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `upward_compatible_machine` - upward compatible machine

- **Value type**: strings (list); default empty; mode advanced
- **What it does**: List of newer printer models that this profile is also considered compatible with, used by the preset compatibility logic inherited from Bambu Studio so that filament/process presets declared for this machine also show up for the listed successors. No tooltip is defined; registered nocli. (PrintConfig.cpp)
- **When to change it**: Only for profile authors when a successor printer should reuse this machine's compatible presets.
- **Tradeoffs and interactions**: Entries widen compatibility of presets; empty means no extra machines.
- **Typical values**: Empty.
- **Gotchas**: No tooltip or documentation exists; behaviour description is from source reading and inference (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `support_cooling_filter` - (no label)

- **Value type**: bool; default false (0); mode advanced; no label or tooltip
- **What it does**: Capability flag: the printer hardware has a cooling filter accessory. When true, the GUI shows `cooling_filter_enabled` ("Use cooling filter") and hides `support_air_filtration`; they are treated as alternative accessories (Tab.cpp). (PrintConfig.cpp, Tab.cpp)
- **When to change it**: Set on printer profiles of machines that have a cooling filter; leave false otherwise (all Prusa/Voron-style machines).
- **Tradeoffs and interactions**: True hides the air filtration option; false hides the cooling filter option.
- **Typical values**: `0`.
- **Gotchas**: Empty label means it is not shown as its own row. Its effect is only on visibility of related options.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/slic3r/GUI/Tab.cpp

