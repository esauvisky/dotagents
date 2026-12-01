#!/usr/bin/env python3
"""Live review page for a branch audit.

Usage: server.py <run-dir> [--port N]

<run-dir> holds run.json (written by the agent, rewritten whenever the audit changes). The page appends the user's
events to answers.jsonl; the agent appends its replies to replies.jsonl. Binds to 127.0.0.1 only and prints the URL.
"""
import argparse
import json
import os
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PAGE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "index.html")
EVENT_TYPES = {"choice", "clear", "question", "finish"}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("run_dir")
    parser.add_argument("--port", type=int, default=0)
    args = parser.parse_args()
    run_dir = os.path.abspath(args.run_dir)
    answers = os.path.join(run_dir, "answers.jsonl")
    replies = os.path.join(run_dir, "replies.jsonl")
    for path in (answers, replies):
        open(path, "a").close()
    lock = threading.Lock()

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *_):
            pass

        def send(self, status, body, kind):
            data = body.encode() if isinstance(body, str) else body
            self.send_response(status)
            self.send_header("Content-Type", kind)
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(data)

        def do_GET(self):
            if self.path == "/":
                with open(PAGE, "rb") as f:
                    return self.send(200, f.read(), "text/html; charset=utf-8")
            if self.path == "/run.json":
                with open(os.path.join(run_dir, "run.json"), "rb") as f:
                    return self.send(200, f.read(), "application/json")
            if self.path == "/log":
                with open(answers) as a, open(replies) as r:
                    body = json.dumps({"answers": [json.loads(l) for l in a if l.strip()],
                                       "replies": [json.loads(l) for l in r if l.strip()]})
                return self.send(200, body, "application/json")
            self.send(404, "not found", "text/plain")

        def do_POST(self):
            if self.path != "/event":
                return self.send(404, "not found", "text/plain")
            event = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            if event.get("type") not in EVENT_TYPES:
                return self.send(400, f"unknown event type {event.get('type')!r}", "text/plain")
            with lock:
                with open(answers) as f:
                    event["seq"] = sum(1 for l in f if l.strip()) + 1
                with open(answers, "a") as f:
                    f.write(json.dumps(event) + "\n")
            self.send(200, json.dumps({"seq": event["seq"]}), "application/json")

    server = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    print(f"review page: http://127.0.0.1:{server.server_address[1]}/", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
