"""Makes the earshot takes of the cue sheet, part K of N side by side: .venv312/bin/python -I shorts/knife_fan_train/takes.py K N"""
import sys, os, json; R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(R, "audio"))
import sfx_earshot as S; from earshot import api
k, n = map(int, sys.argv[1:3]); C = os.path.join(R, "shorts/knife_fan_train/sfx_cache"); os.makedirs(C, exist_ok=True); seen = {}
for c in json.load(open(os.path.join(R, "shorts/knife_fan_train/sfx_cues.json"))): seen.setdefault(S.take_key(c)[0], c)
for i, c in enumerate(seen.values()):
    if i % n == k: S.render({x: v for x, v in c.items() if x not in ("fade_in", "fade_out")}, C, api)
print("DONE", k, len(seen))
