from pathlib import Path
import json,subprocess as sp
from PIL import Image, ImageDraw
o=Path('out/train_vs_snail')
events=json.loads((o/'flaws/flaws.json').read_text())['events'][:24]
indices=sorted({e['f']+k for e in events for k in [-1,0,1,2]})
stream=sp.Popen(['ffmpeg','-v','error','-i',o/'final/final_english_video.mp4','-vf','select='+'+'.join('eq(n\\,%d)'%i for i in indices)+',scale=540:960','-fps_mode','vfr','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=sp.PIPE)
views={i:Image.frombytes('RGB',(540,960),stream.stdout.read(540*960*3)) for i in indices}
assert stream.wait()==0
for j,e in enumerate(events):
 a,b,c,d=e['box'];w=min(540,max(160,30*max(c-a+3,d-b+3)))
 x=min(540-w,max(0,(a+c+1)*15-w//2));y=min(960-w,max(0,(b+d+1)*15-w//2))
 if j%6==0: sheet=Image.new('RGB',(656,1080))
 top=j%6*180
 ImageDraw.Draw(sheet).text((0,top),str(e['f'])+' '+e['kind'],fill='white')
 for k in range(4):sheet.paste(views[e['f']-1+k].crop((x,y,x+w,y+w)).resize((162,162)),(164*k,top+16))
 if j%6==5:sheet.save(o/f'motion{j//6}.jpg',quality=91)
