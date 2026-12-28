from pathlib import Path
import sys,json
from PIL import Image,ImageDraw,ImageFont
base=Path("out/heater_trap")
stills=base/sys.argv[1]
data=json.load(open("shorts/heater_trap/sheet_frames.json"))
if "--deliver" in sys.argv:
    code=Path('scripts/story_sheet.py').read_text().replace('json.load(open(f"shorts/{short}/youtube.json")).get("title") or short','"HEATER TRAP"').replace('times follow the English voice','estimated English timing').replace('quality=88','quality=94')
    sys.argv=['scripts/story_sheet.py','heater_trap',str(stills),str(base)]
    exec(code)
else:
    files=sorted(stills.glob('f*.jpg'))
    for i in range(0,len(files),20):
        page=Image.new('RGB',(800,4*303))
        g=ImageDraw.Draw(page)
        for j,file in enumerate(files[i:i+20]):
            x=j%5*160;y=j//5*303
            page.paste(Image.open(file).resize((160,284)),(x,y));g.text((x,y+284),file.stem,fill="white")
        page.save(base/f'test{i//20}.jpg',quality=90)
