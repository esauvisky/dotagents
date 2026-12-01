#!/usr/bin/env python3
"""Turn the audit workflow's result into the review page's run.json.

Usage: prepare.py <workflow-result.json> <run-dir> --branch B --base D --order lens1,lens2,...

<workflow-result.json> is the workflow's return value (the object with intent, ledger, findings, kept, ...).
Findings get stable ids F1, F2, ... in round order: lens order first, then findings that can freeze, crash or lose
data (critical), then the rest as the workflow returned them.
"""
import argparse
import json
import os

parser = argparse.ArgumentParser()
parser.add_argument("result")
parser.add_argument("run_dir")
parser.add_argument("--branch", required=True)
parser.add_argument("--base", required=True)
parser.add_argument("--order", required=True)
args = parser.parse_args()

with open(args.result) as f:
    result = json.load(f)
order = args.order.split(",")
unknown = sorted({f["lens"] for f in result["findings"]} - set(order))
if unknown:
    raise SystemExit(f"lenses missing from --order: {unknown}")
findings = sorted(result["findings"], key=lambda f: (order.index(f["lens"]), not f.get("critical", False)))
for i, f in enumerate(findings, 1):
    f["id"] = f"F{i}"
os.makedirs(args.run_dir, exist_ok=True)
run = {**result, "findings": findings, "branch": args.branch, "base": args.base, "order": order}
with open(os.path.join(args.run_dir, "run.json"), "w") as f:
    json.dump(run, f, indent=1)
print(f"{len(findings)} findings -> {os.path.join(args.run_dir, 'run.json')}")
