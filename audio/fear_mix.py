#!/usr/bin/env python3
"""KIT · FEAR MIX: the danger layer of a survival short, over its base mix (narration + earshot effects + emotion vocals).

    npx tsx scripts/export_fear.ts <short>                         # shorts/<short>/fear.ts → fear.json (+ the word spans)
    .venv312/bin/python -I audio/fear_mix.py <short>               # → out/<short>/<short>_final.wav  and public/<short>/mix_en.wav
    .venv312/bin/python -I audio/fear_mix.py <short> --lang hi     # the dub: base out/<short>/<short>_mix_hi.wav → <short>_final_hi.wav

What it adds (kit/sound/fear.ts describes the spec; approved 2026-12-17 on croc_swamp):
  - the hero's fear vocals (public/vox/fear: scream, gasp, yell, pant; or kit clips like A_grunt_0) IN THE BACKGROUND:
    slowed ~8 % (lower and slower), softened, and ducked 16 dB under every narrator word (English: the word times;
    a dub: wherever its own voice track is above −42 dBFS). They only come up in the gaps between words.
  - the creature's voice, synthesized (no library has it): hiss = band-passed noise; bellow = a 20-60 Hz rumble with a throat
    buzz; snap = a bony crack over a low thud.
  - a score: a drone ("dark" saw or "gothic" organ) on level keys, an optional semitone rise, tremolo, fight pulses, a swell,
    a stab on every attack, a warm major chord at the escape.
  - loudness: EBU R128 −14 LUFS, true peak −1.5 dBTP (ffmpeg loudnorm).
"""
import argparse, json, os, shutil, subprocess
import numpy as np, soundfile as sf
from scipy.signal import lfilter, resample_poly

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 48000; FPS = 30
rng = np.random.default_rng(11)

def load(p):
    x, r = sf.read(p, always_2d=True); x = x.mean(1)
    return resample_poly(x, SR, r) if r != SR else x
def lp(x, fc): a = np.exp(-2 * np.pi * fc / SR); return lfilter([1 - a], [1, -a], x)
def bp(x, lo, hi): return lp(x, hi) - lp(x, lo)
def place(buf, clip, t, db=0.0, pan=0.0):
    i = int(t * SR); n = min(len(clip), len(buf) - i)
    if n <= 0 or i < 0: return
    g = 10 ** (db / 20); l, r = np.cos((pan + 1) * np.pi / 4) * 1.41, np.sin((pan + 1) * np.pi / 4) * 1.41
    buf[i:i + n, 0] += clip[:n] * g * l; buf[i:i + n, 1] += clip[:n] * g * r
fs = lambda f: f / FPS

# ---------------------------------------------------------------- the creature
def hiss(d):
    n = int(SR * d); x = bp(rng.standard_normal(n), 900, 6500); t = np.arange(n) / SR
    x *= np.minimum(1, t / 0.12) * np.clip(1 - (t / d) ** 2.5, 0, 1) * (1 + 0.25 * np.sin(2 * np.pi * 7 * t)); return x / np.abs(x).max()
def bellow(d):
    n = int(SR * d); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(38 + 6 * np.sin(2 * np.pi * 0.7 * t)) / SR
    x = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.14 * np.sign(np.sin(3 * ph)) + 0.6 * bp(rng.standard_normal(n), 60, 400) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t))
    x *= np.minimum(1, t / 0.15) * np.clip(1 - (t / d) ** 2, 0, 1); return x / np.abs(x).max()
def snap(_d=0.45):
    n = int(SR * 0.45); t = np.arange(n) / SR
    x = bp(rng.standard_normal(n), 1200, 9000) * np.exp(-t / 0.012) + 0.6 * np.sin(2 * np.pi * 520 * t) * np.exp(-t / 0.03) + 0.9 * np.sin(2 * np.pi * (70 - 30 * t) * t) * np.exp(-t / 0.09)
    return x / np.abs(x).max()
CREATURE = {"hiss": (hiss, 1.2), "bellow": (bellow, 1.4), "snap": (snap, 0.45)}

# ---------------------------------------------------------------- the score
def score(S, n):
    t = np.arange(n) / SR; m = np.zeros(n)
    saw = lambda f: 2 * ((t * f) % 1) - 1
    organ = lambda f: sum(np.sin(2 * np.pi * f * h * t) / h for h in (1, 2, 3, 4, 6))
    voice = (lambda f: lp(saw(f), 420)) if S["style"] == "dark" else (lambda f: lp(organ(f), 900))
    keys = S.get("drone") or [[0, 0]]
    level = np.interp(t, [fs(k[0]) for k in keys], [k[1] for k in keys])
    rise = np.zeros(n)
    if S.get("rise"): a, b = S["rise"]; rise = np.clip((t - fs(a)) / max(1e-3, fs(b) - fs(a)), 0, 1)
    det = 2 ** (rise / 12)
    if S["style"] == "dark":
        drone = lp(saw(36.7 * det) + 0.6 * saw(55.2 * det) + 0.35 * saw(77.8), 380)
    else:
        drone = lp(organ(36.7 * det) + 0.6 * organ(43.65 * det) + 0.4 * organ(55.0), 900)
    m += drone * level * 0.4
    if S.get("tremolo"):
        a, b = S["tremolo"]; m += np.sin(2 * np.pi * 587 * t) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 9 * t))) * np.clip((t - fs(a)) / 0.5, 0, 1) * np.clip((fs(b) - t) / 0.3, 0, 1) * 0.1
    for p in S.get("pulses", []):
        sec = (t >= fs(p["f0"])) & (t < fs(p["f1"])); beat = 60 / p["bpm"] / 2; ph = ((t - fs(p["f0"])) % beat) / beat
        m[sec] += (lp(np.sign(np.sin(2 * np.pi * 36.7 * t)), 700) * np.exp(-ph * 6) * 0.5)[sec]
    if S.get("swell"):
        a, b = S["swell"]; sw = np.clip((t - fs(a)) / max(1e-3, fs(b) - fs(a)), 0, 1) * (t < fs(b) + 0.4)
        m += voice(73.4) * 0 + lp(organ(73.4) + organ(77.8), 1400) * sw ** 2 * 0.45
    for f, g in S.get("stabs", []):
        L = int(SR * 1.5); tt = np.arange(L) / SR
        x = sum(lp(2 * ((tt * fr) % 1) - 1, 1600) * 0.4 for fr in (36.7, 55.0, 77.8, 103.8, 146.8)) + 1.2 * np.sin(2 * np.pi * 45 * tt)
        x *= np.exp(-tt / 0.38) * np.minimum(1, tt / 0.004); i = int(fs(f) * SR); j = min(n, i + L)
        if i < n: m[i:j] += x[: j - i] * g
    if S.get("resolve") is not None:
        r = fs(S["resolve"]); env = np.clip((t - r) / 1.2, 0, 1) * np.clip((n / SR - t) / 1.5, 0, 1)
        m += lp(organ(73.4) + organ(92.5) + organ(110), 1600) * env * 0.35
    return m / (np.abs(m).max() + 1e-9)

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("short"); ap.add_argument("--lang", default="en")
    a = ap.parse_args(); s = a.short
    spec = json.load(open(os.path.join(ROOT, "shorts", s, "fear.json")))
    base_p = os.path.join(ROOT, "out", s, f"{s}_mix.wav" if a.lang == "en" else f"{s}_mix_{a.lang}.wav")
    base = load(base_p); n = len(base); mix = np.stack([base, base], 1)
    # the creature
    for c in spec.get("creature", []):
        fn, d0 = CREATURE[c["kind"]]; place(mix, fn(c.get("dur", d0)), fs(c["f"]), c.get("db", -12), c.get("pan", 0))
    # the hero's vocals, in the background
    duck = spec.get("duck", {}); slow = duck.get("slow", 0.92); duck_db = duck.get("db", 16)
    vox = np.zeros(n)
    for v in spec.get("vocals", []):
        name = v["clip"]; p = os.path.join(ROOT, "public", "vox", "fear", f"{name}.wav")
        if not os.path.isfile(p): p = os.path.join(ROOT, "public", "vox", f"{name}.wav")
        x = load(p); x = x[: int(SR * v["cut"])] if v.get("cut") else x
        up, down = 25, max(1, round(25 * slow)); x = resample_poly(x, up, down)
        i = int(fs(v["f"]) * SR); k = min(len(x), n - i)
        if k > 0: vox[i:i + k] += x[:k] * 10 ** (v.get("db", 0) / 20)
    speaking = np.zeros(n)
    if a.lang == "en":
        for f0, f1 in spec["words"]: speaking[int(fs(f0) * SR): int(fs(f1 + 1) * SR)] = 1
    else:
        vp = os.path.join(ROOT, "public", s, f"voice_{a.lang}.wav"); v = load(vp); h = int(0.02 * SR)
        for i in range(0, min(len(v), n) - h, h):
            if np.sqrt((v[i:i + h] ** 2).mean()) > 10 ** (-42 / 20): speaking[max(0, i - 3 * h): i + 4 * h] = 1
    al = np.exp(-1 / (0.04 * SR)); env = lfilter([1 - al], [1, -al], speaking)
    vox = lp(vox * 10 ** (-duck_db * env / 20), 6000) * 10 ** (spec.get("level", {}).get("vocals", -5) / 20)
    mix[:, 0] += vox; mix[:, 1] += vox
    # the score
    sc = score(spec["score"], n) * 10 ** (spec.get("level", {}).get("score", -19) / 20); mix[:, 0] += sc; mix[:, 1] += sc
    mix /= np.abs(mix).max() + 1e-9; mix *= 0.89
    tag = "" if a.lang == "en" else f"_{a.lang}"
    raw = os.path.join(ROOT, "out", s, f"_{s}_fear_raw.wav"); sf.write(raw, mix, SR)
    final = os.path.join(ROOT, "out", s, f"{s}_final{tag}.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", final], check=True); os.remove(raw)
    if a.lang == "en":
        os.makedirs(os.path.join(ROOT, "public", s), exist_ok=True); shutil.copy(final, os.path.join(ROOT, "public", s, "mix_en.wav"))
    print("wrote", os.path.relpath(final, ROOT) + ("  (and public/%s/mix_en.wav: set audio: \"%s/mix_en.wav\" in the FilmSpec)" % (s, s) if a.lang == "en" else ""))

if __name__ == "__main__": main()
