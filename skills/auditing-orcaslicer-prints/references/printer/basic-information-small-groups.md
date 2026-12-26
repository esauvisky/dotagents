# printer > Basic information > Small groups (Plugin Configuration)

Settings type: printer. Settings page: Basic information > Plugin Configuration.

This group holds a single hidden-in-practice field that stores per-printer-preset overrides for the configuration of plugin capabilities (OrcaSlicer 2.5+ plugin system). The value is raw JSON edited through a dialog, not typed by hand. It only matters if plugins are installed and a capability used by the printer preset exposes configuration.

## `printer_plugin_config_overrides` - Capabilities

- **Value type**: string (raw JSON array, empty by default); mode advanced; edited via the dialog behind the button on Basic information > Plugin Configuration, never typed directly.
- **What it does**: Stores configuration for the plugin capabilities this printer preset uses, overriding the global Capabilities configuration (kept in the plugin data dir, `orca_plugins/config.json`, keyed by plugin, capability type and name). Where an override exists, the plugin's `get_config()` returns it; otherwise the global config (or the plugin's `get_default_config()`) applies. Empty string means no overrides: everything falls back to global configuration. Overrides are saved with the preset, and leftovers are cleaned up when the preset stops using a plugin. Sibling keys exist for print and filament presets (`print_plugin_config_overrides`, `filament_plugin_config_overrides`).
- **When to change it**: Only when a plugin capability (script, slicing pipeline, printer connection, resource pack, etc.) must behave differently for this specific printer than globally, for example a printer-connection plugin needing a different host or credentials per printer, or a slicing-pipeline plugin tuned per machine.
- **Tradeoffs and interactions**: Per-preset values make presets self-contained and shareable, but diverge from the global config, so later edits to the global config do not reach this preset for overridden capabilities. Depends on the plugin being installed and enabled; the "Plugin Configuration" capability dialog is the supported editor. Slicing-pipeline plugins are experimental and can modify geometry or G-code.
- **Typical values**: Empty for essentially all setups (any nozzle, material, firmware). Non-empty only as written by the dialog.
- **Gotchas**: Not a user-tunable print parameter; hand-editing the JSON risks invalid config. A related PR (#16812) concerned printer presets' plugin manifest (`printer_plugins`) handling; merge status unverified. Sharing a preset carries overrides that may reference a plugin the recipient lacks.
- **Sources**: https://www.orcaslicer.com/wiki/developer_reference/plugin_development/plugin_system , https://github.com/OrcaSlicer/OrcaSlicer/wiki/plugins_types , https://github.com/SoftFever/OrcaSlicer/wiki
