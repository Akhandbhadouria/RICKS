from PIL import Image,ImageDraw
import sys
from pathlib import Path
d=Path('out/beach_whistle')
files=sorted((d/sys.argv[1]).glob('*.jpg'))[::int(sys.argv[2])]
for j in range(0,len(files),40):
 out=Image.new('RGB',(1008,1120))
 for i,file in enumerate(files[j:j+40]):
  a=Image.open(file).resize((126,224));ImageDraw.Draw(a).text((3,1),str(int(file.stem)),fill='white',stroke_fill='black',stroke_width=1)
  out.paste(a,(i%8*126,i//8*224))
 out.save(d/f'{sys.argv[1]}{j}.jpg',quality=94)
