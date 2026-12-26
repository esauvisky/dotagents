# process > Quality > Overhangs

Settings type: process. Settings page: Quality > Overhangs.

This group controls how walls over unsupported or steeply overhanging areas are detected, ordered and extruded, plus an optional geometry modification that makes overhangs printable without supports. "Detect overhang walls" is the master switch: extra perimeters, reversal threshold and unsupported-walls-last depend on it. Reversal options and geometry modification are independent mechanisms; one changes the extrusion direction, the other changes the model itself.

## `extra_perimeters_on_overhangs` - Extra perimeters on overhangs

- **Value type**: bool (0/1), advanced mode.
- **What it does**: Adds extra perimeter paths over steep overhangs and areas where bridges cannot be anchored, giving the overhang more support from adjacent lines.
- **When to change it**: Models with steep overhangs or bridges that have no anchor on one side and sag or droop.
- **Tradeoffs and interactions**: Better overhang surface, more material and print time. Per the wiki it has no effect unless Detect overhang walls is enabled, even though it stays editable.
- **Typical values**: Off by default; enable for overhang-heavy parts in any material, 0.4 or 0.6 nozzle. Same on Marlin and Klipper.
- **Gotchas**: Silently ineffective without `detect_overhang_wall`. The wiki gives no specific recommended value.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_overhangs, https://www.orcaslicer.com/wiki/print_settings/quality/quality_settings_overhangs

## `detect_overhang_wall` - Detect overhang walls

- **Value type**: bool (0/1), advanced mode.
- **What it does**: Measures each wall's overhang percentage relative to line width and prints it at the speed configured for that overhang degree. 100% overhang uses bridging speed.
- **When to change it**: Leave on. Turn off only to force a single wall speed (rarely wanted).
- **Tradeoffs and interactions**: Enables the overhang speed settings (Speed > Overhang speed), extra perimeters on overhangs, unsupported walls last and the reversal threshold. Disabling it makes reversal happen on every even layer regardless of threshold. Small cost: more speed changes, slightly longer print.
- **Typical values**: On for PLA, PETG, ASA/ABS, TPU alike; Klipper and Marlin same.
- **Gotchas**: Several dependent options are hidden or ignored when it is off.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_overhangs

## `unsupported_wall_last` - Print unsupported walls last

- **Value type**: bool (0/1), advanced mode.
- **What it does**: Wall loops lying entirely in mid air are printed after the other walls of their island, innermost first, regardless of wall order. A loop only this layer's bridges can anchor waits until those bridges are printed; a loop alongside a supported wall keeps its place before infill, which needs it as an anchor. The wiki describes it as a second wall pass after the layer's infill.
- **When to change it**: When floating wall loops over voids sag or curl because they were printed before anything could hold them.
- **Tradeoffs and interactions**: More travel and ordering changes; depends on `detect_overhang_wall` (hidden otherwise). Interacts with wall order and bridge settings.
- **Typical values**: Off by default; try on for bridge-heavy parts. No material or firmware specifics found (unverified).
- **Gotchas**: Hidden unless Detect overhang walls is enabled. The metadata description and wiki wording differ slightly (second pass after infill vs. anchor-aware ordering); this project's build may differ from the wiki.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_overhangs

## `overhang_reverse` - Overhang reversal

- **Value type**: bool (0/1), advanced mode.
- **What it does**: Extrudes perimeters that have a part over an overhang in the reverse direction on even layers. The alternating pattern can drastically improve steep overhangs and reduce warping by lowering wall stresses.
- **When to change it**: Steep overhangs curling upward, or warp-prone parts.
- **Tradeoffs and interactions**: Can leave a visible texture on the outer wall from alternating direction. Threshold (`overhang_reverse_threshold`) limits which walls reverse; `overhang_reverse_internal_only` restricts it to inner walls for a cleaner exterior.
- **Typical values**: Off by default; on for ABS/ASA, TPU and silk PLA warping cases. Same for 0.4/0.6 nozzles.
- **Gotchas**: Outer wall texture. Non-zero threshold can produce uneven texture across layers.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_overhangs

## `overhang_reverse_threshold` - Overhang reversal threshold

- **Value type**: float_or_percent, mm or %, min 0.
- **What it does**: Minimum overhang size for reversal to be considered useful, in mm or as a percentage of perimeter width. 0 reverses on every even layer regardless. When Detect overhang walls is off the option is ignored and reversal happens on every even layer.
- **When to change it**: Set 0 for stress reduction on warp-prone material; use a non-zero value only if you want reversal solely on real overhangs.
- **Tradeoffs and interactions**: Non-zero thresholds can give uneven texture between layers; the wiki recommends it only when sure reversal helps the model. Requires `overhang_reverse`; hidden if `overhang_reverse_internal_only` is on (per wiki).
- **Typical values**: Default 50% of perimeter width; 0 recommended with internal-only reversal.
- **Gotchas**: Hidden unless Detect overhang walls and Overhang reversal are enabled and Reverse only internal is disabled (per wiki).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_overhangs

## `overhang_reverse_internal_only` - Reverse only internal perimeters

- **Value type**: bool (0/1), advanced mode.
- **What it does**: Applies reversal only to internal perimeters, distributing stress in alternating directions while keeping the external wall quality.
- **When to change it**: ABS/ASA, TPU, silk PLA warping, floating regions over supports, when the outer-wall texture from full reversal is unacceptable.
- **Tradeoffs and interactions**: Keeps most of the benefit with a smoother outside. Most effective with the threshold at 0 so all inner walls alternate. Requires `overhang_reverse`.
- **Typical values**: Off by default; on with threshold 0 for ABS/ASA/TPU.
- **Gotchas**: Hidden unless Overhang reversal is on.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_overhangs

## `make_overhang_printable` - Make overhangs printable

- **Value type**: bool (0/1), advanced mode.
- **What it does**: Modifies the model geometry, adding conical material under overhangs steeper than the maximum angle, so they print without support.
- **When to change it**: Prototypes or display models where small geometry changes are acceptable and supports are undesirable.
- **Tradeoffs and interactions**: Removes need for supports but changes dimensions and shapes (a flat surface can become angled). Controlled by the angle and hole area settings.
- **Typical values**: Off by default; leave off for functional or dimensioned parts.
- **Gotchas**: Users report it can ruin critical dimensions and details when applied globally; no mode keeps both geometry and printability. Bambu forum users suggest designing printable in CAD instead.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_overhangs, https://forum.bambulab.com/t/more-options-at-bambu-studio-make-overhang-printable-option/126544

## `make_overhang_printable_angle` - Make overhangs printable - Maximum angle

- **Value type**: float, degrees, 0 to 90.
- **What it does**: Maximum overhang angle allowed after modification. 90 leaves the model unchanged and allows any overhang; 0 replaces all overhangs with conical material.
- **When to change it**: Lower for printers/materials with weak cooling; raise to modify less geometry.
- **Tradeoffs and interactions**: Lower angle means more added material and more geometry change. Only used when `make_overhang_printable` is on.
- **Typical values**: Wiki tip suggests 45 to 60 degrees; default 55. Cooling-capable PLA tolerates higher, ABS/ASA less (unverified).
- **Gotchas**: Value is in the metadata of this project at 55 (not a default claim).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_overhangs

## `make_overhang_printable_hole_size` - Make overhangs printable - Hole area

- **Value type**: float, mm squared, min 0.
- **What it does**: Maximum area of a hole in the model base before it is filled with conical material. 0 fills all holes in the base.
- **When to change it**: Raise to keep larger base holes open; keep 0 only if no functional holes exist in the base.
- **Tradeoffs and interactions**: Only used when `make_overhang_printable` is on. Smaller values fill more holes.
- **Typical values**: Wiki gives no value; 0 default.
- **Gotchas**: Per the wiki, 0 fills every base hole, which may break functional holes. The description wording ("maximum area before filled") reads inverted relative to 0 meaning fill-all; verify with a preview slice (unverified).
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/quality_settings_overhangs
