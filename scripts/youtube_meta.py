#!/usr/bin/env python3
"""Lint a short's YouTube metadata (shorts/<name>/youtube.json) before upload.

    python3 scripts/youtube_meta.py alcatraz

Checks YouTube's hard limits (title <= 100 chars, description <= 5000 bytes, tags <= 500 chars in all, no < or >),
the yt-seo rules (the first two description lines and the title carry the words of the target queries, <= 15 tags,
#Shorts present for a vertical video under 3 minutes) and runs the yt-package title linter
(.claude/skills/yt-package/title.py). Exit code 1 on any hard failure.
"""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REQUIRED = ["channel", "file", "title", "description", "tags", "categoryId", "privacyStatus", "madeForKids"]
STOP = {"how", "was", "why", "could", "no", "one", "the", "a", "an", "to", "of", "is", "in", "did", "does", "what", "so"}


def load(name, meta="youtube"):
    p = os.path.join(ROOT, "shorts", name, f"{meta}.json")   # a second version of a short (another language) has its own youtube_<x>.json
    with open(p, encoding="utf-8") as fh:
        return p, json.load(fh)


def tags_len(tags):
    # YouTube counts a tag with a space as its length + 2 (it is quoted), plus a comma between tags
    return sum(len(t) + (2 if " " in t else 0) for t in tags) + max(0, len(tags) - 1)


def words(s):
    return set(re.findall(r"[a-z0-9]+", s.lower()))


def main():
    if len(sys.argv) not in (2, 3):
        sys.exit(__doc__)
    path, m = load(sys.argv[1], sys.argv[2] if len(sys.argv) == 3 else "youtube")
    bad, warn = [], []
    for k in REQUIRED:
        if k not in m:
            bad.append(f"missing field: {k}")
    t, d, tags = m.get("title", ""), m.get("description", ""), m.get("tags", [])
    if not 1 <= len(t) <= 100: bad.append(f"title is {len(t)} chars (1-100)")
    if len(t) > 60: warn.append(f"title is {len(t)} chars: desktop search cuts at 60")
    if len(d.encode("utf-8")) > 5000: bad.append(f"description is {len(d.encode('utf-8'))} bytes (max 5000)")
    if "#" in t: bad.append("title has a hashtag: it belongs in the description, the title's space is for the premise")
    cq = m.get("comment_question", "")
    if "TODO" in cq: bad.append("comment_question is not written yet (the pinned comment)")
    elif not cq: warn.append("no comment_question (the pinned comment, e.g. Would you sleep here?)")
    elif not cq.rstrip().endswith("?") or len(cq) > 80: warn.append("comment_question should be one short question (≤ 80 characters)")
    for field, s in [("title", t), ("description", d)] + [("tag", x) for x in tags]:
        if "<" in s or ">" in s: bad.append(f"{field} contains < or > (YouTube rejects them)")
    if tags_len(tags) > 500: bad.append(f"tags are {tags_len(tags)} chars in all (max 500)")
    if len(tags) > 15: warn.append(f"{len(tags)} tags: yt-seo says fifteen is plenty")
    if m.get("privacyStatus") not in ("private", "unlisted", "public"): bad.append("privacyStatus must be private, unlisted or public")
    if m.get("publishAt") and m.get("privacyStatus") != "private": bad.append("publishAt needs privacyStatus private (YouTube makes it public at that time)")
    f = os.path.join(ROOT, m.get("file", ""))
    if not os.path.isfile(f):
        bad.append(f"video file not found: {m.get('file')}")
    else:
        try:
            out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                                  "-show_entries", "format=duration", "-of", "json", f], capture_output=True, text=True).stdout
            info = json.loads(out); w, h = info["streams"][0]["width"], info["streams"][0]["height"]; dur = float(info["format"]["duration"])
            short = h >= w and dur <= 180
            print(f"video: {w}x{h}, {dur:.1f} s -> {'a Short' if short else 'a regular video'}")
            if short and "#shorts" not in (t + " " + d).lower() and not m.get("metadata_style", "").startswith("ricks"): warn.append("vertical and under 3 min: add #Shorts to the description")
            if re.search(r"\b(\d+)\s*seconds?\b", t.lower()) and int(re.search(r"\b(\d+)\s*seconds?", t.lower()).group(1)) < dur - 0.5:
                bad.append(f"title promises {re.search(r'(\d+)', t).group(1)} seconds but the video is {dur:.0f} s")
        except Exception as e:  # ffprobe missing or odd file: not fatal for the lint
            warn.append(f"could not probe the video: {e}")
    if m.get("metadata_style", "").startswith("ricks"):
        if d.strip() != t.strip(): warn.append("ricks style: the description should be the title, nothing else")
        if tags: warn.append("ricks style: no tags")
        if not 20 <= len(t) <= 48: warn.append(f"ricks style: titles run 25-45 chars (this one {len(t)})")
    top = words(t + " " + " ".join(d.splitlines()[:2]))
    for q in m.get("queries", []):
        miss = [w for w in words(q) - STOP if w not in top]
        (warn if miss else []).append(f'query "{q}": not in title / first two lines: {", ".join(miss)}')
    if not m.get("queries"): warn.append("no target queries listed (yt-seo: write the three this video should win)")
    lint = os.path.join(ROOT, ".claude", "skills", "yt-package", "title.py")
    if os.path.isfile(lint):
        cmd = [sys.executable, "-I", lint, "--title", t] + (["--thumb", m["thumb_text"]] if m.get("thumb_text") else [])
        print(subprocess.run(cmd, capture_output=True, text=True).stdout.rstrip())
    for w in warn: print("  warn:", w)
    for b in bad: print("  FAIL:", b)
    print(f"{path}: " + ("FAIL" if bad else "OK"))
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
