from pathlib import Path
from PIL import Image, ImageDraw
import json
p=Path('out/toy_car_to_space')
a=json.loads(Path('shorts/toy_car_to_space/sheet_frames.json').read_text())
frames=[m['f'] for m in a]
other=[int(q.stem[1:]) for q in sorted((p/'review').glob('*.jpg')) if int(q.stem[1:]) not in frames]
for page,ids in enumerate([frames[:24],frames[24:],other]):
 if not ids:continue
 b=Image.new('RGB',(810,240*((len(ids)+5)//6)))
 d=ImageDraw.Draw(b)
 for i,k in enumerate(ids):
  f=p/'review'/f'f{k:04}.jpg'
  if not f.exists():continue
  x=i%6*135;y=i//6*240
  b.paste(Image.open(f).resize((135,240)),(x,y));d.text((x+2,y+2),str(k),fill='white',stroke_width=2,stroke_fill='black')
 b.save(p/f'qa{page}.jpg',quality=94)
