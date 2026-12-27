"""Word times for a script whose TTS text is a word-for-word transliteration (2026-12-17, zombie_dhaba: Hinglish captions in Roman
letters, the voice read from Devanagari). Whisper's words (words_<tts>.json) are aligned to the TTS script by spelling similarity
(DP, like an edit distance), unmatched script words get times shared out between their matched neighbours, and each TTS word's time
goes to the caption word in the same place (the two scripts must have the same words per line).
  python3 -I audio/align_translit.py shorts/<name> --tts voice_hx.txt --heard words_hx.json  → shorts/<name>/words_en.json"""
import json, sys, argparse, difflib, re, pathlib
ap = argparse.ArgumentParser(); ap.add_argument("short"); ap.add_argument("--tts", required=True); ap.add_argument("--heard", required=True); ap.add_argument("--caption", default="voice_en.txt")
a = ap.parse_args(); d = pathlib.Path(a.short)
cap = [l.split() for l in (d / a.caption).read_text(encoding="utf-8").splitlines() if l.strip()]
tts = [l.split() for l in (d / a.tts).read_text(encoding="utf-8").splitlines() if l.strip()]
assert len(cap) == len(tts) and all(len(x) == len(y) for x, y in zip(cap, tts)), "caption and TTS scripts must match word for word"
S = [w for l in tts for w in l]; C = [w for l in cap for w in l]
H = json.loads((d / a.heard).read_text(encoding="utf-8"))
norm = lambda w: re.sub(r"[^\w]", "", w.replace("़", ""))
sim = lambda x, y: difflib.SequenceMatcher(None, norm(x), norm(y)).ratio()
n, m, GAP = len(S), len(H), 0.75
D = [[0.0] * (m + 1) for _ in range(n + 1)]; B = [[None] * (m + 1) for _ in range(n + 1)]
for i in range(1, n + 1): D[i][0] = i * GAP; B[i][0] = "u"
for j in range(1, m + 1): D[0][j] = j * GAP; B[0][j] = "l"
for i in range(1, n + 1):
    for j in range(1, m + 1):
        c = [(D[i - 1][j - 1] + (1 - sim(S[i - 1], H[j - 1]["w"])) * 1.4, "d"), (D[i - 1][j] + GAP, "u"), (D[i][j - 1] + GAP, "l")]
        D[i][j], B[i][j] = min(c)
T = [None] * n; i, j = n, m
while i > 0 and j > 0:
    if B[i][j] == "d": T[i - 1] = (H[j - 1]["a"], H[j - 1]["b"]); i -= 1; j -= 1
    elif B[i][j] == "u": i -= 1
    else: j -= 1
matched = sum(t is not None for t in T); T0 = list(T)
# fill gaps: share the time between the matched neighbours
k = 0
while k < n:
    if T[k] is not None: k += 1; continue
    e = k
    while e < n and T[e] is None: e += 1
    lo = T[k - 1][1] if k > 0 else 0.0; hi = T[e][0] if e < n else H[-1]["b"]
    step = max(0.05, (hi - lo) / (e - k))
    for q in range(k, e): T[q] = (lo + (q - k) * step, lo + (q - k + 1) * step)
    k = e
out = [{"w": C[q], "a": round(T[q][0], 3), "b": round(T[q][1], 3)} for q in range(n)]
(d / "words_en.json").write_text(json.dumps(out, ensure_ascii=False, indent=0), encoding="utf-8")
lines_n = [len(l) for l in tts]; q0 = 0; weak = []
for li, ln in enumerate(lines_n):
    m_ = sum(T0[q] is not None for q in range(q0, q0 + ln)); q0 += ln
    if m_ < ln * 0.7: weak.append(f"line {li + 1}: {m_}/{ln}")
print("lines with few heard words (times shared out):", ", ".join(weak) or "none")
print(f"{matched}/{n} script words matched to heard words ({m} heard); wrote {d / 'words_en.json'}")
