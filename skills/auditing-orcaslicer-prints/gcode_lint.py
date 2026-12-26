#!/usr/bin/env python3
"""Lint an OrcaSlicer G-code file against the settings it was sliced with.

Usage: gcode_lint.py <file.gcode> [--mmu] [--small-loop-mm 15] [--small-loop-speed 30] [--json]

Reads the settings from the config block Orca appends to the file. Checks: tool changes
on a printer without an MMU (pass --mmu when it has one), color changes, the pressure
advance and flow multiplier the printer really receives, temperatures against the
filament's range, heaters off at the end, Prusa model/nozzle guards, moves outside the
bed, small outer-wall loops printed fast (raised text, small holes), volumetric flow per
feature against the filament limit, and the final Z. Exits 1 when a check fails.
"""
import argparse
import json
import math
import re
import sys

ap = argparse.ArgumentParser()
ap.add_argument("gcode")
ap.add_argument("--mmu", action="store_true", help="the printer has a multi-material unit")
ap.add_argument("--small-loop-mm", type=float, default=15.0, help="outer wall loops shorter than this are small")
ap.add_argument("--small-loop-speed", type=float, default=30.0, help="mm/s above which a small loop is flagged")
ap.add_argument("--json", action="store_true")
a = ap.parse_args()

lines = open(a.gcode).read().splitlines()
cfg = {}
for ln in lines[lines.index("; CONFIG_BLOCK_START"):]:
    m = re.match(r"; (\w+) = (.*)", ln)
    if m:
        cfg[m.group(1)] = m.group(2)


def first(key):
    return float(cfg[key].split(",")[0])


assert cfg["use_relative_e_distances"] == "1", "flow check assumes relative E (M83)"
fil_area = math.pi * (first("filament_diameter") / 2) ** 2
bed = [tuple(map(float, p.split("x"))) for p in cfg["printable_area"].split(",")]
bx0, by0 = min(p[0] for p in bed), min(p[1] for p in bed)
bx1, by1 = max(p[0] for p in bed), max(p[1] for p in bed)

res = []


def check(name, status, detail):
    res.append({"check": name, "status": status, "detail": detail})


# One pass over the moves.
x = y = z = 0.0
f = 0.0
typ = ""
z_layer = 0.0
tools, m600, m900, m221, temps, guards = [], [], [], [], [], []
outside, flow_max = [], {}
loops, cur = [], None
last_extrude_line = 0
for n, ln in enumerate(lines):
    if ln.startswith(";Z:"):
        z_layer = float(ln[3:])
    elif ln.startswith(";TYPE:"):
        typ = ln[6:]
    code = ln.split(";")[0].strip()
    if not code:
        continue
    w = code.split()
    cmd = w[0]
    p = {t[0]: float(t[1:]) for t in w[1:] if len(t) > 1 and t[0] in "XYZEFIJS" and re.match(r"-?[\d.]+$", t[1:])}
    if re.match(r"T\d+$", cmd):
        tools.append((n + 1, z_layer, cmd))
    elif cmd == "M600":
        m600.append((n + 1, z_layer))
    elif cmd == "M900":
        m900.append((n + 1, z_layer, re.search(r"K([\d.]+)", code).group(1)))
    elif cmd == "M221":
        m221.append((n + 1, p["S"]))
    elif cmd in ("M104", "M109", "M140", "M190"):
        temps.append((n + 1, cmd, p["S"]))
    elif cmd in ("M862.3", "M862.1"):
        guards.append((cmd, code))
    elif cmd in ("G0", "G1", "G2", "G3"):
        nx, ny, nz = p.get("X", x), p.get("Y", y), p.get("Z", z)
        f = p.get("F", f)
        e = p.get("E", 0.0)
        if cmd in ("G2", "G3"):
            cx, cy = x + p["I"], y + p["J"]
            r = math.hypot(x - cx, y - cy)
            a0, a1 = math.atan2(y - cy, x - cx), math.atan2(ny - cy, nx - cx)
            sweep = (a0 - a1) if cmd == "G2" else (a1 - a0)
            dist = r * (sweep % (2 * math.pi) or 2 * math.pi)
        else:
            dist = math.hypot(nx - x, ny - y)
        if e > 0 and dist > 0:
            last_extrude_line = n
            if not (bx0 <= nx <= bx1 and by0 <= ny <= by1):
                outside.append((n + 1, round(nx, 2), round(ny, 2), typ))
            flow = e * fil_area / (dist / (f / 60))
            flow_max[typ] = max(flow_max.get(typ, 0.0), flow)
            if typ == "Outer wall":
                if cur is None:
                    cur = {"z": z_layer, "len": 0.0, "speed": 0.0}
                cur["len"] += dist
                cur["speed"] = max(cur["speed"], f / 60)
        elif cur is not None and (dist > 0 or typ != "Outer wall"):
            loops.append(cur)
            cur = None
        x, y, z = nx, ny, nz

# Tool changes.
# Without an MMU the printer has only T0; any other tool is a filament swap that never happens.
other = [(l, zz, t) for l, zz, t in tools if t != "T0"]
if other and not a.mmu:
    check("tool changes", "FAIL", f"{len(other)} tool command(s) other than T0 on a printer without an MMU; no filament swap happens (use M600): " + ", ".join(f"line {l} {t} at Z {zz}" for l, zz, t in other[:5]))
else:
    check("tool changes", "PASS", f"{len(tools)} tool command(s): {sorted({t for _, _, t in tools})}")
check("color changes", "INFO", ", ".join(f"M600 at line {l}, layer Z {zz}" for l, zz in m600) or "none")

# Pressure advance actually sent.
pa = cfg["pressure_advance"].split(",")[0]
used = [k for l, zz, k in m900 if l - 1 < last_extrude_line]
wrong = [(l, zz, k) for l, zz, k in m900 if l - 1 < last_extrude_line and float(k) != float(pa)]
if cfg["enable_pressure_advance"].split(",")[0] == "1" and wrong:
    check("pressure advance", "FAIL", f"setting is {pa} but the printer also gets " + ", ".join(f"K{k} (line {l}, Z {zz})" for l, zz, k in wrong[:5]))
else:
    check("pressure advance", "PASS", f"values sent while printing: {sorted(set(used))}")

# Flow multiplier.
ratio = first("filament_flow_ratio")
s221 = [s for l, s in m221 if l - 1 < last_extrude_line]
net = ratio * (s221[-1] / 100 if s221 else 1)
check("flow multiplier", "WARN" if net < 0.95 else "INFO",
      f"filament_flow_ratio {ratio} x M221 {s221[-1] if s221 else 100:g}% = {net:.3f} net")

# Temperatures.
lo, hi = first("nozzle_temperature_range_low"), first("nozzle_temperature_range_high")
hot = [s for l, c, s in temps if c in ("M104", "M109") and s > 0]
bad = [s for s in hot if not lo <= s <= hi]
check("nozzle temperature", "FAIL" if bad else "PASS", f"set {sorted(set(hot))} against filament range {lo:g}-{hi:g}")
tail = [(c, s) for l, c, s in temps if l - 1 > last_extrude_line]
off = {c for c, s in tail if s == 0}
check("heaters off at end", "PASS" if {"M104", "M140"} <= off else "FAIL", f"after the last extrusion: {tail}")

# Prusa guards.
if guards:
    model = cfg["printer_model"].replace("Prusa ", "")
    nozzle = first("nozzle_diameter")
    ok = all((c == "M862.3" and model in t) or (c == "M862.1" and f"P{nozzle:g}" in t.replace(" ", "")) for c, t in guards)
    check("printer guards", "PASS" if ok else "WARN", f"{guards} against model {model}, nozzle {nozzle:g}")

# Bed bounds.
check("extrusion inside bed", "WARN" if outside else "PASS",
      f"{len(outside)} extrusion move(s) outside {bx0:g}..{bx1:g} x {by0:g}..{by1:g}" +
      (f", e.g. {outside[:3]} (a purge line outside the printable area is normal on Prusa)" if outside else ""))

# Small outer-wall loops printed fast.
if cur is not None:
    loops.append(cur)
small = [l for l in loops if l["len"] < a.small_loop_mm]
fast = [l for l in small if l["speed"] > a.small_loop_speed]
zs = sorted({round(l["z"], 2) for l in fast})
check("small outer-wall loops", "WARN" if fast else "PASS",
      f"{len(fast)} of {len(small)} loops shorter than {a.small_loop_mm:g} mm run faster than {a.small_loop_speed:g} mm/s"
      + (f" (up to {max(l['speed'] for l in fast):.0f} mm/s; layers Z {zs[0]}-{zs[-1]})" if fast else ""))

# Volumetric flow per feature.
cap = first("filament_max_volumetric_speed")
over = {t: round(v, 1) for t, v in flow_max.items() if v > cap * 1.02}
check("volumetric flow", "WARN" if over else "PASS",
      f"max per feature {dict(sorted((t, round(v, 1)) for t, v in flow_max.items()))} against {cap:g} mm3/s"
      + (f"; over: {over}" if over else ""))

check("final layer Z", "INFO", f"{z_layer}")

if a.json:
    print(json.dumps(res, indent=1))
else:
    for r in res:
        print(f"{r['status']:5} {r['check']}: {r['detail']}")
sys.exit(1 if any(r["status"] == "FAIL" for r in res) else 0)
