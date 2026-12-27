"""voice_tags.txt -> the two scripts the owner pastes into Gemini TTS, plus voice_hi.txt (plain, one line per English line). Checks both.
usage: python3 -I audio/voice_script.py <short>   (example of the input: shorts/holey_fence/voice_tags.txt)"""
import re, pathlib, sys
R = pathlib.Path(__file__).resolve().parents[1]; D = R / "shorts" / sys.argv[1]; O = R / "out" / sys.argv[1] / "voice"; O.mkdir(parents=True, exist_ok=True)
TAGS = {"short pause", "long pause", "shout", "chuckle", "laugh", "gasp", "sigh", "exhales"}  # all in Google's list for 3.8
parts = []
for l in (D / "voice_tags.txt").read_text(encoding="utf-8").splitlines():
    if l.startswith("## "): s, e = l[3:].split(" | "); parts.append((s, e, []))
    elif l and l[0] != "#": en, hi = l.split("|"); parts[-1][2].append((en, hi))
plain = lambda t: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", t)).strip()
V = [l.strip() for l in (D / "voice_en.txt").read_text().splitlines() if l.strip()]
A = [q for p in parts for q in p[2]]; bad = []
if len(A) != len(V): bad.append(f"{len(A)} lines, script has {len(V)}")
for i, ((en, hi), v) in enumerate(zip(A, V), 1):
    if plain(en).lower() != v.lower(): bad.append(f"{i} EN differs: {plain(en)} // {v}")
    t1, t2 = re.findall(r"<([^>]+)>", en), re.findall(r"<([^>]+)>", hi)
    if t1 != t2 or set(t1) - TAGS: bad.append(f"{i} tags {t1} {t2}")
    if re.search(r"[A-Za-z0-9]", plain(hi)): bad.append(f"{i} HI has Latin letters or digits")
    if en.count('"') != hi.count('"'): bad.append(f"{i} quotes")
syl_en = lambda t: sum(max(1, len(re.findall(r"[aeiouy]+", re.sub(r"e\b", "", w.lower())))) for w in re.findall(r"[A-Za-z']+", t))
def syl_hi(t):  # independent vowels + consonants without halant, less a silent final a in each word
    n = 0
    for w in re.findall(r"[\u0900-\u0963]+", t):
        k = len(re.findall(r"[\u0905-\u0914]", w)) + len(re.findall(r"[\u0915-\u0939\u0958-\u095f]\u093c?(?!\u094d)", w))
        n += max(1, k - (1 if k > 1 and re.search(r"[\u0915-\u0939\u0958-\u095f]\u093c?$", w) else 0))
    return n
E = H = 0
for i, (en, hi) in enumerate(A, 1):
    a, b = syl_en(plain(en)), syl_hi(plain(hi)); E += a; H += b
    if b > a * 1.45 + 2: print(f"long in Hindi: {i} ({a} -> {b}) {plain(hi)}")
print("syllables EN", E, "HI", H, "ratio", round(H / E, 2))
for lang, k, name in (("english", 0, "ENGLISH"), ("hindi", 1, "HINDI")):
    out, n = [], 1
    for j, (s, e, q) in enumerate(parts, 1):
        out.append(f"{'=' * 70}\n{name}  PART {j} / {len(parts)}   (lines {n}-{n + len(q) - 1})   file ka naam: {lang}_{j:02d}.wav\nEmotion: {e}\n{'=' * 70}\n\nSTYLE (Gemini ke style box mein):\n{s}\n\nSCRIPT:\n" + "\n".join(x[k] for x in q) + "\n")
        n += len(q)
    (O / f"gemini_{lang}.txt").write_text("\n".join(out), encoding="utf-8")
(D / "voice_hi.txt").write_text("\n".join(plain(h) for _, h in A) + "\n", encoding="utf-8")
print([len(p[2]) for p in parts], "words EN per part", [sum(len(plain(e).split()) for e, _ in p[2]) for p in parts])
print("\n".join(bad) or "ALL VOICE SCRIPT CHECKS PASS"); sys.exit(bool(bad))
