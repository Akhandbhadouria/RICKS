#!/usr/bin/env python3
"""Dub a finished short into another language with a Gemini voice, on the SAME animation timing, with the same effects.

    .venv/bin/python -I audio/dub.py alcatraz --lang hi --voice hi-in-storyteller-1
        [--style "..."] [--model gemini-3.8-flash-tts] [--video out/alcatraz/alcatraz_continuous.mp4] [--tmax 1.3]

Needs shorts/<name>/voice_<lang>.txt with ONE LINE PER LINE OF voice_en.txt (the translation of that sentence).
The whole script is spoken in ONE request (free tier: 10 a day) and cut at its pauses (--per-line: a request per line); each line trimmed, and placed where the English sentence starts (SENT in timing.ts),
sped up (≤ --tmax) only if it would run into the next sentence. Lines that still do not fit are listed: shorten them.
Then the effects are mixed under it exactly as for English (audio/sfx_earshot.py, cached takes).

Writes
  public/<name>/voice_<lang>.wav        the dubbed narration on the video's timeline (48 kHz mono)
  out/<name>/<name>_mix_<lang>.wav              narration + effects: upload this as the dub in YouTube Studio
  out/<name>/<name>_dual.mp4                    the video with every mixed language as its own audio track (English default)
Line takes are cached in shorts/<name>/dub_<lang>/<voice>/ (same text + voice + style → no new API call).
"""
import argparse, hashlib, json, os, re, subprocess, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemini_tts import tts, DEFAULT_MODEL

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
LANG_ISO3 = {"en": "eng", "hi": "hin", "es": "spa", "fr": "fra", "de": "deu", "pt": "por", "ja": "jpn", "ko": "kor", "ar": "ara", "ru": "rus", "it": "ita", "id": "ind", "bn": "ben", "ta": "tam", "te": "tel", "mr": "mar", "ur": "urd"}


def ff(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)


def load48(path, tempo=1.0):
    """any wav -> float mono 48 kHz, optional atempo"""
    tmp = path + f".t{tempo:.3f}.wav"
    chain = [f"aresample={SR}"] + ([f"atempo={tempo:.4f}"] if abs(tempo - 1) > 1e-3 else [])
    ff("-i", path, "-ac", "1", "-af", ",".join(chain), "-c:a", "pcm_f32le", tmp)
    y, _ = sf.read(tmp, dtype="float32"); os.remove(tmp)
    return y


def trim(y, db=-42.0, pad=0.03):
    """cut leading/trailing silence (keep pad seconds)"""
    thr = 10 ** (db / 20) * max(1e-6, np.max(np.abs(y)))
    win = int(0.01 * SR); env = np.convolve(np.abs(y), np.ones(win) / win, "same")
    idx = np.where(env > thr * 0.5)[0]
    if not len(idx): return y
    a, b = max(0, idx[0] - int(pad * SR)), min(len(y), idx[-1] + int(pad * SR))
    return y[a:b]


def quiet_gaps(y, t0=0, t1=None):
    """(length, middle) of each pause > 80 ms in y[t0:t1] (samples)"""
    t1 = len(y) if t1 is None else t1
    win = int(0.02 * SR)
    env = np.sqrt(np.convolve(y * y, np.ones(win) / win, "same"))
    quiet = env < 10 ** (-38 / 20) * np.max(env)
    gaps, k = [], t0
    while k < t1:
        if quiet[k]:
            j = k
            while j < t1 and quiet[j]: j += 1
            if k > t0 and j < t1 and j - k > 0.08 * SR: gaps.append((j - k, (k + j) // 2))
            k = j
        else:
            k += 1
    return gaps


def split_dp(y, texts, t0, t1):
    """cut y[t0:t1] into len(texts) pieces at pauses, lengths following the text lengths, long pauses preferred"""
    L = len(texts)
    if L == 1: return [t0, t1]
    G = sorted(quiet_gaps(y, t0, t1), key=lambda g: g[1]); n = len(G)
    if n < L - 1:  # not enough pauses: proportional cut
        c = np.cumsum([0] + [len(t) for t in texts]) / sum(len(t) for t in texts)
        return [int(t0 + x * (t1 - t0)) for x in c]
    chars = np.array([len(t) for t in texts], dtype=float)
    pos = np.array([t0] + [m for _, m in G] + [t1], dtype=float)
    glen = np.array([0] + [g / SR for g, _ in G] + [0])
    exp = chars / chars.sum() * (t1 - t0)
    INF = 1e18
    best = np.full((L, n + 2), INF); back = np.zeros((L, n + 2), dtype=int); best[0][0] = 0
    piece = lambda i0, i1, k: ((pos[i1] - pos[i0] - exp[k]) / exp[k]) ** 2
    for k in range(1, L):
        for j in range(1, n + 1):
            for i in range(0, j):
                if best[k - 1][i] >= INF: continue
                c = best[k - 1][i] + piece(i, j, k - 1) - 1.5 * min(glen[j], 1.2)
                if c < best[k][j]: best[k][j], back[k][j] = c, i
    fin, jb = INF, 1
    for j in range(1, n + 1):
        if best[L - 1][j] < INF:
            c = best[L - 1][j] + piece(j, n + 1, L - 1)
            if c < fin: fin, jb = c, j
    idx, j = [], jb
    for k in range(L - 1, 0, -1):
        idx.append(j); j = back[k][j]
    return [t0] + [int(pos[j]) for j in reversed(idx)] + [t1]


def repair(bounds, lines, y):
    """keep Whisper's breaks where both neighbouring lines have a plausible length for their text; re-cut the rest
    between the good ones with split_dp. bounds: samples, len(lines)+1."""
    L = len(lines)
    chars = np.array([len(l) for l in lines], dtype=float)
    rate = (bounds[-1] - bounds[0]) / chars.sum()
    ok_span = [0.5 <= (bounds[k + 1] - bounds[k]) / (chars[k] * rate) <= 1.9 for k in range(L)]
    good = [0] + [k for k in range(1, L) if ok_span[k - 1] and ok_span[k]] + [L]
    out = list(bounds); fixed = []
    for A, B in zip(good, good[1:]):
        if B - A > 1:
            out[A:B + 1] = split_dp(y, lines[A:B], int(bounds[A]), int(bounds[B])); fixed.append(f"{A + 1}-{B}")
    if fixed: print("one take: re-cut lines", ", ".join(fixed), "(Whisper breaks there were implausible)")
    return out


def one_take(lines, a, cache):
    """the whole script in ONE request (lines separated by <long pause>), cut back into lines at the longest pauses.
    Returns per-line wav paths, or None if the take does not split cleanly into len(lines) parts."""
    h = hashlib.sha1(f"{a.model}|{a.voice}|{a.style}|" .encode() + "\n".join(lines).encode()).hexdigest()[:10]
    take = os.path.join(cache, f"take_{h}.wav")
    if not os.path.isfile(take):
        data = tts(" <long pause> ".join(lines), a.voice, a.style, a.model); open(take, "wb").write(data)   # (no empty file left behind if the request fails)
    y = load48(take)
    # first choice: Whisper word times matched to the script (audio/align_lines.py, needs .venv312 with faster-whisper)
    al = take[:-4] + "_lines.json"
    txt = take[:-4] + "_script.txt"
    open(txt, "w", encoding="utf-8").write("\n".join(lines))
    py312 = os.path.join(ROOT, ".venv312", "bin", "python")
    if not os.path.isfile(al):
        subprocess.run([py312, "-I", os.path.join(ROOT, "audio", "align_lines.py"), take, txt, al, "--lang", {"eng": "en", "hin": "hi", "hx": "hi", "hd": "hi"}.get(a.lang, a.lang)],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if os.path.isfile(al):
        spans = json.load(open(al))
        if len(spans) == len(lines):
            bounds = repair([int(sp[0] * SR) for sp in spans] + [int(spans[-1][1] * SR)], lines, y)
            spans = [(bounds[i] / SR, bounds[i + 1] / SR) for i in range(len(lines))]
            paths = []
            for i, (s0, s1) in enumerate(spans):
                p = os.path.join(cache, f"take_{h}_{i:02d}.wav")
                sf.write(p, y[int(s0 * SR):int(s1 * SR)], SR, subtype="FLOAT"); paths.append(p)
            print(f"one take: 1 request, {len(lines)} lines aligned by Whisper, take {len(y) / SR:.1f}s")
            return paths
    print("one take: Whisper alignment unavailable; splitting by pauses and text length (check by ear)")
    win = int(0.02 * SR)
    env = np.sqrt(np.convolve(y * y, np.ones(win) / win, "same"))
    quiet = env < 10 ** (-38 / 20) * np.max(env)
    gaps, k = [], 0  # (length, mid) of every quiet run
    while k < len(quiet):
        if quiet[k]:
            j = k
            while j < len(quiet) and quiet[j]: j += 1
            if k > 0 and j < len(quiet) and j - k > 0.08 * SR: gaps.append((j - k, (k + j) // 2))
            k = j
        else:
            k += 1
    need = len(lines) - 1
    if len(gaps) < need:
        print(f"one take: only {len(gaps)} pauses for {need} line breaks; falling back to one request per line")
        return None
    # choose the need breaks by dynamic programming: each piece's length should follow its text length,
    # and long pauses (the <long pause> between lines) are preferred over the short ones after commas
    G = sorted(gaps, key=lambda g: g[1]); n, L = len(G), len(lines)
    chars = np.array([len(l) for l in lines], dtype=float)
    pos = np.array([0] + [m for _, m in G] + [len(y)], dtype=float)
    glen = np.array([0] + [g / SR for g, _ in G] + [0])
    exp = chars / chars.sum() * len(y)
    INF = 1e18
    # best[k][j]: lines 0..k-1 done, last break at candidate j (0 = start)
    best = np.full((L, n + 2), INF); back = np.zeros((L, n + 2), dtype=int); best[0][0] = 0
    def piece(i0, i1, k):
        d = pos[i1] - pos[i0]
        return ((d - exp[k]) / exp[k]) ** 2
    for k in range(1, L):
        for j in range(1, n + 1):
            for i in range(0, j):
                if best[k - 1][i] >= INF: continue
                c = best[k - 1][i] + piece(i, j, k - 1) - 1.5 * min(glen[j], 1.2)
                if c < best[k][j]: best[k][j], back[k][j] = c, i
    fin, jb = INF, 0
    for j in range(1, n + 1):
        if best[L - 1][j] < INF:
            c = best[L - 1][j] + piece(j, n + 1, L - 1)
            if c < fin: fin, jb = c, j
    idx, j = [], jb
    for k in range(L - 1, 0, -1):
        idx.append(j); j = back[k][j]
    bounds = [0] + [int(pos[j]) for j in reversed(idx)] + [len(y)]
    durs = np.array([(bounds[i + 1] - bounds[i]) / SR for i in range(L)])
    ratio = durs / (exp / SR)
    print(f"one take: piece/text ratio {ratio.min():.2f}..{ratio.max():.2f}" + ("  (check by ear)" if ratio.max() > 2.2 or ratio.min() < 0.45 else ""))
    paths = []
    for i in range(len(lines)):
        p = os.path.join(cache, f"take_{h}_{i:02d}.wav")
        sf.write(p, y[bounds[i]:bounds[i + 1]], SR, subtype="FLOAT"); paths.append(p)
    print(f"one take: 1 request, {len(lines)} lines, take {len(y) / SR:.1f}s")
    return paths


def sent_frames(short):
    t = open(os.path.join(ROOT, "shorts", short, "timing.ts"), encoding="utf-8").read()
    m = re.search(r"export const SENT[^=]*=\s*\[([^\]]*)\]", t)
    return [int(x) for x in m.group(1).split(",") if x.strip()]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("short"); ap.add_argument("--lang", required=True); ap.add_argument("--voice", required=True)
    ap.add_argument("--style", default="a brisk, punchy YouTube Shorts narrator: fast pace, short pauses, dry humour, clear diction")
    ap.add_argument("--model", default=DEFAULT_MODEL); ap.add_argument("--video"); ap.add_argument("--fps", type=float, default=30.0)
    ap.add_argument("--tmax", type=float, default=1.3, help="largest speed-up for a line that is too long (default 1.3)")
    ap.add_argument("--gap", type=float, default=0.12, help="silence kept before the next sentence starts (s)")
    ap.add_argument("--lead", default="", help="start some lines early to use the slack an earlier line left, e.g. '5:0.85,6:0.85' (1-based line: seconds); a line's slot ends where the next line starts")
    ap.add_argument("--no-mix", action="store_true")
    ap.add_argument("--per-line", action="store_true", help="one API request per line (default: ONE request for the whole script, split at the pauses)")
    a = ap.parse_args()
    S = os.path.join(ROOT, "shorts", a.short)
    lines = [l.strip() for l in open(os.path.join(S, f"voice_{a.lang}.txt"), encoding="utf-8").read().splitlines() if l.strip()]
    en = [l.strip() for l in open(os.path.join(S, "voice_en.txt"), encoding="utf-8").read().splitlines() if l.strip()]
    sent = sent_frames(a.short)
    if not (len(lines) == len(en) == len(sent)):
        sys.exit(f"line counts differ: voice_{a.lang}.txt {len(lines)}, voice_en.txt {len(en)}, SENT {len(sent)}: one translated line per English line")
    en_voice = os.path.join(ROOT, "public", a.short, "voice_en.wav")
    total = sf.info(en_voice).duration
    cache = os.path.join(S, f"dub_{a.lang}", a.voice); os.makedirs(cache, exist_ok=True)
    track = np.zeros(int(total * SR) + SR, dtype=np.float32)
    report, over = [], []
    lead = {int(k): float(v) for k, v in (x.split(":") for x in a.lead.split(",") if x.strip())}
    raws = None if a.per_line else one_take(lines, a, cache)
    for i, text in enumerate(lines):
        if raws:
            raw = raws[i]
        else:
            h = hashlib.sha1(f"{a.model}|{a.voice}|{a.style}|{text}".encode()).hexdigest()[:10]
            raw = os.path.join(cache, f"{i:02d}_{h}.wav")
            if not os.path.isfile(raw):
                open(raw, "wb").write(tts(text, a.voice, a.style, a.model))
        y = trim(load48(raw))
        start = sent[i] / a.fps - lead.get(i + 1, 0.0)
        end = (sent[i + 1] / a.fps - lead.get(i + 2, 0.0) - a.gap) if i + 1 < len(sent) else total - 0.25
        slot, d = end - start, len(y) / SR
        tempo = 1.0
        if d > slot:
            tempo = min(a.tmax, d / slot)
            y = trim(load48(raw, tempo))
            d = len(y) / SR
        s0 = int(start * SR)
        seg = y[: max(0, len(track) - s0)]
        track[s0 : s0 + len(seg)] += seg
        fit = d <= slot + 0.05
        if not fit: over.append(i + 1)
        report.append(f"{i + 1:2d}  {start:6.2f}s  slot {slot:5.2f}s  spoken {d:5.2f}s  tempo {tempo:4.2f}  {'ok' if fit else 'TOO LONG by %.2fs' % (d - slot)}")
    track = track[: int(total * SR)]
    pk = np.max(np.abs(track));  track = track / pk * 0.89 if pk > 0 else track
    voice_out = os.path.join(ROOT, "public", a.short, f"voice_{a.lang}.wav")
    sf.write(voice_out, track, SR, subtype="FLOAT")
    print("\n".join(report)); print("wrote", voice_out, f"{total:.2f}s")
    if over:
        print(f"lines {over} run into the next sentence: shorten them in voice_{a.lang}.txt and run again (cached lines are not re-spoken)")
    if a.no_mix: return
    OUT = os.path.join(ROOT, "out", a.short); os.makedirs(OUT, exist_ok=True)
    mix = os.path.join(OUT, f"{a.short}_mix_{a.lang}.wav")
    py312 = os.path.join(ROOT, ".venv312", "bin", "python")
    subprocess.run([py312, "-I", os.path.join(ROOT, "audio", "sfx_earshot.py"), "--cues", os.path.join(S, "sfx_cues.json"),
                    "--voice", voice_out, "--out", mix], check=True)
    print("wrote", mix)
    # the dual-audio file: the video's own track (English mix) + every out/<short>/<short>_mix_<lang>.wav
    video = a.video or json.load(open(os.path.join(S, "youtube.json"))).get("file")
    video = os.path.join(ROOT, video)
    mixes = sorted(f for f in os.listdir(OUT) if f.startswith(f"{a.short}_mix_") and f.endswith(".wav") and f != f"{a.short}_mix_en.wav")
    dual = os.path.join(OUT, f"{a.short}_dual.mp4")
    args = ["-i", video] + sum([["-i", os.path.join(OUT, m)] for m in mixes], []) + ["-map", "0:v", "-map", "0:a"]
    meta = ["-metadata:s:a:0", "language=eng", "-metadata:s:a:0", "title=English", "-disposition:a:0", "default"]
    for k, m in enumerate(mixes, 1):
        lg = m[len(a.short) + 5 : -4]
        args += ["-map", f"{k}:a"]
        meta += [f"-metadata:s:a:{k}", f"language={LANG_ISO3.get(lg, lg)}", f"-metadata:s:a:{k}", f"title={lg}", f"-disposition:a:{k}", "0"]
    ff(*args, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", *meta, "-shortest", "-movflags", "+faststart", dual)
    print("wrote", dual, f"({len(mixes) + 1} audio tracks)")


if __name__ == "__main__":
    main()
