#!/usr/bin/env python3
"""Block until the review page records events after <seq>, print them as JSON lines, exit.

Usage: wait.py <run-dir> <seq> [--timeout SECONDS]

Run it in the background; its exit is the agent's notification. Exits 0 with the new events, or 2 with
"timeout" after --timeout (default 1800) so a wait never runs forever.
"""
import argparse
import json
import os
import sys
import time

parser = argparse.ArgumentParser()
parser.add_argument("run_dir")
parser.add_argument("seq", type=int)
parser.add_argument("--timeout", type=int, default=1800)
args = parser.parse_args()
answers = os.path.join(args.run_dir, "answers.jsonl")
deadline = time.time() + args.timeout
while time.time() < deadline:
    with open(answers) as f:
        events = [e for e in (json.loads(l) for l in f if l.strip()) if e["seq"] > args.seq]
    if events:
        # A burst of clicks lands together: give it a moment to finish before reporting.
        time.sleep(1.5)
        with open(answers) as f:
            events = [e for e in (json.loads(l) for l in f if l.strip()) if e["seq"] > args.seq]
        for e in events:
            print(json.dumps(e))
        sys.exit(0)
    time.sleep(0.5)
print("timeout")
sys.exit(2)
