#!/usr/bin/env python3
"""Score a short's script against the measured story format (references/storytelling.md) BEFORE any voice or animation.

    python3 -I checkers/script_check.py shorts/<name>

Reads shorts/<name>/voice_en.txt (one sentence per line) and shorts/<name>/story.json (the beat sheet: which line does
what, the four retention techniques, the facts with their sources, what each beat shows and hides). Prints one line per
check, PASS/FAIL/WARN, and exits 1 on any FAIL. Positions are % of the script's words (the voice runs at a steady pace,
so % of words ≈ % of time; 60 s ≈ 3.7 words/s).
"""
import json, re, sys, os

W_PER_S = 3.7
CATEGORIES = ("engineering and inventions", "vehicles and machines", "survival and problem-solving", "what-if scenarios", "science and unexpected discoveries", "funny experimental stories")


def words(s):
    return re.findall(r"[A-Za-z0-9']+", s)


def filled(v):
    return isinstance(v, str) and bool(v.strip()) and "TODO" not in v


def main():
    if len(sys.argv) != 2: sys.exit(__doc__)
    d = sys.argv[1].rstrip("/")
    lines = [l.strip() for l in open(os.path.join(d, "voice_en.txt"), encoding="utf-8").read().splitlines() if l.strip()]
    sp = os.path.join(d, "story.json")
    st = json.load(open(sp, encoding="utf-8")) if os.path.isfile(sp) else None
    wc = [len(words(l)) for l in lines]; total = sum(wc)
    start = [sum(wc[:i]) for i in range(len(lines))]  # word index where line i (0-based) starts
    pct = lambda ln: 100.0 * start[ln - 1] / total  # 1-based line -> % of words where it starts
    end_pct = lambda ln: 100.0 * (start[ln - 1] + wc[ln - 1]) / total
    sec = lambda n_words: n_words / W_PER_S
    res = []
    def check(name, ok, detail, level="FAIL"):
        res.append(("PASS" if ok else level, name, detail))

    # ---------- the measured format (Rick's Clips, 6 Shorts, Dec 2026: 204-245 words, 206-239 wpm, 12-18 sentences) ----------
    check("words", 150 <= total <= 245, f"{total} (150-245; the channel's best Short has 162)")
    check("sentences", 12 <= len(lines) <= 24, f"{len(lines)} (target 14-21)")
    check("longest sentence", max(wc) <= 31, f"{max(wc)} words (≤ 31)")
    # sentences inside a line count too ("It works. But…" keeps one line, i.e. one timing slot, and two sentences)
    sents = [s for l in lines for s in re.split(r"(?<=[.!?])\s+", l) if words(s)]
    short = sum(1 for s in sents if len(words(s)) <= 8)
    check("short sentences", short >= len(sents) // 5, f"{short} of {len(sents)} sentences have ≤ 8 words (≥ 1 in 5)", "WARN")
    hook = lines[0]
    check("hook length", wc[0] <= 18, f"{wc[0]} words (≤ 18, best ≤ 15: ends by ~4 s)")
    hook_shape = bool(re.match(r"^(If (you|every|a)\b|(You|He|She|They|One \w+|A \w+|An \w+|This \w+)\b)", hook))
    check("hook shape", hook_shape, '"If you X, Y", "You …" or "He/She/They + verb + object + contradiction"')
    check("hook has no question/date/name", "?" not in hook and not re.search(r"\b1[5-9]\d\d\b|\b20\d\d\b", hook), hook[:70])
    ys = [i + 1 for i, l in enumerate(lines) if re.match(r"^(You see|Well),", l)]
    # the channel's own numbers (references/storytelling.md §0): in both hits the trouble is there by line 2; the weak ones explain there
    check('line 2 does not explain', len(lines) > 1 and not re.match(r"^(You see|See|Well|Now you|Because|This is|Here)\b", lines[1]),
          f"line 2 is trouble, never an explanation: {lines[1][:60] if len(lines) > 1 else 'missing'}")
    check('"You see," / "Well," opens the answer', any(pct(i) >= 45 for i in ys), "a second one opens the mechanism (≥ 45 %)", "WARN")
    conn = sum(1 for l in lines if re.match(r"^(So|But|Then|And|Yet|Still|Now|Soon)\b", l))
    check("connectors", 4 <= conn <= 11, f"{conn} lines start with So/But/Then/And/Yet/Still/Now/Soon (4-9; the 'So… But…' chain)")
    qs = [i + 1 for i, l in enumerate(lines) if l.endswith("?") and len(words(l)) <= 9]
    check("viewer's question aloud", len(qs) >= 1, f"lines {qs} (a 2-9 word question, e.g. 'But why?')")
    years = re.findall(r"\b1[5-9]\d\d\b|\b20[0-4]\d\b", " ".join(lines))
    check("no dates", not years, f"{years}", "WARN")
    morals = re.findall(r"\b(lesson|moral|remember|always remember|subscribe|like and|follow for)\b", lines[-1], re.I)
    check("ending: image, no moral/CTA", not morals and 5 <= wc[-1] <= 24, f"last line {wc[-1]} words: {lines[-1][:70]}")

    if not st:
        check("story.json", False, "missing: write the beat sheet (shorts/_template/story.json) before checking the techniques")
    else:
        L = lambda k: st.get(k) or {}
        # ---------- the opening and the idea (references/storytelling.md §0) ----------
        ft = L("first_trouble"); ln = ft.get("line"); wd = (words(ft.get("word") or "") or [""])[0].lower()
        if ln in range(1, len(lines) + 1) and wd in [w.lower() for w in words(lines[ln - 1])]:
            at = sec(start[ln - 1] + [w.lower() for w in words(lines[ln - 1])].index(wd))
            lim = 5.0 if st.get("standard") else 7.0   # the owner, 2026-12-28: hook + twist inside five seconds (story.json "standard"); scripts from before keep 7
            check("FIRST TROUBLE", ln <= 2 and at <= lim and filled(ft.get("what")), f"'{ft.get('what')}' on \"{ft['word']}\", line {ln}, ~{at:.1f} s (line 1-2, by {lim:.0f} s)")
        else:
            check("FIRST TROUBLE", False, "story.json first_trouble needs line, word (spoken in that line) and what")
        check("THREAT IN THE FIRST SECOND", filled(st.get("first_second")), f"first_second: {st.get('first_second') or 'missing'} (what the viewer sees of the danger before 1 s)")
        idea = L("idea")
        check("IDEA: personal", filled(idea.get("personal")), f"{idea.get('personal') or 'missing'} (something from the viewer's own life: bed, home, car, train, job)")
        check("IDEA: specific", filled(idea.get("specific")), f"{idea.get('specific') or 'missing'} (the exact threat: size, number, place)")
        # ---------- the owner's story standard of 2026-12-28 (references/storytelling.md §0A) ----------
        if st.get("standard"):
            check("CATEGORY", st.get("category") in CATEGORIES, f"{st.get('category') or 'missing'} (one of: {', '.join(CATEGORIES)}; ask the owner when the request names none)")
            mt = L("middle_twist"); m_at = mt.get("line")
            ok = m_at in range(1, len(lines) + 1) and 25 <= pct(m_at) <= 75 and filled(mt.get("what")) and filled(mt.get("why_logical"))
            check("MIDDLE TWIST", ok, f"'{mt.get('what')}', line {m_at}{f' ({pct(m_at):.0f} %)' if m_at in range(1, len(lines) + 1) else ''}: 25-75 %, with why it is logical")
            fr = L("final_reveal")
            check("FINAL REVEAL", fr.get("line") in range(1, len(lines) + 1) and pct(fr["line"]) >= 80 and filled(fr.get("answers")), f"line {fr.get('line')}: answers '{fr.get('answers')}' (≥ 80 %, says which promise of the hook it keeps)")
            va = [v for v in st.get("visual_actions") or [] if filled(v)]
            check("VISUAL ACTIONS", len(va) >= 5, f"{len(va)} things a machine, vehicle, object or nature does on screen (≥ 5; talking and standing do not count)")
            ev = L("evaluation"); need = ("curiosity", "pacing", "visual", "originality", "logic", "retention")
            low = [k for k in need if not isinstance(ev.get(k), (int, float)) or ev[k] < 3]
            check("SELF-EVALUATION", not low, f"{ev} (1-5 each, none under 3{'; rework: ' + ', '.join(low) if low else ''})")
        # ---------- the four retention techniques ----------
        s = L("stakes")
        ok = all(s.get(k) for k in ("hero", "at_risk", "urgency")) and s.get("line") and pct(s["line"]) <= 20
        check("STAKES", bool(ok), f"hero='{s.get('hero')}', at risk='{s.get('at_risk')}', urgency='{s.get('urgency')}', line {s.get('line')} (≤ 20 %)")
        b = L("big_question")
        if b.get("asked") and b.get("answered"):
            gap = pct(b["answered"]) - pct(b["asked"])
            check("BIG QUESTION", pct(b["asked"]) <= 12 and pct(b["answered"]) >= 55,
                  f"'{b.get('question')}' raised line {b['asked']} ({pct(b['asked']):.0f} %), answered line {b['answered']} ({pct(b['answered']):.0f} %); held {gap:.0f} % of the video")
        else:
            check("BIG QUESTION", False, "needs question, asked (line), answered (line)")
        h = L("head_fake")
        if h.get("setup") and h.get("turn"):
            check("HEAD FAKE", 20 <= pct(h["turn"]) <= 80 and h["turn"] > h["setup"] and bool(h.get("expected")) and bool(h.get("actual")),
                  f"expect '{h.get('expected')}' (line {h['setup']}) → actually '{h.get('actual')}' (line {h['turn']}, {pct(h['turn']):.0f} %)")
        else:
            check("HEAD FAKE", False, "needs expected, setup (line), actual, turn (line)")
        rh = st.get("rehooks") or []
        marks = sorted({1} | {x["line"] for x in rh if x.get("line")} | {b.get("asked") or 1, b.get("answered") or 1, h.get("turn") or 1} | set(st.get("turns") or []))
        gaps = [(marks[i], marks[i + 1], start[marks[i + 1] - 1] - start[marks[i] - 1]) for i in range(len(marks) - 1)]
        mech = st.get("mechanism") or {}
        inside = lambda a, z: mech.get("lines") and mech["lines"][0] <= a and z <= mech["lines"][1] + 1
        worst = max([(g, a, z) for a, z, g in gaps if not inside(a, z)] or [(0, 0, 0)])
        check("RE-HOOKS", len(rh) >= 2 and sec(worst[0]) <= 10.5,
              f"{len(rh)} re-hooks at lines {[x.get('line') for x in rh]}; longest stretch without a turn {sec(worst[0]):.1f} s (lines {worst[1]}→{worst[2]}, ≤ 9.4 s)")
        # ---------- the rest of the skeleton ----------
        if mech.get("lines"):
            a, z = mech["lines"]; mw = sum(wc[a - 1:z])
            check("mechanism block", 30 <= mw <= 75 and 50 <= pct(a) <= 80, f"lines {a}-{z}: {mw} words, starts {pct(a):.0f} % (41-67 words at 58-75 %)")
        else:
            check("mechanism block", False, "story.json mechanism.lines [first, last] missing")
        m = st.get("mocker") or {}
        check("mocker / doubter line", bool(m.get("line")) and pct(m["line"]) <= 55, f"line {m.get('line')}: '{m.get('says', '')}' (a witness laughs or doubts, ≤ 40-55 %)")
        dl = st.get("dialogue_lines") or []
        check("character lines", len(dl) <= 4 and all(len(words(lines[i - 1])) <= 12 for i in dl) and all(pct(i) <= 75 for i in dl),
              f"{len(dl)} lines {dl} (0-4, ≤ 10 words, none after 72 %)")
        pp = st.get("plant_payoff") or []
        check("plant and payoff", len(pp) >= 1, f"{pp}")
        fa = st.get("facts") or []
        bad = [f.get("claim", "?")[:40] for f in fa if len(f.get("sources") or []) < 2]
        check("facts checked (2 sources each)", len(fa) >= 1 and not bad, f"{len(fa)} claims; under-sourced: {bad}")
        bt = st.get("beats") or []
        vis = [x for x in bt if x.get("show") and x.get("camera")]
        check("visual beat sheet", len(bt) >= 8 and len(vis) == len(bt), f"{len(bt)} beats, {len(vis)} with show + camera (10-14 beats, each 4-6 s)")
        hid = [x for x in bt if x.get("hide")]
        check("answer hidden until the reveal", len(hid) >= 1, f"{len(hid)} beats say what must NOT be shown yet", "WARN")
        if st.get("title"):
            t = st["title"]
            check("title", 20 <= len(t) <= 48 and "#" not in t, f"'{t}' ({len(t)} chars, no hashtag; 'Why X Y' / 'How X Y' / 'The X That Y')", "WARN")

    for lvl, name, det in res:
        print(f"{lvl:4s}  {name:34s} {det}")
    fails = [r for r in res if r[0] == "FAIL"]
    print(f"\n{len(lines)} lines, {total} words ≈ {sec(total):.0f} s · " + ("SCRIPT PASSES" if not fails else f"{len(fails)} FAIL"))
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
