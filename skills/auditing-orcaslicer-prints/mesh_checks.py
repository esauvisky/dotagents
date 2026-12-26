# Runs inside OrcaSlicer through its Python script runner (orca.host), pure Python.
# args: {
#   "out": "<config_folder>/automation/out/mesh-checks.json",
#   "line_width": 0.6,                                   # outer wall line width in use
#   "sections": [{"object": 0, "z": 23.1}],              # horizontal cuts, world Z (mm)
#   "gaps": [{"outer": {"object": 0, "z": 27.5},         # part with the opening or slot
#             "inner": {"object": 1, "z": 1.0},          # part that goes into it, at the height
#                                                        # that sits at the outer Z when assembled
#             "axis": "y", "at": 0.5}]                   # probe line along Y, at 50% of each cut's X extent
# }
# Sections: every island of the cut with its area, perimeter and mean stroke width
# (2 * area / perimeter, exact for long thin strokes), graded in line widths (stroke_verdict).
# Gaps: along a probe line, the width of the empty span around the middle of the outer
# cut (a hole, a channel or a dovetail slot) against the inner part's overall width
# along the same line (first to last crossing); clearance per side = (opening - part) / 2. An opening
# that reaches past the outer cut's edge along the probe is "open" on that axis.
import json
import math
import orca.host as h


def rot(rx, ry, rz):
    cx, sx, cy, sy, cz, sz = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    # Rz * Ry * Rx: X applied first, as the API documents.
    return [[cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx],
            [sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx],
            [-sy, cy * sx, cy * cx]]


def transform(p, offset, rotation, scale, mirror):
    v = [p[i] * scale[i] * mirror[i] for i in range(3)]
    r = rot(*rotation)
    return [sum(r[i][j] * v[j] for j in range(3)) + offset[i] for i in range(3)]


def world_triangles(index):
    obj = h.model().object(index)
    inst = obj.instance(0)
    tris = []
    for vol in obj.volumes():
        if not vol.is_model_part():
            continue
        me = vol.mesh()
        V = []
        for i in range(me.vertex_count()):
            p = transform(me.vertex(i), vol.offset(), vol.rotation(), vol.scaling_factor(), vol.mirror())
            V.append(transform(p, inst.offset(), inst.rotation(), inst.scaling_factor(), inst.mirror()))
        tris += [[V[i] for i in me.triangle(t)] for t in range(me.triangle_count())]
    return tris


def cut(tris, z):
    z += 1e-5  # keep the plane off vertices that sit exactly on a slice height
    segs = []
    for tri in tris:
        pts = []
        for a, b in ((tri[0], tri[1]), (tri[1], tri[2]), (tri[2], tri[0])):
            if (a[2] - z) * (b[2] - z) < 0:
                t = (z - a[2]) / (b[2] - a[2])
                pts.append((a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])))
        if len(pts) == 2:
            segs.append(pts)
    key = lambda p: (round(p[0], 4), round(p[1], 4))
    nxt = {}
    for a, b in segs:
        nxt.setdefault(key(a), []).append(b)
        nxt.setdefault(key(b), []).append(a)
    loops, seen = [], set()
    for start in list(nxt):
        if start in seen:
            continue
        loop, cur, prev = [], start, None
        while cur not in seen:
            seen.add(cur)
            loop.append(cur)
            options = [key(p) for p in nxt[cur] if key(p) != prev]
            prev, cur = cur, options[0]
        if len(loop) > 2:
            loops.append(loop)
    return loops


def area(loop):
    return sum(loop[i][0] * loop[i - 1][1] - loop[i - 1][0] * loop[i][1] for i in range(len(loop))) / 2


def perimeter(loop):
    return sum(math.dist(loop[i], loop[i - 1]) for i in range(len(loop)))


def inside(p, loop):
    c = False
    for i in range(len(loop)):
        (x1, y1), (x2, y2) = loop[i - 1], loop[i]
        if (y1 > p[1]) != (y2 > p[1]) and p[0] < x1 + (p[1] - y1) * (x2 - x1) / (y2 - y1):
            c = not c
    return c


def islands(loops):
    # An outline is a loop inside an even number of other loops; its holes are the
    # loops directly inside it.
    depth = [sum(inside(l[0], o) for o in loops if o is not l) for l in loops]
    out = []
    for i, l in enumerate(loops):
        if depth[i] % 2:
            continue
        holes = [m for j, m in enumerate(loops) if depth[j] == depth[i] + 1 and inside(m[0], l)]
        a = abs(area(l)) - sum(abs(area(m)) for m in holes)
        p = perimeter(l) + sum(perimeter(m) for m in holes)
        xs, ys = [q[0] for q in l], [q[1] for q in l]
        out.append({"outline": l, "holes": holes, "area": a, "perimeter": p,
                    "stroke": 2 * a / p, "bbox": [min(xs), min(ys), max(xs), max(ys)]})
    return out


def stroke_verdict(lines):
    # Line counts per stroke: under 1 vanishes or merges; 1 to 2 prints as one squeezed
    # loop or gap fill; about 2 is two clean loops; 2.3 to 3 leaves a gap-fill sliver
    # between two loops (worst near 2.5); 3 and up is walls plus fill.
    if lines < 1:
        return "below one line"
    if lines < 2:
        return "squeezed (1-2 lines)"
    if lines < 2.3:
        return "ok (two lines)"
    if lines < 3:
        return "sliver risk (2.3-3 lines)"
    return "ok"


lw = args["line_width"]
tris = {}
def tri_of(i):
    if i not in tris:
        tris[i] = world_triangles(i)
    return tris[i]


report = {"line_width": lw, "sections": [], "gaps": []}
for s in args["sections"]:
    isl = islands(cut(tri_of(s["object"]), s["z"]))
    rows = [{"bbox": [round(v, 2) for v in i["bbox"]], "area_mm2": round(i["area"], 2),
             "stroke_mm": round(i["stroke"], 3),
             "verdict": stroke_verdict(i["stroke"] / lw)}
            for i in isl]
    report["sections"].append({**s, "islands": rows,
                               "below_one_line": sum(r["verdict"] == "below one line" for r in rows),
                               "squeezed": sum(r["verdict"].startswith("squeezed") for r in rows),
                               "sliver_risk": sum(r["verdict"].startswith("sliver") for r in rows)})

def chord(loops, axis, at):
    # Crossings of a probe line with every loop edge, sorted along the line.
    i, j = (1, 0) if axis == "y" else (0, 1)  # i: coordinate along the line, j: across it
    lo = min(q[j] for l in loops for q in l); hi = max(q[j] for l in loops for q in l)
    c = lo + at * (hi - lo)
    xs = sorted(a[i] + (c - a[j]) * (b[i] - a[i]) / (b[j] - a[j])
                for l in loops for a, b in zip(l, l[1:] + l[:1]) if (a[j] - c) * (b[j] - c) < 0)
    span = (min(q[i] for l in loops for q in l), max(q[i] for l in loops for q in l))
    return xs, (span[0] + span[1]) / 2


for g in args["gaps"]:
    o_x, o_mid = chord(cut(tri_of(g["outer"]["object"]), g["outer"]["z"]), g["axis"], g["at"])
    p_x, _ = chord(cut(tri_of(g["inner"]["object"]), g["inner"]["z"]), g["axis"], g["at"])
    # Solid spans are crossings 0-1, 2-3, ...; the opening is the empty span holding the middle.
    gaps = [(o_x[k], o_x[k + 1]) for k in range(1, len(o_x) - 1, 2)]
    opening = [sp for sp in gaps if sp[0] <= o_mid <= sp[1]]
    # The part's overall extent: slots or holes inside it do not change what has to fit.
    row = {**g, "part_mm": round(p_x[-1] - p_x[0], 3)}
    if opening:
        w = opening[0][1] - opening[0][0]
        row.update(opening_mm=round(w, 3), clearance_per_side_mm=round((w - row["part_mm"]) / 2, 3))
    else:
        row.update(opening_mm="open", clearance_per_side_mm=None)
    report["gaps"].append(row)

with open(args["out"], "w") as f:
    json.dump(report, f, indent=1)
result = {"sections": [{"object": s["object"], "z": s["z"], "islands": len(s["islands"]),
                        "below_one_line": s["below_one_line"], "squeezed": s["squeezed"],
                        "sliver_risk": s["sliver_risk"]}
                       for s in report["sections"]],
          "gaps": [{k: v for k, v in g.items() if k not in ("outer", "inner")} for g in report["gaps"]]}
