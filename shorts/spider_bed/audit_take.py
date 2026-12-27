from PIL import Image,ImageDraw
from pathlib import Path
import numpy as np
D=Path('out/spider_bed')
frames=[]
for i in range(1800):
 with Image.open(D/'one_take'/('%04d.jpg'%i)) as im:
  im.draft('RGB',(54,96))
  frames.append(np.asarray(im.resize((54,96)),dtype=np.int16))
a=np.stack(frames)
delta=np.abs(np.diff(a,axis=0)).mean(axis=(1,2,3))
print('Mean absolute difference, median/peak',np.median(delta),np.max(delta),'duplicate frames',sum(delta==0),'minimum brightness',np.min(a.mean(axis=(1,2,3))))
indices=[]
for i in delta.argsort()[::-1]:
 if all(abs(i-j)>18 for j in indices):indices.append(i)
 if len(indices)==8:break
img=Image.new('RGB',(792,4*176))
for index,f in enumerate(sorted(indices)):
 for k in range(4):
  i=min(max(0,f+k-1),1799)
  with Image.open(D/'one_take'/('%04d.jpg'%i)) as im:
   im.draft('RGB',(99,176))
   tile=im.resize((99,176))
   ImageDraw.Draw(tile).text((2,1),str(i),fill='white',stroke_width=1,stroke_fill='black')
   img.paste(tile,((index%2*4+k)*99,index//2*176))
img.save(D/'stills/continuous/motion.jpg',quality=90)
