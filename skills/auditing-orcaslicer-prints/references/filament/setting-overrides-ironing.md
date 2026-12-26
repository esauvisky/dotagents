# filament > Setting Overrides > Ironing

Settings type: filament. Settings page: Filament > Setting Overrides > Ironing.

These four per-filament overrides replace the process-level ironing values (`ironing_flow`, `ironing_spacing`, `ironing_inset`, `ironing_speed`) for the filament in use. They are nullable: nil means the override is disabled and the process preset value applies (PrintConfig.cpp treats nil specially so child presets store it verbatim instead of inheriting). They only matter when ironing is enabled (`ironing_type` not "No ironing") in the process preset. Process-level defaults are flow 10%, spacing 0.1 mm, inset 0 mm, speed 20 mm/s.

## `filament_ironing_flow` - Ironing flow

- **Value type**: percents (nullable), unit %, range 0-100. nil = use process `ironing_flow`.
- **What it does**: Flow during ironing passes, relative to the flow of a normal layer at the layer height (`ratio_over = layer_height` for the process option). Ironing deposits a very thin amount of plastic to fill pores while the hot nozzle smooths the surface. 0 would extrude nothing (pure hot-nozzle drag). Process default is 10%.
- **When to change it**: Surface shows blobs, ridges or over-extrusion at ironed top layers (lower it); gaps or visible lines remain after ironing (raise it a little). Set per filament when materials differ in melt behaviour.
- **Tradeoffs and interactions**: Low flow = smoother but may leave under-filled surface; high flow = better coverage but roughness and edge bulging. Wiki notes thinner layers may need relatively higher flow. Interacts with `filament_ironing_spacing` (tighter spacing deposits more material per area) and with speed.
- **Typical values**: 8-15% for PLA; PETG often at the lower end (it strings and blobs); ASA/ABS 10-15%; TPU generally not ironed. Same across 0.4/0.6 nozzles, though 0.6 with thicker layers is more tolerant. Marlin and Klipper behave the same, as the setting is slicer-side. (unverified, community rule of thumb)
- **Gotchas**: Percentage is relative to the layer-height flow, so values are not comparable to normal extrusion. Wiki lists no recommended range. nil is not 0.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_ironing ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_ironing_spacing` - Ironing line spacing

- **Value type**: floats (nullable), unit mm, range 0-1. nil = use process `ironing_spacing`.
- **What it does**: Distance between adjacent ironing lines. Smaller = more overlap, more passes and material per area. Process default 0.1 mm.
- **When to change it**: Visible striping or uncovered lines (decrease); ironing takes too long on big top surfaces (increase, keeping it at or below the nozzle diameter).
- **Tradeoffs and interactions**: Wiki advises spacing equal to or less than the nozzle diameter for coverage and finish. Print time scales inversely with spacing. Tight spacing multiplies deposited material, so flow may need lowering.
- **Typical values**: 0.1-0.15 mm for 0.4 mm nozzle; 0.15-0.25 mm for 0.6 mm nozzle (unverified). Same for PLA/PETG/ASA; Klipper or Marlin no difference.
- **Gotchas**: Very small spacing (0.05 or less) greatly increases time and heat on the surface. Range caps at 1 mm.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_ironing ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_ironing_inset` - Ironing inset

- **Value type**: floats (nullable), unit mm, range 0-100. nil = use process `ironing_inset`.
- **What it does**: Distance kept from the edges of the ironed surface. In the process option, 0 means half the nozzle diameter. Process default 0.
- **When to change it**: Ironing causes a bulge or ridge at top-surface edges or pushes plastic over the perimeter (increase); a thin unironed rim is visible (decrease toward 0).
- **Tradeoffs and interactions**: Larger inset leaves an unironed border; smaller risks edge over-extrusion. Interacts with nozzle diameter via the 0 rule (whether the 0 rule applies to a filament-level 0 is unverified).
- **Typical values**: 0 (auto, 0.2 mm on 0.4 nozzle) to 0.4 mm; about 0.3-0.5 mm for 0.6 nozzle (unverified).
- **Gotchas**: Large values can skip narrow top surfaces entirely (unverified). nil differs from 0: nil defers to the process value.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_ironing ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `filament_ironing_speed` - Ironing speed

- **Value type**: floats (nullable), unit mm/s, min 1, no max. nil = use process `ironing_speed`. Shown on the Speed category.
- **What it does**: Print speed of ironing lines. The result is limited by the filament's max volumetric speed (process tooltip). Process default 20 mm/s.
- **When to change it**: Surface shows ripples or vibration marks (slow down); ironing is too slow and filament is stable (speed up); a high-viscosity filament needs slower passes.
- **Tradeoffs and interactions**: Slower = more heat dwell, smoother, but more heat-creep risk; wiki warns ironing slows filament movement through the hotend and can cause clogs, so watch cooling. Interacts with flow and spacing.
- **Typical values**: 15-30 mm/s for PLA/PETG/ASA; slower for ASA/ABS if glossy finish is wanted (unverified). Same on 0.4 and 0.6 nozzles. Klipper and Marlin same.
- **Gotchas**: Acceleration limits mean short lines never reach set speed. Not capped below by anything except min 1.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_ironing ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
