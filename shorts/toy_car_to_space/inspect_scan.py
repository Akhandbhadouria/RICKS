from PIL import Image, ImageDraw
import json,subprocess as sp
from pathlib import Path
p=Path('out/toy_car_to_space')
events=json.loads((p/'scan/flaws.json').read_text())['events']
events=[e for e in events if e['box'][1]<25]
print(len(events),'events above caption area')
if not events:quit()
ids=sorted({i for e in events[:32] for i in range(e['f']-1,e['f']+3)})
sel='+'.join('eq(n\\,%d)'%i for i in ids)
r=sp.Popen(['ffmpeg','-v','error','-i',p/'final/final_english_video.mp4','-vf','select='+sel+',scale=432:768','-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=sp.PIPE)
images={i:Image.frombytes('RGB',(432,768),r.stdout.read(432*768*3)) for i in ids}
assert not r.wait()
for start in range(0,min(len(events),32),16):
 out=Image.new('RGB',(900,1024))
 for j,e in enumerate(events[start:start+16]):
  x,y=j//8*450,j%8*128
  ImageDraw.Draw(out).text((x,y),str(e['f'])+' '+e['kind'],fill='white')
  a,b,c,d=e['box']
  size=max(120,min(432,max(c-a+3,d-b+3)*24))
  l=max(0,min(432-size,(a+c+1)*12-size//2)); t=max(0,min(768-size,(b+d+1)*12-size//2))
  for k in range(4):
   out.paste(images[e['f']-1+k].crop((l,t,l+size,t+size)).resize((110,110)),(x+k*112,y+16))
 out.save(p/f'events{start}.jpg',quality=93)
