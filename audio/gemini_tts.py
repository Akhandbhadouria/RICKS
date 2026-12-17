#!/usr/bin/env python3
"""Gemini TTS: text -> 24 kHz mono 16-bit WAV, through the official Gemini API (Interactions endpoint).

    python3 -I audio/gemini_tts.py --voice en-us-enzo --text "Hello." --out out/x.wav [--style "calm storyteller"] [--model gemini-3.8-flash-tts]

The API key is read from $GEMINI_API_KEY or ~/.config/cartoon-shorts-kit/gemini_api_key (never from the project).
The language is detected from the text (Devanagari -> Hindi). Library voices: GET /v1beta/voices (ids like hi-in-storyteller-1).
"""
import argparse, base64, json, os, sys, time, urllib.request, urllib.error, io, wave

API = "https://generativelanguage.googleapis.com/v1beta/interactions"
DEFAULT_MODEL = "gemini-3.8-flash-tts"


class QuotaExhausted(RuntimeError):
    """the key's daily request limit is used up (free tier: 10 TTS requests a day per model)"""


def key():
    k = os.environ.get("GEMINI_API_KEY")
    if not k:
        p = os.path.expanduser("~/.config/cartoon-shorts-kit/gemini_api_key")
        if not os.path.isfile(p):
            sys.exit("no Gemini key: set GEMINI_API_KEY or save it to ~/.config/cartoon-shorts-kit/gemini_api_key")
        k = open(p).read().strip()
    return k


def find_audio(o):
    """the base64 audio anywhere in the response (steps[].content[].data, or output_audio.data)"""
    if isinstance(o, dict):
        if isinstance(o.get("data"), str) and len(o["data"]) > 1000 and ("audio" in str(o.get("mime_type", o.get("mimeType", "audio"))) or o.get("type") == "audio"):
            return o["data"], o.get("mime_type") or o.get("mimeType") or ""
        for v in o.values():
            r = find_audio(v)
            if r: return r
    elif isinstance(o, list):
        for v in o:
            r = find_audio(v)
            if r: return r
    return None


def tts(text, voice, style=None, model=DEFAULT_MODEL, tries=6):
    content = {"type": "text", "text": text}
    if style:
        content["annotations"] = [{"type": "speech_metadata", "style": style}]
    body = {"model": model, "input": [{"type": "user_input", "content": [content]}],
            "response_format": {"type": "audio"}, "generation_config": {"speech_config": [{"voice": voice}]}}
    req = urllib.request.Request(API, data=json.dumps(body).encode(), method="POST",
                                 headers={"x-goog-api-key": key(), "Content-Type": "application/json"})
    for i in range(tries):
        try:
            d = json.load(urllib.request.urlopen(req, timeout=180))
            r = find_audio(d)
            if not r:
                raise RuntimeError("no audio in response: " + json.dumps(d)[:300])
            raw, mime = r
            b = base64.b64decode(raw)
            if len(b) < 4000:   # an empty or near-empty answer (seen 3x on 2026-12-17 on long one-take requests): ask again
                if i < tries - 1: time.sleep(5); continue
                raise RuntimeError(f"empty audio from the API ({len(b)} bytes) after {tries} tries")
            if b[:4] != b"RIFF":  # headerless L16 -> wrap
                buf = io.BytesIO()
                with wave.open(buf, "wb") as w:
                    w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(b)
                b = buf.getvalue()
            return b
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:300]
            if e.code == 429 and "per day" in msg:
                raise QuotaExhausted(f"daily quota used up: {msg}")
            if e.code in (429, 500, 502, 503, 504) and i < tries - 1:
                time.sleep(min(60, 4 * 2 ** i)); continue
            raise RuntimeError(f"HTTP {e.code}: {msg}")
        except (urllib.error.URLError, TimeoutError):
            if i < tries - 1:
                time.sleep(5 * (i + 1)); continue
            raise


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", required=True); ap.add_argument("--text"); ap.add_argument("--text-file")
    ap.add_argument("--style"); ap.add_argument("--model", default=DEFAULT_MODEL); ap.add_argument("--out", required=True)
    a = ap.parse_args()
    text = a.text if a.text else open(a.text_file, encoding="utf-8").read().strip()
    open(a.out, "wb").write(tts(text, a.voice, a.style, a.model))
    print(a.out)


if __name__ == "__main__":
    main()
