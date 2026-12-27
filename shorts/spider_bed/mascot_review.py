from PIL import Image, ImageDraw,ImageFont
from pathlib import Path
import sys
D=Path('out/spider_bed/mascot')
mode=sys.argv[1]; pair=mode!='Baseline'
im=Image.new('RGB',(1200,1160 if not pair else 2250),'#101b27')
d=ImageDraw.Draw(im)
font=lambda n:ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf',n)
d.text((27,26),'SPIDER BED    /    '+('CHARACTER COMPARISON' if pair else 'ORIGINAL CHARACTER'),font=font(32),fill='#fcf6e8')
for i,f in enumerate([292,308,331,352,372,504,529,551]):
 for j,folder in enumerate([D.parent/'cinema/natural',D/mode] if pair else [D.parent/'cinema/natural']):
  idx=(i*(2 if pair else 1)+j);x=22+idx%4*292;y=98+idx//4*534
  a=Image.open(folder/('%04d.jpg'%(f-270*j))).resize((279,496),Image.Resampling.LANCZOS)
  im.paste(a,(x,y));d.text((x,y+502),('NEW' if j else 'ORIGINAL')+'   /   %05.2f s'%(f/30),fill='#7be5c0' if j else '#ffda91',font=font(18))
im.save(D/('Comparison.jpg' if pair else 'Baseline.jpg'),quality=95)
im.thumbnail((630,1200));im.save(D/'check.jpg',quality=89)
