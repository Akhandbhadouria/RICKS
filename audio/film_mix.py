"""A short's score + effects + one narration -> the mix (48 kHz stereo, -14 LUFS). The picture's clock is the English one for both languages, so score and effects are the same.
usage: .venv312/bin/python -I audio/film_mix.py <short> <voice.wav, 48 kHz> <out.wav>
The score is composed here (numpy), a mood per part of the story: shorts/<short>/moods.json = [[first sentence from 1, mood], ...], moods: sneak comic chase dread triumph warm desert western none. Optional shorts/<short>/mix.json = {"music_db": -4, "effects_db": 0}: quieter or louder, e.g. when the recording already carries effects. Effects: shorts/<short>/sfx_cues.json (missing takes: audio/foley.py)."""
import sys, os, re, json, subprocess, numpy as np; from scipy import signal
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); NAME = sys.argv[1]; D = os.path.join(R, "shorts", NAME); sys.path.insert(0, os.path.join(R, "audio"))
import sfx_earshot as SX, sound as SN; from loudness import SR, db_to_gain, integrated, momentary_max, normalize, read_audio, samples, stereo, true_peak, write_wav
T = open(os.path.join(D, "timing.ts")).read(); SENT = [int(x) for x in re.search(r"SENT: number\[\] = \[(.*?)\]", T)[1].split(",")]; TOTAL = int(re.search(r"TOTAL = (\d+)", T)[1]); N = int(TOTAL / 30 * SR); L = lambda i: SENT[i - 1] / 30 if i <= len(SENT) else TOTAL / 30
MOODS = [tuple(m) for m in json.load(open(os.path.join(D, "moods.json")))]
rng = np.random.default_rng(7); hz = lambda m: 440 * 2 ** ((m - 69) / 12); lp = lambda x, f, o=2: signal.sosfilt(signal.butter(o, f, "low", fs=SR, output="sos"), x); hp = lambda x, f: signal.sosfilt(signal.butter(2, f, "high", fs=SR, output="sos"), x)
def memo(f):
    c = {}
    def g(*a):
        if a not in c: c[a] = f(*a)
        return c[a]
    return g
@memo
def pizz(m, d=0.7):
    t = np.arange(int(SR * d)) / SR; f = hz(m); return sum(np.sin(2 * np.pi * f * h * t * (1 + 0.0004 * h * h)) * np.exp(-t * (5 + 2.6 * h)) / h ** 1.2 for h in range(1, 7)) * np.minimum(1, t / 0.003)
@memo
def marimba(m):
    t = np.arange(int(SR * 0.6)) / SR; f = hz(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + 0.3 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 26)) * np.minimum(1, t / 0.002)
@memo
def low(m, d):
    t = np.arange(int(SR * d)) / SR; f = hz(m); x = sum(signal.sawtooth(2 * np.pi * f * k * t + p) for k, p in ((1, 0), (1.004, 1), (0.996, 2))); return lp(x, min(900, f * 7)) / 3 * np.minimum(1, t / 0.008) * np.exp(-t * 6 / d * 0.5) * np.clip((d - t) / 0.03, 0, 1)
@memo
def piano(m, d=2.2):
    t = np.arange(int(SR * d)) / SR; f = hz(m); return sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (1.4 + 0.9 * h)) / h ** 1.6 for h in range(1, 7)) * np.minimum(1, t / 0.004) * np.clip((d - t) / 0.3, 0, 1)
@memo
def drum(k):
    t = np.arange(int(SR * 0.6)) / SR
    if k == "taiko": return np.sin(2 * np.pi * (58 * t + 3.2 * (1 - np.exp(-t * 28)))) * np.exp(-t * 8) + 0.15 * lp(rng.standard_normal(len(t)), 700) * np.exp(-t * 40)
    if k == "shake": return hp(rng.standard_normal(len(t)), 5000) * np.exp(-t * 55) * 0.35
    return np.sin(2 * np.pi * 820 * t) * np.exp(-t * 60) * 0.5   # wood
@memo
def guitar(m, d=1.3, bright=0.5):   # a plucked steel string (Karplus-Strong)
    f = hz(m); n = int(SR * d); q = SR / f; p = int(q - 0.5); fr = q - 0.5 - p; g = np.random.default_rng(int(m) * 7 + 1); b = g.uniform(-1, 1, p); b = lp(np.r_[b, b], 1800 + 5200 * bright)[p:]; b -= b.mean(); x = np.zeros(n + 2); x[:p] = b[:n]; c = 0.9965 ** (110 / f)
    y = signal.lfilter([1.0], np.r_[1.0, np.zeros(p - 1), -c * 0.5 * (1 - fr), -c * 0.5, -c * 0.5 * fr], x); t = np.arange(len(y)) / SR; y *= np.clip((d - t) / 0.12, 0, 1); return y / (np.abs(y).max() + 1e-9)
def pad(ms, d, cut, vib=0.0):
    t = np.arange(int(SR * d)) / SR; x = np.zeros((2, len(t)))
    for i, m in enumerate(ms):
        for j, c in enumerate((0.997, 1.003)): x[j] += signal.sawtooth(2 * np.pi * hz(m) * c * t + i * 1.7 + j + vib * np.sin(2 * np.pi * 4.6 * t + i))
    return np.stack([lp(q, cut, 3) for q in x]) / len(ms) * np.clip(t / 0.8, 0, 1) * np.clip((d - t) / 0.8, 0, 1)
def part(mood, d, seed):
    n = int(SR * (d + 1.2)); o = np.zeros((2, n)); r = np.random.default_rng(seed)
    def put(x, at, g, p=0.0):
        i = int(at * SR); k = min(len(x), n - i)
        if k > 0 and i >= 0: o[0, i:i + k] += x[:k] * g * (1 - max(0, p)); o[1, i:i + k] += x[:k] * g * (1 + min(0, p))
    def bars(bpm, beats):
        b = 60 / bpm; k = 0
        while k * b * beats < d: yield k, k * b * beats, b; k += 1
    if mood == "sneak":     # tiptoe: plucked bass, dry wood, a small crooked tune in D minor
        roots = [38, 38, 34, 33]; tune = [[62, 65, 69, 68], [62, 65, 64, None], [58, 62, 65, 64], [61, 64, 67, None]]
        for k, at, b in bars(100, 4):
            q = roots[k % 4]; [put(pizz(q + a), at + b * i, 0.8, -0.1) for i, a in ((0, 0), (1, 7), (2, 12), (3, 7))]; [put(drum("wood"), at + b * (i + 0.5), 0.14, 0.4) for i in range(4)]
            for i, m in enumerate(tune[k % 4]):
                if m and k % 8 not in (0, 5): put(pizz(m, 0.5), at + b * (i + (0.5 if i % 2 else 0)), 0.34, 0.25)
    elif mood == "comic":   # oom-pah with a marimba
        ch = [(41, [57, 60, 65]), (36, [55, 58, 64]), (43, [58, 62, 67]), (36, [55, 58, 64])]; tune = [72, 69, 65, 69, 70, 67, 64, 67, 74, 70, 67, 70, 72, 70, 67, 64]
        for k, at, b in bars(116, 4):
            q, c = ch[k % 4]; put(pizz(q), at, 0.8); put(pizz(q + 7 if k % 2 == 0 else q - 5), at + 2 * b, 0.7)
            for i in (1, 3): [put(marimba(m), at + b * i, 0.2, -0.25) for m in c]
            if k % 8 < 6: [put(marimba(tune[(k % 4) * 4 + i]), at + b * (i + (0.0 if i != 1 else -0.25)), 0.32, 0.3) for i in range(4)]
            [put(drum("shake"), at + b * (i + 0.5), 0.16, 0.5) for i in range(4)]
    elif mood == "desert":  # an open, empty place: a low drone, a slow crooked guitar in E phrygian, a dry shaker
        x = pad([40, 47], d + 1.0, 330) * 0.8; o[:, :x.shape[1]] += x[:, :n]; L1 = [[40, 47, 52, 53], [40, 47, 55, 52], [41, 48, 53, 57], [40, 47, 52, 50]]; hi = [[64, None, 65, 64], [None, 62, 60, None], [65, None, 67, 65], [64, None, None, 59]]
        for k, at, b in bars(92, 4):
            [put(guitar(m, 1.6, 0.35), at + b * i, 0.55, -0.2) for i, m in enumerate(L1[k % 4])]; [put(guitar(m, 1.4, 0.7), at + b * (i + 0.5), 0.36, 0.3) for i, m in enumerate(hi[k % 4]) if m]; [put(drum("shake"), at + b * (i + 0.5), 0.13, 0.5) for i in range(4)]
    elif mood == "western":  # the old cowboy: boom-chick guitar, hooves on wood, a grin of a tune in G
        ch = [(43, [59, 62, 67]), (48, [60, 64, 67]), (43, [59, 62, 67]), (38, [57, 62, 66])]; tune = [[67, 71, 74, 71], [72, 76, 74, 72], [71, 74, 71, 67], [69, 66, 62, 66]]
        for k, at, b in bars(112, 4):
            q, c = ch[k % 4]; put(guitar(q, 0.8, 0.3), at, 0.75); put(guitar(q + 7 if q < 48 else q - 5, 0.8, 0.3), at + 2 * b, 0.65); [put(guitar(m, 0.3, 0.8), at + b * i + 0.008 * j, 0.24, -0.3) for i in (1, 3) for j, m in enumerate(c)]; [put(guitar(m, 0.6, 0.9), at + b * i, 0.33, 0.3) for i, m in enumerate(tune[k % 4])]; [put(drum("wood"), at + b * z, 0.13, 0.45) for z in (0, 0.75, 1, 1.75, 2, 2.75, 3, 3.75)]
    elif mood == "chase":   # driving low strings and drums
        roots = [38, 38, 41, 36]; lick = [0, 0, 12, 0, 0, 10, 0, 7]
        for k, at, b in bars(150, 4):
            q = roots[(k // 2) % 4]; [put(low(q + lick[i], b / 2), at + b * i / 2, 0.75, -0.15 if i % 2 else 0.15) for i in range(8)]; put(drum("taiko"), at, 0.9); put(drum("taiko"), at + b * 2.5, 0.6); put(drum("taiko"), at + b * 3, 0.5); [put(drum("shake"), at + b * i / 2, 0.16, 0.4) for i in range(8)]
            if k % 4 == 0: [put(low(m, b * 1.5), at, 0.35, p) for m, p in ((q + 12, -0.4), (q + 19, 0.4), (q + 24, 0))]
    elif mood == "dread":   # a low cluster that breathes, a slow heart, a thin high line
        x = pad([38, 45, 50, 51], d + 1.0, 420) * 1.5; o[:, :x.shape[1]] += x[:, :n]; y = pad([74, 75], d + 1.0, 1500, 0.4) * (0.5 + 0.5 * np.sin(2 * np.pi * np.arange(int(SR * (d + 1.0))) / SR / 7.0)) ** 2 * 0.16; o[:, :y.shape[1]] += y[:, :n]
        for k, at, b in bars(56, 2): put(drum("taiko"), at, 0.45); put(drum("taiko"), at + 0.28, 0.28)
        for k, at, b in bars(56, 6): put(piano([50, 51, 49, 56][k % 4], 2.2), at + b, 0.3, 0.3)
    elif mood == "triumph":  # the fan wins: galloping low strings, a brass-like tune and snow-bright marimba in D major
        ch = [(38, [62, 66, 69]), (43, [62, 67, 71]), (45, [61, 64, 69]), (38, [62, 66, 69])]; tune = [[74, 74, 78, 81], [83, 81, 79, 78], [76, 76, 79, 81], [78, 76, 74, 74]]
        for k, at, b in bars(150, 4):
            q, c = ch[k % 4]; [put(low(q + (12 if i % 4 == 3 else 0), b / 2), at + b * i / 2, 0.7, -0.15 if i % 2 else 0.15) for i in range(8)]; [put(drum("taiko"), at + b * z, g) for z, g in ((0, 0.9), (1.5, 0.5), (2, 0.7), (3, 0.6))]; [put(drum("shake"), at + b * i / 2, 0.16, 0.4) for i in range(8)]
            [put(marimba(m), at + b * (i + 0.5), 0.2, -0.3) for i in range(4) for m in c]; [(put(low(m, b * 0.95), at + b * i, 0.42, 0.25), put(low(m - 12, b * 0.95), at + b * i, 0.3, -0.25)) for i, m in enumerate(tune[k % 4])]
    elif mood == "warm":    # the herd, the morning: soft keys in D major
        ch = [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]]
        for k, at, b in bars(84, 4):
            c = ch[k % 4]; [put(piano(c[[0, 1, 2, 3, 2, 1, 2, 3][i]] + (12 if i in (3, 7) else 0)), at + b * i / 2, 0.42, (-0.3, 0.3)[i % 2]) for i in range(8)]
        for k in range(int(d / (240 / 84)) + 1):
            a0 = k * 240 / 84; x = pad([m + 12 for m in ch[k % 4]], 240 / 84 + 0.8, 900) * 0.4; i = int(a0 * SR); q = min(x.shape[1], n - i)
            if q > 0: o[:, i:i + q] += x[:, :q]
    t = np.arange(n) / SR; o *= np.clip(t / 0.12, 0, 1) * np.clip((d + 0.7 - t) / 0.9, 0, 1); return o
def score():
    f = os.path.join(R, "out", NAME, "score.npy"); m = np.zeros((2, N + SR * 3)); LV = {"desert": -25, "western": -25, "sneak": -25, "comic": -25, "chase": -22, "dread": -25, "warm": -23, "triumph": -21}
    for q, (l, mood) in enumerate(MOODS):
        a, b = L(l), L(MOODS[q + 1][0]) if q + 1 < len(MOODS) else TOTAL / 30
        if mood == "none": continue
        x = part(mood, b - a, l); x = signal.sosfilt(signal.butter(4, 75, "high", fs=SR, output="sos"), x); x = normalize(x, LV[mood], "integrated") if b - a > 1.2 else x * 0.05; i = int(a * SR); k = min(x.shape[1], m.shape[1] - i); m[:, i:i + k] += x[:, :k]
    return m[:, :N]
from foley import Foley as NoMake   # makes a missing take
def effects(ref):
    fx = np.zeros((2, N + SR)); C = os.path.join(D, "sfx_cache"); os.makedirs(C, exist_ok=True); os.makedirs(os.path.join(R, "out", NAME), exist_ok=True)
    for c in json.load(open(os.path.join(D, "sfx_cues.json"))):
        x, _ = read_audio(SX.render({k: q for k, q in c.items() if not ("loop" in c and k.startswith("fade"))}, C, NoMake), SR); x = np.nan_to_num(np.asarray(x, float))
        if c.get("rate", 1) != 1: x = SN.sfxlib.vary(x, float(c["rate"]))
        if "loop" in c:   # a bed: its take goes round with a one second crossfade
            x = stereo(x); w = int(min(1.0, x.shape[1] / SR / 4) * SR); n = int(c["loop"] * SR); g = np.sqrt(np.linspace(0, 1, w)); z = x.copy()
            while z.shape[1] < n: z = np.concatenate([z[:, :-w], z[:, -w:] * g[::-1] + x[:, :w] * g, x[:, w:]], 1)
            x = z[:, :n].copy(); a, b = min(n // 3, int(c.get("fade_in", 0.3) * SR)), min(n // 3, int(c.get("fade_out", 0.4) * SR)); x[:, :a] *= np.linspace(0, 1, a); x[:, n - b:] *= np.linspace(1, 0, b)
        if "max" in c:
            x = x[..., :samples(c["max"])].copy(); f = min(samples(0.25), x.shape[-1] // 3); x[..., -f:] *= np.linspace(1, 0, f) ** 1.5
        x = normalize(stereo(x), ref + float(c.get("db", -9)), "momentary")
        if np.allclose(x[0], x[1]): x = SN.pan_mono(x[0], float(c.get("pan", 0)))
        SN.place(fx, x, c["f"] / 30)
    return fx[:, :N]
def stems(ref):   # made once, used for both languages (rebuilt when the cues, the clock or this file change)
    import hashlib; P = [os.path.join(D, f) for f in ("sfx_cues.json", "timing.ts", "moods.json")] + [os.path.join(R, "audio/foley.py")]; f = os.path.join(R, "out", NAME, "stems_" + hashlib.sha1(b"".join(open(p, "rb").read() for p in P)).hexdigest()[:8] + ".npy")
    if not os.path.exists(f): np.save(f, np.stack([score().astype("float32"), effects(ref).astype("float32")]))
    return np.load(f)
def ff(*a): return subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-y", *a], capture_output=True, text=True, check=True).stderr
def level(p):   # LUFS, true peak, measured by ffmpeg (streams: nine minutes do not fit in memory four times over)
    e = ff("-i", p, "-af", "ebur128=framelog=quiet:peak=true", "-f", "null", "-"); return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1]), float(re.findall(r"LRA:\s+(-?[\d.]+) LU", e)[-1])
def main():
    import soundfile as sf; vp, out = sys.argv[2:4]; ref = -18.0; g = 10 ** ((ref - level(vp)[0]) / 20); m, s = stems(ref); X = os.path.join(D, "mix.json"); X = json.load(open(X)) if os.path.exists(X) else {}; m = m * 10 ** (X.get("music_db", 0) / 20); s = s * 10 ** (X.get("effects_db", 0) / 20); v, vr = sf.read(vp, dtype="float32", always_2d=True); assert vr == SR, f"voice is {vr} Hz, the mix needs {SR}: ffmpeg -i voice.wav -ar {SR} -ac 1 out.wav"; v = v.mean(1) * g; v = np.pad(v, (0, max(0, N - len(v))))[:N]
    w = 480; e = np.sqrt((v[:N // w * w].reshape(-1, w) ** 2).mean(1)); k = np.clip(e / 0.03, 0, 1); k = np.maximum.reduce([np.roll(k, q) for q in range(-6, 19)]); k = np.convolve(k, np.hanning(17) / np.hanning(17).sum(), "same"); hold = np.interp(np.arange(N), (np.arange(len(k)) + 0.5) * w, k).astype("float32")
    BP = signal.butter(2, [150, 7000], "band", fs=SR, output="sos"); pw = lambda x: np.array([(signal.sosfilt(BP, x[..., a:a + SR // 2]) ** 2).mean() for a in range(0, N - SR // 2, SR // 2)]); m *= 10 ** ((1 - 10 * hold) / 20); s *= 10 ** ((3 - 4 * hold) / 20);   # the owner asked for action sounds: 3 dB over the last film 
    # an effect that comes within 9 dB of the spoken words steps back further (at most 12 dB)
    h = SR // 10; J = N // h; q = lambda x: 10 * np.log10(np.convolve([(signal.sosfilt(BP, x[..., a * h:(a + 1) * h]) ** 2).mean() for a in range(J)], [0.25, 0.5, 0.25], "same") + 1e-9); qv = q(v); qv = np.maximum.reduce([np.roll(qv, z) for z in (-2, -1, 0, 1, 2)]); g = np.clip(qv - q(s) - 9, -12, 0) * np.array([hold[a * h:(a + 1) * h].mean() for a in range(J)]); g = np.minimum(g, (np.roll(g, 1) + np.roll(g, -1)) / 2); s *= np.interp(np.arange(N), (np.arange(J) + 0.5) * h, 10 ** (g / 20)).astype("float32")
    talk = np.array([hold[a:a + SR // 2].mean() for a in range(0, N - SR // 2, SR // 2)]) > 0.6; pv, pm, ps = pw(v)[talk], pw(m)[talk], pw(s)[talk]; pb = pw(m + s); m += s; m += v; tmp = out + ".pre.wav"; os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True); sf.write(tmp, m.T, SR, subtype="FLOAT"); G = -14 - level(tmp)[0]
    for _ in range(4):
        ff("-i", tmp, "-af", f"volume={G:.2f}dB,aresample=192000,alimiter=limit=0.82:attack=3:release=80:level=false,aresample=48000", "-ac", "2", "-c:a", "pcm_s24le", out); I, tp, lra = level(out)
        if abs(I + 14) < 0.15: break
        G += -14 - I
    os.remove(tmp); db = lambda x: 10 * np.log10(x + 1e-12); print(f"{N / SR:.2f} s, {I:.1f} LUFS, true peak {tp:.1f} dBTP, range {lra:.1f} LU, gain {G:+.1f} dB; under the narrator while he speaks: music {db(pv.mean()) - db(pm.mean()):.1f} dB, effects {db(pv.mean()) - db(ps.mean()):.1f} dB")
    T0 = np.where(talk)[0]; close = [(float(T0[i] / 2), round(float(db(pv[i]) - db(pb[T0[i]])), 1)) for i in range(len(T0)) if db(pv[i]) - db(pb[T0[i]]) < 5]; print(f"{len(close)} of {len(T0)} spoken half seconds with the background within 5 dB of the voice:", close[:60])
if __name__ == "__main__": main()
