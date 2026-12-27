from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import sys
p=Path('out/toy_car_to_space')
folder=p/sys.argv[1]
files=sorted(folder.glob('*.jpg'))
for n in range(0,len(files),20):
 sheet=Image.new('RGB',(800,1140),'#141c2e')
 d=ImageDraw.Draw(sheet)
 for j,file in enumerate(files[n:n+20]):
  x=j%5*160;y=j//5*285
  sheet.paste(Image.open(file).resize((160,285)),(x,y))
  d.text((x+5,y+3),file.stem,fill='white',stroke_width=1,stroke_fill='black')
 sheet.save(p/f'jet{n}.jpg',quality=94)
