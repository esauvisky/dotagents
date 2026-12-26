# process > Quality > Z contouring

Settings type: process. Settings page: Quality > Z contouring.

Z contouring (Z anti-aliasing, ZAA) is a post-slice step that raycasts each extrusion point vertically onto the original mesh and sets that point's Z to the surface height, so sloped and curved top surfaces follow the model instead of stair-stepping. `zaa_enabled` is the master switch; the other three keys tune how far toolpaths may drop, how perimeters are shortened, and whether infill direction alternates. All four are Expert-mode and only matter when `zaa_enabled` is on. The feature was added in OrcaSlicer 2.4.0 alpha (PR #12736, ported from BambuStudio-ZAA).

## `zaa_enabled` - Z contouring enabled

- **Value type**: bool. Metadata: "Enable Z-layer contouring (aka Z-layer anti-aliasing)." Expert mode. CLI `--zaa-enabled=1`.
- **What it does**: Enables per-point Z adjustment of extrusion paths on top-facing curved or sloped surfaces. Paths become 3D polylines and the G-code writer emits per-point Z moves. Downward-facing or overhanging curves are not handled.
- **When to change it**: Enable for domes, chamfers, shallow slopes and curved top surfaces where stair-stepping is visible, or to print with thicker layers (e.g. 0.2 mm with ZAA reported as smooth as 0.1 mm on eligible areas).
- **Tradeoffs and interactions**: Better top surface quality and potential layer-height increase; slicing takes longer; no collision handling (nozzle may touch neighbouring features, adjustments are kept conservative). A shallow slope anywhere in a complex model can still force a lower layer height, cancelling speed benefit. Gates `zaa_min_z`, `zaa_minimize_perimeter_height`, `zaa_dont_alternate_fill_direction`. A per-region `zaa_region_disable` also exists (not in this group).
- **Typical values**: Off by default (PR states off; the wiki gives no default). 0.4 and 0.6 nozzles: enable for decorative/curved parts with PLA or PETG. Klipper vs Marlin: no distinction known; firmware must accept frequent small Z moves in G1 (unverified).
- **Gotchas**: Hidden unless Expert mode. Reported fixed bugs: scarf seam issues, off-center mesh geometry, support layers at wrong Z, "Bad min Z value" float range error (PR #13452, #13460, #13508). PR was tested mainly on macOS. Bambu Studio official did not accept it.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/quality_settings_z_contouring ; https://github.com/OrcaSlicer/OrcaSlicer/pull/12736 ; https://3dbite.com/z-anti-aliasing-explained-orcaslicer/

## `zaa_minimize_perimeter_height` - Minimize wall height angle

- **Value type**: float, degrees, range 0 to 90. Expert mode. CLI `--zaa-minimize-perimeter-height=1`.
- **What it does**: Lowers the height of top-surface perimeters (internal and external) so they match the model edge height, on perimeters whose slope is greater than this angle. 0 disables it. The wiki recommends 35 as a starting point.
- **When to change it**: Set to 0 if you see perimeter artifacts, gaps or odd wall heights on sloped tops; keep 35 for cleaner edges on slopes.
- **Tradeoffs and interactions**: Sharper edge match vs possible artifacts. Requires `zaa_enabled`. Interacts with `zaa_min_z` since paths cannot go below the slicing plane.
- **Typical values**: 35 (default/recommended); 0 to disable. No nozzle- or material-specific guidance found (unverified).
- **Gotchas**: A reviewer in PR #12736 called the feature of limited effectiveness and able to cause artifacts. A user reported it acts on slopes above the angle rather than below (the PR table says "below"; metadata says "greater than"); the default stayed 35 in 2.5.0-dev despite an earlier statement it would change to 0. Unresolved.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/quality_settings_z_contouring ; https://github.com/OrcaSlicer/OrcaSlicer/pull/12736

## `zaa_dont_alternate_fill_direction` - Don't alternate fill direction

- **Value type**: bool. Expert mode. CLI `--zaa-dont-alternate-fill-direction=1`.
- **What it does**: Keeps the infill direction the same layer to layer instead of alternating, when Z contouring is used. Only has an effect where contouring is enabled for that region.
- **When to change it**: Enable if the top surface shows a patchy or cross-hatch pattern on curves and you want a more consistent pattern.
- **Tradeoffs and interactions**: More uniform top pattern; non-alternating fill may reduce layer-to-layer bonding strength characteristics of crossed infill (unverified). Needs `zaa_enabled`.
- **Typical values**: Off by default. No nozzle/material specifics found.
- **Gotchas**: None known.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/quality_settings_z_contouring ; https://github.com/OrcaSlicer/OrcaSlicer/pull/12736

## `zaa_min_z` - Minimum Z height

- **Value type**: float, mm, range 0 to 100. Expert mode. CLI `--zaa-min-z=1`.
- **What it does**: Minimum local layer height allowed for contoured toolpaths; also sets the slicing plane for contoured layers. Lower values allow stronger contouring but a thinner minimum layer; higher values raise the slicing plane so walls and top infill can drop less. Top infill can rise up to this amount above nominal layer height; walls are never raised.
- **When to change it**: Raise it if thin sections or over-thin extrusion (underextrusion, nozzle dragging) appear on steep contoured areas; lower it for stronger smoothing.
- **Tradeoffs and interactions**: Smoothing strength vs minimum extrusion thickness and plane offset. Needs `zaa_enabled`; relates to layer height (value must be compatible with it; a "Bad min Z value" float check bug existed, fixed in PR #13452).
- **Typical values**: PR default 0.06 mm (the project's current value 0.05 is not the default). With 0.4 nozzle and 0.2 layer, roughly 0.05-0.1 (unverified); 0.6 nozzle with 0.3-0.4 layers may want a larger value (unverified). No material/firmware difference known.
- **Gotchas**: Affects the slicing plane, so it changes geometry even outside curves. Error "Bad min Z value" in older builds from float comparison.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/wiki/quality_settings_z_contouring ; https://github.com/OrcaSlicer/OrcaSlicer/pull/12736
