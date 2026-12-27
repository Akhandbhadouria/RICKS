"""Numbered approval sheets: .venv/bin/python shorts/dino_delivery/story_sheet.py <frames dir> <out dir>   (sheet_frames.json comes from npx tsx shorts/dino_delivery/sheet_frames.ts)"""
import sys, json, textwrap; from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1:3]; J = json.load(open("shorts/dino_delivery/sheet_frames.json")); C, R, W, H, T = 4, 5, 600, 338, 104
F = lambda s, b=False: ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial%s.ttf" % (" Bold" if b else ""), s); n = C * R; pages = -(-len(J) // n)
for p in range(pages):
    L = J[p * n:(p + 1) * n]; S = Image.new("RGB", (C * (W + 16) + 16, 70 + -(-len(L) // C) * (H + T)), "#F6F2E8"); g = ImageDraw.Draw(S); g.text((18, 18), f"11 Pizza Boys Entered This Dinosaur Park   ·   frames {L[0]['n']}-{L[-1]['n']} of {len(J)}   ·   sheet {p + 1}/{pages}   (times are estimates until the voice is made)", font=F(28, True), fill="#172632")
    for i, q in enumerate(L):
        x, y = 16 + i % C * (W + 16), 70 + i // C * (H + T); S.paste(Image.open(f"{d}/f{q['f']:05d}.jpg").convert("RGB").resize((W, H), Image.LANCZOS), (x, y)); g.rounded_rectangle([x + 8, y + 8, x + 82, y + 52], 9, fill="#172632"); g.text((x + 45, y + 30), str(q["n"]), font=F(30, True), fill="white", anchor="mm")
        s = q["f"] / 30; g.text((x, y + H + 6), f"{int(s // 60)}:{s % 60:04.1f}  ·  line {q['line']}", font=F(19, True), fill="#b03a32"); g.multiline_text((x, y + H + 30), "\n".join(textwrap.wrap(q["t"], 62)[:3]), font=F(19), fill="#172632", spacing=4)
    S.save(f"{out}/frames_{p + 1:02d}.jpg", quality=86)
print(pages, "sheets,", len(J), "frames")
