# process > Support > Support ironing

Settings type: process. Settings page: Support > Support ironing.

These settings add an ironing pass over the top support interface (the layer touching the model's underside). The pass re-traces the interface at the same height with very low flow to smooth it, so the supported surface of the model comes out less rough. `support_ironing` is the master switch; the other three only matter when it is on and mirror the model ironing settings (flow, spacing, pattern) but apply only to the support interface.

## `support_ironing` - Ironing Support Interface

- **Value type**: bool (0/1). Mode: advanced.
- **What it does**: Adds an ironing pass over the top support interface at the same height with low flow. Enabling it also forces the top interface to be printed solid, and the top interface spacing value is ignored (bottom interface spacing is unaffected).
- **When to change it**: Enable when the underside of overhangs resting on supports is rough or pitted and you want a smoother contact surface. Leave off for general prints.
- **Tradeoffs and interactions**: Smoother underside, but longer print time and denser interface that is harder to remove (a solid interface bonds more). Overrides top interface spacing (forced solid). Uses `support_ironing_pattern`, `support_ironing_flow`, `support_ironing_spacing`. Requires supports with a top interface layers count above 0.
- **Typical values**: Off by default in most profiles. Same for 0.4 / 0.6 mm nozzles, PLA/PETG/ABS; rarely for TPU. No firmware difference. (unverified)
- **Gotchas**: Slow low-flow movement raises heat creep and clog risk (from the model ironing docs); the solid interface can make supports fuse to the part, especially with PETG. No Reddit reports specific to support ironing found.
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/support/support_settings_advanced ; https://github.com/OrcaSlicer/OrcaSlicer/wiki/quality_settings_ironing

## `support_ironing_pattern` - Support Ironing Pattern

- **Value type**: enum: `rectilinear` (Rectilinear), `concentric` (Concentric). Mode: advanced.
- **What it does**: Line pattern used for the support ironing pass. Rectilinear is parallel back-and-forth lines; concentric follows the outline inward.
- **When to change it**: Switch to concentric if rectilinear leaves visible striping or poor coverage on small round interface patches. Otherwise keep rectilinear.
- **Tradeoffs and interactions**: Rectilinear is fast and gives even coverage on large areas; concentric can give more turns and slower travel on small islands. Only has effect when `support_ironing` is on. The model ironing docs advise picking the pattern with the most efficient coverage.
- **Typical values**: rectilinear for all nozzles and materials.
- **Gotchas**: none known. Angle offset options of model ironing apply only to rectilinear there; whether the same holds for support ironing is unverified.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/quality_settings_ironing

## `support_ironing_flow` - Support Ironing flow

- **Value type**: percent, unit %, range 0 to 100. Mode: advanced.
- **What it does**: Material extruded during ironing, relative to the flow of a normal support interface layer height. 0 extrudes nothing (pure nozzle drag); too high causes overextrusion on the surface.
- **When to change it**: Raise slightly if ironed lines show gaps; lower if ridges, blobs or a rough smeared surface appear.
- **Tradeoffs and interactions**: Lower is smoother but may leave gaps; higher covers better but risks overextrusion. Thinner layers may need higher flow. Interacts with `support_ironing_spacing` (wider spacing needs more flow per line).
- **Typical values**: 10% is the common starting point (guides use about 10%, the wiki CLI example uses 20% for model ironing). Same for 0.4 / 0.6 nozzles; tune per material. (partly unverified for supports)
- **Gotchas**: Guidance found is for model top-surface ironing, not specific to supports.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/quality_settings_ironing

## `support_ironing_spacing` - Support Ironing line spacing

- **Value type**: float, unit mm, range 0 to 1. Mode: advanced.
- **What it does**: Distance between adjacent ironing lines.
- **When to change it**: Reduce if gaps or striping remain between ironed lines; increase to cut ironing time.
- **Tradeoffs and interactions**: Smaller spacing gives more overlap and smoother result but more time and more material buildup; larger is faster but streaky. The wiki recommends spacing at or below the nozzle diameter for model ironing. Pairs with `support_ironing_flow`.
- **Typical values**: 0.1 mm commonly (0.4 nozzle); about 0.1 to 0.15 mm for 0.6. (0.6 value unverified)
- **Gotchas**: Very small values with high flow cause overextrusion; 0 is at the edge of the range and is not a sensible value (unverified behavior).
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/quality_settings_ironing
