"""FOLEY: the takes of a short's cue sheet, made on this computer without anything downloaded. Saved earshot takes (shorts/*/sfx_cache) are used where they exist; "own/<name>" sounds are built here from noise, resonators and air (numpy).
An id that is neither (no earshot on this computer) falls back to the nearest own sound and says so.
usage: .venv312/bin/python -I audio/foley.py <short>      fills shorts/<short>/sfx_cache      own: "pea hoot chuff hiss step brick plank nail pour clink brass gust howl storm sift brook fall rumble roar whoosh swell deep cloth lamp zip rattle dig slither rope tap saw thunk snap pan keyring hum boing twang lever creak tick swirl sweep tremble"
"""
import sys, os, json, glob, shutil, numpy as np; from scipy import signal
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(R, "audio")); import sfx_earshot as SX; from loudness import SR, write_wav
def T(d): return np.arange(int(SR * d)) / SR
def bp(x, a, b, o=2): return signal.sosfilt(signal.butter(o, [a, min(b, SR * 0.49)], "band", fs=SR, output="sos"), x)
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, "low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, "high", fs=SR, output="sos"), x)
def env(t, up, down): return np.minimum(1, t / up) * np.exp(-np.maximum(0, t - up) / down)
def modes(t, F, dec, amp, r): return sum(a * np.sin(2 * np.pi * f * t + r.uniform(0, 6)) * np.exp(-t / d) for f, d, a in zip(F, dec, amp))
def room(x, r, d=0.5, wet=0.18):   # a short open-air echo, wide
    n = int(SR * d); t = np.arange(n) / SR; o = []
    for _ in range(2): h = lp(r.standard_normal(n), 3500) * np.exp(-t * 7 / d); h[: int(0.012 * SR)] = 0; h /= np.sqrt((h ** 2).sum()); w = np.r_[signal.fftconvolve(x, h), 0]; o.append(np.r_[x, np.zeros(n)] + wet * w[: len(x) + n])
    return np.stack(o)
def slow(n, r, hz): k = max(2, int(n / SR * hz) + 3); return np.interp(np.linspace(0, k - 1, n), np.arange(k), r.uniform(0, 1, k))
def grains(d, rate, r, f0, f1, dec=0.004, shape=None):   # many small clicks: snow, sand, gravel
    n = int(SR * d); x = np.zeros(n)
    for a in np.sort(r.uniform(0, d, int(d * rate))):
        i = int(a * SR); m = min(n - i, int(dec * 7 * SR)); 
        if m > 8: x[i:i + m] += r.standard_normal(m) * np.exp(-np.arange(m) / (dec * SR)) * r.uniform(0.2, 1) ** 2 * (shape(a / d) if shape else 1)
    return bp(x, f0, f1)
def pea(r, d=0.9):   # a pea whistle: two close tones chopped by the rolling pea, breath over it
    t = T(d); e = np.clip(t / 0.02, 0, 1) * np.clip((d - t) / 0.07, 0, 1); tr = 27 + 5 * np.sin(2 * np.pi * 1.3 * t); ph = 2 * np.pi * np.cumsum(tr) / SR; chop = 0.35 + 0.65 * (0.5 + 0.5 * np.sin(ph)) ** 1.5; f = 2750 + 90 * np.sin(ph + 1) + 60 * np.clip(t / 0.05, 0, 1); p = 2 * np.pi * np.cumsum(f) / SR
    return room((np.sin(p) + 0.5 * np.sin(p * 1.075) + 0.12 * np.sin(2 * p) + 0.25 * bp(r.standard_normal(len(t)), 2200, 5200)) * chop * e, r, 0.6, 0.35)
def hoot(r, d=1.6):   # a steam whistle: a chord of pipes that speaks with a breath and sags at the end
    t = T(d); e = np.clip(t / 0.09, 0, 1) * np.clip((d - t) / 0.25, 0, 1); bend = 1 - 0.05 * np.exp(-t / 0.05) - 0.03 * np.clip((t - d + 0.3) / 0.3, 0, 1) + 0.002 * np.sin(2 * np.pi * 5.5 * t); x = 0
    for f, a in ((466, 1), (587, 0.8), (698, 0.7), (880, 0.45)): p = 2 * np.pi * np.cumsum(f * bend) / SR; x = x + a * (np.sin(p) + 0.35 * np.sin(2 * p) + 0.16 * np.sin(3 * p))
    return room((x + 0.9 * bp(r.standard_normal(len(t)), 700, 4200)) * e, r, 1.4, 0.6)
def chuff(r, d=0.34):
    t = T(d); return room(bp(r.standard_normal(len(t)), 160, 2300) * env(t, 0.018, 0.075) + 0.8 * lp(r.standard_normal(len(t)), 230) * env(t, 0.01, 0.06), r, 0.4, 0.25)
def hiss(r, d=1.0): t = T(d); return room(hp(r.standard_normal(len(t)), 1900) * env(t, 0.03, d / 3) + 0.4 * bp(r.standard_normal(len(t)), 500, 1800) * env(t, 0.03, d / 4), r, 0.3, 0.2)
def step(r, d=0.32):   # a boot in dry snow: the crush, then the squeak of packed grains
    x = grains(d, 1500, r, 900, 7800, 0.0022, lambda u: np.exp(-((u - 0.22) / 0.17) ** 2) + 0.6 * np.exp(-((u - 0.52) / 0.13) ** 2)); t = T(d); return x * 1.2 + 0.7 * lp(r.standard_normal(len(t)), 190) * env(t, 0.012, 0.04) + 0.14 * bp(r.standard_normal(len(t)), 1500, 1900) * np.exp(-((t - 0.12) / 0.05) ** 2)
def brick(r, d=0.3):
    t = T(d); f = r.uniform(0.92, 1.1); return room(modes(t, [780 * f, 1290 * f, 2140 * f, 3350 * f, 5100 * f], [0.024, 0.02, 0.013, 0.009, 0.005], [1, 0.8, 0.7, 0.5, 0.4], r) * np.minimum(1, t / 0.0006) + 0.8 * bp(r.standard_normal(len(t)), 900, 6000) * np.exp(-t / 0.007) + 0.25 * grains(d, 260, r, 1800, 6500, 0.003, lambda u: np.exp(-u * 5)), r, 0.25, 0.15)
def plank(r, d=0.6):   # a nailed board torn off: the nails shriek, the board cracks and rings
    t = T(d); f = 640 + 900 * np.clip(t / 0.13, 0, 1) ** 1.6 + 120 * np.interp(t, np.linspace(0, d, 40), r.uniform(-1, 1, 40)); p = 2 * np.pi * np.cumsum(f) / SR; sq = np.tanh(3 * (np.sin(p) + 0.6 * np.sin(2.03 * p))) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (70 + 60 * t / d) * t))) * np.clip(t / 0.01, 0, 1) * np.clip((0.15 - t) / 0.02, 0, 1); u = np.maximum(0, t - 0.13); on = t >= 0.13; q = r.uniform(0.85, 1.2)
    return room(0.30 * bp(sq, 700, 5200) + on * (modes(u, [196 * q, 412 * q, 733 * q, 1180 * q], [0.09, 0.06, 0.04, 0.025], [1, 0.8, 0.6, 0.4], r) + 1.3 * bp(r.standard_normal(len(t)), 500, 6500) * np.exp(-u / 0.012)), r, 0.35, 0.22)
def nail(r, d=0.35):
    t = T(d); q = r.uniform(0.95, 1.08); return room(modes(t, [2350 * q, 3920 * q, 6100 * q], [0.05, 0.035, 0.02], [0.8, 0.6, 0.35], r) + modes(t, [230 * q, 480 * q], [0.03, 0.02], [1.2, 0.8], r) + bp(r.standard_normal(len(t)), 800, 7000) * np.exp(-t / 0.004), r, 0.4, 0.3)
def pour(r, d=1.2):   # tea into an enamel mug: bubbles whose pitch climbs as it fills
    n = int(SR * d); x = 0.10 * bp(r.standard_normal(n), 900, 5200) * np.clip(T(d) / 0.08, 0, 1) * np.clip((d - T(d)) / 0.15, 0, 1)
    for a in np.sort(r.uniform(0.03, d - 0.1, int(95 * d))):
        i = int(a * SR); m = int(0.05 * SR); m = min(m, n - i); t = np.arange(m) / SR; f = (520 + 900 * a / d) * r.uniform(0.75, 1.5); x[i:i + m] += 0.5 * r.uniform(0.2, 1) * np.sin(2 * np.pi * f * t * (1 + 2.2 * t)) * np.exp(-t / 0.011) * np.minimum(1, t / 0.001)
    return room(x, r, 0.2, 0.15)
def clink(r, d=0.7): t = T(d); return room(modes(t, [1680, 2590, 4120, 5230], [0.10, 0.09, 0.06, 0.04], [1, 0.8, 0.5, 0.3], r) * np.minimum(1, t / 0.0005) + 0.5 * bp(r.standard_normal(len(t)), 1500, 8000) * np.exp(-t / 0.003), r, 0.25, 0.12)
def brass(r, d=0.8):  # the whistle hits the snow: a small dull ring in a soft bed
    t = T(d); return room(0.5 * modes(t, [2210, 3480, 5390], [0.08, 0.06, 0.04], [1, 0.7, 0.4], r) + 1.4 * np.r_[step(r), np.zeros(len(t))][: len(t)], r, 0.3, 0.15)
def gust(r, d=2.0): n = int(SR * d); t = T(d); e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.3; return np.stack([bp(r.standard_normal(n), 130, 900) * e + 0.5 * bp(r.standard_normal(n), 700, 2600) * e ** 2.2 for _ in range(2)])
def howl(r, d=12.0):   # air through many holes: a moving set of narrow whistling bands over the rush
    n = int(SR * d); o = []
    for _ in range(2):
        x = 0.5 * bp(r.standard_normal(n), 120, 1100) * (0.35 + 0.65 * slow(n, r, 0.8))
        for f in (290, 415, 560, 745, 980):
            w = r.standard_normal(n); c = f * (1 + 0.10 * (slow(n, r, 0.7) - 0.5)); p = 2 * np.pi * np.cumsum(c) / SR; x = x + 2.2 * (lp(w, 16, 2) * np.sin(p) + lp(r.standard_normal(n), 16, 2) * np.cos(p)) * 5 * slow(n, r, 0.6) ** 2 * (300 / f) ** 0.4
        o.append(x)
    return np.stack(o)
def storm(r, d=12.0): n = int(SR * d); return np.stack([bp(r.standard_normal(n), 70, 520) * (0.4 + 0.6 * slow(n, r, 0.5)) + 0.35 * bp(r.standard_normal(n), 500, 1900) * slow(n, r, 0.9) ** 1.5 + 0.10 * hp(r.standard_normal(n), 4500) * slow(n, r, 1.4) for _ in range(2)])
def sift(r, d=12.0): n = int(SR * d); return np.stack([hp(grains(d, 900, r, 2500, 11000, 0.0012), 2500) + 0.05 * hp(r.standard_normal(n), 5000) for _ in range(2)])
def brook(r, d=12.0):
    n = int(SR * d); o = []
    for _ in range(2):
        x = 0.10 * bp(r.standard_normal(n), 350, 3800)
        for a in r.uniform(0, d - 0.1, int(70 * d)):
            i = int(a * SR); m = int(0.07 * SR); t = np.arange(m) / SR; f = r.uniform(320, 1500); x[i:i + m] += 0.35 * r.uniform(0.1, 1) ** 2 * np.sin(2 * np.pi * f * t * (1 + 1.6 * t)) * np.exp(-t / 0.016) * np.minimum(1, t / 0.002)
        o.append(x)
    return np.stack(o)
def fall(r, d=1.4): t = T(d); x = lp(r.standard_normal(len(t)), 320) * env(t, 0.10, d / 3.2) * 1.6 + grains(d, 1700, r, 700, 6500, 0.0025, lambda u: np.sin(np.pi * min(1, u * 1.15)) ** 0.8) ; return room(x, r, 0.5, 0.3)
def rumble(r, d=2.4): t = T(d); return room(lp(r.standard_normal(len(t)), 120, 3) * 3 * np.sin(np.pi * t / d) ** 0.8 + bp(r.standard_normal(len(t)), 120, 700) * 0.35 * np.sin(np.pi * t / d) ** 2, r, 0.8, 0.3)
def roar(r, d=2.9):   # the train goes by: it swells, the beats of the wheels on the joints, it falls away lower
    n = int(SR * d); t = T(d); c = 0.95; e = 1 / (1 + ((t - c) / 0.42) ** 2) + 0.22 * (t > c) * np.exp(-(t - c) / 0.9); x = lp(r.standard_normal(n), 210, 3) * 3 + bp(r.standard_normal(n), 180, 1700) * 0.8 + 0.25 * hp(r.standard_normal(n), 2600); p = np.array([bp(r.standard_normal(n), 300, 3000), bp(r.standard_normal(n), 300, 3000)])
    for a in np.arange(0.1, d - 0.2, 0.205):
        for q, g in ((0, 1), (0.062, 0.8)): i = int((a + q) * SR); m = int(0.12 * SR); m = min(m, n - i); u = np.arange(m) / SR; x[i:i + m] += g * 5 * (modes(u, [92, 175, 640, 1420], [0.05, 0.035, 0.03, 0.02], [1, 0.7, 0.35, 0.2], r))
    pan = 1 / (1 + np.exp(-(t - c) * 3.2)); return np.stack([(x + 0.2 * p[0]) * e * np.sqrt(1.15 - pan), (x + 0.2 * p[1]) * e * np.sqrt(0.15 + pan)])
def whoosh(r, d=0.7): n = int(SR * d); t = T(d); w = r.standard_normal(n); lo, hi = bp(w, 250, 900), bp(w, 900, 3200); k = np.sin(np.pi * t / d); return np.stack([(lo + hi * k * 0.7) * k ** 1.6, (np.roll(lo, 300) + np.roll(hi, 200) * k * 0.7) * k ** 1.6])
def swell(r, d=1.0): t = T(d); return room(bp(r.standard_normal(len(t)), 300, 3800) * (t / d) ** 2.6 * np.clip((d - t) / 0.03, 0, 1), r, 0.3, 0.2)
def deep(r, d=1.2): t = T(d); return room(np.sin(2 * np.pi * (48 * t + 2.6 * (1 - np.exp(-t * 26)))) * np.exp(-t / 0.28) + 0.5 * lp(r.standard_normal(len(t)), 500) * np.exp(-t / 0.05), r, 0.7, 0.3)
def cloth(r, d=0.35): t = T(d); return bp(r.standard_normal(len(t)), 900, 5200) * np.sin(np.pi * t / d) ** 1.5 * (0.5 + 0.5 * slow(len(t), r, 30))
def lamp(r, d=0.5): t = T(d); return room(modes(t, [1240, 2070, 3310], [0.05, 0.05, 0.03], [1, 0.7, 0.5], r) * (1 + 0.6 * (t > 0.09) * np.exp(-(t - 0.09) / 0.05)) + 0.3 * bp(r.standard_normal(len(t)), 1200, 6000) * np.exp(-t / 0.01), r, 0.2, 0.12)
def zip_(r, d=0.7):   # a tent zip: teeth clicking faster and higher as the hand pulls, the cloth behind it
    t = T(d); f = 95 + 150 * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7; ph = np.cumsum(f) / SR; k = np.exp(-(ph % 1) * 5.5); e = np.clip(t / 0.03, 0, 1) * np.clip((d - t) / 0.05, 0, 1); w = r.standard_normal(len(t)); return room((bp(w, 2400, 8200) * k * 1.3 + 0.35 * bp(w, 900, 2400) * k + 0.10 * bp(r.standard_normal(len(t)), 700, 4000)) * e, r, 0.2, 0.1)
def rattle(r, d=1.6):   # a rattlesnake: dry horn rings, some fifty strokes a second, that swells and shivers
    t = T(d); ph = np.cumsum(52 + 7 * slow(len(t), r, 5)) / SR; k = np.exp(-(ph % 1) * 3.2); e = np.clip(t / 0.10, 0, 1) * np.clip((d - t) / 0.22, 0, 1) * (0.65 + 0.35 * slow(len(t), r, 7)); w = r.standard_normal(len(t)); return room((bp(w, 4200, 11500) * k + 0.45 * bp(w, 2300, 4200) * k) * e, r, 0.25, 0.12)
def dig(r, d=0.5):   # a spade into dry sand, then the load slides off
    t = T(d); return room(grains(d, 2600, r, 1100, 7500, 0.0016, lambda u: np.exp(-((u - 0.10) / 0.07) ** 2) + 0.5 * np.exp(-((u - 0.62) / 0.2) ** 2)) * 1.3 + 0.5 * lp(r.standard_normal(len(t)), 260) * env(t, 0.008, 0.035) + 0.05 * modes(t, [1850, 3120], [0.03, 0.02], [1, 0.6], r), r, 0.2, 0.08)
def slither(r, d=0.8):   # scales over loose sand: soft strokes, one per wave of the body
    t = T(d); return bp(grains(d, 2400, r, 1800, 9000, 0.0012) + 0.12 * r.standard_normal(len(t)), 1800, 9000) * (0.15 + np.sin(np.pi * np.clip(t / d * 3, 0, 3)) ** 2) * np.clip((d - t) / 0.1, 0, 1)
def rope(r, d=0.7):   # a rope pulled tight round bark: fibres that stick and slip
    t = T(d); ph = np.cumsum(26 + 34 * slow(len(t), r, 6)) / SR; k = np.exp(-(ph % 1) * 9); return room((bp(r.standard_normal(len(t)), 380, 2600) * k + 0.5 * modes(ph % 1 / 40, [310, 720, 1330], [0.02, 0.012, 0.008], [1, 0.6, 0.4], r) * k) * np.sin(np.pi * t / d) ** 0.7, r, 0.25, 0.12)
def tap(r, d=0.22): t = T(d); return room(np.sin(2 * np.pi * r.uniform(150, 185) * t) * np.exp(-t / 0.022) + 0.7 * bp(r.standard_normal(len(t)), 500, 2600) * np.exp(-t / 0.010) + 0.15 * bp(r.standard_normal(len(t)), 2500, 7000) * env(t, 0.03, 0.03), r, 0.25, 0.22)   # a sole on a wooden floor
def saw(r, d=0.36):   # one stroke of a hand saw: the teeth chatter through wood, the blade sings a little
    t = T(d); e = np.clip(t / 0.04, 0, 1) * np.clip((d - t) / 0.08, 0, 1); rate = 150 + 90 * np.sin(np.pi * t / d); ch = 0.35 + 0.65 * np.clip(np.sin(2 * np.pi * np.cumsum(rate) / SR), 0, 1) ** 2; return room((bp(r.standard_normal(len(t)), 700, 4800) * ch + 0.10 * np.sin(2 * np.pi * 1320 * t) * ch) * e, r, 0.3, 0.15)
def thunk(r, d=0.6): t = T(d); return room(modes(t, [92, 205, 388, 640], [0.13, 0.07, 0.04, 0.03], [1, 0.7, 0.4, 0.25], r) * np.minimum(1, t / 0.001) + 0.6 * bp(r.standard_normal(len(t)), 300, 2400) * np.exp(-t / 0.012), r, 0.4, 0.25)   # something wooden and heavy lands
def snap(r, d=0.4): t = T(d); return room(modes(t, [310, 1140, 2360, 3890], [0.05, 0.06, 0.05, 0.03], [0.9, 1, 0.6, 0.4], r) * np.minimum(1, t / 0.0004) + 0.8 * bp(r.standard_normal(len(t)), 1200, 7000) * np.exp(-t / 0.005), r, 0.3, 0.2)   # a magnet slaps on iron
def pan(r, d=1.5): t = T(d); return room(modes(t, [412, 871, 1476, 2210, 3140, 4300], [0.42, 0.36, 0.26, 0.18, 0.12, 0.07], [1, 0.9, 0.7, 0.5, 0.35, 0.2], r) * (1 + 0.25 * np.sin(2 * np.pi * 7 * t)) * np.minimum(1, t / 0.0006) + 0.8 * bp(r.standard_normal(len(t)), 900, 7000) * np.exp(-t / 0.008), r, 0.6, 0.25)   # a frying pan hits a bedstead
def keyring(r, d=0.7):   # a bunch of keys
    t = T(d); x = np.zeros(len(t))
    for a in np.sort(r.uniform(0, 0.28, 9)) * np.linspace(0.3, 1.4, 9): i = int(a * SR); q = t[:len(t) - i]; x[i:] += r.uniform(0.3, 1) * modes(q, r.uniform(2400, 7800, 3), [0.05, 0.04, 0.03], [1, 0.7, 0.5], r) * np.minimum(1, q / 0.0004)
    return room(x, r, 0.3, 0.18)
def hum(r, d=12.0): t = T(d); w = 1 + 0.25 * np.sin(2 * np.pi * 0.7 * t) + 0.12 * np.sin(2 * np.pi * 1.9 * t + 1); return np.stack([(np.sin(2 * np.pi * f * t) + 0.55 * np.sin(2 * np.pi * 2.01 * f * t + 1) + 0.30 * np.sin(2 * np.pi * 3.02 * f * t) + 0.16 * np.sin(2 * np.pi * 5.03 * f * t)) * w for f in (82, 82.6)])   # two magnets that push
def boing(r, d=0.8): t = T(d); f = 105 + 95 * np.exp(-t / 0.10) + 24 * np.sin(2 * np.pi * 11 * t) * np.exp(-t / 0.3); p = 2 * np.pi * np.cumsum(f) / SR; return room((np.sin(p) + 0.45 * np.sin(2 * p) + 0.22 * np.sin(3.4 * p)) * np.exp(-t / 0.22) * np.minimum(1, t / 0.003), r, 0.3, 0.15)   # mattress springs
def twang(r, d=1.0):   # a steel cable lets go: the crack, the string that falls in pitch, the lash
    t = T(d); f = 520 * np.exp(-t / 0.5) + 70; p = 2 * np.pi * np.cumsum(f) / SR; y = sum(np.sin(p * h * (1 + 0.002 * h * h)) * np.exp(-t * (5 + 2.4 * h)) / h for h in range(1, 7)); return room(y + 1.3 * bp(r.standard_normal(len(t)), 1000, 8000) * np.exp(-t / 0.007) + 0.4 * bp(r.standard_normal(len(t)), 900, 5000) * env(np.maximum(0, t - 0.05), 0.03, 0.05), r, 0.5, 0.25)
def lever(r, d=0.6):   # a big switch: the ratchet, then the clack
    t = T(d); x = np.zeros(len(t))
    for a, g, f in ((0.0, 0.35, 1900), (0.05, 0.35, 2050), (0.10, 0.4, 2200), (0.17, 1.2, 760)): i = int(a * SR); q = t[:len(t) - i]; x[i:] += g * (modes(q, [f, f * 2.3, f * 0.31], [0.03, 0.02, 0.06], [1, 0.6, 0.9], r) * np.minimum(1, q / 0.0005) + 0.5 * bp(r.standard_normal(len(q)), 500, 5000) * np.exp(-q / 0.006))
    return room(x, r, 0.4, 0.22)
def creak(r, d=0.8):   # a wooden bed frame leans: stick and slip through a low wooden body
    t = T(d); f = 38 + 34 * np.sin(np.pi * t / d) + 8 * slow(len(t), r, 6); ph = np.cumsum(f) / SR; k = np.r_[0, np.diff(np.floor(ph)) > 0].astype(float); h = np.arange(int(0.05 * SR)) / SR; b = modes(h, [340, 610, 980, 1540], [0.012, 0.010, 0.008, 0.005], [1, 0.9, 0.6, 0.3], r); return room(signal.fftconvolve(k * r.uniform(0.5, 1, len(t)), b)[:len(t)] * np.sin(np.pi * t / d) ** 0.7, r, 0.3, 0.2)
def tick(r, d=0.12): t = T(d); return modes(t, [2650, 4180, 6100], [0.010, 0.007, 0.004], [1, 0.6, 0.4], r) * np.minimum(1, t / 0.0003)   # an alarm clock
def swirl(r, d=1.6): t = T(d); f = 260 + 90 * np.sin(2 * np.pi * 2.2 * t) - 110 * t / d; p = 2 * np.pi * np.cumsum(f) / SR; m = 0.5 + 0.5 * np.sin(2 * np.pi * 6 * t); return np.stack([(np.sin(p + 0.8 * np.sin(p * 0.5)) + 0.3 * np.sin(2 * p + q)) * (0.55 + 0.45 * (m if q else 1 - m)) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.6 for q in (0, 1.6)])   # currents go round in a metal sheet
def sweep(r, d=0.38): t = T(d); return room(bp(r.standard_normal(len(t)), 1400, 7500) * np.sin(np.pi * t / d) ** 1.4 * (0.6 + 0.4 * slow(len(t), r, 45)), r, 0.2, 0.1)   # a broom
def tremble(r, d=1.0): t = T(d); return room(sum(np.sin(2 * np.pi * f * t * (1 + 0.004 * np.sin(2 * np.pi * 5 * t))) * a for f, a in ((233, 1), (247, 0.9), (349, 0.6), (370, 0.5))) * np.exp(-t / (d * 0.45)) * np.minimum(1, t / 0.01), r, 0.9, 0.5)   # a ghost: a cold bent chord
OWN = {k: v for k, v in dict(pea=pea, hoot=hoot, chuff=chuff, hiss=hiss, step=step, brick=brick, plank=plank, nail=nail, pour=pour, clink=clink, brass=brass, gust=gust, howl=howl, storm=storm, sift=sift, brook=brook, fall=fall, rumble=rumble, roar=roar, whoosh=whoosh, swell=swell, deep=deep, cloth=cloth, lamp=lamp, zip=zip_, rattle=rattle, dig=dig, slither=slither, rope=rope, tap=tap, saw=saw, thunk=thunk, snap=snap, pan=pan, keyring=keyring, hum=hum, boing=boing, twang=twang, lever=lever, creak=creak, tick=tick, swirl=swirl, sweep=sweep, tremble=tremble).items()}
def saved():
    lib = {}
    for d in sorted(glob.glob(os.path.join(R, "shorts/*/"))):
        q = os.path.join(d, "sfx_cues.json")
        if not os.path.isdir(os.path.join(d, "sfx_cache")) or not os.path.exists(q): continue
        for c in json.load(open(q)):
            f = os.path.join(d, "sfx_cache", SX.take_key(c)[0] + ".wav")
            if "sound" in c and os.path.exists(f) and f not in lib.setdefault(c["sound"], []): lib[c["sound"]].append(f)
    return lib
LONG = {"hum", "howl", "storm", "sift", "brook", "gust", "rumble"}
NEAR = [("step|foot|walk|run", "step"), ("door|wood|plank|creak|knock|crate", "plank"), ("wind|gale|air|ambien|forest|trees|room|night|city", "storm"), ("rain|water|river|sea|wave|brook|stream|splash", "brook"), ("sand|snow|gravel|dust", "sift"), ("glass|cup|mug|clink|coin|bell|chime", "clink"), ("metal|iron|steel|nail|hammer", "nail"), ("brick|stone|rock", "brick"), ("steam|hiss|gas", "hiss"), ("engine|motor|thunder|quake|rumble", "rumble"), ("cloth|paper|rustle|bag", "cloth"), ("whistle", "pea"), ("horn|hoot|siren", "hoot"), ("swell|riser|sting|reveal", "swell"), ("impact|boom|hit|thud|drum|slam|fall", "deep"), ("click|switch|lamp|key", "lamp")]
def near(sound):
    import re
    return next((n for w, n in NEAR if re.search(w, sound)), "whoosh")
class Foley:
    lib = None
    @classmethod
    def make(cls, want, out, sound, seed=0, dur=None, **k):
        if sound.startswith("own/"):
            n = sound[4:]; r = np.random.default_rng([sum(map(ord, n)), int(seed)]); x = np.atleast_2d(OWN[n](r, dur) if dur else OWN[n](r)).astype(float); x = np.vstack([x[0], x[0]]) if x.shape[0] == 1 else x; x = x / np.abs(x).max() * 0.7; e = min(300, x.shape[1] // 4); x[:, -e:] *= np.linspace(1, 0, e); write_wav(out, x); return {"summary": "own " + n}
        cls.lib = cls.lib if cls.lib is not None else saved(); L = cls.lib.get(sound)
        if not L:
            n = near(sound); print(f"  {sound}: no take on this computer, own/{n} instead"); return cls.make(None, out, "own/" + n, seed, dur if n in LONG else None)
        shutil.copy(L[int(seed) % len(L)], out); return {"summary": "saved take " + sound}
if __name__ == "__main__":
    D = os.path.join(R, "shorts", sys.argv[1]); C = os.path.join(D, "sfx_cache"); os.makedirs(C, exist_ok=True)
    for c in json.load(open(os.path.join(D, "sfx_cues.json"))): SX.render({k: v for k, v in c.items() if k not in ("fade_in", "fade_out")}, C, Foley)
    print("DONE", len(os.listdir(C)), "takes")
