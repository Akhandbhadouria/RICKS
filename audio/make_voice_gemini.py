#!/usr/bin/env python3
"""Narration with a Gemini voice, one sentence per line of voice_<lang>.txt -> take_<lang>.wav (24 kHz).
The default English narrator of the channel is Enzo (en-us-enzo: a deep West Coast storyteller).
Then, as for any take:  audio/voice_prep.py take_en.wav --out public/<name>/voice_en.wav --text voice_en.txt  (clean voice + words_en.json)

usage: python3 -I audio/make_voice_gemini.py shorts/<short> [--lang en] [--voice en-us-enzo] [--style "..."] [--one-take]
--one-take: the whole script in ONE request (free tier: 10 a day) and one continuous read, like the reference channel
(pauses ~0.3 s between sentences); voice_prep.py then finds every word with Whisper. Use it by default.
"""
import argparse, io, os, sys, wave, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemini_tts import tts, DEFAULT_MODEL

ap = argparse.ArgumentParser()
ap.add_argument("short"); ap.add_argument("--lang", default="en"); ap.add_argument("--voice", default="en-us-enzo")
ap.add_argument("--style", default="a dry, confident storyteller narrating a short documentary; brisk but clear, a beat before each punchline")
ap.add_argument("--model", default=DEFAULT_MODEL); ap.add_argument("--one-take", action="store_true")
a = ap.parse_args()
lines = [l.strip() for l in open(os.path.join(a.short, f"voice_{a.lang}.txt"), encoding="utf-8").read().splitlines() if l.strip()]
cache = os.path.join(a.short, f"takes_{a.lang}", a.voice); os.makedirs(cache, exist_ok=True)
pcm = b""
if a.one_take:
    text = "\n".join(lines)
    p = os.path.join(cache, f"onetake_{hashlib.sha1(f'{a.model}|{a.style}|{text}'.encode()).hexdigest()[:10]}.wav")
    if not os.path.isfile(p):
        data = tts(text, a.voice, a.style, a.model); open(p, "wb").write(data)   # (no empty file left behind if the request fails)
    with wave.open(p) as w:
        pcm = w.readframes(w.getnframes())
    lines = []
for i, l in enumerate(lines):
    p = os.path.join(cache, f"{i:02d}_{hashlib.sha1(f'{a.model}|{a.style}|{l}'.encode()).hexdigest()[:10]}.wav")
    if not os.path.isfile(p):
        open(p, "wb").write(tts(l, a.voice, a.style, a.model))
    with wave.open(p) as w:
        pcm += w.readframes(w.getnframes())
    # a short breath between sentences, a longer one before the final reveal (as make_voice.py)
    pcm += b"\0\0" * int(24000 * (0.45 if i == len(lines) - 2 else 0.16))
    print(f"[{i + 1}/{len(lines)}] {l[:60]}", flush=True)
out = os.path.join(a.short, f"take_{a.lang}.wav")
with wave.open(out, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm)
print("wrote", out, f"{len(pcm) / 48000:.1f}s")
