"""Motion check of rendered chunks: how much each frame differs from the one before (small grey copy). Reports jumps that are not planned cuts, and stretches that stand still.
usage: .venv/bin/python -I shorts/dino_delivery/motion.py <cuts.json> <chunk.mp4 ...>"""
import sys, json, subprocess, re, numpy as np
C = set(json.load(open(sys.argv[1])))
for f in sys.argv[2:]:
    f0 = int(re.search(r"c\d+_(\d+)_", f)[1]); r = subprocess.run(["ffmpeg", "-v", "error", "-threads", "2", "-i", f, "-vf", "crop=1920:860:0:0,scale=192:108,format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout; x = np.frombuffer(r, "uint8").reshape(-1, 108, 192).astype("int16"); d = np.abs(np.diff(x, axis=0)).mean((1, 2)); d2 = np.r_[0, d]
    n = len(x); med = np.array([np.median(d2[max(1, i - 6):i + 7]) for i in range(n)]); jumps = [(f0 + i, round(float(d2[i]), 1)) for i in range(1, n) if d2[i] > 7 and d2[i] > 3.2 * med[i] and not any(f0 + i + e in C for e in (-1, 0, 1))]; still, i = [], 1
    while i < n:
        j = i
        while j < n and d2[j] < 0.12: j += 1
        if j - i > 20: still.append((f0 + i, j - i))
        i = max(j, i + 1)
    dark = [f0 + i for i in range(n) if x[i].mean() < 14]; print(f.split("/")[-1], n, "frames; unplanned jumps", jumps, "; still", still, "; black", dark[:3])
