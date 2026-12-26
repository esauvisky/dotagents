# process > Multimaterial > Multicolor

Settings type: process. Settings page: Multimaterial > Multicolor.

This group controls how far painted (segmented) colors reach into a model and how mixed-color filaments are layered. The two paint penetration settings handle top and bottom surfaces in layers, while the segmented region width handles side surfaces in millimeters. The mixed color sublayer toggle applies only to mixed filament slots. Deeper color uses more tool changes and purge, shallower color risks base filament showing through.

## `top_color_penetration_layers` - Top paint penetration layers

- **Value type**: int, layers, min 0, advanced mode. Category Strength.
- **What it does**: Number of layers, including the painted top surface layer, that take the color painted on a top surface. 0 uses the top shell layer count. Layers farther from the surface are narrowed by about two line widths each, so the color tapers. A value larger than the top shell also colors sparse infill below the painted area.
- **When to change it**: Translucent or light filaments where the base color shows through the painted top (raise it). Too many tool changes and purge waste under painted tops with a thick shell (lower it).
- **Tradeoffs and interactions**: Deeper gives saturated color but more changes and purge. Depends on top shell layers/thickness. Changing it re-slices the model. The default 0 preserves the pre-setting behavior (color depth = shell layers).
- **Typical values**: Default 0 in Orca. Bambu Studio defaults to 4 top (3 bottom). Same logic for 0.4 and 0.6 nozzles; a 0.6 nozzle with thicker layers needs fewer layers for the same depth. Material and firmware do not change it, except translucent PLA/PETG benefit from higher values.
- **Gotchas**: Orca does not cap the value; Bambu Studio shows an error when it exceeds the shell. Staying within the shell is advised, because larger values color hidden sparse infill and add invisible filament changes. Bundled presets from BBL, Qidi and OpenEYE that set the key take effect in Orca since PR #16818.
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/multimaterial/multimaterial_settings_multicolor ; https://github.com/OrcaSlicer/OrcaSlicer/pull/16818 ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp (only the bottom counterpart was visible; the top entry is inferred as symmetric, unverified)

## `bottom_color_penetration_layers` - Bottom paint penetration layers

- **Value type**: int, layers, min 0, default 0, advanced mode. Category Strength.
- **What it does**: Number of layers, including the painted bottom surface layer, that take the color painted on a bottom surface. 0 uses the bottom shell layers. A value larger than the bottom shell also colors the sparse infill above the painted area.
- **When to change it**: Painted undersides (bottom text, logos on the bed face) that look washed out because the base filament shows through, or when you want fewer changes by lowering it.
- **Tradeoffs and interactions**: Same as the top counterpart. Depends on bottom shell layers. Painting the first layer also depends on bed-face quality.
- **Typical values**: Default 0 in Orca. Bambu Studio defaults to 3. Same for 0.4 and 0.6 nozzles in practice; PLA, PETG, ASA all behave the same, translucent filaments need more.
- **Gotchas**: Not capped in Orca, so values above the bottom shell color hidden infill. Orca's default intentionally differs from Bambu Studio (PR #16818).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://www.orcaslicer.com/wiki/print_settings/multimaterial/multimaterial_settings_multicolor ; https://github.com/OrcaSlicer/OrcaSlicer/pull/16818

## `enable_mixed_color_sublayer` - Mixed color sublayer

- **Value type**: bool, simple mode. Category Multimaterial.
- **What it does**: When on, each layer using a mixed filament (a virtual slot combining 2+ loaded filaments of the same type) is split into sub-layers, one per component, with heights following the mix ratio. The first layer is not split, to protect bed adhesion. When off, each layer prints one component and components alternate layer by layer, with the ratio rounded to a simple fraction.
- **When to change it**: Turn on when using mixed filaments or gradient mixed filaments and you want finer blending. Leave off if you use no mixed filaments; it has no effect then.
- **Tradeoffs and interactions**: Finer color blend, but more sub-layers (slower, more changes). A gradient mixed filament requires it; if off, a warning appears and the gradient is not printed. Variable layer height and height ranges alter sub-layer heights per layer and can reduce mix quality; the slicer warns on this combination.
- **Typical values**: Default off (per fork documentation, unverified for Orca). Bambu P3C/H3C standard profiles reportedly enable it. Nozzle size matters little, though sub-layer heights must stay printable (a 0.4 nozzle with thin sub-layers is fine; check minimum layer height).
- **Gotchas**: Menu location is reported inconsistently (wiki: Multicolor page; secondary sources: Process > Quality or Color Mixing). The key originates from Bambu Studio.
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/multimaterial/multimaterial_settings_multicolor ; web search results referencing EdgeSlicer PRs and 3dwork/tinkeratlas guides (only search snippets, not opened)

## `mmu_segmented_region_max_width` - Maximum width of a segmented region

- **Value type**: float, mm, min 0, advanced mode. Category Advanced.
- **What it does**: How far color painted on a side surface reaches into the model from the outer surface. 0 lets the color reach the middle of the model. Other values stop the color at that depth and the rest of the layer uses the base filament. A value near the wall thickness keeps color in the walls only.
- **When to change it**: Painted models that waste filament or purge on interior color nobody sees (set around wall thickness, e.g. 0.8 to 1.6 mm). Setting 0 reduces tool changes in some cases (see issue below).
- **Tradeoffs and interactions**: Smaller values save painted filament but create internal region boundaries. Hidden and ignored when Interlocking Beam is enabled. Side-surface counterpart of the paint penetration layers.
- **Typical values**: 0 default per the wiki (the metadata value in this project is 0). Roughly 2 to 4 line widths for walls: 0.8-1.6 mm on 0.4, 1.2-2.4 mm on 0.6. Independent of material and firmware.
- **Gotchas**: Issue #18303 reports that a small width (0.8 mm) creates internal regions with filaments not visible on the layer surface, causing extra tool changes on small models on tool changers; setting 0 reduced tool changes but raised weight and time. The issue has no maintainer response in the captured page.
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/multimaterial/multimaterial_settings_multicolor ; https://github.com/OrcaSlicer/OrcaSlicer/issues/18303
