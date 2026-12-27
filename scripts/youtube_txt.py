#!/usr/bin/env python3
"""Writes the owner's copy-paste file for YouTube Studio from shorts/<name>/youtube.json:
    python3 scripts/youtube_txt.py <name>     ->  out/<name>/final/youtube_metadata.txt
Run it after the script is approved, before the video is made, and again if the metadata changes. Refuses unfinished (TODO) metadata."""
import json, os, sys
if len(sys.argv) != 2: sys.exit(__doc__)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); name = sys.argv[1]
m = json.load(open(os.path.join(ROOT, "shorts", name, "youtube.json"), encoding="utf-8"))
if "TODO" in json.dumps([m["title"], m["description"], m.get("queries", []), m.get("comment_question", "")]) or not m["tags"]: sys.exit("metadata is not finished: fill shorts/%s/youtube.json" % name)
if "#" in m["title"]: sys.exit("the title has a hashtag: move it to the description")
CAT = {"1": "Film & Animation", "22": "People & Blogs", "23": "Comedy", "24": "Entertainment", "27": "Education"}
rows = [("TITLE", m["title"]), ("DESCRIPTION", m["description"]), ("TAGS", ", ".join(m["tags"])), ("CATEGORY", CAT.get(str(m["categoryId"]), str(m["categoryId"]))),
        ("PINNED COMMENT (post it under the video and pin it)", m.get("comment_question", "")), ("THUMBNAIL WORDS", m.get("thumb_text", "")), ("SEARCH QUERIES (already inside the title, description and tags)", "\n".join(m.get("queries", []))), ("MADE FOR KIDS", "Yes" if m["madeForKids"] else "No")]
out = os.path.join(ROOT, "out", name, "final"); os.makedirs(out, exist_ok=True); p = os.path.join(out, "youtube_metadata.txt")
open(p, "w", encoding="utf-8").write("\n\n".join(f"{k}\n{v}" for k, v in rows if v) + "\n"); print("wrote", os.path.relpath(p, ROOT))
