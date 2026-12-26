# printer > Extruder > Retraction

Settings type: printer. Settings page: Extruder > Retraction.

These settings define how filament is pulled back into the nozzle before travel moves to prevent oozing and stringing, and how it is pushed back afterwards. Length, speed and the travel threshold decide when and how much to retract; the wipe group (wipe, wipe distance, retract before/after wipe) splits the retraction around a short nozzle move along the last extrusion path. All are per-extruder lists and most can be overridden per filament (filament_retraction_length etc.), so the filament preset often wins over the value here.

## `retraction_length` - Retraction Length

- **Value type**: floats (per extruder), mm. Source default 0.8, Simple mode. 0 disables retraction.
- **What it does**: Amount of filament pulled back before a travel that triggers retraction, measured on raw filament before the extruder gear. 0 disables retraction entirely (and thus wipe-based retraction too).
- **When to change it**: Stringing/oozing or blobs on travels (increase); under-extrusion after travel, clogs, grinding or heat-creep jams (decrease). Use the Retraction Test calibration to find the lowest value that removes strings.
- **Tradeoffs and interactions**: More length cuts stringing but raises clog, grinding and gap risk, and slows prints. Percentages in wipe settings are relative to this length. Filament presets can override it. Pairs with retraction_speed and retract_restart_extra.
- **Typical values**: Direct drive 0.4-1.0 mm (0.8 default; 0.4 mm nozzle). Bowden 3-6 mm. 0.6 mm nozzle: similar to 0.4, often slightly higher. PETG and TPU may want more than PLA/ABS per the wiki; TPU on direct drive is usually kept small (0.5-1 mm) or disabled. Klipper vs Marlin: same values; Klipper firmware retraction (G10/G11) uses its own config if Use firmware retraction is on.
- **Gotchas**: Too much retraction with soft filament causes buckling in the extruder. Wiping retraction is limited by length. None else known.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/extruder/printer_extruder_retraction ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `retraction_speed` - Retraction speed

- **Value type**: floats (per extruder), mm/s. Source default 30, Advanced mode.
- **What it does**: Speed of the retract move pulling filament out of the melt zone.
- **When to change it**: Stringing persists after tuning length (try faster); grinding or extruder skipping on retract (slower). Also relevant to wipe: wipe retraction is limited by this speed.
- **Tradeoffs and interactions**: Faster means a cleaner break of the melt strand and less time oozing, but risks skipped steps on weak extruders. Interacts with wipe_distance: a short or fast wipe cannot complete a full retraction at a low speed, so the leftover is retracted before the wipe.
- **Typical values**: Direct drive 30-45 mm/s; Bowden 30-60 mm/s; TPU 20-30 mm/s. Same on Marlin and Klipper (Klipper firmware retraction takes its own speed in printer.cfg).
- **Gotchas**: Per issue 5896, retract speed bounds how much retraction fits inside the wipe move.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/extruder/printer_extruder_retraction ; https://github.com/OrcaSlicer/OrcaSlicer/issues/5896

## `deretraction_speed` - Deretraction speed

- **Value type**: floats (per extruder), mm/s. Source default 0, Advanced mode. 0 means same as retraction speed.
- **What it does**: Speed at which filament is reloaded into the nozzle after travel.
- **When to change it**: Blobs/gaps at the start of lines after travel, or extruder clicking on prime. Leave at 0 unless there is a symptom.
- **Tradeoffs and interactions**: Slower deretraction is gentler and can reduce blobs and clicking; faster loses less time. Depends on nothing but retraction_speed when 0.
- **Typical values**: 0 (follow retraction speed) or 20-40 mm/s. Soft filaments: 20-30.
- **Gotchas**: A non-zero value in a project (such as 30) simply pins it to that number; it no longer follows retraction_speed changes.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://www.orcaslicer.com/wiki/printer_settings/extruder/printer_extruder_retraction

## `retract_restart_extra` - Extra length on restart

- **Value type**: floats (per extruder), mm. Source default 0, Advanced mode. Negative values are accepted in the config but use is rare (unverified).
- **What it does**: Extra filament pushed after the retraction is compensated, on top of the retracted length. The tooltip says "This setting is rarely needed."
- **When to change it**: Persistent small gaps or thin starts after every travel (positive value, e.g. 0.02-0.1) or blobs at travel ends (slightly negative) if tuning cannot be done via retraction length or pressure advance.
- **Tradeoffs and interactions**: Compensates ooze loss during travel, but easily over-extrudes. Pressure advance/linear advance and the wipe settings address related symptoms more precisely. The toolchange variant retract_restart_extra_toolchange is separate.
- **Typical values**: 0 for nearly all PLA/PETG/ASA/ABS/TPU profiles.
- **Gotchas**: The wiki text speaks of restart "after a tool change", while the source tooltip says "after the travel move"; the key applies to normal retractions, the toolchange one is a different key.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://www.orcaslicer.com/wiki/printer_settings/extruder/printer_extruder_retraction

## `retraction_minimum_travel` - Travel distance threshold

- **Value type**: floats (per extruder), mm. Source default 2, Advanced mode.
- **What it does**: Retraction is only triggered when a travel is longer than this. Per the wiki, travel off an outer wall always retracts because "Retract after outer wall" is on by default (turning it off needs Developer mode).
- **When to change it**: Stringing between nearby features (lower it, even to 0.5-1); slow prints, wear or blobs from too many tiny retractions on fine detail or infill (raise to 2-5).
- **Tradeoffs and interactions**: Lower = cleaner but more retractions (time, wear, grinding risk). Higher = fewer retractions but risk of short strings. Travel avoids perimeters/crossing-walls settings also affect how often retractions occur.
- **Typical values**: Direct drive 0.8-2 mm; Bowden 2-5 mm. Same for 0.4 and 0.6 nozzles; PETG benefits from lower values.
- **Gotchas**: Outer-wall retraction ignores this threshold as noted above.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/extruder/printer_extruder_retraction ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `retract_when_changing_layer` - Retract on layer change

- **Value type**: bools (per extruder). Source default false, Advanced mode.
- **What it does**: Forces a retraction on every layer change, even if the move is below the travel threshold.
- **When to change it**: Zits or blobs at the layer change/seam (enable); to save time or avoid extra retractions when using spiral vase/Z-hop already handled by other settings (disable).
- **Tradeoffs and interactions**: Enabled adds one retraction per layer (time, wear) but lessens ooze on the Z move. Interacts with z-hop (lift type) and seam position.
- **Typical values**: Enabled on most printer profiles (PLA, PETG, ABS/ASA); TPU often disabled to reduce extruder stress.
- **Gotchas**: None known.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/extruder/printer_extruder_retraction ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `wipe` - Wipe while retracting

- **Value type**: bools (per extruder). Source default false, Advanced mode.
- **What it does**: While retracting, the nozzle moves back along the last extrusion path to clear leaked material, minimizing blobs after travel.
- **When to change it**: Blobs/zits at the start of the next feature or on exterior walls (enable); visible wipe marks, or scars on thin features, or wipe collisions with tiny details (disable).
- **Tradeoffs and interactions**: Cleaner travel ends at slight time cost. Needs retraction_length > 0 to act. Details are set by wipe_distance, retract_before_wipe and retract_after_wipe.
- **Typical values**: On for most PLA/PETG/ABS profiles; often off for TPU.
- **Gotchas**: A wipe move shorter or faster than the retract speed can finish forces some retraction before wiping even at 0% before-wipe (issue 5896).
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/extruder/printer_extruder_retraction ; https://github.com/OrcaSlicer/OrcaSlicer/issues/5896

## `wipe_distance` - Wipe distance

- **Value type**: floats (per extruder), mm, min 0. Source default 1, Advanced mode.
- **What it does**: Length the nozzle travels back along the last path while retracting. If the wipe is too short or fast for the retraction speed/length to complete, the remainder is retracted before the wipe (when a before-wipe percentage is set) or after.
- **When to change it**: Strings or blobs remaining after wiping (increase to 1.5-3); visible wipe artefacts or wipes crossing small features (decrease).
- **Tradeoffs and interactions**: Longer wipe lets more retraction happen during the move and cleans better, but may mark surfaces. Related to retraction_speed, retraction_length, and the before/after percentages. Issue 8161 asks for a percentage form; only mm is supported.
- **Typical values**: 1-2 mm for 0.4 mm nozzle; up to 2-3 mm for 0.6 mm. Maintainers call it the primary tuning variable for wipe behavior.
- **Gotchas**: Orca can add a retraction before the wipe even at 0% before-wipe if the wipe is too short to complete it.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/issues/5896 ; https://www.orcaslicer.com/wiki/printer_settings/extruder/printer_extruder_retraction

## `retract_before_wipe` - Retract amount before wipe

- **Value type**: percents (per extruder), %, relative to retraction length. Source default 100%, Advanced mode.
- **What it does**: The share of the retraction done as a fast retract before the wipe starts. The rest is done during/after the wipe.
- **When to change it**: Stringing or spiderwebbing (raise); to allow short wipes with more retraction afterwards (lower and use retract_after_wipe). 0% can cause spiderwebbing with slightly wet filament (PR 3888 comments).
- **Tradeoffs and interactions**: Higher = less ooze during wipe, but less retraction during the move so it is slower overall. Together with retract_after_wipe cannot exceed 100%.
- **Typical values**: 70-100% for direct drive with ~1 mm wipe; the project value 70% is a community-suggested figure (issue 5896 thread).
- **Gotchas**: At 0% Orca may still retract before wiping (expected, issue 5896 closed as intended).
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/issues/5896 ; https://www.orcaslicer.com/wiki/printer_settings/extruder/printer_extruder_retraction

## `retract_after_wipe` - Retract amount after wipe

- **Value type**: percents (per extruder), %, relative to retraction length. Source default 0%, Expert mode. Clamped to 100% minus retract_before_wipe.
- **What it does**: Share of retraction done as a fast retract after the wipe. Retraction is thus split before, during and after the wipe.
- **When to change it**: To keep seams clean on detailed models and stringing-prone filaments with a shorter wipe (raise it).
- **Tradeoffs and interactions**: Per wiki, more retraction after the wipe allows shorter wipes. Retracting after can leave residue on the nozzle compared with before (PR 3888). Clamped by retract_before_wipe.
- **Typical values**: 0% is the norm; 0-30% when experimenting.
- **Gotchas**: Silently clamped; values above 100% minus before-wipe are not honored.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/extruder/printer_extruder_retraction ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
