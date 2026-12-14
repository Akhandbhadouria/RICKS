#!/usr/bin/env python3
"""Render one sample line in every Gemini voice for a language, plus a page to listen and choose.

    python3 -I audio/voice_samples.py --lang hi --text-file shorts/alcatraz/voice_hi.txt --lines 4 --out out/_voices/hindi_voices

Voices: every library voice whose language_code starts with --lang, plus the 30 multilingual prebuilt voices.
Writes <out>/<voice>.wav, <out>/voices.json and <out>/index.html (players, filters by gender / accent).
"""
import argparse, json, os, sys, html
from concurrent.futures import ThreadPoolExecutor, as_completed
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gemini_tts import tts, QuotaExhausted

HERE = os.path.dirname(os.path.abspath(__file__))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lang", required=True); ap.add_argument("--text-file", required=True)
    ap.add_argument("--lines", type=int, default=4); ap.add_argument("--out", required=True)
    ap.add_argument("--style", default="a calm, dry storyteller narrating a short documentary; clear and natural")
    ap.add_argument("--jobs", type=int, default=2)
    ap.add_argument("--page-only", action="store_true", help="only rebuild index.html from the samples already rendered")
    a = ap.parse_args()
    voices = json.load(open(os.path.join(HERE, "gemini_voices.json")))
    pick = [v for v in voices if (v.get("language_code") or "").lower().startswith(a.lang.lower())]
    pick += [dict(v, multilingual=True) for v in voices if v["id"] == v["id"].lower() and "-" not in v["id"]]
    text = " ".join(open(a.text_file, encoding="utf-8").read().strip().splitlines()[: a.lines])
    os.makedirs(a.out, exist_ok=True)
    todo = [] if a.page_only else [v for v in pick if not os.path.isfile(os.path.join(a.out, v["id"] + ".wav"))]
    print(f"{len(pick)} voices, {len(todo)} to render", flush=True)
    fails = []
    def one(v):
        b = tts(text, v["id"], a.style)
        open(os.path.join(a.out, v["id"] + ".wav"), "wb").write(b)
        return v["id"]
    with ThreadPoolExecutor(a.jobs) as ex:
        fut = {ex.submit(one, v): v for v in todo}
        for i, f in enumerate(as_completed(fut), 1):
            try:
                f.result(); print(f"[{i}/{len(todo)}] {fut[f]['id']}", flush=True)
            except QuotaExhausted as e:
                print("STOP:", str(e)[:200], flush=True)
                for g in fut: g.cancel()
                break
            except Exception as e:
                fails.append(fut[f]["id"]); print(f"[{i}/{len(todo)}] FAIL {fut[f]['id']}: {e}", flush=True)
    ok = [v for v in pick if os.path.isfile(os.path.join(a.out, v["id"] + ".wav"))]
    json.dump(ok, open(os.path.join(a.out, "voices.json"), "w"), indent=1, ensure_ascii=False)
    rows = []
    for v in ok:
        acc = "multilingual" if v.get("multilingual") else (v.get("accent") or v["description"].split("Speaks ")[-1].split(".")[0])
        rows.append(f'<tr data-g="{v.get("gender","")}" data-a="{html.escape(acc)}"><td><b>{html.escape(v["id"])}</b><br><small>{html.escape(v.get("display_name",""))}</small></td>'
                    f'<td>{v.get("gender","")} · {v.get("pitch","")}</td><td>{html.escape(acc)}</td><td><small>{html.escape(v.get("persona",""))}<br>{html.escape(v["description"][:160])}</small></td>'
                    f'<td><audio controls preload="none" src="{v["id"]}.wav"></audio></td></tr>')
    page = f"""<!DOCTYPE html><meta charset="utf-8"><title>Voice samples ({a.lang})</title>
<style>body{{font:14px system-ui;margin:20px}}td{{padding:6px 10px;border-bottom:1px solid #ddd;vertical-align:middle}}select{{margin-right:10px}}</style>
<h2>{len(ok)} voices · sample: {html.escape(text)}</h2>
<p>Gender <select id=g><option value="">all</option><option>male</option><option>female</option><option>neutral</option></select>
Accent <select id=a><option value="">all</option>{''.join(f'<option>{html.escape(x)}</option>' for x in sorted({r.split('data-a="')[1].split('"')[0] for r in rows}))}</select></p>
<table>{''.join(rows)}</table>
<script>const f=()=>document.querySelectorAll('tr').forEach(r=>r.style.display=((!g.value||r.dataset.g==g.value)&&(!a.value||r.dataset.a==a.value))?'':'none');g.onchange=a.onchange=f;
document.addEventListener('play',e=>document.querySelectorAll('audio').forEach(x=>x!==e.target&&x.pause()),true)</script>"""
    open(os.path.join(a.out, "index.html"), "w", encoding="utf-8").write(page)
    print(f"done: {len(ok)} samples, {len(fails)} failed {fails}; page {a.out}/index.html")


if __name__ == "__main__":
    main()
