from PIL import Image,ImageDraw
from pathlib import Path
import sys
D=Path('out/spider_bed/cinema')
f0=int(sys.argv[1])
im=Image.new('RGB',(792,704))
for i in range(32):
 f=f0+int((i+.5)*18.75)
 with Image.open(D/'final'/('%04d.jpg'%f)) as o:
  o.draft('RGB',(99,176))
  a=o.resize((99,176))
  ImageDraw.Draw(a).text((3,2),str(f),fill='white',stroke_width=1,stroke_fill='black')
  im.paste(a,(99*(i%8),176*(i//8)))
im.save(D/('section%d.jpg'%f0),quality=92)
