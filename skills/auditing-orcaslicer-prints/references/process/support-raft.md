# process > Support > Raft

Settings type: process. Settings page: Support > Raft.

These settings control a raft: a sacrificial platform printed under the object to improve bed adhesion, reduce warping, or level an uneven bed. `raft_layers` turns the raft on and sets its height, `raft_expansion` sets how far it extends beyond the object footprint in XY, and `raft_contact_distance` sets the Z gap between the raft top and the object bottom. The expansion and contact distance only matter when `raft_layers` is above 0.

## `raft_layers` - Raft layers

- **Value type**: int, layers, range 0 to 100. Advanced mode.
- **What it does**: Raises the object by this many raft layers. 0 disables the raft. Half the layers (rounded up) are interface layers and the rest are base layers; with one layer it is only the contact layer. Raft layers other than the first are at least 75% of the nozzle diameter thick (or the layer height if larger), so raft height is more than layers x layer height. The object's first layer still prints at normal layer height.
- **When to change it**: ABS/ASA corners lifting, a slightly uneven bed, or a model with a tiny or awkward first-layer footprint.
- **Tradeoffs and interactions**: Adds material, time and Z height, and leaves a rougher underside. Not usable on belt printers. With a prime tower, all objects on a plate must use the same raft layer count. Elephant foot compensation is not applied when a raft is used.
- **Typical values**: 0 by default. 2 to 4 layers for most prints (wiki). Same range for 0.4 and 0.6 nozzles (0.6 gives thicker raft layers because of the 75% rule). PLA/PETG usually 0; ABS/ASA 2-3 if warping; TPU rarely. Klipper and Marlin behave the same.
- **Gotchas**: Raft height is not layers x layer height. Neighbouring objects' rafts are not merged.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_raft

## `raft_contact_distance` - Raft contact Z distance

- **Value type**: float, mm, min 0. Advanced mode.
- **What it does**: Vertical gap between the raft top and the object bottom. If Support Top Z Distance is 0, this value is ignored and the object prints in direct contact with the raft. The value snaps to a multiple of layer height unless Independent support layer height is enabled.
- **When to change it**: Raft is hard to peel off (increase), or the object underside is too rough or sags (decrease).
- **Tradeoffs and interactions**: Larger gap: easier removal, rougher bottom surface. Smaller gap: smoother bottom, harder removal, risk of fusing. Tied to the support top Z distance setting; hidden when that is 0 (typical for soluble supports).
- **Typical values**: 0.2 mm is the value used in the project; wiki gives no default. Commonly one layer height (0.2 for a 0.4 nozzle, about 0.2-0.3 for 0.6). Soluble supports (PVA/HIPS): 0.
- **Gotchas**: Silently ignored when support top Z distance is 0, which is easy to miss.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_raft

## `raft_expansion` - Raft expansion

- **Value type**: float, mm, min 0. Advanced mode.
- **What it does**: Expands all raft layers in XY around the object's first layer footprint. Only shown when raft layers is above 0.
- **When to change it**: Increase for more adhesion and warp resistance on large or tall parts; decrease to save material and plate space.
- **Tradeoffs and interactions**: Wider raft means more stable adhesion but more material, time and plate space. Combines with Initial layer expansion (default 2 mm on multi-layer rafts), so total reach can be 3.5 mm. Tree Slim, Tree Strong and Tree Hybrid support styles ignore it and use only Initial layer expansion.
- **Typical values**: Default 1.5 mm (wiki). 1.5 to 5 mm in practice; larger for ABS/ASA. Same for 0.4 and 0.6 nozzles. Firmware independent.
- **Gotchas**: Rafts of neighbouring objects are not merged; set arrange spacing to at least twice the raft reach to avoid overlap.
- **Sources**: https://github.com/SoftFever/OrcaSlicer/wiki/support_settings_raft
