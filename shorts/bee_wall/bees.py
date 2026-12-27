"""bee_wall · the sounds foley.py does not have: one bee, a swarm, bees behind a wall, a vacuum cleaner. Fills shorts/bee_wall/sfx_cache for the cues "bee/...".
usage: .venv312/bin/python -I shorts/bee_wall/bees.py"""
import os, sys, json, numpy as np; from scipy import signal
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(D)); sys.path.insert(0, os.path.join(R, "audio")); import sfx_earshot as SX; from loudness import SR, write_wav
def band(x, a, b, o=2): return signal.sosfilt(signal.butter(o, [a, b], "band", fs=SR, output="sos"), x)
def slow(n, r, hz): k = max(4, int(n / SR * hz) + 4); return np.interp(np.linspace(0, k - 1, n), np.arange(k), r.uniform(-1, 1, k))
def bee(n, r, f=None, wander=0.05):   # wings: a buzzing pulse, its pitch and loudness never quite still
    f = f or r.uniform(205, 265); p = np.cumsum(f * (1 + wander * slow(n, r, 5) + 0.012 * slow(n, r, 40))) / SR + r.uniform(); x = (2 * (p % 1) - 1) + 0.5 * np.sign(np.sin(4 * np.pi * p)); return x * (0.75 + 0.25 * slow(n, r, 9))
def one(r, d=1.2): n = int(SR * d); t = np.arange(n) / SR; x = band(bee(n, r, 232, 0.09), 180, 5200); a = np.clip(t / 0.08, 0, 1) * np.clip((d - t) / 0.2, 0, 1); p = 0.5 + 0.35 * slow(n, r, 2); return np.stack([x * a * (1 - p), x * a * p])
def swarm(r, d=12, k=46):
    n = int(SR * d); o = np.zeros((2, n))
    for _ in range(k): x = bee(n, r) * (0.55 + 0.45 * slow(n, r, 0.9)) ** 2; p = 0.5 + 0.5 * slow(n, r, 0.5); o += np.stack([x * (1 - p), x * p])
    return band(o, 170, 4200)
def wall(r, d=12): return signal.sosfilt(signal.butter(3, 520, "low", fs=SR, output="sos"), swarm(r, d, 30))
def vacuum(r, d=3):
    n = int(SR * d); t = np.arange(n) / SR; up = np.clip(t / 0.35, 0, 1) ** 0.6 * np.clip((d - t) / 0.4, 0, 1) ** 0.6; p = 2 * np.pi * np.cumsum(118 + 210 * up) / SR; m = sum(np.sin(p * h) / h for h in (1, 2, 3, 5)); q = band(r.standard_normal(n), 500, 5200); return np.stack([m * 0.30 + q * 0.7, m * 0.30 + np.roll(q, 90) * 0.7]) * up
MAKE = {"one": one, "swarm": swarm, "wall": wall, "vacuum": vacuum}; C = os.path.join(D, "sfx_cache"); os.makedirs(C, exist_ok=True); done = set()
for c in json.load(open(os.path.join(D, "sfx_cues.json"))):
    if not c.get("sound", "").startswith("bee/"): continue
    h, k = SX.take_key(c); f = os.path.join(C, h + ".wav")
    if h in done or os.path.exists(f): continue
    n = c["sound"][4:]; r = np.random.default_rng([sum(map(ord, n)), int(c.get("seed", 0))]); x = MAKE[n](r, c["dur"]) if "dur" in c else MAKE[n](r); write_wav(f, x / np.abs(x).max() * 0.7); done.add(h)
print("bee takes made:", len(done))
