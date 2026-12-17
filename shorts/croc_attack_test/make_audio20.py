#!/usr/bin/env python3
"""croc_attack_test · the 20 s attack's sound, all timed to the beat frames in attack.ts (30 fps).
  1. the hero's voice track: gasp, scream, the shove yell, grunts on the climb, panting (Gemini take cut into clips + kit vox)
  2. earshot effects on that voice (splashes, the fall, wood cracking, the sizzle, heartbeat, jungle night bed, whooshes)
  3. synthesized crocodile sounds (no library has them): hiss = shaped noise, bellow = 20-60 Hz rumble with a throat buzz,
     jaw snap = a bony crack over a low thud
  4. a synthesized suspense score: a rising drone + tremolo over the approach, silence and heartbeat in the false calm,
     a brass-like stab on every attack, a pulsing ostinato through each fight, a low tail at the end
Run: .venv312/bin/python -I shorts/croc_attack_test/make_audio20.py
"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "out", "croc_attack_test"); SR = 48000; FPS = 30; DUR = 20.0
N = int(SR * DUR); rng = np.random.default_rng(7)
fs = lambda f: f / FPS
B = dict(notice=62, stare=96, hiss=112, sink=150, peer=172, burst=195, snap1=203, fall=205, onDeck=225, snaps=[238, 258, 278], grab=300, yell=314, shove=322,
         slide=328, splashBack=343, calm=350, stand=388, burst2=421, snap2=433, dodge=425, climb=446, upSnaps=[472, 497, 518], fallBack=540, splash3=566)

def load(path, sr=SR):
    x, r = sf.read(path, always_2d=True); x = x.mean(1)
    if r != sr: x = np.interp(np.arange(int(len(x) * sr / r)) / (sr / r), np.arange(len(x)), x)
    return x
def place(buf, clip, t, gain_db=0.0, pan=0.0):
    i = int(t * SR); clip = clip * (10 ** (gain_db / 20)); n = min(len(clip), buf.shape[0] - i)
    if n <= 0 or i < 0: return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4); buf[i:i + n, 0] += clip[:n] * l * 1.41; buf[i:i + n, 1] += clip[:n] * r * 1.41
def env(n, a, d):  # attack / decay in seconds
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / max(d, 1e-4))
from scipy.signal import lfilter
def lp(x, fc):  # one-pole low-pass
    a = np.exp(-2 * np.pi * fc / SR); return lfilter([1 - a], [1, -a], x)
def bp(x, lo, hi): return lp(x, hi) - lp(x, lo)

# ---------------------------------------------------------------- 3. the crocodile (synthesized)
def hiss(d=1.3):
    n = int(SR * d); x = rng.standard_normal(n); x = bp(x, 900, 6500); e = np.minimum(1, np.arange(n) / (0.12 * SR)) * np.clip(1 - (np.arange(n) / n) ** 2.5, 0, 1)
    x *= e * (1 + 0.25 * np.sin(2 * np.pi * 7 * np.arange(n) / SR)); return x / np.abs(x).max()
def bellow(d=1.6):
    n = int(SR * d); t = np.arange(n) / SR; f0 = 38 + 6 * np.sin(2 * np.pi * 0.7 * t)
    ph = 2 * np.pi * np.cumsum(f0) / SR; x = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.35 * np.sign(np.sin(3 * ph)) * 0.4
    x += 0.6 * bp(rng.standard_normal(n), 60, 400) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t))   # the throat buzz / rattle
    x *= np.minimum(1, t / 0.15) * np.clip(1 - (t / d) ** 2, 0, 1); return x / np.abs(x).max()
def snap():
    n = int(SR * 0.45); t = np.arange(n) / SR
    crack = bp(rng.standard_normal(n), 1200, 9000) * np.exp(-t / 0.012)
    knock = np.sin(2 * np.pi * 520 * t) * np.exp(-t / 0.03) * 0.6
    thud = np.sin(2 * np.pi * (70 - 30 * t) * t) * np.exp(-t / 0.09) * 0.9
    x = crack + knock + thud; return x / np.abs(x).max()

# ---------------------------------------------------------------- 4. the score (synthesized)
def score():
    t = np.arange(N) / SR; m = np.zeros(N)
    saw = lambda f: 2 * ((t * f) % 1) - 1
    # drone: low D cluster rising a semitone over the approach, swelling to the burst; silent in the false calm
    k_app = np.clip(t / fs(B["burst"]), 0, 1); det = 2 ** (k_app / 12)
    drone = (saw(36.7 * det) + saw(36.9 * det * 1.5) * 0.6 + saw(73.4 * det * 1.059) * 0.35)
    drone = lp(drone, 380) * (0.15 + 0.6 * k_app ** 2)
    calm1 = (t > fs(B["sink"])) & (t < fs(B["burst"]))
    drone[calm1] *= np.clip(1 - (t[calm1] - fs(B["sink"])) / 0.6, 0.12, 1)
    # high tremolo strings over the stare
    trem = np.sin(2 * np.pi * 587 * t) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 9 * t))) * np.clip((t - fs(B["stare"])) / 1.0, 0, 1) * np.clip((fs(B["sink"]) - t) / 0.4, 0, 1) * 0.12
    m += drone + trem
    # ostinato: pulsing low notes through the fights (deck fight, the chase), faster in the chase
    for a, b, bpm in [(B["onDeck"], B["slide"], 150), (B["climb"], B["fallBack"], 172)]:
        sec = (t >= fs(a)) & (t < fs(b)); beat = 60 / bpm / 2; ph = ((t - fs(a)) % beat) / beat
        note = np.where(((t - fs(a)) // beat) % 4 == 3, 49.0, 36.7)
        m[sec] += (lp(np.sign(np.sin(2 * np.pi * note * t)), 700) * np.exp(-ph * 6) * 0.5)[sec]
    # the second fight's bed (lower, darker) and the false calm's near-silence
    sec = (t >= fs(B["burst2"])) & (t < fs(B["fallBack"] + 20)); m[sec] += (lp(saw(34.6) + saw(51.9), 300) * 0.35)[sec]
    tail = t >= fs(B["fallBack"] + 10); m[tail] += lp(saw(36.7) + saw(55.0) * 0.5, 250)[tail] * 0.25 * np.clip(1 - (t[tail] - fs(B["fallBack"] + 10)) / 2.5, 0, 1)
    # stabs: low brass-like hit + a dissonant cluster on every attack
    def stab(at, g=1.0):
        n = int(SR * 1.4); tt = np.arange(n) / SR; x = np.zeros(n)
        for f in (36.7, 55.0, 77.8, 103.8, 146.8): x += lp(2 * ((tt * f) % 1) - 1, 1600) * 0.4
        x += np.sin(2 * np.pi * 45 * tt) * 1.2; x *= np.exp(-tt / 0.35) * np.minimum(1, tt / 0.004); i = int(fs(at) * SR); j = min(N, i + n); m[i:j] += x[: j - i] * g
    for f, g in [(B["burst"], 1.0), (B["snap1"], 0.5), (B["onDeck"], 0.6), (B["shove"], 0.8), (B["burst2"], 1.0), (B["snap2"], 0.6), (B["upSnaps"][0], 0.4), (B["upSnaps"][2], 0.4)]: stab(f, g)
    return m / np.abs(m).max()

def main():
    os.makedirs(OUT, exist_ok=True); vox = os.path.join(OUT, "vox")
    # ---- 1. the hero's voice
    V = np.zeros((N, 2))
    place(V, load(f"{vox}/gasp.wav"), fs(B["notice"] + 2), -4)
    place(V, load(f"{vox}/scream.wav"), fs(B["burst"] + 3), 0)                    # 2-3 f after the burst (the reference's lag)
    place(V, load(f"{vox}/yell.wav"), fs(B["yell"] - 4), -1)
    place(V, load(f"{vox}/pant.wav")[: int(SR * 2.4)], fs(B["calm"]), 2)
    place(V, load(f"{vox}/scream.wav")[: int(SR * 0.8)], fs(B["burst2"] + 3), -2)
    for i, f in enumerate(B["upSnaps"]): place(V, load(os.path.join(ROOT, "public", "vox", f"A_grunt_{i % 3}.wav")), fs(f + 2), -3)
    place(V, load(f"{vox}/pant.wav")[int(SR * 1.0): int(SR * 2.8)], fs(B["fallBack"] + 24), 1)
    vpath = os.path.join(OUT, "voice20.wav"); sf.write(vpath, V * 0.5, SR)
    # ---- 2. earshot effects
    cues = [
        {"f": 0, "sound": "jungle/night", "dur": 20, "db": -20, "fade_in": 0.5, "fade_out": 1.5, "note": "night swamp bed"},
        {"f": 0, "sound": "fire/camp", "dur": fs(B["shove"] + 6), "db": -22, "fade_out": 0.2, "note": "the fire until the shove"},
        {"f": 4, "sound": "water/plop", "db": -18, "note": "the eyes slide in"},
        {"f": 20, "sound": "heart/beat", "dur": 3.4, "db": -14, "note": "his heartbeat under the approach"},
        {"f": 132, "sound": "heart/beat", "dur": 3.4, "db": -11, "rate": 1.25, "note": "faster in the false calm"},
        {"f": B["sink"] - 2, "sound": "splash/plunge", "db": -17, "note": "it sinks"},
        {"f": B["burst"] - 6, "sound": "whoosh/fast", "db": -14},
        {"f": B["burst"] - 1, "sound": "splash/big", "db": -6, "note": "the burst"},
        {"f": B["fall"] + 6, "sound": "hurt/thud", "db": -10, "note": "he hits the deck"},
        {"f": B["onDeck"] - 2, "sound": "slapstick/crack", "db": -9, "note": "the deck cracks under it"},
        {"f": B["onDeck"] + 2, "sound": "step/floorboard", "events": 7, "dur": 2.2, "db": -14, "note": "his scramble back"},
        {"f": B["snaps"][2], "sound": "slapstick/crack", "db": -10, "seed": 2},
        {"f": B["grab"] + 4, "sound": "hit/wood", "db": -16},
        {"f": B["shove"], "sound": "pan/sizzle", "dur": 1.4, "db": -8, "note": "the slab on its snout"},
        {"f": B["shove"], "sound": "fire/whoosh", "db": -12},
        {"f": B["splashBack"], "sound": "splash/big", "db": -7, "seed": 2},
        {"f": B["calm"] + 15, "sound": "bubble/rise", "db": -20},
        {"f": B["burst2"] - 6, "sound": "whoosh/fast", "db": -13, "seed": 2},
        {"f": B["burst2"] - 1, "sound": "splash/big", "db": -6, "seed": 3},
        {"f": B["snap2"], "sound": "slapstick/crack", "db": -8, "seed": 3, "note": "jaws through the boards"},
        {"f": B["dodge"] + 4, "sound": "hurt/thud", "db": -12, "seed": 2},
        {"f": B["climb"], "sound": "step/leaves", "events": 8, "dur": 2.8, "db": -15, "note": "scrabbling up the bark"},
        {"f": B["upSnaps"][1] - 2, "sound": "slapstick/crack", "db": -13, "seed": 4},
        {"f": B["fallBack"] + 2, "sound": "land/heavy", "db": -10},
        {"f": B["splash3"], "sound": "splash/big", "db": -8, "seed": 4},
    ]
    cpath = os.path.join(OUT, "cues20.json"); json.dump(cues, open(cpath, "w"), indent=1)
    sfx = os.path.join(OUT, "sfx20.wav")
    r = subprocess.run([sys.executable, "-I", os.path.join(ROOT, "audio", "sfx_earshot.py"), "--cues", cpath, "--voice", vpath, "--out", sfx], cwd=ROOT, capture_output=True, text=True)
    print(r.stdout[-400:], r.stderr[-800:])
    X = load(sfx); mix = np.stack([X, X], 1)[:N] if X.ndim == 1 else X[:N]
    if len(mix) < N: mix = np.pad(mix, ((0, N - len(mix)), (0, 0)))
    peak = np.abs(mix).max() + 1e-9; mix = mix / peak * 0.5
    # ---- 3. the crocodile
    place(mix, hiss(1.4), fs(B["hiss"] - 2), -6, 0.3)
    place(mix, bellow(1.2), fs(B["burst"] + 1), -5)
    for f in [B["snap1"], *B["snaps"], B["snap2"], *B["upSnaps"]]: place(mix, snap(), fs(f), -4, 0.15)
    place(mix, bellow(1.8), fs(B["onDeck"] + 4), -7, 0.2)
    place(mix, hiss(1.0), fs(B["shove"] + 3), -4, 0.2)
    place(mix, bellow(1.0), fs(B["burst2"]), -5, -0.3)
    place(mix, bellow(2.0), fs(B["climb"] + 6), -8)
    place(mix, hiss(1.6), fs(B["splash3"] + 30), -12)
    # ---- 4. the score
    place(mix, score(), 0, -11)
    mix /= np.abs(mix).max() + 1e-9; mix *= 0.89
    raw = os.path.join(OUT, "mix20_raw.wav"); sf.write(raw, mix, SR)
    final = os.path.join(ROOT, "public", "croc_attack_test", "mix20.wav"); os.makedirs(os.path.dirname(final), exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", final], check=True)
    print("wrote", final)

if __name__ == "__main__": main()
