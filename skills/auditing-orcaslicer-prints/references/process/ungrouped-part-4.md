# process > Ungrouped part 4

Settings type: process. Settings page: Quality > Ironing.

Ironing re-passes the nozzle over top surfaces with very low flow to smooth them. This group holds a single expert-mode tuning knob that grows or shrinks the region that gets ironed. It works together with ironing_type, ironing_flow, ironing_spacing, ironing_speed and ironing_inset, and only has an effect when ironing is enabled.

## `ironing_expansion` - Ironing expansion

- **Value type**: float, mm, range -100 to 100, default 0 (expert mode). Source tooltip: "Expand or contract the ironing area." Defaults and range confirmed in PrintConfig.cpp.
- **What it does**: Offsets the polygon of the area to be ironed outward (positive) or inward (negative) by the given distance in mm. 0 irons exactly the detected top-surface area. Exact geometry code was not located in the source, so the offset direction semantics are inferred from the tooltip and label (unverified).
- **When to change it**: Positive if ironing leaves a visible unironed rim at the edge of top surfaces or near walls. Negative if the ironing nozzle pass bulges or scars the outer edge or the perimeters (over-extrusion at edges). A small negative value is an alternative to a larger ironing inset (unverified).
- **Tradeoffs and interactions**: Expanding covers more area (more time, possible ironing over perimeters or beyond the top surface); contracting shortens time but leaves unsmoothed margins. Interacts with ironing_inset (the wiki describes inset as the distance kept from edges, 0 meaning half the nozzle diameter), and with ironing_type (top, topmost, solid), which selects which surfaces are ironed. Needs ironing_type not set to "no ironing".
- **Typical values**: 0 for nearly all cases (0.4 and 0.6 nozzles, PLA, PETG, ASA/ABS, TPU, Marlin and Klipper alike). Small adjustments of a few tenths of a mm, up to about half a nozzle diameter, are the plausible useful range (unverified).
- **Gotchas**: No wiki page documents this key; the OrcaSlicer ironing wiki covers type, flow, spacing and inset but not expansion. Not found in community discussion. Do not confuse with ironing_inset, which is a separate setting.
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/quality/quality_settings_ironing (via the GitHub wiki mirror https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_ironing), https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
