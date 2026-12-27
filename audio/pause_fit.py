"""The owner's finished recording in a second language on the film's clock WITHOUT touching its speed: only the silences between its pieces grow or shrink. For recordings that already carry effects (dub_fit.py speeds lines up).
usage: .venv312/bin/python -I audio/pause_fit.py <short> <in.wav> <out.wav>   shorts/<short>/pause_hi.json = [start of every line in the recording, seconds; null = no pause before it]"""
import sys, re, json, os, numpy as np, soundfile as sf; from scipy.optimize import linprog
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(R, "shorts", sys.argv[1]); T = open(os.path.join(D, "timing.ts")).read(); EN = [int(x) / 30 for x in re.search(r"SENT: number\[\] = \[(.*?)\]", T)[1].split(",")]; END = int(re.search(r"TOTAL = (\d+)", T)[1]) / 30; HI = json.load(open(os.path.join(D, "pause_hi.json"))); assert len(HI) == len(EN)
x, sr = sf.read(sys.argv[2], always_2d=True); h = sr // 50; m = x.mean(1); e = 20 * np.log10(np.sqrt((m[:len(m) // h * h].reshape(-1, h) ** 2).mean(1)) + 1e-6) < -40; B, i = [], 0
while i < len(e):
    j = i
    while j < len(e) and e[j] == e[i]: j += 1
    if e[i] and j - i >= 5: B.append((i / 50, j / 50))
    i = j
cuts = [(a, b) for a, b in B if b < len(x) / sr - 0.1 and a > 0.1]; blk = list(zip([0.0] + [b - 0.03 for _, b in cuts], [a + 0.05 for a, _ in cuts] + [len(x) / sr])); n = len(blk)   # a piece keeps 30 ms before and 50 ms after itself
want = {}
for k, t in enumerate(HI):
    if t is not None: q = min(range(n), key=lambda z: abs(blk[z][0] + 0.03 - t)); assert abs(blk[q][0] + 0.03 - t) < 0.12, (k + 1, t); want[q] = (k + 1, EN[k])
# least total distance from the English starts, order kept; pieces inside a line keep their own pause as well as they can
c = np.r_[np.zeros(n), np.ones(n)]; A, b = [], []; w = np.array([1.0 if q in want else 0.25 for q in range(n)]); c[n:] = w
def row(d, r): v = np.zeros(2 * n); [v.__setitem__(k, z) for k, z in d.items()]; A.append(v); b.append(r)
for q in range(n):
    if q in want: row({q: 1, n + q: -1}, want[q][1] - 0.03); row({q: -1, n + q: -1}, -want[q][1] + 0.03)
    elif q: g = blk[q][0] - blk[q - 1][0]; row({q: 1, q - 1: -1, n + q: -1}, g); row({q: -1, q - 1: 1, n + q: -1}, -g)
    if q: row({q - 1: 1, q: -1}, -(blk[q - 1][1] - blk[q - 1][0]) - (0.05 if q in want else 0.0))
last = B[-1][0] if B and B[-1][1] > len(x) / sr - 0.15 else len(x) / sr; row({n - 1: 1}, END - 0.10 - (last - blk[-1][0]));   # the last word is over before the picture is
r = linprog(c, np.array(A), np.array(b), bounds=[(0, None)] * (2 * n)); assert r.success, r.message; at = r.x[:n]
y = np.zeros((int(END * sr), x.shape[1]))
for q, (a, z) in enumerate(blk):
    p = x[int(a * sr):int(z * sr)].copy(); f = min(len(p) // 4, int(0.008 * sr)); p[:f] *= np.linspace(0, 1, f)[:, None]; p[-f:] *= np.linspace(1, 0, f)[:, None]; s = int(at[q] * sr); p = p[:len(y) - s]; y[s:s + len(p)] += p
sf.write(sys.argv[3], y, sr, subtype="PCM_24"); off = {want[q][0]: (round(blk[q][0] + 0.03 - want[q][1], 2), round(at[q] + 0.03 - want[q][1], 2)) for q in want}; print(f"{n} pieces, {len(y) / sr:.2f} s; line: (before, after) seconds from the English start", off); print("largest now", max(abs(v[1]) for v in off.values()), "last piece ends", round(at[-1] + B[-1][0] - blk[-1][0], 2)); json.dump([[round(a, 3), round(t, 3)] for (a, _), t in zip(blk, at)], open(sys.argv[3] + ".json", "w"))
