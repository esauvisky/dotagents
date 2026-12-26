# Runs inside OrcaSlicer through its Python script runner (orca.host).
# args: {"out": "<config_folder>/automation/out/settings-meta.json"}
# Writes every process, filament and printer setting with its metadata
# (label, description, type, range, allowed values, settings page and group).
import json
import orca.host as h

out = {}
for t in ("process", "filament", "printer"):
    items, off = [], 0
    while True:
        r = h.tools.call("settings_list", {"type": t, "include_meta": True, "limit": 100, "offset": off})
        items += r["items"]
        if "next_offset" not in r:  # present only while more pages remain
            break
        off = r["next_offset"]
    out[t] = items
with open(args["out"], "w") as f:
    json.dump(out, f)
result = {t: len(v) for t, v in out.items()}
