"""Sound effects made with earshot (https://github.com/Leonxlnx/earshot, offline, no models needed for this), timed to the frame.

A short's cue sheet says WHAT happens WHEN (frames computed by the animation code itself, so sound and picture share the
same numbers); this renders every cue with earshot, caches the takes, shapes them (length, fades, speed) and hands them to
the kit's mixer (audio/sound.py), which places each on its frame and levels it against the voice.

    python audio/sfx_earshot.py --cues shorts/x/sfx_cues.json --voice shorts/x/voice.wav --out out/x_mix.wav [--fps 30]

Run it with the Python that has earshot installed (e.g. .venv312/bin/python; install: pip install -e path/to/earshot).

Cue keys (one object per effect):
  f | t      when: frame at --fps, or seconds (the sound's start; earshot designs put their hit within ~10 ms)
  sound      an earshot design id ("hit/wood", "step/gravel", "waves/rocks"...: `earshot sounds --search WORDS` lists them)
  want       or words, if no id fits ("a heavy iron gate slams") — earshot picks the nearest design; prefer ids
  dur        seconds wanted (ambience beds, footstep runs, whooshes matched to a camera move's length)
  events     for actions done several times in a row (footsteps, knocks, clinks): how many
  seed       which take (default 0); axes: bright hard ring size space width energy motion (0..1, override the words)
  pitch      semitones (earshot's own); rate: <1 lower and longer, >1 higher and shorter (the mixer's resample)
  fade_in, fade_out   seconds (beds and long sounds); max: cut after this many seconds (10 ms fade)
  db         loudness against the voice in LU (default -9; about -16 for steps and details, -26 for ambience beds)
  pan        -1 left .. 1 right (follow where the thing is on screen)
  note       free text for the reader (ignored)
"""
import argparse
import hashlib
import json
import os
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from loudness import SR, read_audio, write_wav  # noqa: E402

MAKE_KEYS = ("sound", "want", "dur", "events", "seed", "pitch", "bright", "hard", "ring", "size", "space", "width", "energy", "motion")


def take_key(c):
    k = {x: c[x] for x in MAKE_KEYS if x in c}
    return hashlib.sha1(json.dumps(k, sort_keys=True).encode()).hexdigest()[:14], k


def render(c, cache, api):
    """the earshot take for cue c (cached by what earshot is asked for), then the shaping (fades) on a copy"""
    h, k = take_key(c)
    raw = os.path.join(cache, f"{h}.wav")
    if not os.path.exists(raw):
        args = dict(k)
        want = args.pop("want", None)
        r = api.make(want, out=raw, **args)
        print(f"  made {os.path.basename(raw)}: {r['summary']}")
        if want and not k.get("sound"):
            print(f"    (words → {r['sound']}; pin it with \"sound\": \"{r['sound']}\")")
    fi, fo = float(c.get("fade_in", 0)), float(c.get("fade_out", 0))
    if not (fi or fo):
        return raw
    out = os.path.join(cache, f"{h}_f{fi:g}_{fo:g}.wav")
    if not os.path.exists(out):
        x, _ = read_audio(raw, SR)
        x = np.atleast_2d(x).astype(float)
        n = x.shape[-1]
        a, b = min(n, int(fi * SR)), min(n, int(fo * SR))
        if a:
            x[..., :a] *= np.linspace(0, 1, a) ** 2
        if b:
            x[..., n - b:] *= np.linspace(1, 0, b) ** 2
        write_wav(out, x if x.shape[0] > 1 else np.vstack([x[0], x[0]]))
    return out


def vox_cues(path, base):
    """emotion vocals: each clip (public/<file>) cut to its cue's `max` with a 120 ms fade (the mixer's own cut is a 10 ms click),
    written to vox_cut/ next to the cue sheet; returns resolved cues for the mixer"""
    import numpy as np, wave
    kit = os.path.dirname(HERE)
    out = os.path.join(base, "vox_cut")
    os.makedirs(out, exist_ok=True)
    for old in os.listdir(out):
        os.remove(os.path.join(out, old))
    res = []
    with open(path, encoding="utf-8") as fh:
        vox = json.load(fh)
    for i, c in enumerate(vox):
        with wave.open(os.path.join(kit, "public", c["file"])) as w:
            sr, ch = w.getframerate(), w.getnchannels()
            x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32).reshape(-1, ch).mean(axis=1) / 32767
        n = min(len(x), int(c["max"] * sr)); y = x[:n].copy(); f = min(n // 3, int(0.12 * sr))
        if n < len(x) and f > 0:
            y[-f:] *= np.linspace(1, 0, f) ** 1.5
        fn = os.path.join(out, f"{i:03d}_{os.path.basename(c['file'])}")
        with wave.open(fn, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((y * 32767).astype(np.int16).tobytes())
        res.append({"f": c["f"], "db": c["db"], "pan": c["pan"], "file": os.path.relpath(fn, base)})
    print(f"{len(res)} emotion vocals from {os.path.relpath(path)}")
    return res


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--cues", required=True, help="cue sheet (JSON list, keys above)")
    ap.add_argument("--voice", required=True, help="the narration")
    ap.add_argument("--out", required=True, help="the final mix (48 kHz stereo WAV)")
    ap.add_argument("--fps", type=float, default=30.0)
    ap.add_argument("--cache", help="where takes are kept (default: sfx_cache next to the cue sheet)")
    ap.add_argument("--music", help="optional music bed, passed to the mixer")
    ap.add_argument("--vox", help="emotion vocal cues (scripts/emotion_cues.ts → shorts/x/vox_cues.json), mixed in with the effects")
    ap.add_argument("--target", type=float, default=-14.0, help="mix loudness (LUFS)")
    a = ap.parse_args()

    from earshot import api  # imported late: the --help works without earshot

    with open(a.cues, encoding="utf-8") as fh:
        cues = json.load(fh)
    base = os.path.dirname(os.path.abspath(a.cues))
    cache = a.cache or os.path.join(base, "sfx_cache")
    os.makedirs(cache, exist_ok=True)
    resolved = []
    for c in cues:
        if "sound" not in c and "want" not in c:
            raise SystemExit(f"cue needs 'sound' or 'want': {c}")
        r = {k: c[k] for k in ("f", "t", "db", "pan", "rate", "max") if k in c}
        r["file"] = os.path.relpath(render(c, cache, api), base)
        resolved.append(r)
    if a.vox:
        resolved += vox_cues(a.vox, base)
    mixed = os.path.join(base, "sfx_resolved.json")
    with open(mixed, "w", encoding="utf-8") as fh:
        json.dump(resolved, fh, indent=1)
    cmd = [sys.executable, os.path.join(HERE, "sound.py"), "--voice", a.voice, "--cues", mixed, "--out", a.out, "--fps", str(a.fps), "--target", str(a.target)]
    if a.music:
        cmd += ["--music", a.music]
    print(f"{len(cues)} cues → {os.path.relpath(mixed)}; mixing")
    subprocess.run(cmd, check=True)


if __name__ == "__main__":
    main()
