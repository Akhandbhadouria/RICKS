"""The takes of flat_tires' cue sheet: fills shorts/flat_tires/sfx_cache before audio/film_mix.py runs.
"sea/<name>": pieces of a real beach, sounds/beach_cc0.wav (freesound.org 177700 by kyles, CC0, found with Openverse). "own/<name>": audio/foley.py. Everything else: earshot.
usage: .venv312/bin/python -I shorts/flat_tires/takes.py"""
import sys, os, json, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(D)); sys.path.insert(0, os.path.join(R, "audio"))
import sfx_earshot as SX; from foley import Foley; from loudness import SR, read_audio, write_wav
from earshot import api
SEA = {"bed": (80, 20, None), "lick": (12, 3.4, 0.5), "crash": (263.5, 4.6, 0.55), "wash": (127, 3.6, 0.5), "roll": (87.5, 5, 0.6)}   # start, seconds, where the loudest moment must sit
class Make:
    @staticmethod
    def make(want, out, sound, **k):
        if sound.startswith("own/"): return Foley.make(want, out, sound, **k)
        if not sound.startswith("sea/"): return api.make(want, out=out, sound=sound, **k)
        x, _ = read_audio(os.path.join(D, "sounds", "beach_cc0.wav"), SR); x = np.atleast_2d(x); a, d, pk = SEA[sound[4:]]
        if pk is not None: w = x[0, int(a * SR):int((a + d) * SR)]; e = np.convolve(w ** 2, np.ones(4800) / 4800, "same"); a += int(e.argmax()) / SR - pk
        y = x[:, int(a * SR):int((a + d) * SR)].astype(float).copy(); n = int(0.12 * SR); m = int(min(1.2, d / 3) * SR)
        if pk is not None: y[:, :n] *= np.linspace(0, 1, n) ** 2; y[:, -m:] *= np.linspace(1, 0, m) ** 1.5
        y = y / np.abs(y).max() * 0.7; write_wav(out, y if y.shape[0] > 1 else np.vstack([y[0], y[0]])); return {"summary": "beach " + sound}
if __name__ == "__main__":
    C = os.path.join(D, "sfx_cache"); os.makedirs(C, exist_ok=True)
    for c in json.load(open(os.path.join(D, "sfx_cues.json"))): SX.render({k: v for k, v in c.items() if k not in ("fade_in", "fade_out")}, C, Make)
    print("DONE", len(os.listdir(C)), "takes")
