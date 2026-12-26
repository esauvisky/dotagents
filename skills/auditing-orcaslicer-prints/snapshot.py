# Runs inside OrcaSlicer through its Python script runner (orca.host).
# args: {"out": "<config_folder>/automation/out/project-snapshot.json"}
# Writes every setting value of the open project, the per-object overrides,
# height ranges, plates and a geometry summary of each object.
import json
import orca.host as h

call = h.tools.call


def all_settings(t, extra):
    items, off = [], 0
    while True:
        r = call("settings_list", {"type": t, "limit": 500, "offset": off, **extra})
        items += r["items"]
        if "next_offset" not in r:  # present only while more pages remain
            return {i["key"]: i["value"] for i in items}
        off = r["next_offset"]


def flat_faces(obj):
    # Up-facing horizontal faces per Z level (world Z, mm): where tops, floors and
    # relief (text, ledges) sit, for layer height and color change decisions.
    levels = {}
    for vol in obj.volumes():
        if not vol.is_model_part():
            continue
        me = vol.mesh()
        V = [me.vertex(i) for i in range(me.vertex_count())]
        shift = obj.min_z() - min(p[2] for p in V)
        for t in range(me.triangle_count()):
            a, b, c = [V[i] for i in me.triangle(t)]
            if abs(a[2] - b[2]) > 1e-4 or abs(a[2] - c[2]) > 1e-4:
                continue
            cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
            z = round(a[2] + shift, 3)
            e = levels.setdefault(z, {"up_mm2": 0.0, "down_mm2": 0.0})
            e["up_mm2" if cross > 0 else "down_mm2"] += abs(cross) / 2
    return [{"z": z, "up_mm2": round(e["up_mm2"], 1), "down_mm2": round(e["down_mm2"], 1)}
            for z, e in sorted(levels.items())]


filaments = call("filament_list", {})
objects = call("object_list", {"detail": True})
model = h.model()

snap = {
    "presets": call("app_state", {})["presets"],
    "process": all_settings("process", {}),
    "printer": all_settings("printer", {}),
    "filaments": [
        {"slot": f["filament_slot"], "preset": f["preset"], "colour": f["colour"],
         "settings": all_settings("filament", {"filament_slot": f["filament_slot"]})}
        for f in filaments["filaments"] if not f["mixed"]
    ],
    "plates": call("plate_list", {})["items"],
    "objects": [],
}

for plate in objects["plates"]:
    for o in plate["objects"]:
        entry = {
            "index": o["index"], "name": o["name"], "plate": plate["index"],
            "size": o["bbox"]["size"], "printable": [i["printable"] for i in o["instances"]],
            # object_list only includes these two keys when the object has them.
            "layer_config_ranges": o.get("layer_config_ranges", []),
            "layer_height_profile": o.get("layer_height_profile"),
            "parts": [{"name": p["name"], "type": p["type"]} for p in o["parts"]],
            "overrides": {},
            "flat_faces": flat_faces(model.object(o["index"])),
        }
        if o["overrides"]:
            r = call("settings_get", {"target": "object", "object": o["index"],
                                      "keys": o["overrides"], "include_meta": False})
            entry["overrides"] = {i["key"]: i["value"] for i in r["items"]}
        snap["objects"].append(entry)

with open(args["out"], "w") as f:
    json.dump(snap, f, indent=1)
result = {"out": args["out"], "objects": len(snap["objects"]),
          "filament_slots": len(snap["filaments"])}
