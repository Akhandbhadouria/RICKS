"""Narration with the free offline Kokoro voice (Apache-2.0), one sentence per line of voice_en.txt.
Writes take_en.wav (raw take, 24 kHz). Then run audio/voice_prep.py on it for the clean voice + word times.
usage: .venv312/bin/python -I audio/make_voice.py shorts/<short> models [voice] [speed]
"""
import sys, pathlib
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

short, models = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
voice = sys.argv[3] if len(sys.argv) > 3 else "am_michael"
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.12
k = Kokoro(str(models / "kokoro-v1.0.onnx"), str(models / "voices-v1.0.bin"))
lines = [l.strip() for l in (short / "voice_en.txt").read_text().splitlines() if l.strip()]
out, sr = [], 24000
for i, l in enumerate(lines):
    y, sr = k.create(l, voice=voice, speed=speed, lang="en-us")
    out.append(np.asarray(y, dtype=np.float32))
    # short breath between sentences, a longer one before the final reveal
    out.append(np.zeros(int(sr * (0.45 if i == len(lines) - 2 else 0.16)), dtype=np.float32))
sf.write(short / "take_en.wav", np.concatenate(out), sr)
print("wrote", short / "take_en.wav", f"{sum(len(a) for a in out) / sr:.1f}s")
