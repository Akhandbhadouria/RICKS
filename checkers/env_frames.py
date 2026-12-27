"""THE ENVIRONMENT IN THE RENDERED FRAMES (references/environment.md section 9.7):  .venv/bin/python checkers/env_frames.py <video or stills...> [--sheet out.jpg]
Measures what a flat, empty, badly lit or unstable background does to a picture. A video is sampled at 12 places, with 3 frames in a row at each, so flicker shows.
  empty    share of the frame in tiles with almost no detail or shading (sky counts: a night sky or a close-up may pass the limit for a good reason)
  clipped  share of pure white pixels      crushed  share of pure black      range  luma from the 2nd to the 98th percentile
  bands    how different the lower, middle and upper thirds are (layers)     shimmer  change between neighbouring frames that the motion around it does not explain"""
import sys, subprocess, json, tempfile, os
import numpy as np
from PIL import Image
LIMITS = {"empty": (0, 0.62), "clipped": (0, 0.03), "crushed": (0, 0.06), "range": (0.42, 1), "bands": (0.03, 9), "shimmer": (0, 0.035)}
def load(p): return np.asarray(Image.open(p).convert("RGB").resize((360, 640), Image.LANCZOS), np.float32) / 255
def luma(a): return a @ np.array([0.2126, 0.7152, 0.0722], np.float32)
def measure(a):
    l = luma(a); t = l[:640, :352].reshape(40, 16, 22, 16).transpose(0, 2, 1, 3); lo, hi = np.percentile(l, [2, 98]); th = [a[i * 213:(i + 1) * 213].reshape(-1, 3).mean(0) for i in range(3)]
    return {"empty": float((t.std((2, 3)) < 0.008).mean()), "clipped": float((a.min(2) > 0.992).mean()), "crushed": float((a.max(2) < 0.02).mean()), "range": float(hi - lo), "bands": float(max(np.abs(th[0] - th[1]).max(), np.abs(th[1] - th[2]).max(), np.abs(th[0] - th[2]).max()))}
def shimmer(a, b, c):
    # a pixel that jumps away and comes straight back is flicker; a moving edge does not come back
    x, y, z = map(luma, (a, b, c)); there, back = np.abs(y - x), np.abs(z - x); return float(((there > 0.12) & (back < there * 0.3)).mean())
def main():
    args = sys.argv[1:]; sheet = args.pop(args.index("--sheet") + 1) if "--sheet" in args else None; args = [q for q in args if q != "--sheet"]
    if not args: print(__doc__); return 2
    rows, thumbs = [], []
    with tempfile.TemporaryDirectory() as tmp:
        for f in args:
            if not f.lower().endswith((".mp4", ".mov", ".webm", ".mkv")): a = load(f); rows.append((os.path.basename(f), measure(a))); thumbs.append(a); continue
            meta = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=nb_frames,r_frame_rate,duration", "-of", "json", f], capture_output=True, text=True, check=True).stdout)["streams"][0]; n, d = map(int, meta["r_frame_rate"].split("/")); fps = n / d; total = int(meta.get("nb_frames") or float(meta["duration"]) * fps); at = [int((i + 0.5) * total / 12) for i in range(12)]
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-vf", "select='" + "+".join(f"between(n,{q},{q + 2})" for q in at) + "',scale=360:640:flags=lanczos", "-fps_mode", "passthrough", f"{tmp}/%03d.png"], check=True); got = sorted(os.listdir(tmp))
            for i, q in enumerate(at):
                three = [load(f"{tmp}/{g}") for g in got[i * 3:i * 3 + 3]]
                if len(three) == 3: m = measure(three[0]); m["shimmer"] = shimmer(*three); rows.append((f"{os.path.basename(f)} f{q}", m)); thumbs.append(three[0])
            for g in got: os.unlink(f"{tmp}/{g}")
    bad = 0
    for name, m in rows:
        out = [k for k, v in m.items() if not LIMITS[k][0] <= v <= LIMITS[k][1]]; bad += bool(out); print(f"{name:34s} " + "  ".join(f"{k} {v:.3f}{' <<' if k in out else ''}" for k, v in m.items()))
    if sheet:
        c = min(6, len(thumbs)); S = Image.new("RGB", (c * 360, -(-len(thumbs) // c) * 640))
        for i, a in enumerate(thumbs): S.paste(Image.fromarray((a * 255).astype(np.uint8)), (i % c * 360, i // c * 640))
        S.save(sheet, quality=88)
    print("ALL ENVIRONMENT FRAMES PASS" if not bad else f"{bad} of {len(rows)} FRAMES TO LOOK AT (<<): fix the place, or say why the shot is meant to be like that"); return 1 if bad else 0
sys.exit(main())
