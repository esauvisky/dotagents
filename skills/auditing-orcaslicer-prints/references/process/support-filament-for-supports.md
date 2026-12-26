# process > Support > Filament for Supports

Settings type: process. Settings page: Support > Filament for Supports.

These settings assign which filament slot prints the support body/raft and the support interface on multi-material or multi-extruder setups (AMS, MMU, toolchangers). Value 0 ("Default") means "use whatever filament is current". The interface is split so that its last layer (the bonding layer touching the support body) is printed in the base filament, which is why interface count and base filament interact.

## `support_filament` - Support/raft base

- **Value type**: int, min 0 (0 = Default; 1..N = filament slot, 1-based). Mode: simple.
- **What it does**: Chooses the filament for the support base (body) and raft. 0 means no dedicated filament: the current (model) filament is used, so no extra material change is caused by the body.
- **When to change it**: When you want cheap/breakaway/soluble material for the bulk of the support (for example PLA body under a PETG model, or PVA/HIPS), or to save expensive model filament on tall supports.
- **Tradeoffs and interactions**: A dedicated filament adds tool changes and purge/flush waste on every layer where supports and model alternate. Works together with `support_interface_filament`; when the base is set, `support_interface_not_for_body` has no effect. Needs a filament-mapping/slot for each number used.
- **Typical values**: 0 on single-material printers (the project's current value is 0). 0.4 and 0.6 mm: no difference. Material pairing is the user's responsibility; breakaway/soluble grades are not interchangeable with ordinary plastics.
- **Gotchas**: Setting a support filament on a single-extruder AMS printer can create many filament changes. GitHub issue #7733 (Orca 2.2, P1S) reported painted model regions being sliced with the support filament in multi-material prints when a support filament was set; closed as not planned without a fix. Behavior with soluble supports and zero Z gap differs (unverified for current builds).
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/support/support_settings_filament ; https://github.com/OrcaSlicer/OrcaSlicer/issues/7733 ; https://www.orcaslicerguide.com/blog/orca-slicer-support-interface-filament-different-material

## `support_interface_filament` - Support/raft interface

- **Value type**: int, min 0 (0 = Default; 1..N = filament slot). Mode: simple.
- **What it does**: Chooses the filament for the support interface layers (the dense layers touching the model). 0 uses the current filament. The wiki table: with 1 interface layer all of it is interface filament; with 2 layers the last (furthest from the model) is base filament; with N layers N-1 are interface filament. Top and bottom interfaces are computed separately. For soluble interface on non-soluble base with no Z gap, up to half the layers (max two) use the non-soluble filament.
- **When to change it**: To get easily removable or smooth-release contact surfaces: PETG interface under PLA model (or vice versa), TPU/soluble interface, or a different color for visual separation.
- **Tradeoffs and interactions**: Going from 1 to 2 interface layers adds a base-material bonding layer with its own tool change and purge. The bonding layer is treated as base support, so interface speed and cooling settings do not apply to it. Interacts with top/bottom interface layer counts, Z distance, and `support_filament`. With base Default, the interface filament still counts as a second material.
- **Typical values**: 0 on single-material printers (project value 0). Otherwise a slot number different from the model filament. Same for 0.4 and 0.6 mm.
- **Gotchas**: Issue #7733 reports PETG interface printing inside a PLA model, weakening it. Community reports (Snapmaker Orca/Bambu forums, as summarized by search) of base branches reaching the model when interface and body materials differ (unverified in detail). Preview shows the slice only, not adhesion; print a small test first.
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/support/support_settings_filament ; https://www.orcaslicerguide.com/blog/orca-slicer-support-interface-filament-different-material ; https://github.com/OrcaSlicer/OrcaSlicer/issues/7733

## `support_interface_not_for_body` - Avoid interface filament for base

- **Value type**: bool (1 = on, 0 = off). Mode: simple. Project value: 1.
- **What it does**: Tries to keep the interface filament from printing the support body. It affects only the body, not the bonding layer. It is shown in the GUI only when an interface filament is selected and the base filament is Default.
- **When to change it**: Leave on when the interface is a special/expensive/soluble material that should not fill the body. Turn off only if you want the body to use the interface filament when that avoids tool changes.
- **Tradeoffs and interactions**: On: the body uses the current filament, which may cost extra changes between interface and body. Off: the slicer may use the interface filament for body layers to reduce changes, wasting that material. No effect when `support_filament` is set or `support_interface_filament` is 0.
- **Typical values**: On (1) is the default-style choice; irrelevant on single-material printers.
- **Gotchas**: Hidden unless the conditions above hold. A Bambu forum user reported that toggling it changed whether lower layers alternate between materials (unverified in detail). Issue #7733 involved this option being selected.
- **Sources**: https://www.orcaslicer.com/wiki/print_settings/support/support_settings_filament ; https://github.com/OrcaSlicer/OrcaSlicer/issues/7733
