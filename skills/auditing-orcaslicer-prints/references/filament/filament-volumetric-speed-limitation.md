# filament > Filament > Volumetric speed limitation

Settings type: filament. Settings page: Filament > Volumetric speed limitation.

These settings cap how much plastic per second the hotend is asked to melt, independent of the mm/s speeds set in the process profile. The global cap (max volumetric speed) applies to every feature, a second lower cap applies only to visible external surfaces, and an experimental flag makes the cap depend on line width and layer height. Speeds in the process profile are clamped by whichever limit is lowest.

## `filament_max_volumetric_speed` - Max volumetric speed

- **Value type**: floats (one per nozzle/extruder), mm³/s, min 0, advanced mode. Cannot be zero.
- **What it does**: Upper bound on volumetric flow (speed x line width x layer height). When a requested speed would exceed it, the slicer lowers the speed for that feature. It is also the reference for process speeds given as a percentage (percent of this value, per PR #16299).
- **When to change it**: Under-extrusion, clicking extruder, rough or weak layers at high speed, or when a profile is needlessly slow. Calibrate with Calibration > Max flowrate (volumetric speed tower) for each filament, hotend and nozzle.
- **Tradeoffs and interactions**: Higher gives faster prints but risks under-extrusion and poor layer adhesion; lower is safer but slower. Interacts with all feature speeds, layer height, line width, nozzle size, and print temperature (hotter melts faster). Calibration prints ignore the external limit but use this one. Retest after changing filament, hotend, nozzle or room conditions.
- **Typical values**: PLA about 15 mm³/s on a standard 0.4 hotend (stock profiles often 12 to 21, high-flow hotends 24+); PETG about 8 to 12; ASA/ABS about 11 and below (article ambiguous); TPU about 2 to 4 (unverified). 0.6 nozzles allow roughly 1.5x to 2x more with a suitable hotend. Marlin vs Klipper makes no difference to the setting itself. Common practice: take the last good value from the test and reduce it by 5 to 20 percent.
- **Gotchas**: Value 0 is not allowed. If raising print speed has no effect, this cap is the likely cause. Test default step in the calibration is inconsistently documented (0.5 vs 1); check your build.
- **Sources**: https://www.orcaslicer.com/wiki/material_settings/filament/material_volumetric_speed_limitation ; https://github.com/OrcaSlicer/OrcaSlicer/pull/16299 ; https://www.obico.io/blog/maximum-volumetric-speed-test-in-orcaslicer-a-comprehensive-guide/
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: Generic PLA @Prusa had 12 mm3/s: sparse infill at 100 mm/s with 0.6 x 0.3 mm lines asks about 18 and was flattened at the cap. After evening the speeds, the actual flow still peaked at about 13 mm3/s; thick internal bridges (0.58 mm tall lines) are the likely source (unverified).

## `filament_max_external_volumetric_speed` - Max external volumetric speed

- **Value type**: floats (per nozzle), mm³/s, min 0, advanced mode. 0 means no extra limit.
- **What it does**: Extra, lower flow cap for visible external features: outer walls, external bridges, overhang walls, and top surfaces that are not ironed. Inner walls, infill, internal bridges and supports use only the global max. Ironed top surfaces are not limited.
- **When to change it**: Surfaces turn matte or show banding/ripples at the speeds that are fine for infill; you want a glossy finish while keeping fast infill.
- **Tradeoffs and interactions**: Slower outer surfaces and longer prints, better finish. Applies on top of `filament_max_volumetric_speed`. Percent speeds are a share of the global max, not of this limit, so this cap may clamp them. Calibration prints ignore it. Resonance avoidance behaviour changed in the same PR (outer walls may drop to the bottom of an avoided band).
- **Typical values**: Start at the flow where the max-flow test surface turns from glossy to matte. Often around 8 to 12 mm³/s for PLA, lower for PETG/ASA (unverified, depends on hotend). 0 to disable. Same across Marlin and Klipper.
- **Gotchas**: Documented as nightly-only at time of research; absent in older stable builds. Users may expect percent speeds to scale with it; they do not.
- **Sources**: https://www.orcaslicer.com/wiki/material_settings/filament/material_volumetric_speed_limitation ; https://github.com/OrcaSlicer/OrcaSlicer/pull/16299

## `filament_adaptive_volumetric_speed` - Adaptive volumetric speed

- **Value type**: bools (per nozzle), develop mode (hidden unless developer mode is on). Values: off (default in project: 0) or on.
- **What it does**: When on, flow is limited by the smaller of a fitted value (computed from line width and layer height) and the user max flow. When off, only the user max applies. Imported from Bambu Studio, where profiles carry fitted coefficients.
- **When to change it**: Only with a profile that already contains the fitted data (Bambu-origin profiles); otherwise leave off.
- **Tradeoffs and interactions**: Could adapt speeds to variable layer heights and widths, but is incomplete in Orca. Interacts with `filament_max_volumetric_speed`.
- **Typical values**: Off for essentially all user profiles, on any nozzle size, material or firmware.
- **Gotchas**: Wiki and tooltip: experimental and incomplete, functional only for some profiles that already have the variable saved. Enabling it without fitted data likely has no useful effect (unverified).
- **Sources**: https://www.orcaslicer.com/wiki/material_settings/filament/material_volumetric_speed_limitation
