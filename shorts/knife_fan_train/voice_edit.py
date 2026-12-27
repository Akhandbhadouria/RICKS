"""The owner's narration -> the film's clock. Matches the heard words with the script letter by letter, cuts out spoken tag words and shortens the pauses (the speech itself is untouched).
usage: .venv/bin/python -I shorts/knife_fan_train/voice_edit.py <en|hi> <heard.json> <take.wav 48k mono> <out.wav> <out.json>   -> out.json: {lines: [[start, end]], words: [...], removed: [...]}"""
import sys, json, re, difflib, unicodedata, pathlib, numpy as np, soundfile as sf
lang, heard, take, out, oj = sys.argv[1:6]; D = pathlib.Path(__file__).parent; script = [l.split() for l in (D / f"voice_{lang}.txt").read_text(encoding="utf-8").splitlines() if l.strip()]
NUM = {"en": {"30": "thirty", "11": "eleven", "70": "seventy", "12": "twelve", "40": "forty", "20": "twenty", "480": "foureighty", "9": "nine", "3": "three", "2": "two", "5": "five", "10": "ten", "8": "eight", "1": "one", "29": "twentynine", "59": "fiftynine", "7": "seven"},
       "hi": {"30": "तीस", "11": "ग्यारह", "70": "सत्तर", "12": "बारह", "40": "चालीस", "20": "बीस", "480": "चारसौअस्सी", "9": "नौ", "3": "तीन", "2": "दो", "5": "पाँच", "10": "दस", "8": "आठ", "1": "एक", "29": "उनतीस", "59": "उनसठ", "7": "सात"}}[lang]
LATIN = {"dinosaur": "डायनासोर", "office": "ऑफिस", "pizza": "पिज़्ज़ा", "order": "ऑर्डर", "delivery": "डिलीवरी", "boy": "बॉय", "no": "नंबर", "number": "नंबर", "scooter": "स्कूटर", "manager": "मैनेजर", "phone": "फ़ोन", "party": "पार्टी", "gate": "गेट", "message": "मैसेज", "building": "बिल्डिंग", "app": "ऐप", "otp": "कोड", "minutes": "मिनट", "salary": "सैलरी", "second": "सेकंड", "customer": "कस्टमर", "t": "टी", "rex": "रेक्स"} if lang == "hi" else {}
def norm(w):
    w = unicodedata.normalize("NFC", w).lower(); w = LATIN.get(re.sub(r"[^a-z]", "", w), w) if lang == "hi" else w; w = re.sub(r"\d+", lambda m: NUM.get(str(int(m.group())), m.group()), w)
    if lang == "hi": w = re.sub("[\u093c\u0901\u0902\u200c\u200d]", "", unicodedata.normalize("NFD", w)); w = w.replace("ी", "ि").replace("ू", "ु")
    return "".join(c for c in w if unicodedata.category(c)[0] in "LM" or c.isdigit())
y, sr = sf.read(take, dtype="float32"); N = len(y) / sr; hop = sr // 100; e = np.sqrt(np.convolve(y * y, np.ones(hop * 2) / (hop * 2), "same"))[::hop]; quiet = e < 10 ** (-43 / 20)
H = json.load(open(heard)); H = [w for i, w in enumerate(H) if len(w["w"]) < 40 and sum(q["w"] == w["w"] for q in H[max(0, i - 3):i + 4]) < 4]; hc, ht = [], []
for w in H:
    t = norm(w["w"]); n = len(t)
    for i, c in enumerate(t): hc.append(c); ht.append((w["a"] + (w["b"] - w["a"]) * i / n, w["a"] + (w["b"] - w["a"]) * (i + 1) / n))
sc, own = [], []; flat = [(li, wi, w) for li, l in enumerate(script) for wi, w in enumerate(l)]
for k, (_, _, w) in enumerate(flat):
    for c in norm(w): sc.append(c); own.append(k)
m = [None] * len(sc)
for b in difflib.SequenceMatcher(None, "".join(sc), "".join(hc), autojunk=False).get_matching_blocks():
    if b.size >= 2:
        for i in range(b.size): m[b.a + i] = b.b + i
T = [None] * len(flat)
for i, k in enumerate(own):
    if m[i] is not None: a, b = ht[m[i]]; T[k] = (min(a, T[k][0]), max(b, T[k][1])) if T[k] else (a, b)
cov = [sum(m[i] is not None for i, k in enumerate(own) if flat[k][0] == li) / max(1, sum(flat[k][0] == li for k in own)) for li in range(len(script))]
# words that were not matched share the time between their neighbours
k = 0
while k < len(T):
    if T[k]: k += 1; continue
    j = k
    while j < len(T) and not T[j]: j += 1
    a = T[k - 1][1] if k else 0.0; b = T[j][0] if j < len(T) else N
    r = [i for i in range(int(a * 100), min(int(b * 100), len(quiet))) if not quiet[i]]   # only where there is voice
    if r: a, b = r[0] / 100, r[-1] / 100 + 0.01
    L = [max(1, len(norm(flat[q][2]))) for q in range(k, j)]; c = np.cumsum([0] + L) / sum(L)
    for q in range(k, j): T[q] = (a + (b - a) * c[q - k], a + (b - a) * c[q - k + 1])
    k = j
for q in range(1, len(T)): T[q] = (max(T[q][0], T[q - 1][0] + 0.01), max(T[q][1], T[q][0] + 0.04, T[q - 1][0] + 0.05))
FORCE = json.load(open(D / "voice_cuts.json")).get("force", {}).get(lang, {}) if (D / "voice_cuts.json").exists() else {}   # lines the recogniser missed, measured by hand: {line: [start, end]} of the take
def onset(t):  # a word that starts in silence starts at the next sound
    i = int(t * 100); lim = i + 90
    while i < min(lim, len(quiet) - 1) and quiet[i]: i += 1
    return i / 100 if i < lim else t
T = [(onset(a), max(b, onset(a) + 0.04)) for a, b in T]
for L_, (a, b) in FORCE.items():
    q = [i for i in range(len(T)) if flat[i][0] == int(L_) - 1]
    for n, i in enumerate(q): T[i] = (a + (b - a) * n / len(q), a + (b - a) * (n + 1) / len(q))
# every pause of the take
P, i = [], 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]: j += 1
        P.append([i / 100, j / 100]); i = j
    else: i += 1
# a line begins where the voice comes back after the pause next to its first word (the recogniser is up to half a second off)
for li in range(1, len(script)):
    if str(li + 1) in FORCE: continue
    q = next(i for i in range(len(T)) if flat[i][0] == li); t = T[q][0]; c = [p for p in P if p[1] - p[0] >= 0.15 and t - 0.5 <= p[1] <= t + 1.4 and p[0] <= t + 0.2 and p[1] > T[q - 1][0] + 0.1]
    if not c: continue
    p0, p1 = max(c, key=lambda p: (p[1] - p[0]) - 0.5 * abs(p[1] - t)); T[q] = (p1, max(T[q][1], p1 + 0.08)); T[q - 1] = (T[q - 1][0], max(T[q - 1][0] + 0.05, min(T[q - 1][1], p0)))
    for i in range(q + 1, len(T)):
        if T[i][0] >= T[i - 1][0] + 0.05: break
        T[i] = (T[i - 1][0] + 0.08, max(T[i][1], T[i - 1][0] + 0.14))
cut = json.load(open(D / "voice_cuts.json")).get(lang, []) if (D / "voice_cuts.json").exists() else []   # [from, to] in the take: spoken tag words
lead = [min(T[q][0] for q in range(len(T)) if flat[q][0] == li) for li in range(len(script))]; big = {int(x) for x in json.load(open(D / "voice_cuts.json")).get("hold", [])} if (D / "voice_cuts.json").exists() else set()
drop = [tuple(c) for c in cut]
for a, b in P:
    if any(c[0] < b and c[1] > a for c in cut): continue
    d = b - a; li = next((q + 1 for q, s in enumerate(lead) if abs(s - b) < 0.2), None)   # the line that starts after this pause
    keep = d if d <= 0.3 else 0.3 + (d - 0.3) * (1.0 if li in big else 0.35 if li else 0.25)
    if a <= 0.01: keep = min(d, 0.1)
    if b >= N - 0.02: keep = min(d, 0.6)
    if d - keep > 0.03: drop.append((a + keep * 0.55, b - keep * 0.45))
drop.sort(); keepers, t = [], 0.0
for a, b in drop:
    if a > t: keepers.append((t, a))
    t = max(t, b)
if t < N: keepers.append((t, N))
f = int(0.006 * sr); parts = []
for a, b in keepers:
    s = y[int(a * sr):int(b * sr)].copy(); n = min(f, len(s) // 2)
    if n: s[:n] *= np.linspace(0, 1, n); s[-n:] *= np.linspace(1, 0, n)
    parts.append(s)
z = np.concatenate(parts); sf.write(out, z, sr, subtype="FLOAT")
def new(t):
    o = 0.0
    for a, b in keepers:
        if t < a: return o
        if t <= b: return o + t - a
        o += b - a
    return o
W = [{"w": w, "a": round(new(a), 3), "b": round(max(new(b), new(a) + 0.03), 3), "line": li + 1} for (li, _, w), (a, b) in zip(flat, T)]
lines = [[min(w["a"] for w in W if w["line"] == i + 1), max(w["b"] for w in W if w["line"] == i + 1)] for i in range(len(script))]
json.dump({"words": W, "lines": lines, "raw": [[min(T[q][0] for q in range(len(T)) if flat[q][0] == i), max(T[q][1] for q in range(len(T)) if flat[q][0] == i)] for i in range(len(script))]}, open(oj, "w"), ensure_ascii=False)
print(f"{lang}: {N:.1f} s -> {len(z) / sr:.1f} s, speech kept; matched {sum(cov) / len(cov):.0%}"); print("weak lines:", [(i + 1, round(c, 2), [round(x, 1) for x in (T[[q for q in range(len(T)) if flat[q][0] == i][0]][0], T[[q for q in range(len(T)) if flat[q][0] == i][-1]][1])]) for i, c in enumerate(cov) if c < 0.75])
ex = [(round(w["a"], 2), w["w"]) for n, w in enumerate(H) if norm(w["w"]) and not any(b.b <= p < b.b + b.size and b.size >= 2 for b in [] for p in [0])]
S = set(q for q in m if q is not None); p = 0; un = []
for w in H:
    n = len(norm(w["w"])); 
    if n and sum(q in S for q in range(p, p + n)) / n < 0.34: un.append((round(w["a"], 1), w["w"]))
    p += n
print("heard, not in the script:", un)
