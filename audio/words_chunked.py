"""Word times for a voice in chunks (2026-12-17, daadi_achaar): on a long Hindi / Hinglish voice with its pauses cut, faster-whisper
can drop whole stretches (it heard 158 of 241 words); cut at the quietest points into ~15 s chunks, each transcribed alone, it hears them all.
  .venv312/bin/python -I audio/words_chunked.py <voice.wav> <words_out.json> [--lang hi] [--chunk 15]"""
import json, argparse
from faster_whisper import WhisperModel
import soundfile as sf, numpy as np, scipy.signal as ss
ap = argparse.ArgumentParser(); ap.add_argument("voice"); ap.add_argument("out"); ap.add_argument("--lang", default="hi"); ap.add_argument("--chunk", type=float, default=15); A = ap.parse_args()
x, sr = sf.read(A.voice); x = x.mean(1) if x.ndim > 1 else x
x16 = ss.resample_poly(x, 16000, sr).astype(np.float32); N = len(x16) / 16000
def quiet_near(t):   # the quietest 50 ms within ±1.5 s of t
    best, bt = 9, t
    for c in np.arange(t - 1.5, t + 1.5, 0.02):
        a = int(c * 16000); e = np.sqrt((x16[a:a + 800] ** 2).mean())
        if e < best: best, bt = e, c
    return bt
K = max(1, round(N / A.chunk)); cuts = [0] + [quiet_near(N * k / K) for k in range(1, K)] + [N]
m = WhisperModel("medium", device="cpu", compute_type="int8"); W = []
for a, b in zip(cuts, cuts[1:]):
    segs, _ = m.transcribe(x16[int(a * 16000): int(b * 16000)], language=A.lang, word_timestamps=True, vad_filter=False, condition_on_previous_text=False)
    ws = [{"w": w.word.strip(), "a": round(a + w.start, 3), "b": round(a + w.end, 3)} for s in segs for w in s.words]; W += ws; print(f"{a:.1f}-{b:.1f}: {len(ws)} words")
json.dump(W, open(A.out, "w"), ensure_ascii=False, indent=0); print(len(W), "words")
