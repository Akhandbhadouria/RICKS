#!/usr/bin/env python3
"""Hindi narration on the film's clock: the one take cut at its real pauses (found with word times), long inner pauses shortened, each line sped up only as far as its slot needs.
   .venv/bin/python shorts/nine_reindeer/dub_fit.py  -> public/nine_reindeer/voice_hi.wav (48 kHz mono, same length as the English voice)"""
import json, os, re, subprocess, numpy as np, soundfile as sf
R = 48000; D = "shorts/nine_reindeer"; TAKE = f"{D}/dub_hi/hi-in-storyteller-1/take_7df3e2251f.wav"
L = [(0, 3.44), (3.95, 7.21), (7.80, 10.03), (10.51, 13.48), (14.09, 16.2), None, (24.25, 26.38), (26.89, 29.68), (30.27, 33.95), (34.70, 37.48), (38.08, 39.44), (39.99, 42.87), (43.53, 47.05), (47.57, 50.91), (51.62, 57.24), (57.92, 62.05), (62.76, 64.65), (65.32, 69.34), (69.86, 73.84), (74.31, 75.97), (76.56, 78.94), (79.46, 82.25), (83.17, 90.13)]
KEEP = {13: 0.24, 22: 0.17}; SHIFT = {14: -0.38, 16: 0.15}  # inner pause kept (s); a line that starts early / late to share its neighbour's slack
sent = [int(x) for x in re.search(r"SENT: number\[\] = \[(.*?)\]", open(f"{D}/timing.ts").read())[1].split(",")]
def run(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
run("-i", TAKE, "-ar", str(R), "-ac", "1", "/tmp/nine_hi48.wav"); y, _ = sf.read("/tmp/nine_hi48.wav"); os.remove("/tmp/nine_hi48.wav")
def cut(a, b, keep=None):
    x = y[int(max(0, a - .03) * R):int((b + .05) * R)].copy(); h = int(.01 * R); q = np.array([np.sqrt((x[i:i + h] ** 2).mean()) < .012 for i in range(0, len(x) - h, h)]); on = np.where(~q)[0]
    x = x[max(0, on[0] - 2) * h:(on[-1] + 5) * h]; q = q[max(0, on[0] - 2):on[-1] + 5]; k = keep or .14; o, i = [], 0
    while i < len(q):
        j = i
        while j < len(q) and q[j] == q[i]: j += 1
        s = x[i * h:j * h]
        if q[i] and len(s) > k * R: n = int(k * R / 2); f = np.linspace(1, 0, min(n, 240)); a1, b1 = s[:n].copy(), s[-n:].copy(); a1[-len(f):] *= f; b1[:len(f)] *= f[::-1]; s = np.r_[a1, b1]
        o.append(s); i = j
    return np.concatenate(o)
def tempo(x, t):
    if t < 1.005: return x
    p = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(R), "-ac", "1", "-i", "-", "-af", f"atempo={t:.4f}", "-f", "f32le", "-"], input=x.astype("float32").tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(p, "float32").copy()
total = sf.info("public/nine_reindeer/voice_en.wav"); N = int(total.frames * R / total.samplerate); out = np.zeros(N)
start = [s / 30 + SHIFT.get(i, 0) for i, s in enumerate(sent)] + [N / R + 0.02]
def put(x, t): i = int(t * R); x = x[:N - i]; f = min(len(x), 200); x[-f:] *= np.linspace(1, 0, f); out[i:i + len(x)] += x
for i, l in enumerate(L):
    end = start[i + 1] - .09
    if l is None:  # the three clicks land on the ankle's clicks (layout.ts E.click)
        for (a, b), F in zip([(17.07, 17.37), (18.08, 18.32), (19.04, 19.3)], [496, 509, 526]): put(cut(a, b), F / 30)
        x = cut(20.03, 23.51); t0 = 541 / 30
    else: x = cut(*l, KEEP.get(i)); t0 = start[i]
    k = max(1, len(x) / R / (end - t0)); x = tempo(x, k); put(x, t0); print(f"{i + 1:2} {t0:6.2f}s ends {t0 + len(x) / R:6.2f} (next {start[i + 1]:6.2f}) tempo {k:.2f}" + ("  FAST" if k > 1.35 else ""))
sf.write("/tmp/nine_hi_raw.wav", out, R); m = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", "/tmp/nine_hi_raw.wav", "-af", "ebur128=framelog=quiet", "-f", "null", "-"], capture_output=True, text=True).stderr; g = -17.9 - float(re.findall(r"I:\s+(-?[\d.]+) LUFS", m)[-1])
out = out * 10 ** (g / 20); pk = np.abs(out).max(); out = np.where(np.abs(out) > .8, np.sign(out) * (.8 + .19 * np.tanh((np.abs(out) - .8) / .19)), out); sf.write("public/nine_reindeer/voice_hi.wav", out, R, subtype="PCM_24"); os.remove("/tmp/nine_hi_raw.wav"); print(f"gain {g:+.1f} dB, peak {pk:.2f}, {N / R:.2f}s")
