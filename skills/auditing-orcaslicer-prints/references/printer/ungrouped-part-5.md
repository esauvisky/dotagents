# printer > Ungrouped part 5

Settings type: printer. Settings page: Printer > (develop-mode / hidden multi-nozzle keys, no GUI group).

These keys describe multi-nozzle and multi-hotend machines (Bambu H2D, H2C/H3C hotend rack, X2D) and the timing model used by pre-heating, pre-cooling and nozzle grouping. Almost all are develop-mode keys set only by printer profiles and have no effect on a single-nozzle printer. Heating/cooling rates feed the pre-heat scheduler that is enabled by `enable_pre_heating`.

## `extruder_max_nozzle_count` - (no label)

- **Value type**: ints, nullable, one entry per extruder; develop mode; default `{1}`. Project value: 1.
- **What it does**: Maximum number of nozzles (hotends) an extruder can hold or rotate through. 1 means a normal extruder with a fixed nozzle; larger values describe a hotend-rack extruder (H2C style) where several hotends share one extruder.
- **When to change it**: Never by hand; set by the printer profile of a rack printer.
- **Tradeoffs and interactions**: Used by the multi-nozzle grouping and wipe tower logic; works with `handle_hotend_as_extruder`, `machine_hotend_change_time`, `ams_nozzle_idx`.
- **Typical values**: 1 for all ordinary printers (0.4/0.6, any material, Marlin or Klipper); greater than 1 only on Bambu rack machines.
- **Gotchas**: No tooltip or label in the GUI. Wrong values on a single-nozzle printer could confuse grouping (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `ams_nozzle_idx` - (no label)

- **Value type**: ints; develop mode; default `{0}`.
- **What it does**: Source comment: Bambu Studio's key for the rack position of the hotend the AMS feeds on a hotend-rack printer (H3C); negative means none. Records which hotend the AMS lane feeds.
- **When to change it**: Never manually; only relevant to Bambu rack printers with an AMS.
- **Tradeoffs and interactions**: Pairs with `extruder_max_nozzle_count` and `handle_hotend_as_extruder`.
- **Typical values**: 0 on non-rack printers; irrelevant to Klipper/Marlin machines.
- **Gotchas**: none known.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `group_algo_with_time` - (no label)

- **Value type**: bool; develop mode; default false. Project value: 0.
- **What it does**: Source comment: selects the time-aware grouping objective (flush volume plus change/print time) instead of the flush-only objective when assigning filaments to nozzles. Default false keeps flush-only grouping; consumed by the grouping solver.
- **When to change it**: Only for multi-nozzle printers whose profile enables it; no effect on single-nozzle machines.
- **Tradeoffs and interactions**: Time-aware grouping can trade extra flush for shorter total time; interacts with `machine_hotend_change_time`.
- **Typical values**: false everywhere except specific Bambu multi-nozzle profiles (unverified).
- **Gotchas**: none known.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `enable_pre_heating` - Enable pre-heating (no label in metadata)

- **Value type**: bool; simple mode; default false. Project value: 0.
- **What it does**: Lets the G-code generator pre-heat an idle nozzle/hotend before its next use in multi-nozzle printing, using `hotend_heating_rate` and `hotend_cooling_rate` to time it. Per OrcaSlicer PR #13664 discussion, for H2D ooze prevention this must be enabled manually for standby/preheat commands to appear in G-code.
- **When to change it**: Dual-nozzle (H2D) or rack printers with multi-material prints where waiting for nozzle temperature change costs time.
- **Tradeoffs and interactions**: Saves heating wait time per tool change; depends on accurate heating/cooling rates and the filament idle temperature (0 falls back to the "Temperature variation" print setting).
- **Typical values**: Off for single-nozzle printers (any material, Marlin/Klipper). On only for supporting multi-nozzle machines.
- **Gotchas**: Not default-on in shipped profiles per the PR discussion; no effect on single-extruder printers.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/pull/13664 ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `hotend_heating_rate` - (no label)

- **Value type**: floats, nullable, per extruder; simple mode; default 2 (understood as degrees C per second, unverified). Project value: 2.
- **What it does**: Estimated heating speed of the hotend, used to decide how early to start pre-heating an idle hotend. Nil means unset.
- **When to change it**: If your multi-nozzle printer pre-heats too late (nozzle not at temperature on tool change) lower it; too early, raise it.
- **Tradeoffs and interactions**: Only meaningful with `enable_pre_heating`. Wrong values waste time or cause cold-nozzle starts.
- **Typical values**: Default 2 C/s; real hotends are often higher (unverified). Irrelevant on single-nozzle printers.
- **Gotchas**: Unit not stated in the source tooltip (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `hotend_cooling_rate` - (no label)

- **Value type**: floats, nullable, per extruder; simple mode; default 2. Project value: 2.
- **What it does**: Estimated cooling speed of an idle hotend, used to compute how much it cools while standing by and when to start re-heating (unit assumed C/s, unverified).
- **When to change it**: Same situations as `hotend_heating_rate`.
- **Tradeoffs and interactions**: Used by the pre-cool/pre-heat timing when `enable_pre_heating` is on; `hotend_cooling_rate_on_rack` overrides it for racked hotends.
- **Typical values**: 2 default; unused on single-nozzle machines.
- **Gotchas**: none known.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `hotend_cooling_rate_on_rack` - (no label)

- **Value type**: floats, nullable; develop mode; default nil. Project value: nil.
- **What it does**: Cooling rate while a hotend is parked on the rack away from the toolhead (H3C). Nil means same as `hotend_cooling_rate`, so printers without a rack keep the existing timing (from source comment).
- **When to change it**: Only in profiles for rack printers.
- **Tradeoffs and interactions**: Overrides `hotend_cooling_rate` for racked hotends only.
- **Typical values**: nil on all non-rack printers.
- **Gotchas**: Leave nil unless you have a rack.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `handle_hotend_as_extruder` - (no label)

- **Value type**: bool; develop mode; default false. Project value: 0.
- **What it does**: For single-extruder multi-nozzle printers (H3C), each hotend on the rack is treated as its own extruder, so a hotend swap counts as an extruder change for flushing, the prime tower and pre-heating. Set only by printer profiles.
- **When to change it**: Never manually.
- **Tradeoffs and interactions**: Pairs with `extruder_max_nozzle_count`, `machine_hotend_change_time`.
- **Typical values**: false except rack printers.
- **Gotchas**: none known.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `machine_hotend_change_time` - Hotend change time

- **Value type**: float, seconds, min 0; advanced mode; default 0. Project value: 0. Tooltip: "Time to change hotend."
- **What it does**: Time the printer takes to swap a hotend; added to the time estimate and the time-aware grouping.
- **When to change it**: Only on hotend-swapping machines, to make estimates accurate.
- **Tradeoffs and interactions**: Affects estimated print time and, with `group_algo_with_time`, nozzle grouping decisions.
- **Typical values**: 0 on all conventional printers.
- **Gotchas**: Meaningless without a hotend changer.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `machine_prepare_compensation_time` - (no label)

- **Value type**: float; develop mode; default 260. Project value: 260. Unit presumably seconds (unverified).
- **What it does**: Compensation for the machine's start-of-print preparation time in time estimates (inferred from the name; no tooltip, unverified).
- **When to change it**: Not normally; it is a profile-level constant.
- **Tradeoffs and interactions**: Only influences estimated time (unverified).
- **Typical values**: 260 as in the project and default, regardless of nozzle or firmware.
- **Gotchas**: Undocumented; do not tune.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `support_fast_purge_mode` - Support fast purge mode

- **Value type**: bool; develop mode; default false. Project value: 0. Tooltip: "Whether this printer supports fast purge mode with optimized temperature and multiplier."
- **What it does**: Printer capability flag; when true, shows the purge-mode selector in the Multi-Filament UI (source comment).
- **When to change it**: Only for printers whose firmware/profile supports fast purge.
- **Tradeoffs and interactions**: Enables a faster purge with tuned temperature and flow multiplier at the cost of possibly less thorough color flushing (unverified).
- **Typical values**: false except supporting Bambu printers.
- **Gotchas**: Setting it on an unsupported printer only exposes UI; no hardware support appears (unverified).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `deretract_speed_extruder_change` - Deretraction speed (extruder change)

- **Value type**: floats, mm/s, nullable; develop mode; default 0. Project value: 0. Tooltip: "Speed for reloading filament into the nozzle when switching extruder."
- **What it does**: Speed of the deretract move after switching to an extruder. 0 most likely means use the normal deretraction speed (unverified).
- **When to change it**: Multi-extruder printers showing under-extrusion or grinding right after a toolchange.
- **Tradeoffs and interactions**: Related to the regular deretraction speed and retraction-on-extruder-change settings.
- **Typical values**: 0 for single-extruder; roughly the regular deretract speed (30-40 mm/s) otherwise (unverified).
- **Gotchas**: Develop mode only; ignored on single-extruder printers.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
