# filament > Cooling > Part cooling fan

Settings type: filament. Settings page: Filament > Cooling > Part cooling fan.

This group controls the part cooling fan's baseline speed range, how it scales with estimated layer time, whether printing is slowed to give short layers more cooling time, and special fan speeds for overhangs, bridges, support interfaces and ironing. Layer-time logic (fan_cooling_layer_time, slow_down_layer_time) sets two thresholds: below the first the fan ramps from fan_min_speed toward fan_max_speed, below the second the slicer slows moves down to slow_down_min_speed. The overhang, bridge, support interface and ironing speeds override the baseline for those features only.

## `reduce_fan_stop_start_freq` - Keep fan always on

- **Value type**: bool (per-filament). Checkbox, simple mode.
- **What it does**: The part cooling fan never stops entirely between layers; when auto-cooling would turn it off it runs at the minimum speed (fan_min_speed) instead, reducing start/stop cycles.
- **When to change it**: Enable if the fan stutters on/off, if a fan needs kick-start or spin-up time, or for PLA where steady airflow is wanted. Disable for ABS/ASA/PC where airflow should be minimal or absent.
- **Tradeoffs and interactions**: Steady airflow vs. unwanted cooling on warp-prone materials. With fan_min_speed 0 it has no effect; with a high fan_min_speed it makes cooling constant.
- **Typical values**: On for PLA/PETG; off for ABS/ASA/TPU-less cooling profiles. Same for 0.4 and 0.6 nozzles; Klipper and Marlin behave the same (G-code M106 only). (unverified)
- **Gotchas**: Very low sustained fan speeds can stall fans (low PWM) and can cause heat creep; fan speed-up time and minimum non-zero fan speed in printer settings are related.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling, https://3dx.info/part-cooling-fan-settings-5015/

## `dont_slow_down_outer_wall` - Don't slow down outer walls

- **Value type**: bool (per-filament). Checkbox, simple mode.
- **What it does**: When layer-time slowdown is applied, the external perimeters keep their configured speed and the slowdown is taken from inner walls, infill and other features instead.
- **When to change it**: Enable for glossy filaments (shine changes), to avoid Z-banding-like artifacts from outer wall speed changes, or to avoid speeds that cause VFAs.
- **Tradeoffs and interactions**: Consistent outer surface vs. shorter effective layer time on small layers (the layer may still finish faster than the target, so cooling is less than requested). Only matters when slow_down_for_layer_cooling is on.
- **Typical values**: Off by default; on for silk/glossy PLA and cosmetic parts. Nozzle size independent.
- **Gotchas**: Small layers can end up under the layer-time target, so tiny tall parts may overheat; compensate with higher fan speed.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling

## `slow_down_for_layer_cooling` - Slow printing down for better layer cooling

- **Value type**: bool (per-filament). Checkbox, simple mode.
- **What it does**: Slows printing so each layer takes at least the threshold time from slow_down_layer_time, giving more cooling time. Applied after normal speeds, to the first layer as well; the slowed speeds show in the Preview speed view.
- **When to change it**: Keep on for small parts, thin spires and fine details that curl or blob. Turn off for speed-critical large prints, or when you prefer constant speed (e.g. ABS in an enclosure where cooling is not wanted).
- **Tradeoffs and interactions**: Better small-feature quality vs. longer print time and possible visible speed-change artifacts. Depends on slow_down_layer_time and slow_down_min_speed; modified by dont_slow_down_outer_wall.
- **Typical values**: On for PLA/PETG; commonly off or low threshold for ABS/ASA; TPU often off (slow speeds anyway). Same for 0.4 and 0.6.
- **Gotchas**: The slowdown can create surface artifacts and may cause blobs from pressure buildup at very low speeds; the first layer is slowed too.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: Layers that are only raised text (the lid above its 2 mm floor: letters and a small tab) finish under slow_down_layer_time (8 s) and get slowed. That is expected, and it breaks any even-flow target on those layers.

## `fan_min_speed` - Fan speed (minimum)

- **Value type**: float list, %, 0-100.
- **What it does**: Minimum part cooling fan speed used by auto cooling, applied to layers that take at least fan_cooling_layer_time. Shown as "Fan speed" in the UI (the min field). Also the lower clamp for overhang fan speed.
- **When to change it**: Lower (0-30%) for PETG/ABS/ASA/PA to keep layer adhesion; 100% for PLA bridges/detail.
- **Tradeoffs and interactions**: Layer adhesion and warping vs. overhang/detail quality. Interpolates with fan_max_speed by layer time. With reduce_fan_stop_start_freq the fan stays at this value rather than stopping.
- **Typical values**: PLA 100% (min often 100 or 80-100); PETG 30-50%; ASA/ABS 0-20%; TPU 50-100% (profile dependent). Same on 0.4 and 0.6; Klipper and Marlin identical. (unverified for exact numbers; PETG 50% is Prusa guidance per 3dx.info)
- **Gotchas**: Same label "Fan speed" as fan_max_speed; many fans stall at low PWM (use the minimum non-zero fan speed printer setting). First layers are governed by close-fan-the-first-x-layers, not this.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling, https://3dx.info/part-cooling-fan-settings-5015/

## `fan_max_speed` - Fan speed (maximum)

- **Value type**: float list, %, 0-100.
- **What it does**: Maximum fan speed auto-cooling may reach when layers are shorter than fan_cooling_layer_time; speed is interpolated between min and max by layer time.
- **When to change it**: Raise for small/fine parts that need extra cooling; lower for materials that need heat retention.
- **Tradeoffs and interactions**: More cooling on short layers vs. layer bonding. If min equals max, the fan is fixed. Overhang fan speed is also raised up to this when layer time is short.
- **Typical values**: PLA 100%; PETG 50-70%; ABS/ASA 0-30%; TPU 100% or per profile. Nozzle size independent. (unverified)
- **Gotchas**: Max below min is not meaningful; keep max >= min.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling

## `enable_overhang_bridge_fan` - Force cooling for overhangs and bridges

- **Value type**: bool (per-filament). Checkbox, simple mode.
- **What it does**: Enables separate fan speed control for overhang walls, internal bridges and external bridges (overhang_fan_speed, overhang_fan_threshold, internal_bridge_fan_speed).
- **When to change it**: Enable when printing overhangs/bridges with materials normally run at low fan (PETG, ABS, ASA); keep on for PLA.
- **Tradeoffs and interactions**: Better overhang/bridge quality and less warping at bridges vs. possible layer-adhesion hit at those spots. Gates the three settings that follow.
- **Typical values**: On for PLA and PETG; ASA/ABS usually on with a moderate overhang fan speed (30-60%) or off.
- **Gotchas**: Fan changes require fan response time; fan speed-up time in printer settings helps.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling, https://layercompass.com/bridging-thick-bridges-orcaslicer-guide/

## `overhang_fan_speed` - Overhangs and external bridges fan speed

- **Value type**: int list, %, 0-100.
- **What it does**: Fan speed for external bridges and for overhang walls whose overhang exceeds overhang_fan_threshold. Clamped from below by fan_min_speed and raised up to fan_max_speed when the layer time threshold is not met.
- **When to change it**: Increase for drooping overhangs/bridges; reduce for materials that warp or delaminate with cooling.
- **Tradeoffs and interactions**: Bridge/overhang quality vs. adhesion and warping. Requires enable_overhang_bridge_fan.
- **Typical values**: PLA 100%; PETG 70-100% (bridges only); ASA/ABS 30-60%; TPU 50-100%. Nozzle independent. (unverified for numbers)
- **Gotchas**: Lowest allowed value is fan_min_speed, so you cannot go below it. The article warns against defaulting to 100% for every material.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling, https://layercompass.com/bridging-thick-bridges-orcaslicer-guide/

## `overhang_fan_threshold` - Overhang cooling activation threshold

- **Value type**: enum: 0%, 10%, 25%, 50%, 75%, 95%.
- **What it does**: Percentage of a line's width that is unsupported by the layer below above which the overhang fan speed is forced. 0% forces overhang fan on all outer walls.
- **When to change it**: Lower (10-25%) to cool earlier on slight overhangs; raise (75-95%) to limit extra cooling to severe overhangs, protecting layer adhesion.
- **Tradeoffs and interactions**: Lower threshold means more of the model gets overhang fan. Works with overhang_fan_speed; requires enable_overhang_bridge_fan.
- **Typical values**: 25-50% for PLA/PETG; 50-95% for ASA/ABS. Not nozzle specific.
- **Gotchas**: Setting 0% applies to every outer wall, effectively raising baseline cooling.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling, https://github.com/OrcaSlicer/OrcaSlicer/pull/6738

## `fan_cooling_layer_time` - Layer time (fan threshold)

- **Value type**: float list, s, 0-1000.
- **What it does**: The fan is enabled (auto-cooling) for layers whose estimated time is below this value; speed is interpolated between fan_min_speed and fan_max_speed by layer time. Wiki labels it the min/max fan speed threshold.
- **When to change it**: Raise so longer layers also get max fan (PLA with fine detail); lower to restrict heavy cooling to tiny layers (PETG/ABS).
- **Tradeoffs and interactions**: Higher means more layers get more cooling. Should be >= slow_down_layer_time in typical profiles.
- **Typical values**: PLA 100 s; PETG 30-100 s; ABS/ASA 30-100 s with low fan values. 0.4 and 0.6 same, though 0.6 layers print longer.
- **Gotchas**: Two settings share the label "Layer time"; this one is the fan one (the Orca UI shows it in the first Layer time field). Verify field order in the UI.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling

## `slow_down_layer_time` - Layer time (slowdown threshold)

- **Value type**: float list, s, 0-1000.
- **What it does**: Exported G-code is slowed down when a layer's estimated time is shorter than this value so the layer cools longer. Active only with slow_down_for_layer_cooling.
- **When to change it**: Raise (10-20 s) for small tall parts that melt; lower or set 0 to disable slowdown effect.
- **Tradeoffs and interactions**: Longer print time and slow-speed artifacts vs. cooler small layers. Floor is slow_down_min_speed. dont_slow_down_outer_wall changes where slowdown is taken.
- **Typical values**: PLA 4-8 s (project: 8); PETG 8-15 s; ABS/ASA 3-8 s; TPU 0-8 s. Same for 0.4/0.6.
- **Gotchas**: Wiki examples of 15 s and 22 s are illustrative only. Label duplicates the fan layer time label.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling

## `slow_down_min_speed` - Min print speed

- **Value type**: float list, mm/s, min 0.
- **What it does**: Lowest speed the slowdown may reach when enforcing the minimum layer time. 0 removes the floor so all extrusions slow by the same factor.
- **When to change it**: Raise (15-30) to avoid crawling speeds causing blobs; lower for tiny details that need strong cooling.
- **Tradeoffs and interactions**: Prevents pressure/oozing artifacts and over-long prints vs. less cooling when the floor binds. Requires slow_down_for_layer_cooling.
- **Typical values**: 5-20 mm/s typical; PLA 10; PETG 10-20; TPU 10-20 (slow flexible). Klipper/Marlin same.
- **Gotchas**: Prusa advises against setting it very low. Layers whose minimum cannot hit the threshold simply stay faster than the target.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling, https://3dx.info/part-cooling-fan-settings-5015/

## `support_material_interface_fan_speed` - Support interface fan speed

- **Value type**: int list, %, -1 to 100. -1 disables.
- **What it does**: Fan speed used while printing support interfaces. A high speed weakens the bond between support and part, easing removal. -1 means no special speed. Overridden by close_fan_the_first_x_layers (disable_fan_first_layers).
- **When to change it**: Set 100% when supports weld to the part (PLA/PETG); keep -1 if cooling is already high or the material must stay warm.
- **Tradeoffs and interactions**: Easier removal vs. possible support interface curl or weaker support of overhang underside. Applies only to support interface.
- **Typical values**: -1 default; 100% for PLA/PETG support interfaces; leave -1 for ABS/ASA.
- **Gotchas**: Does not apply in the first layers where the fan is off.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling, https://3dx.info/part-cooling-fan-settings-5015/

## `internal_bridge_fan_speed` - Internal bridges fan speed

- **Value type**: int list, %, -1 to 100. -1 uses the overhang fan settings instead.
- **What it does**: Fan speed for all internal bridges (bridges over sparse infill). -1 falls back to overhang fan speed settings.
- **When to change it**: Lower than normal if large top-surface regions warp or curl due to prolonged cooling over a bridge (large internal bridges).
- **Tradeoffs and interactions**: Less warping vs. sagging internal bridges. Requires enable_overhang_bridge_fan to matter.
- **Typical values**: -1 (default, backward compatibility); 30-70% to reduce warping with PLA on large areas; ABS/ASA lower.
- **Gotchas**: Added in Orca via PR #7906; older profiles carry -1.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling, https://layercompass.com/bridging-thick-bridges-orcaslicer-guide/

## `ironing_fan_speed` - Ironing fan speed

- **Value type**: int list, %, -1 to 100. -1 disables.
- **What it does**: Fan speed during ironing. A lower speed than normal reduces nozzle clogging from the low flow rate, giving a smoother result.
- **When to change it**: Set lower (0-30%) when ironing and seeing clogs/under-extrusion or heat-creep; irrelevant when ironing is off.
- **Tradeoffs and interactions**: Smoother ironed finish vs. less cooling of the freshly ironed surface. Only applies while ironing.
- **Typical values**: -1 default; 0-30% for PLA/PETG when ironing.
- **Gotchas**: No effect unless ironing is enabled.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/material_cooling
