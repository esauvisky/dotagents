#!/usr/bin/env python3
"""Write the agent's side of the review page.

Usage:
  reply.py <run-dir> --after SEQ [--finding F3] (--text "..." | --status applied)
  reply.py <run-dir> --follow-up <finding.json> --parent F3

--after is the seq of the event this answers; without --finding a text or status goes to the page's global status line.
--follow-up appends a new finding (same format as the workflow's findings) to run.json, after an investigation of
--parent; it gets the next free id and the parent's lens, and the page shows it as a follow-up.
"""
import argparse
import json
import os

parser = argparse.ArgumentParser()
parser.add_argument("run_dir")
parser.add_argument("--after", type=int)
parser.add_argument("--finding")
group = parser.add_mutually_exclusive_group(required=True)
group.add_argument("--text")
group.add_argument("--status")
group.add_argument("--follow-up", dest="follow_up")
parser.add_argument("--parent")
args = parser.parse_args()

if args.follow_up:
    if not args.parent:
        parser.error("--follow-up needs --parent")
    path = os.path.join(args.run_dir, "run.json")
    with open(path) as f:
        run = json.load(f)
    parent = next(f for f in run["findings"] if f["id"] == args.parent)
    with open(args.follow_up) as f:
        finding = json.load(f)
    finding["id"] = f"F{max(int(f['id'][1:]) for f in run['findings']) + 1}"
    finding["parent"] = args.parent
    finding["lens"] = parent["lens"]
    run["findings"].append(finding)
    tmp = path + ".tmp"
    with open(tmp, "w") as f:
        json.dump(run, f, indent=1)
    os.replace(tmp, path)
    print(finding["id"])
else:
    if args.after is None:
        parser.error("--text and --status need --after")
    entry = {"after": args.after, "finding": args.finding}
    entry["text" if args.text else "status"] = args.text or args.status
    with open(os.path.join(args.run_dir, "replies.jsonl"), "a") as f:
        f.write(json.dumps(entry) + "\n")
