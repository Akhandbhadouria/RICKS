"""Numbered approval sheets of a short: .venv/bin/python scripts/story_sheet.py <short> <frames dir> <out dir>   Frames and words come from shorts/<short>/sheet_frames.json (npx tsx shorts/<short>/sheet_frames.ts prints the frame numbers for scripts/frames.mjs)."""
import sys, json, textwrap; from PIL import Image, ImageDraw, ImageFont
short, d, out = sys.argv[1:4]; J = json.load(open(f"shorts/{short}/sheet_frames.json")); TITLE = json.load(open(f"shorts/{short}/youtube.json")).get("title") or short; C, R, W, H, T = 5, 2, 480, 853, 150
F = lambda s, b=False: ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial%s.ttf" % (" Bold" if b else ""), s); n = C * R; pages = -(-len(J) // n)
for p in range(pages):
    L = J[p * n:(p + 1) * n]; S = Image.new("RGB", (C * (W + 16) + 16, 70 + -(-len(L) // C) * (H + T)), "#F6F2E8"); g = ImageDraw.Draw(S); g.text((18, 16), f"{TITLE}   ·   frames {L[0]['n']}-{L[-1]['n']} of {len(J)}   ·   sheet {p + 1}/{pages}   (times follow the English voice)", font=F(26, True), fill="#172632")
    for i, q in enumerate(L):
        x, y = 16 + i % C * (W + 16), 70 + i // C * (H + T); S.paste(Image.open(f"{d}/f{q['f']:04d}.jpg").convert("RGB").resize((W, H), Image.LANCZOS), (x, y)); g.rounded_rectangle([x + 10, y + 10, x + 74, y + 60], 10, fill="#172632"); g.text((x + 42, y + 35), str(q["n"]), font=F(32, True), fill="white", anchor="mm")
        g.text((x, y + H + 8), f"{q['f'] / 30:.1f}s  ·  line {q['s'] + 1}", font=F(20, True), fill="#b03a32"); g.multiline_text((x, y + H + 34), "\n".join(textwrap.wrap(q["t"], 46)[:4]), font=F(20), fill="#172632", spacing=5)
    S.save(f"{out}/frames_{p + 1}.jpg", quality=88)
print(pages, "sheets,", len(J), "frames")
