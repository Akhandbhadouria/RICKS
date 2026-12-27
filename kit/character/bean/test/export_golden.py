# Ground truth for the three.js port: the reference's own meshes for fixed poses. Run from the reference clone; writes only to the test area.
import json, sys
from pathlib import Path
import numpy as np
from engine.animation import walk
from engine.characters import head_form, pose
from engine.characters.presets import dew, pip, ren
from engine.core import Mesh, V
out = Path(sys.argv[1]); info = {}
q, uv, cheek = head_form()
info["head_radii"] = np.hypot(q[:, 0, 0], q[:, 0, 2] / 0.974).round(6).tolist()
for s in (dew, pip, ren):
    for name, fn in (("stand", lambda m: pose(m, 0.0, s, V(0, 0, 0))), ("walk", lambda m: walk(m, 1.1, s, V(-1, 0, 0), 1.1, stride=0.81, cadence=2.2))):
        m = Mesh(); m.eye = V(1.5, 2.2, 6.5); head, H = fn(m); v, i = m.pack(); key = f"{s.name.lower()}_{name}"
        v.astype("<f4").tofile(out / f"{key}.v.bin"); i.astype("<u4").tofile(out / f"{key}.i.bin")
        kinds, n = np.unique(v[:, 9].astype(int), return_counts=True)
        info[key] = dict(verts=len(v), tris=len(i) // 3, kinds=dict(zip(map(int, kinds), map(int, n))), lo=v[:, :3].min(0).round(4).tolist(), hi=v[:, :3].max(0).round(4).tolist(), head=head.round(5).tolist(), soles=[[a.round(5).tolist() for a in p] for p in m.soles])
(out / "info.json").write_text(json.dumps(info, indent=1)); print({k: (a["verts"], a["tris"], a["kinds"]) for k, a in info.items() if k != "head_radii"})
