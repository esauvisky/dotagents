# printer > Motion ability > Acceleration limitation

Settings type: printer. Settings page: Motion ability > Acceleration limitation.

These are the machine acceleration ceilings written to G-code (M204 P/R/T and M201 X/Y/Z/E) and used by Orca to clamp the process-profile accelerations. Each value is a pair: normal mode and silent mode. On Marlin they take effect; on Klipper the firmware config remains authoritative and some fields are disabled.

## `machine_max_acceleration_extruding` - Maximum acceleration for extruding

- **Value type**: floats (one value per variant: normal mode, silent mode), mm/s², min 0. Unit mm/s².
- **What it does**: Printing-move acceleration limit, emitted as M204 P when 'Emit limits to G-code' applies. Orca caps the acceleration it emits for print features at the printer's Motion Ability maximum. Default in the Orca reference is 1500,1250.
- **When to change it**: Set it to what your printer can run without ringing, skipped steps or belt slack; lower it if fast profiles cause artifacts, raise it if the profile accelerations are being clamped.
- **Tradeoffs and interactions**: Higher allows faster small features but increases ringing and motor load. Per-feature accelerations in the process profile are clamped to this. On Marlin the per-axis M201 values also cap M204 P.
- **Typical values**: Marlin/Prusa-class bedslingers: 500-3000; CoreXY/Klipper tuned machines: 5000-20000 (0.4 and 0.6 nozzles alike; limited by flow rather than nozzle). TPU: keep process accel low regardless. (unverified)
- **Gotchas**: On Klipper the values are only defaults the slicer reports; printer.cfg and runtime SET_VELOCITY_LIMIT decide actual limits, and users report disagreement on whether Orca's caps are enforced (issue 7764, not opened).
- **Sources**: https://r6e.dev/orcaslicer/config_reference/machine.html ; https://www.orcaslicer.com/wiki/print_settings/speed/speed_settings_acceleration

## `machine_max_acceleration_retracting` - Maximum acceleration for retracting

- **Value type**: floats (one value per variant: normal mode, silent mode), mm/s², min 0. Unit mm/s².
- **What it does**: Acceleration limit for retraction/unretraction moves, emitted as M204 R (Marlin). Default in the Orca reference is 1500,1250.
- **When to change it**: Lower if retractions grind or skip on the extruder; raise if retraction is slow on a strong direct-drive extruder.
- **Tradeoffs and interactions**: Higher gives faster retraction (less ooze time) but risks extruder skipping, especially with Bowden. Interacts with the E axis limit and retraction speed.
- **Typical values**: Direct drive: 1500-5000; Bowden: 1000-2500. Material independent mostly; TPU benefits from lower. (unverified)
- **Gotchas**: Klipper has no M204 R; it uses printer.cfg (extruder limits via max_extrude_only_accel). (unverified)
- **Sources**: https://r6e.dev/orcaslicer/config_reference/machine.html

## `machine_max_acceleration_travel` - Maximum acceleration for travel

- **Value type**: floats (one value per variant: normal mode, silent mode), mm/s², min 0. Unit mm/s².
- **What it does**: Acceleration for non-printing moves, emitted as M204 T. Description: it only applies to Marlin 2. Reference default is 0,0.
- **When to change it**: Raise on Marlin 2 to speed up travel on a rigid machine; lower if travels cause ringing or shaking.
- **Tradeoffs and interactions**: Higher travel accel shortens print time on many-island models. Process-level travel acceleration is capped by this. 0 means no travel limit emitted in the reference defaults (reference does not explain; unverified).
- **Typical values**: Marlin 2: 1000-5000 on typical machines; Klipper: not editable here.
- **Gotchas**: The field is greyed out for Klipper and legacy Marlin. Workaround: switch G-code flavor to Marlin 2, edit, switch back before saving. Klipper's travel limit is set in printer.cfg and the process Speed page. Tooltip explaining the greying was removed in 2.2.0.
- **Sources**: https://r6e.dev/orcaslicer/config_reference/machine.html ; https://github.com/OrcaSlicer/OrcaSlicer/issues/5188

## `machine_max_acceleration_x` - Maximum acceleration X

- **Value type**: floats (one value per variant: normal mode, silent mode), mm/s², min 0. Unit mm/s².
- **What it does**: Per-axis X acceleration limit, emitted as M201 X. Default in the reference is 1000,1000.
- **When to change it**: Set to the mechanical capability of the X axis (heavy toolhead gantries often lower than Y).
- **Tradeoffs and interactions**: Caps effective printing accel on Marlin (M204 P is limited by M201). Too high causes skipped steps/ringing; too low slows prints.
- **Typical values**: Bedslinger X: 1000-3000; CoreXY: 5000-20000.
- **Gotchas**: Klipper ignores M201; limits live in printer.cfg.
- **Sources**: https://r6e.dev/orcaslicer/config_reference/machine.html

## `machine_max_acceleration_y` - Maximum acceleration Y

- **Value type**: floats (one value per variant: normal mode, silent mode), mm/s², min 0. Unit mm/s².
- **What it does**: Per-axis Y acceleration limit, emitted as M201 Y. Default in the reference is 1000,1000.
- **When to change it**: Set to what the Y axis can do; bedslingers often need lower Y because of bed mass.
- **Tradeoffs and interactions**: Same interactions as X; on bedslingers Y is the limiting axis for XY moves.
- **Typical values**: Bedslinger Y: 500-2000; CoreXY: 5000-20000.
- **Gotchas**: Klipper ignores M201; limits live in printer.cfg.
- **Sources**: https://r6e.dev/orcaslicer/config_reference/machine.html

## `machine_max_acceleration_z` - Maximum acceleration Z

- **Value type**: floats (one value per variant: normal mode, silent mode), mm/s², min 0. Unit mm/s².
- **What it does**: Per-axis Z acceleration limit, emitted as M201 Z. Reference default 500,200.
- **When to change it**: Rarely; lower if Z hops or layer changes make the Z motor stall or the bed shake.
- **Tradeoffs and interactions**: Affects only Z moves (layer change, z-hop). Too high can skip steps on leadscrews.
- **Typical values**: 100-500 typical for leadscrew machines; higher for belt-driven Z.
- **Gotchas**: Klipper ignores M201.
- **Sources**: https://r6e.dev/orcaslicer/config_reference/machine.html

## `machine_max_acceleration_e` - Maximum acceleration E

- **Value type**: floats (one value per variant: normal mode, silent mode), mm/s², min 0. Unit mm/s².
- **What it does**: Per-axis extruder acceleration limit, emitted as M201 E. Reference default 5000,5000.
- **When to change it**: Lower for Bowden or weak extruders that skip on fast retractions; raise for direct drive.
- **Tradeoffs and interactions**: Caps retraction acceleration on Marlin together with M204 R.
- **Typical values**: Direct drive 5000-10000; Bowden 1000-5000. (unverified)
- **Gotchas**: Klipper ignores M201; extruder limits are in printer.cfg.
- **Sources**: https://r6e.dev/orcaslicer/config_reference/machine.html
