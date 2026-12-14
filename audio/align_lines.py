#!/usr/bin/env python3
"""Find where each script line starts and ends inside one long take (any language), with faster-whisper word times.

    .venv312/bin/python -I audio/align_lines.py take.wav script.txt out.json [--lang hi]

The transcript and the script are matched character by character (difflib, spaces and punctuation removed), so a
mis-heard word does not move a boundary; each line break is then snapped to the quietest point between the two words.
out.json: [[start_s, end_s], ...] one pair per script line.
"""
import argparse, difflib, json, re, unicodedata
import numpy as np, soundfile as sf
from faster_whisper import WhisperModel


def norm(s):
    s = unicodedata.normalize("NFC", s)
    s = s.replace("़", "")  # nukta: ड़ / ड, क़ / क are often swapped
    return re.sub(r"[\W_]+", "", s, flags=re.UNICODE).lower()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("take"); ap.add_argument("script"); ap.add_argument("out")
    ap.add_argument("--lang", default="hi"); ap.add_argument("--model", default="small")
    a = ap.parse_args()
    lines = [l.strip() for l in open(a.script, encoding="utf-8").read().splitlines() if l.strip()]
    y, sr = sf.read(a.take, dtype="float32")
    if y.ndim > 1: y = y.mean(1)
    m = WhisperModel(a.model, device="cpu", compute_type="int8")
    segs, _ = m.transcribe(a.take, language=a.lang, word_timestamps=True, initial_prompt=" ".join(lines)[:600])
    words = [w for s in segs for w in s.words]
    # transcript chars with the time of the word they belong to
    tchars, tw = [], []
    for k, w in enumerate(words):
        for c in norm(w.word):
            tchars.append(c); tw.append(k)
    script = "".join(norm(l) for l in lines)
    starts = np.cumsum([0] + [len(norm(l)) for l in lines])  # line k starts at script char starts[k]
    sm = difflib.SequenceMatcher(None, script, "".join(tchars), autojunk=False)
    smap = {}
    for blk in sm.get_matching_blocks():
        for d in range(blk.size): smap[blk.a + d] = blk.b + d
    def tchar_of(i):  # nearest matched transcript char for script char i
        for d in range(0, 40):
            for j in (i + d, i - d):
                if j in smap: return smap[j], j - i
        return None, None
    win = int(0.02 * sr); env = np.sqrt(np.convolve(y * y, np.ones(win) / win, "same"))
    bounds = [0.0]
    for k in range(1, len(lines)):
        tc, off = tchar_of(int(starts[k]))
        if tc is None:
            bounds.append(bounds[-1]); continue
        wk = tw[min(tc, len(tw) - 1)]
        t1 = words[wk].start if off <= 0 else words[wk].end  # boundary falls just before this word
        t0 = words[wk - 1].end if wk > 0 else 0.0
        lo, hi = int(min(t0, t1) * sr) - int(0.15 * sr), int(max(t0, t1) * sr) + int(0.15 * sr)
        lo, hi = max(lo, int(bounds[-1] * sr) + 1), min(max(hi, lo + 2), len(y) - 1)
        q = lo + int(np.argmin(env[lo:hi])) if hi > lo else lo
        bounds.append(q / sr)
    bounds.append(len(y) / sr)
    out = [[bounds[i], bounds[i + 1]] for i in range(len(lines))]
    json.dump(out, open(a.out, "w"))
    for i, (s0, s1) in enumerate(out):
        print(f"{i + 1:2d} {s0:6.2f}-{s1:6.2f}  {lines[i][:40]}")


if __name__ == "__main__":
    main()
