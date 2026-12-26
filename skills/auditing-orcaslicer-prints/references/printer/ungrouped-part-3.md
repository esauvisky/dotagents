# printer > Ungrouped part 3

Settings type: printer. Settings page: Printer > Ungrouped (timelapse hidden keys and the physical-printer "Connection" fields).

This group holds one timelapse option (`farthest_point_timelapse`), one develop-mode detection zone (`head_wrap_detect_zone`), and the network upload ("print host") fields that define how OrcaSlicer sends G-code to a printer. `host_type` selects the protocol; the other `print*` keys are the address and credentials that protocol needs. Which fields matter depends on the host type: OctoPrint/Moonraker use hostname plus an API key, Duet/PrusaLink-digest style hosts use user and password, Flashforge needs a serial number.

## `farthest_point_timelapse` - Farthest point timelapse

- **Value type**: bool (0/1), mode simple.
- **What it does**: In traditional timelapse mode, the snapshot is taken inline at the point of the part farthest from the camera, instead of the toolhead traveling to the wipe tower or excess chute. Not effective on I3-style (bed-slinger camera) printers. Emits the placeholder `farthest_point_timelapse_enabled` for layer G-code.
- **When to change it**: Turn off if you see a vertical zit/stripe on the part at the corner farthest from the camera; turn on to avoid long travels to the chute.
- **Tradeoffs and interactions**: Saves the travel and waste, but the nozzle dwells on the part (M971/M1004 wait for the motion queue) under residual pressure and leaves a blemish at the same XY every layer. Only matters when timelapse is set to traditional.
- **Typical values**: 1 in Bambu X1/P1/P2S/H2-series 0.4 profiles; 0 for non-Bambu printers. Not relevant to Klipper/Marlin printers without a Bambu camera macro (unverified).
- **Gotchas**: No GUI field; omitted from the G-code config dump; saved per project, so old .3mf files keep their value until the printer preset is reverted. Bambu Studio reportedly behaves the same.
- **Sources**: https://github.com/OrcaSlicer/OrcaSlicer/issues/18068

## `head_wrap_detect_zone` - Head wrap detect zone

- **Value type**: points (list of XY points), mode develop. Empty by default.
- **What it does**: Defines the polygon of the bed in which the toolhead-wrap (filament wrapping around the nozzle) detection applies on supporting Bambu printers. The related G-code placeholder `in_head_wrap_detect_zone` is true when objects or the first layer touch this zone. (unverified; the placeholder is documented, the key's own tooltip was not found)
- **When to change it**: Essentially never by hand; set by Bambu printer profiles.
- **Tradeoffs and interactions**: Only meaningful for printers whose start G-code uses the placeholder.
- **Typical values**: empty for non-Bambu printers; the project value is empty.
- **Gotchas**: Develop-mode only, no tooltip.
- **Sources**: none opened for this key (search result only mentioned the placeholder)

## `host_type` - Host Type

- **Value type**: enum. Values (label): prusalink (PrusaLink), prusaconnect (PrusaConnect), octoprint (Octo/Klipper), duet (Duet), ultimaker (UltiMaker), flashair (FlashAir), astrobox (AstroBox), repetier (Repetier), mks (MKS), esp3d (ESP3D), crealityprint (CrealityPrint), obico (Obico), flashforge (Flashforge), simplyprint (SimplyPrint), elegoolink (Elegoo Link), 3dprinteros (3DPrinterOS), moonraker (Moonraker (Klipper)).
- **What it does**: Selects the upload protocol/API used to send G-code to the printer host.
- **When to change it**: Match your firmware/host: Klipper with Moonraker uses `octoprint` (with `[octoprint_compat]` in moonraker.conf) or `moonraker`; OctoPrint uses `octoprint`; Prusa Buddy printers use `prusalink`.
- **Tradeoffs and interactions**: Decides which other fields are shown/used (API key, user/password, serial number, CA file).
- **Typical values**: octoprint or moonraker for Klipper; octoprint for OctoPrint; independent of nozzle/material.
- **Gotchas**: Fluidd docs require `[octoprint_compat]` in moonraker.conf and a restart for the Octo/Klipper type. Label "Octo/Klipper" is the OctoPrint API.
- **Sources**: https://docs.fluidd.xyz/features/slicer-uploads/

## `print_host` - Hostname, IP or URL

- **Value type**: string, default empty.
- **What it does**: Address of the printer host. Basic auth credentials can be embedded for a host behind HAProxy: https://username:password@your-octopi-address/.
- **When to change it**: When the printer's address changes or you add a port (e.g. http://192.168.1.100:7125 for a non-default Moonraker port).
- **Tradeoffs and interactions**: Used by all host types; `print_host_webui` is used for the UI link only if different.
- **Typical values**: http://printer.local, IP, or a reverse-proxy URL.
- **Gotchas**: Embedded credentials end up stored in plain text in the preset. Use the Test button after editing.
- **Sources**: https://docs.fluidd.xyz/features/slicer-uploads/, https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
- **Field notes (MK3S 0.6, PLA, Orca 2.8.1 dev, 2026-12)**: OctoPrint: Orca's 'Upload and Print' uploaded the file but did not start it (OctoPrint stayed Operational with an older file selected). Uploading with select=true and print=true to POST /api/files/local, or POST /api/files/local/<file> {command: select, print: true}, started it. Check GET /api/job after sending.

## `printhost_apikey` - API Key / Password

- **Value type**: string, default empty.
- **What it does**: API key or password for authenticating with the host.
- **When to change it**: When the key is regenerated or the host requires one.
- **Tradeoffs and interactions**: Used when `printhost_authorization_type` is `key`.
- **Typical values**: OctoPrint: application/API key. Moonraker via octoprint_compat: any non-empty string (not validated) per Fluidd docs; real Moonraker API key only if authorization requires it.
- **Gotchas**: Stored in plain text in the printer preset and in exported presets/3mf, so do not share them. Field cannot be blank with the Octo type for Moonraker.
- **Sources**: https://docs.fluidd.xyz/features/slicer-uploads/

## `flashforge_serial_number` - Serial Number

- **Value type**: string, default empty.
- **What it does**: Serial number required by the Flashforge local API.
- **When to change it**: Only with host type Flashforge.
- **Tradeoffs and interactions**: Ignored by other host types.
- **Typical values**: empty unless Flashforge.
- **Gotchas**: none known.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `print_host_webui` - Device UI

- **Value type**: string, default empty.
- **What it does**: URL of the device's web UI when it differs from `print_host`; used by the "open device page" button.
- **When to change it**: When the UI runs on another port/path (e.g. Moonraker API on :7125, Mainsail/Fluidd on :80), or behind another proxy.
- **Tradeoffs and interactions**: Empty means `print_host` is used.
- **Typical values**: http://printer.local for Klipper.
- **Gotchas**: none known.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `printhost_cafile` - HTTPS CA File

- **Value type**: string (file path), crt/pem, default empty.
- **What it does**: Custom CA certificate for HTTPS connections; empty uses the OS certificate store.
- **When to change it**: Self-signed or private-CA HTTPS hosts failing the TLS check.
- **Tradeoffs and interactions**: Only relevant for https:// `print_host`. The tooltip mentions OctoPrint, but it is a general host setting (unverified).
- **Typical values**: empty (publicly trusted cert or plain http).
- **Gotchas**: none known.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `printhost_port` - Printer

- **Value type**: string, default empty. Tooltip "Name of the printer."; shown as a select control.
- **What it does**: Selects the specific printer name on multi-printer hosts (e.g. Repetier server printer slug; also used by some hosts such as SimplyPrint/3DPrinterOS) (partly unverified).
- **When to change it**: Only when the host manages several printers and asks for one.
- **Tradeoffs and interactions**: Ignored by single-printer hosts like OctoPrint or Moonraker.
- **Typical values**: empty.
- **Gotchas**: Key name says "port" but it holds a printer name, not a network port; put the network port in `print_host`.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `printhost_authorization_type` - Authorization Type

- **Value type**: enum: key (API key), user (HTTP digest). Default key.
- **What it does**: Chooses between API key auth (`printhost_apikey`) and HTTP digest auth (`printhost_user` + `printhost_password`).
- **When to change it**: When the host (e.g. PrusaLink on older firmware) uses digest auth.
- **Tradeoffs and interactions**: Switches which credential fields apply.
- **Typical values**: key for OctoPrint/Moonraker; user for digest-auth hosts.
- **Gotchas**: none known.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `printhost_user` - User

- **Value type**: string, default empty. No tooltip.
- **What it does**: Username for HTTP digest / user-password authentication.
- **When to change it**: When `printhost_authorization_type` is `user`.
- **Tradeoffs and interactions**: Paired with `printhost_password`.
- **Typical values**: empty for key auth; often "maker" for PrusaLink digest (unverified).
- **Gotchas**: Stored in plain text.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp

## `printhost_password` - Password

- **Value type**: string, default empty. No tooltip.
- **What it does**: Password for HTTP digest / user-password authentication.
- **When to change it**: When `printhost_authorization_type` is `user`.
- **Tradeoffs and interactions**: Paired with `printhost_user`.
- **Typical values**: empty for key auth.
- **Gotchas**: Stored in plain text in the preset.
- **Sources**: https://raw.githubusercontent.com/SoftFever/OrcaSlicer/main/src/libslic3r/PrintConfig.cpp
