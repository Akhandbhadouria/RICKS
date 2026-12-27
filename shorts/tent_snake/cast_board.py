"""One labelled picture of the complete cast: .venv/bin/python shorts/tent_snake/cast_board.py  (after scripts/cast_sheet.mjs and meet.mjs)"""
from PIL import Image, ImageDraw, ImageFont
O = "out/tent_snake/"; A, B = Image.open(O + "cast_0.jpg"), Image.open(O + "cast_1.jpg"); M = [Image.open(O + f"meet_{i}.jpg") for i in range(5)]; F = lambda s: ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", s)
W, S = 1920, Image.new("RGB", (1920, 2560), "#20242e"); d = ImageDraw.Draw(S)
S.paste(A.crop((0, 300, 1920, 760)), (0, 60)); S.paste(B.crop((0, 130, 1920, 500)), (0, 530)); S.paste(B.crop((0, 680, 1920, 1050)), (0, 910))
for x, t in ((20, "1. HERO (aap)"), (980, "2. BOODHA COWBOY (padosi)")): d.text((x, 14), t, font=F(32), fill="white")
w = 374; h = round(w * 1920 / 1080)
for i, (m, t) in enumerate(zip(M, ("Sab ek saath, asli registan", "3. MAA: sidewinder, 1 m", "Maa ka chehra", "4. BACHCHE: maa ke paas", "Bachcha paas se"))):
    k = m.resize((round(m.width * h / m.height), h), Image.LANCZOS); c = (k.width - w) // 2; S.paste(k.crop((c, 0, c + w, h)), (i * (w + 12), 1360)); d.text((i * (w + 12) + 6, 1306), t, font=F(24), fill="white")
S.crop((0, 0, 1920, 1360 + h)).save(O + "cast_board.jpg", quality=92)
