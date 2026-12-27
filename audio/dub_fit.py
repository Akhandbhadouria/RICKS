"""The owner's Hindi take on the film's clock: every line starts where the English line starts; pauses inside a line shrink first, then a light speed-up (pitch kept), and a line may borrow the silence after it.
usage: .venv/bin/python -I audio/dub_fit.py <short> <hi_cut.wav> <hi_cut.json> <out.wav>"""
import sys, re, json, pathlib, subprocess, numpy as np, soundfile as sf
wav, js, out = sys.argv[2:5]; D = pathlib.Path(__file__).resolve().parent.parent / "shorts" / sys.argv[1]; T = (D / "timing.ts").read_text(); S = [int(x) / 30 for x in re.search(r"SENT: number\[\] = \[(.*?)\]", T)[1].split(",")]; END = int(re.search(r"TOTAL = (\d+)", T)[1]) / 30
y, R = sf.read(wav, dtype="float32"); L = json.load(open(js))["lines"]; N = len(L); assert N == len(S); H = R // 100; MAXT = 1.18; GAP = 0.09
# hand moves: lines whose picture lies on a later word (seconds after the English line start)
SHIFT = {int(k): v for k, v in (json.load(open(D / "voice_cuts.json")) if (D / "voice_cuts.json").exists() else {}).get("shift_hi", {}).items()}
def piece(i):
    a = max(0, L[i][0] - 0.03); b = (L[i + 1][0] - 0.03) if i + 1 < N else len(y) / R; x = y[int(a * R):int(b * R)]; e = np.array([np.sqrt((x[k:k + H] ** 2).mean()) for k in range(0, len(x) - H, H)]); on = np.where(e > 0.008)[0]
    return x[max(0, on[0] - 2) * H:(on[-1] + 6) * H].copy() if len(on) else x
def squeeze(x, keep):
    e = np.array([np.sqrt((x[k:k + H] ** 2).mean()) for k in range(0, len(x), H)]) < 0.008; o, i = [], 0
    while i < len(e):
        j = i
        while j < len(e) and e[j] == e[i]: j += 1
        s = x[i * H:j * H]
        if e[i] and len(s) > keep * R: n = int(keep * R / 2); f = np.linspace(1, 0, min(n, 240)); p, q = s[:n].copy(), s[-n:].copy(); p[-len(f):] *= f; q[:len(f)] *= f[::-1]; s = np.r_[p, q]
        o.append(s); i = j
    return np.concatenate(o)
def tempo(x, t):
    if t < 1.005: return x
    p = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(R), "-ac", "1", "-i", "-", "-af", f"atempo={t:.4f}", "-f", "f32le", "-"], input=x.astype("float32").tobytes(), capture_output=True, check=True).stdout; return np.frombuffer(p, "float32").copy()
P = [piece(i) for i in range(N)]; want = [S[i] + SHIFT.get(i + 1, 0) for i in range(N)]; z = np.zeros(int(END * R) + R, "float32"); t = 0.0; rep = []
for i in range(N):
    at = max(want[i], t); nxt = want[i + 1] if i + 1 < N else END - 0.25; room = nxt - GAP - at; x = P[i]; k = 1.0; best = 0.4
    for keep in (0.4, 0.3, 0.22, 0.15):
        x = squeeze(P[i], keep); best = keep
        if len(x) / R <= room: break
    if len(x) / R > room: k = min(MAXT, len(x) / R / max(0.2, room)); x = tempo(x, k)
    a = int(at * R); f = min(len(x) // 4, 300); x[:60] *= np.linspace(0, 1, 60); x[-f:] *= np.linspace(1, 0, f); z[a:a + len(x)] += x[:len(z) - a]; t = at + len(x) / R + GAP; rep.append((i + 1, round(at - want[i], 2), round(k, 2), best, round(max(0, t - nxt), 2)))
z = z[:int(END * R)]; sf.write(out, z, R, subtype="PCM_24"); late = [r for r in rep if r[1] > 0.12]
print(f"{END:.2f} s; lines later than their English start by more than 0.12 s: {len(late)}", late); print("sped up:", sum(r[2] > 1.005 for r in rep), "of", N, "mean", round(float(np.mean([r[2] for r in rep])), 3), "max", max(r[2] for r in rep), "; over 1.12:", [r[0] for r in rep if r[2] > 1.12]); q = sorted((at, i) for i, at in enumerate(want))
w = np.array([np.sqrt((z[k:k + H] ** 2).mean()) for k in range(0, len(z) - H, H)]) < 0.006; g, i = [], 0
while i < len(w):
    j = i
    while j < len(w) and w[j] == w[i]: j += 1
    if w[i] and j - i > 150: g.append((round(i / 100, 1), round((j - i) / 100, 1)))
    i = j
print("silences over 1.5 s:", g)
