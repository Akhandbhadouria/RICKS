"""Contact sheet of rendered frames: .venv/bin/python shorts/nine_reindeer/sheet.py <frames dir> <out.jpg> <columns> f1 f2 ...   (plain; story_sheet.py makes the numbered approval sheets)"""
import sys; from PIL import Image, ImageDraw
d, out, c, *F = sys.argv[1:]; c = int(c); I = [Image.open(f"{d}/f{int(f):04d}.jpg") for f in F]; w, h = I[0].size; S = Image.new("RGB", (c * w, -(-len(I) // c) * h))
for i, im in enumerate(I): ImageDraw.Draw(im).text((6, 6), F[i], fill="yellow", font_size=26); S.paste(im, (i % c * w, i // c * h))
S.save(out, quality=86)
