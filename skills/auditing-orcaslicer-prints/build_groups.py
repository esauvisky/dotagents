#!/usr/bin/env python3
# Usage: build_groups.py <docs folder>
# Reads <docs>/settings-meta.json and writes <docs>/groups.json: one work item per
# settings group ("Page > Group"), groups of 1-2 settings merged per page, settings
# with no group in chunks of 12. Each item: type, title, keys, file (relative path).
import collections
import json
import re
import sys

docs = sys.argv[1]
meta = json.load(open(f"{docs}/settings-meta.json"))


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


items = []
for t, arr in meta.items():
    groups = collections.OrderedDict()
    for it in arr:
        # A setting with no row on any settings page has no "where".
        keys = groups.setdefault(it["meta"].get("where", ""), [])
        # settings_list repeats some per-extruder printer keys; list each once per group.
        if it["key"] not in keys:
            keys.append(it["key"])
    small = collections.OrderedDict()
    for where, keys in groups.items():
        if not where:
            for i in range(0, len(keys), 12):
                items.append({"type": t, "title": f"{t} > Ungrouped part {i // 12 + 1}", "keys": keys[i:i + 12]})
            continue
        page = where.split(" > ")[0]
        if len(keys) <= 2:
            small.setdefault(page, []).append((where, keys))
            continue
        items.append({"type": t, "title": f"{t} > {where}", "keys": keys})
    for page, lst in small.items():
        keys = [k for _, ks in lst for k in ks]
        names = ", ".join(w.split(" > ")[1] for w, _ in lst)
        for i in range(0, len(keys), 14):
            part = f" part {i // 14 + 1}" if len(keys) > 14 else ""
            # The file is named after the page only: the merged group names can
            # exceed the filesystem's 255-byte name limit.
            items.append({"type": t, "title": f"{t} > {page} > Small groups ({names}){part}", "keys": keys[i:i + 14],
                          "file": f"{t}/{slug(page)}-small-groups{slug(part) and '-' + slug(part)}.md"})

for it in items:
    if "file" not in it:  # merged small groups already named theirs
        it["file"] = f"{it['type']}/{slug(it['title'].split(' > ', 1)[1])}.md"
json.dump(items, open(f"{docs}/groups.json", "w"), indent=1)
print(f"{len(items)} groups, {sum(len(i['keys']) for i in items)} settings")
