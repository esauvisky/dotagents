# process > Quality > Bridging

Settings type: process. Settings page: Quality > Bridging.

This group controls how OrcaSlicer prints bridges: external bridges (visible, spanning air) and internal bridges (the first solid layer over sparse infill, under top surfaces). It covers line height (thick bridges), material amount (flow ratio), spacing (density), line layout (pattern, fill order, global fill), extra reinforcing layers, and special handling of counterbore holes. Most options trade bridge reliability and top-surface quality against appearance, material use and print time; flow and density interact, and thick bridges change how flow ratio behaves.

## `counterbore_hole_bridging` - Bridge counterbore holes

- **Value type**: enum. Values: `none` (None), `partiallybridge` (Partially bridged), `sacrificiallayer` (Sacrificial layer). Advanced mode.
- **What it does**: Lets counterbored holes (a wide pocket above a narrower hole) print without support. None adds nothing. Partially bridged bridges only part of the unsupported ring area to give the next layer support. Sacrificial layer closes the hole with a full bridge layer so the layer above does not sag; that skin must be punched out after printing.
- **When to change it**: Parts with screw counterbores printed head-up where the ledge has no support and sags or strings.
- **Tradeoffs and interactions**: Saves support material and cleanup; sacrificial layer needs manual removal and leaves a thin film; partial leaves some residual droop. Uses the normal bridge settings (flow, density) for the generated bridges.
- **Typical values**: Default none. Use partiallybridge or sacrificiallayer for functional parts with counterbores; same for all nozzles/materials/firmware.
- **Gotchas**: Sacrificial layer leaves a membrane that must be drilled or punched; do not use if the hole must be clean without post-work.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_bridging

## `thick_bridges` - Thick external bridges

- **Value type**: bool. Advanced mode.
- **What it does**: When on, external bridge extrusions use a line height equal to the nozzle diameter (round-ish strands). When off, bridges use normal layer height/flatter lines.
- **When to change it**: Turn on for long spans, sagging bridges, or weak bridges; turn off if bridge surfaces look rough or you want a smoother underside on short spans or large nozzles.
- **Tradeoffs and interactions**: Stronger, more reliable, longer spans, but worse look. With thick bridges flow adjusts to keep round lines, so bridge_flow tuning behaves differently (community reports that changing bridge flow can also affect extra bridge layers and outer wall overhangs).
- **Typical values**: 0.4 and 0.6 nozzle: on for PLA/PETG long spans; off for cosmetic short bridges. A tester on a Bambu A1 enabled it with bridge flow 0.9 and density 120% (PLA). Same on Klipper and Marlin.
- **Gotchas**: Bridge flow changes also reportedly raise flow on outer wall overhangs, which hinders testing high ratios.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_bridging, https://github.com/OrcaSlicer/OrcaSlicer/discussions/11961

## `thick_internal_bridges` - Thick internal bridges

- **Value type**: bool. Advanced mode.
- **What it does**: Same as thick external bridges, but for internal bridges over sparse infill: line height equals nozzle diameter.
- **When to change it**: Leave on when top surfaces show pillowing/sagging over sparse infill. Turn off only if the internal bridge layer causes visible artifacts or overextrusion bumps on top surfaces or if you want less material.
- **Tradeoffs and interactions**: Thicker lines sag less and support the top layers better; may worsen appearance and adds material. Works with internal_bridge_flow, internal_bridge_density and enable_extra_bridge_layer. Internal bridges count toward top shell layers.
- **Typical values**: On for most profiles (this is often the default). Useful for 0.4 and 0.6 with sparse infill of 10-20%; PETG/ABS also benefit.
- **Gotchas**: Not an option in Bambu Studio (single thick bridges there).
- **Sources**: https://nozzleschool.com/blog/pillowing/, https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_bridging

## `dont_filter_internal_bridges` - Filter out small internal bridges

- **Value type**: enum. Values: `disabled` (Filter), `limited` (Limited filtering), `nofilter` (No filtering). Advanced mode.
- **What it does**: By default small internal bridges are filtered out and internal solid infill is printed directly over the sparse infill (faster). Limited filtering creates internal bridges on heavily slanted surfaces while avoiding unneeded ones. No filtering creates bridges on every possible internal overhang.
- **When to change it**: Pillowing or curling of solid infill on steeply slanted/curved tops, especially with low sparse infill density.
- **Tradeoffs and interactions**: More bridges means better top support but more time and material. Interacts with sparse infill density, top shell layers and the internal bridge settings. The value `disabled` means filtering is ON (label is inverted from the key name).
- **Typical values**: Default Filter for flat parts; Limited for curved/slanted models; No filtering rarely.
- **Gotchas**: Key name is misleading: `disabled` = filtering enabled. No filtering makes too many unnecessary bridges in most cases.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_bridging

## `enable_extra_bridge_layer` - Extra bridge layers (beta)

- **Value type**: enum. Values: `disabled` (Disabled), `external_bridge_only` (External bridge only), `internal_bridge_only` (Internal bridge only), `apply_to_all` (Apply to all). Advanced mode, beta.
- **What it does**: Adds a second bridge layer over bridges. External: second layer parallel to the first, skipped for bridges shorter/narrower than the perimeter count. Internal: second layer roughly perpendicular to the first, counts toward the top shell layers.
- **When to change it**: Pillowing on top surfaces, external bridges separating from perimeters, fast printers where bridge and solid infill speeds differ a lot. The metadata recommends at least External bridge only.
- **Tradeoffs and interactions**: Better look and reliability, reduced pillowing; adds time and material. Interacts with bridge flow (reported to break when bridge flow is changed with thick bridges), internal_bridge_density and top shell count.
- **Typical values**: Default disabled (compat). Use external_bridge_only or apply_to_all for PLA/PETG on 0.4 and 0.6.
- **Gotchas**: Beta; small bridges are skipped; a PR report notes bridge flow changes break extra layers with thick bridges.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_bridging
 
## `bridge_flow` - Bridge flow ratio

- **Value type**: float, range 0 to 2.0. Advanced mode.
- **What it does**: Multiplier for external bridge material. Above 1.0 adds material at the same line spacing (better contact, strength); below 1.0 reduces material and adjusts spacing (less sagging). Final flow = this x filament flow ratio x object flow ratio.
- **When to change it**: Lower (0.85-0.95) for sagging external bridges; raise if lines do not touch.
- **Tradeoffs and interactions**: Too low causes warping or breakage; too high sags. Interacts with thick_bridges, bridge speed/acceleration, fan and temperature.
- **Typical values**: Default around 1.0 (project uses 0.95). A tester on Bambu A1 (PLA, 0.4) found 0.9 stable, sagging at 0.7, 0.8+ stable. Large nozzles may need higher (issue asks for limit above 2.0).
- **Gotchas**: Raising it also raises flow of outer wall overhangs; with thick bridges flow semantics change.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/discussions/11961, https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_bridging

## `internal_bridge_flow` - Internal bridge flow ratio

- **Value type**: float, range 0 to 2.0. Advanced mode.
- **What it does**: Same as bridge flow ratio but for the first layer over sparse infill. Above 1.0 can raise strength and upper-layer quality; below 1.0 reduces sagging.
- **When to change it**: Top surface pillowing or gaps above sparse infill.
- **Tradeoffs and interactions**: More flow gives better support but may bulge top surfaces. Final flow multiplies filament and object flow ratio. Works with thick_internal_bridges.
- **Typical values**: 1.0 default; 0.9-1.1 typical for 0.4/0.6 PLA/PETG.
- **Gotchas**: None known.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_bridging, https://nozzleschool.com/blog/pillowing/

## `bridge_density` - External bridge density

- **Value type**: percent (%), range 10 to 125. Advanced mode (page: Strength category).
- **What it does**: Spacing of external bridge lines. 100% is solid; above 100% overlaps lines (smoother surface, risk overextrusion/warping); below 100% gives string-like bridges with better cooling but sagging risk.
- **When to change it**: Raise to ~110-120% for smoother or stronger bridges on large nozzles/low flow; lower for faster, better-cooled bridges.
- **Tradeoffs and interactions**: Density changes spacing, not per-line flow. Interacts with bridge_flow and thick_bridges.
- **Typical values**: Default 100%. Tester used 120% on Bambu A1. On 0.8 mm nozzles, lines may not touch at 100% and cause stringing.
- **Gotchas**: Above about 120% reported to cause overextrusion artifacts; some find the cap too restrictive.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/discussions/11961, https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_bridging

## `internal_bridge_density` - Internal bridge density

- **Value type**: percent (%), range 10 to 125. Advanced mode.
- **What it does**: Spacing of internal bridge lines. Higher improves support under top layers (reduces sagging) at cost of material and time; lower reduces pillowing and improves airflow.
- **When to change it**: Pillowing or rough top surfaces; combine with extra internal bridge layer.
- **Tradeoffs and interactions**: Excess density causes overextrusion and internal stress. Works well with enable_extra_bridge_layer.
- **Typical values**: 100% default; 100-120% typical.
- **Gotchas**: A linked PR discussion raises the internal cap to 120%; high values overextrude.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/discussions/11961, https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_bridging

## `bridge_pattern` - External bridge pattern

- **Value type**: enum. Values: `rectilinear` (Rectilinear), `contourconcentric` (Contour Concentric), `spiralinset` (Spiral Inset). Advanced mode.
- **What it does**: Rectilinear prints straight lines support to support in the bridge direction. Contour Concentric prints loops following the outer edge, interrupted at holes. Spiral Inset follows all edges joined into a spiral. Loop patterns ignore bridge direction and suit openings walled all around (round pockets).
- **When to change it**: Round or fully enclosed bridge openings where straight lines sag; keep rectilinear for spans between two supports.
- **Tradeoffs and interactions**: Loop patterns hold each loop to the previous one; inner loops may not reach supports over open gaps. Fill order applies only to loop patterns; global fill only to rectilinear.
- **Typical values**: Rectilinear for all nozzles/materials/firmware; loops for round holes.
- **Gotchas**: New feature noted as Nightly-only on the wiki at the time; loop patterns ignore the bridge infill direction.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_bridging

## `bridge_fill_order` - External bridge fill order

- **Value type**: enum. Values: `default` (Default), `outward` (Outward), `inward` (Inward). Advanced mode.
- **What it does**: Direction of filling for Contour Concentric and Spiral Inset. Inward starts at the edge (bridges held by surrounding walls); Outward starts at the center (bridges held in the middle, e.g. a cap on a post). Default = Inward.
- **When to change it**: Only with loop patterns, for caps on posts choose Outward.
- **Tradeoffs and interactions**: No effect with Rectilinear.
- **Typical values**: Default.
- **Gotchas**: Default equals Inward.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_bridging

## `bridge_global_fill` - External bridge global fill

- **Value type**: bool. Advanced mode.
- **What it does**: Fills each external bridge in a single sweep across its holes instead of area-by-area, so each line prints next to the previous one. Extra travel makes it slower. Rectilinear only; Contour Concentric already does this and Spiral Inset goes around holes.
- **When to change it**: Bridges with holes (e.g. around posts) that show weak or uneven lines.
- **Tradeoffs and interactions**: Better adjacent-line contact, more travel time.
- **Typical values**: Off by default.
- **Gotchas**: Wiki marks it a Nightly feature at time of reading.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_bridging
