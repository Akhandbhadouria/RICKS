import subprocess,json,sys
import numpy as np
from PIL import Image,ImageDraw
from pathlib import Path
base=Path('out/beach_whistle')
spec=json.load(open('shorts/beach_whistle/clock_en.json'))
count=spec['frames']
if 'join' in sys.argv:
 for i in [*range(303,419),*range(730,778),*range(1165,1245),*range(1355,1437)]:
  p=base/'pickups'/f'{i:05d}.jpg'
  with Image.open(p) as a:assert a.size==(1080,1920);a.verify()
  (base/'render'/p.name).write_bytes(p.read_bytes())
 assert sorted(p.stem for p in (base/'render').glob('*.jpg'))==[f'{i:05d}' for i in range(count)]
 print('All frames present');sys.exit()
d=base/'final'
v=d/'final_english_video.mp4';h=d/'hindi_audio_track.mp3'
assert set(d.iterdir())=={h,v}
for p in [v,h]:
 meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(p)]))['streams']
 print(p.name,[(s['codec_name'],s['duration'],s.get('sample_rate'),s.get('channels')) for s in meta])
 assert len(meta)==(2 if p==v else 1)
 for s in meta:
  assert abs(float(s['duration'])-count/30)<.05
  if s['codec_type']=='video':
   assert (int(s['nb_frames']),s['width'],s['height'],s['r_frame_rate'])==(count,1080,1920,'30/1')
  else:assert s['channels']==2 and s['sample_rate']=='48000'
 subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(p),'-f','null','-'],check=True)
raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(v),'-vf','scale=90:160','-pix_fmt','rgb24','-f','rawvideo','-'])
a=np.frombuffer(raw,dtype='uint8').reshape(count,160,90,3)
delta=np.array([np.mean(np.abs(o.astype('int16')-n)) for o,n in zip(a,a[1:])])
print('Largest frame changes',[(int(i+1),round(float(delta[i]),1)) for i in delta.argsort()[-12:]])
print('Minimum contrast',min(x.std() for x in a),'identical neighbours',sum(delta==0))
assert min(x.std() for x in a)>10
for j in range(0,count,720):
 grid=Image.new('RGB',(900,960))
 for k,i in enumerate(range(j,min(j+720,count),12)):
  img=Image.fromarray(a[i]);ImageDraw.Draw(img).text((1,1),str(i),stroke_width=1,stroke_fill='black',fill='white')
  grid.paste(img,(90*(k%10),160*(k//10)))
 grid.save(base/f'final-check-{j}.jpg',quality=94)
