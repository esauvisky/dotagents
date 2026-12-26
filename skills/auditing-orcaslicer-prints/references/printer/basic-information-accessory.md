# printer > Basic information > Accessory

Settings type: printer. Settings page: Basic information > Accessory.

This group tells OrcaSlicer which optional hardware the printer has: nozzle hardness, an auxiliary part cooling fan, chamber heating, and air filtration or a cooling filter. These are capability flags; they mostly gate other features (per-filament aux fan speed, chamber temperature M141/M191 insertion, nozzle/filament compatibility warnings, auto-orient) rather than emit G-code themselves. `fan_direction` is only editable when `auxiliary_fan` is on, and `support_air_filtration` and `cooling_filter_enabled` are alternatives (shown depending on the profile's `support_cooling_filter` capability flag).

## `nozzle_hrc` - Nozzle HRC

- **Value type**: int, unit HRC, range 0-500, develop mode. Default 0.
- **What it does**: Declares the nozzle hardness (Rockwell C). 0 means no hardness check during slicing. When nonzero, it is compared against filament requirements to warn that an abrasive filament may be unsafe for the nozzle. The wiki lists reference values: Disable 0, Brass 2, Stainless Steel 20, Hardened Steel 55, Tungsten Carbide 85. Source code references it in Print.cpp, including a Bambu-specific JSON check.
- **When to change it**: When you switch to a hardened steel or tungsten carbide nozzle and print abrasive filaments (CF/GF, glow, etc.) and want the slicer's compatibility check to be accurate.
- **Tradeoffs and interactions**: Purely a check, no effect on toolpaths. Mostly effective with Bambu-style filament profiles that carry a required hardness; on generic profiles it has little observable effect (unverified).
- **Typical values**: 0 (no check) for brass 0.4/0.6; 55 for hardened steel; 85 for tungsten carbide. Same for PLA, PETG, ASA/ABS, TPU, and Marlin or Klipper.
- **Gotchas**: Only visible in develop mode. Brass is 2 in the wiki table, so a "brass" value of 0 disables the check rather than saying "brass".
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_accessory ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `auxiliary_fan` - Auxiliary part cooling fan

- **Value type**: bool, advanced mode. Default false.
- **What it does**: Declares that the machine has an auxiliary part cooling fan, driven with `M106 P2 S(0-255)`. Once enabled, the per-filament auxiliary fan speed setting takes effect (it runs during printing except for the no-cooling initial layers). Also, if chamber temperature control is used, the aux fan runs during chamber heating to circulate air. Fan indexes per wiki: P0 part cooling, P1 optional extra fan, P2 aux/CPAP/booster, P3+ exhaust/enclosure.
- **When to change it**: Enable if the printer has a second part fan (Bambu P1/X1/A1-class, CPAP duct, Voron-style booster) and you want to control it from filament profiles. Leave off if the firmware ignores P2.
- **Tradeoffs and interactions**: Enables the filament aux fan speed option; enables editing `fan_direction`. Used by auto-orient (OrientJob) via `fan_direction`. On Klipper, `M106 P2` must be mapped by a macro (the wiki gives a fan0/fan2/fan3 example and a named CPAP/EXHAUST example).
- **Typical values**: false on single-fan Marlin/Klipper machines; true on Bambu and printers with a CPAP. Applies to all nozzle sizes; speed per material (higher for PLA, low or 0 for ABS/ASA).
- **Gotchas**: On Klipper without a macro handling `P2`, plain `M106 P2` fails or does nothing. Enabling it on a printer with no P2 fan emits commands that firmware may reject.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_accessory ; https://github.com/OrcaSlicer/OrcaSlicer/wiki/printer_basic_information_accessory ; https://github.com/OrcaSlicer/OrcaSlicer/wiki/chamber-temperature ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `fan_direction` - Fan direction

- **Value type**: enum, develop mode. Values: `undefine` (Undefined), `left` (Left), `right` (Right), `both` (Both). Default `undefine`.
- **What it does**: Describes which side the cooling fan blows from. In the source it is read by the auto-orient job and when adding primitives/objects (GUI_ObjectList, OrientJob) when `auxiliary_fan` is also set, to prefer orientations that put overhangs toward the fan side. The wiki page has no entry for it. It is greyed out unless `auxiliary_fan` is enabled ("Enable the auxiliary fan to edit its direction.").
- **When to change it**: Only if you use auto-orient and your printer has a one-sided fan. Otherwise leave Undefined.
- **Tradeoffs and interactions**: Depends on `auxiliary_fan`. No G-code effect.
- **Typical values**: undefine for most printers; left/right/both for Bambu-style profiles that set it. Independent of nozzle, material and firmware.
- **Gotchas**: The tooltip is vague ("Cooling fan direction of the printer"); the effect is limited to orientation heuristics (read from source usage, not verified in runtime).
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_accessory

## `support_chamber_temp_control` - Support controlling chamber temperature

- **Value type**: bool, advanced mode. Default per project shown here may be true. G-code command M141 S(0-255).
- **What it does**: Declares an active chamber heater. When both this and the filament's chamber temperature control option are enabled, OrcaSlicer inserts `M191` (wait for chamber temperature) before the Machine start G-code and uses `M141` to set the chamber temp. If an aux fan is present it runs during heating. `chamber_temperature[0]` (first filament) and `overall_chamber_temperature` (highest value) are available in Machine G-code.
- **When to change it**: Enable only on printers with a heated chamber and working M141/M191 (Bambu X1/H2, Voron with chamber heater macros, Qidi etc.). Disable on passive enclosures to avoid waits for a temperature that cannot be reached.
- **Tradeoffs and interactions**: Enables the filament chamber temperature setting and the M191 wait; adds heat-soak time before printing. Works with `auxiliary_fan`.
- **Typical values**: false on open or passive-enclosure machines; true on actively heated chambers. For PLA/PETG chamber target is normally off; ABS/ASA/PC/nylon 40-60 C on heated machines. Klipper needs M141/M191 macros (the wiki provides a chamber_heater reference config); Marlin needs firmware support.
- **Gotchas**: With the flag on but no macro/firmware support, the start G-code can error with unknown command or hang waiting on M191. Using it on a printer without a heater is a common cause of pointless waits.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_accessory ; https://github.com/OrcaSlicer/OrcaSlicer/wiki/chamber-temperature ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `support_air_filtration` - Support air filtration

- **Value type**: bool, develop mode. Default true in source. G-code command M106 P3 S(0-255).
- **What it does**: Declares that the printer has an air filtration/exhaust fan controlled with `M106 P3`, enabling the related filament air-filtration options (activate during print/after print and speeds). The GUI hides/greys it when the profile's `support_cooling_filter` is on, because air filtration and cooling filter are alternative accessories.
- **When to change it**: Enable on enclosed printers with a controllable exhaust/carbon filter fan (Bambu X1/P1S/H2 class, Klipper with an exhaust fan macro). Disable if P3 is not wired.
- **Tradeoffs and interactions**: Mutually alternative with `cooling_filter_enabled`/cooling filter support in the UI. On Klipper a single `M106` macro can map P0/P2/P3 to part, aux and exhaust fans (per wiki).
- **Typical values**: true for enclosed ABS/ASA-capable machines with exhaust; false on open machines. Material relevance mainly ABS/ASA/nylon (fumes).
- **Gotchas**: Default is true in source, so a profile created without thought may emit P3 fan commands the firmware does not understand. Only in develop mode.
- **Sources**: https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_accessory ; https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `cooling_filter_enabled` - Use cooling filter

- **Value type**: bool, advanced mode. Default false.
- **What it does**: Per tooltip: "Enable this if the printer supports a cooling filter". It is only editable when the printer profile has `support_cooling_filter` on ("Enable cooling filter support in the printer profile to use this setting."). It is a newer accessory option replacing air filtration in the UI for printers with a cooling filter. The exact G-code effect was not found in sources (unverified).
- **When to change it**: Only on printers whose profile declares cooling filter support and where you have the filter installed.
- **Tradeoffs and interactions**: Gated by `support_cooling_filter`; mutually alternative with `support_air_filtration` in the UI. The wiki page has no entry for it.
- **Typical values**: false for all common setups; true only with a cooling filter fitted (Bambu-style machines that ship it). Independent of nozzle, material and firmware (unverified).
- **Gotchas**: Greyed out on most profiles. Appears only in recent source versions.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp ; https://www.orcaslicer.com/wiki/printer_settings/basic%20information/printer_basic_information_accessory
