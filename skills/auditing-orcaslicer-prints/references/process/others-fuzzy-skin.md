# process > Others > Fuzzy skin

Settings type: process. Settings page: Others > Fuzzy skin.

Fuzzy skin jitters the toolhead (or varies extrusion) along walls to give a rough, textured surface that hides layer lines and improves grip. `fuzzy_skin` chooses which walls are affected (or disables the feature, hiding the rest). Thickness and point distance set amplitude and spatial frequency; the noise type plus scale/octaves/persistence shape the pattern; the ripple keys apply only to the Ripple noise type; the generator mode chooses displacement vs extrusion modulation.

## `fuzzy_skin` - Fuzzy skin

- **Value type**: enum. Values: `none` (Painted only), `external` (Contour), `hole` (Hole), `all` (Contour and hole), `allwalls` (All walls), `disabled_fuzzy` (Disabled).
- **What it does**: Selects which walls get fuzzy skin. Contour = outer perimeter only; Hole = inner holes only; Contour and hole = both; All walls = every wall (strongest effect, much longer slicing and print time); Painted only = only areas marked with the paint-on fuzzy skin tool; Disabled = nothing, including painted areas, and other fuzzy options are hidden. Painting while Disabled prompts to switch to Painted only.
- **When to change it**: Use Contour for grips, handles, decorative parts, hiding layer lines. Use Painted only to texture just a grip area on an otherwise smooth part. Keep Disabled for fitting parts.
- **Tradeoffs and interactions**: Adds many small moves, so print time rises; affects dimensional accuracy. Top surfaces stay smooth (rough rim around a clean lid). Other fuzzy_* keys only matter when this is not Disabled.
- **Typical values**: Contour for most uses on any nozzle, PLA/PETG/ASA alike (matte PLA shows texture best; shiny PETG looks more like sparkle). Same on Klipper and Marlin; on Klipper tune pressure advance for the rapid start/stops.
- **Gotchas**: Not good for lids, sockets, gears, threads, fine text, lithophanes. Do not use it to hide bad Z-banding. Note the label "Painted only" maps to the value `none`, and `disabled_fuzzy` is the real off state.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_fuzzy_skin, https://labs.themdcreations.com/blog/fuzzy-skin-and-print-settings, https://www.orcaslicerguide.com/blog/orca-slicer-fuzzy-skin-top-layer, https://minimal3dp.com/blog/orcaslicer-2-3-2-final/

## `fuzzy_skin_thickness` - Fuzzy skin thickness

- **Value type**: float, mm, 0 to 2.
- **What it does**: Maximum lateral displacement (jitter width) of the wall. In Extrusion/Combined mode it instead controls line-width variation.
- **When to change it**: Raise to 0.35-0.45 if texture is barely visible; lower to ~0.2 for subtle texture.
- **Tradeoffs and interactions**: Larger = bolder texture, weaker shell, less dimensional accuracy. Recommended to stay below or near the outer wall line width. In Extrusion/Combined modes lines cannot go thinner than about 15-25% of layer height, so too large a value gives a Flow::spacing() error and slicing fails.
- **Typical values**: 0.2 subtle, 0.3 classic (the usual default), 0.5 coarse. For 0.4 nozzle keep under ~0.42; for 0.6 nozzle up to ~0.5-0.6 is workable (unverified).
- **Gotchas**: Flow::spacing() error in Extrusion/Combined when too large (from the metadata description; max about wall width minus 0.25*layer height, e.g. ~0.35 for 0.4 width and 0.2 layer).
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_fuzzy_skin, https://labs.themdcreations.com/blog/fuzzy-skin-and-print-settings

## `fuzzy_skin_point_distance` - Fuzzy skin point distance

- **Value type**: float, mm, 0.01 to 5.
- **What it does**: Average spacing between random points inserted along each wall segment; direction changes occur at these points.
- **When to change it**: Lower for a finer sandpaper-like texture; raise for lumpier, coarser texture and faster slicing.
- **Tradeoffs and interactions**: Small values increase G-code size, computation and many tiny moves (can stutter on Klipper/Marlin with slow serial or limited planner). Pairs with thickness: texture barely visible can be fixed by lowering distance and raising thickness.
- **Typical values**: 0.8 mm common; 0.3-0.5 fine, 1-1.5 coarse. Similar for 0.4 and 0.6 nozzles, though 0.6 benefits from slightly larger (unverified).
- **Gotchas**: Very small values with Classic noise slow slicing and can cause print stutter (unverified).
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_fuzzy_skin, https://labs.themdcreations.com/blog/fuzzy-skin-and-print-settings

## `fuzzy_skin_first_layer` - Apply fuzzy skin to first layer

- **Value type**: bool (0/1).
- **What it does**: Also applies fuzzy skin to the first layer.
- **When to change it**: Rarely; only if you want the bottom edge textured too.
- **Tradeoffs and interactions**: Can hurt bed adhesion and first-layer contact; off keeps a clean bottom edge.
- **Typical values**: Off for all materials and nozzles.
- **Gotchas**: Adhesion loss, especially with ABS/ASA or textured plates.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_fuzzy_skin, https://www.orcaslicerguide.com/blog/orca-slicer-fuzzy-skin-top-layer, https://labs.themdcreations.com/blog/fuzzy-skin-and-print-settings

## `fuzzy_skin_noise_type` - Fuzzy skin noise type

- **Value type**: enum. Values: `classic` (Classic), `perlin` (Perlin), `billow` (Billow), `ridgedmulti` (Ridged Multifractal), `voronoi` (Voronoi), `ripple` (Ripple).
- **What it does**: Classic = uniform random jitter. Perlin = smooth coherent flowing texture. Billow = Perlin but clumpier, cloud-like. Ridged Multifractal = sharp, jagged, marble/stone-like. Voronoi = patchwork of cells each displaced randomly, leather-like. Ripple = regular wave pattern, woven look.
- **When to change it**: Classic for the traditional look; Perlin/Billow for organic shapes, vases, lamp shades; Voronoi for grips and leather look; Ripple for decorative regular patterns on simple geometry.
- **Tradeoffs and interactions**: Non-classic types use feature size (`fuzzy_skin_scale`); octaves and persistence apply to Perlin/Billow/Ridged; ripple keys only for Ripple. Structured noise looks less like a print defect than Classic.
- **Typical values**: Classic default. Perlin with scale ~1-3 mm is a good starting point (unverified numbers). Same for all materials.
- **Gotchas**: Ripple applies a ripple count per loop, so models with many small islands (Benchy windows) get layer-to-layer discontinuities; use on simple geometry. Structured noise causes rapid start/stops: tune pressure advance on Klipper.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_fuzzy_skin, https://minimal3dp.com/blog/orcaslicer-2-3-2-final/, https://github.com/OrcaSlicer/OrcaSlicer/pull/7678

## `fuzzy_skin_mode` - Fuzzy skin generator mode

- **Value type**: enum. Values: `displacement` (Displacement), `extrusion` (Extrusion), `combined` (Combined).
- **What it does**: Displacement shifts the nozzle sideways from the path. Extrusion varies the amount of plastic while following the original path (no shake, no speed penalty, no pores, effect about half as pronounced). Combined does both: look of Displacement with stronger walls and no pores, faster than Displacement but slower than Extrusion.
- **When to change it**: Switch to Extrusion/Combined for stronger walls or faster prints or if displacement leaves pores; keep Displacement for the strongest texture.
- **Tradeoffs and interactions**: Extrusion and Combined require the Arachne wall generator. Thickness then limits line-width variation (see `fuzzy_skin_thickness`). Displacement weakens the shell and adds kinematic stress.
- **Typical values**: Displacement is default and universal; Combined is a good alternative for ASA/ABS parts needing strength (unverified).
- **Gotchas**: Does not work with the Classic wall generator; too large thickness errors with Flow::spacing().
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_fuzzy_skin, https://www.orcaslicerguide.com/blog/orca-slicer-fuzzy-skin-top-layer

## `fuzzy_skin_scale` - Fuzzy skin feature size

- **Value type**: float, mm, 0.1 to 500 (advanced).
- **What it does**: Base size of the coherent noise features; larger = bigger, more prominent structures.
- **When to change it**: To scale the Perlin/Billow/Ridged/Voronoi pattern relative to the part.
- **Tradeoffs and interactions**: Not meaningful for Classic noise. Should be comparable with point distance or smaller features get undersampled (unverified).
- **Typical values**: 1 mm in this project; 1-3 mm common; larger for big parts (unverified).
- **Gotchas**: Wiki gives no ranges or defaults.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_fuzzy_skin, https://github.com/OrcaSlicer/OrcaSlicer/pull/7678

## `fuzzy_skin_octaves` - Fuzzy Skin Noise Octaves

- **Value type**: int, 1 to 10 (advanced).
- **What it does**: Number of noise layers summed; more octaves add fine detail.
- **When to change it**: Increase for more detailed, rough texture; decrease to 1-2 for smooth, simple texture.
- **Tradeoffs and interactions**: More computation time. Works with persistence; applies to the coherent noise types (not Classic).
- **Typical values**: 4 default-like; 1-4 typical.
- **Gotchas**: None known beyond slower slicing.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_fuzzy_skin, https://github.com/OrcaSlicer/OrcaSlicer/pull/7678

## `fuzzy_skin_persistence` - Fuzzy skin noise persistence

- **Value type**: float, 0.01 to 1 (advanced).
- **What it does**: Decay rate of amplitude for higher octaves. Lower = smoother; higher keeps fine detail strong.
- **When to change it**: Lower for smooth flowing texture, raise for gritty detail.
- **Tradeoffs and interactions**: Only matters with octaves > 1 and Perlin/Billow (per the original PR).
- **Typical values**: 0.5 default-like.
- **Gotchas**: Per the original PR it applies only to Perlin and Billow.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_fuzzy_skin, https://github.com/OrcaSlicer/OrcaSlicer/pull/7678

## `fuzzy_skin_ripples_per_layer` - Number of ripples per layer

- **Value type**: int, min 1 (advanced).
- **What it does**: Full ripple cycles added per layer, per loop (Ripple noise only).
- **When to change it**: Fewer, wider ripples or more, finer ripples on the woven look.
- **Tradeoffs and interactions**: Count applies to each closed loop regardless of size, so small islands get the same count as large loops, producing discontinuities.
- **Typical values**: 15 in this project; depends on part perimeter (unverified).
- **Gotchas**: Poor results on models with many small islands.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_fuzzy_skin

## `fuzzy_skin_ripple_offset` - Ripple offset

- **Value type**: percent, 0 to 100 % (advanced).
- **What it does**: Shifts ripple phase by this percentage of a wavelength each period. 0% = every layer identical (vertical ridges); 50% = inverted phase; 100% = back to original.
- **When to change it**: 50% gives a woven/checker look; other values give diagonal/twisted patterns.
- **Tradeoffs and interactions**: Applied once every `fuzzy_skin_layers_between_ripple_offset` layers. Ripple noise only.
- **Typical values**: 50% (woven) typical.
- **Gotchas**: None known.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_fuzzy_skin

## `fuzzy_skin_layers_between_ripple_offset` - Layers between ripple offset

- **Value type**: int, min 1 (advanced).
- **What it does**: Number of consecutive layers sharing the same ripple phase before the offset applies. 1 alternates every layer; 3 shifts every three layers.
- **When to change it**: Increase for taller woven cells/blocks; keep 1 for fine weave.
- **Tradeoffs and interactions**: Works with ripple offset; Ripple noise only. With 0% offset it has no visible effect.
- **Typical values**: 1 (fine weave) to a few layers.
- **Gotchas**: None known.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/others_settings_fuzzy_skin
