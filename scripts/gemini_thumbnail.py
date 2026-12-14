#!/usr/bin/env python3
"""Thumbnail with Gemini image generation ("Nano Banana"): a story summary + the main character's image(s) -> a 9:16 picture.

    python3 -I scripts/gemini_thumbnail.py alcatraz [--model gemini-3.1-flash-image] [--n 2]

Reads shorts/<name>/thumbnail.json:
  { "summary": "...", "brief": "...", "text": "NO WAY OUT", "refs": ["out/thumb/prisoner_ref.png", ...], "aspect": "9:16" }
Writes out/thumb/<name>_thumb_<k>.png and the exact prompt next to them. Key: ~/.config/cartoon-shorts-kit/gemini_api_key.
"""
import argparse, base64, json, os, sys, urllib.request, urllib.error, mimetypes

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from gemini_tts import key  # same key file

API = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"


def prompt_of(t):
    return f"""Make a YouTube Shorts thumbnail (vertical {t.get('aspect', '9:16')}) for an animated explainer.

STORY: {t['summary']}

PICTURE: {t['brief']}

CHARACTER: use EXACTLY the character in the reference image(s): same head shape, face style, eyes, outline, body, striped
clothes and colours. Do not redesign him, do not make him realistic. Match the look of the scene reference (painted 3D
cartoon world, soft light, bold ink outlines).

TEXT: put only these words on the image, large, bold, white with a thick black outline, easy to read on a phone:
"{t['text']}". No other text, no logos, no watermark, no YouTube interface.

Big simple shapes, strong contrast, one clear focal point, the face large enough to read at thumbnail size."""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("short"); ap.add_argument("--model", default="gemini-3.1-flash-image"); ap.add_argument("--n", type=int, default=1)
    a = ap.parse_args()
    t = json.load(open(os.path.join(ROOT, "shorts", a.short, "thumbnail.json"), encoding="utf-8"))
    parts = []
    for r in t["refs"]:
        p = os.path.join(ROOT, r)
        parts.append({"inline_data": {"mime_type": mimetypes.guess_type(p)[0] or "image/png", "data": base64.b64encode(open(p, "rb").read()).decode()}})
    prompt = prompt_of(t)
    parts.append({"text": prompt})
    body = {"contents": [{"role": "user", "parts": parts}],
            "generationConfig": {"responseModalities": ["IMAGE", "TEXT"], "imageConfig": {"aspectRatio": t.get("aspect", "9:16")}}}
    out_dir = os.path.join(ROOT, "out", a.short, "thumb"); os.makedirs(out_dir, exist_ok=True)
    open(os.path.join(out_dir, f"{a.short}_prompt.txt"), "w", encoding="utf-8").write(prompt)
    for k in range(a.n):
        req = urllib.request.Request(API.format(model=a.model), data=json.dumps(body).encode(), method="POST",
                                     headers={"x-goog-api-key": key(), "Content-Type": "application/json"})
        try:
            d = json.load(urllib.request.urlopen(req, timeout=300))
        except urllib.error.HTTPError as e:
            sys.exit(f"HTTP {e.code}: {e.read().decode(errors='replace')[:400]}")
        imgs = [p["inlineData"] for c in d.get("candidates", []) for p in c.get("content", {}).get("parts", []) if "inlineData" in p]
        if not imgs:
            sys.exit("no image returned: " + json.dumps(d)[:400])
        ext = ".png" if "png" in imgs[0].get("mimeType", "") else ".jpg"
        out = os.path.join(out_dir, f"{a.short}_thumb_{k + 1}{ext}")
        open(out, "wb").write(base64.b64decode(imgs[0]["data"]))
        print("wrote", out)


if __name__ == "__main__":
    main()
