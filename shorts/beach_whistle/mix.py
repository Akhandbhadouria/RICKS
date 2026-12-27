from pathlib import Path
import json,subprocess,sys
import numpy as np,soundfile as sf
from scipy.ndimage import uniform_filter1d
sr=48000
src=Path('../../public/beach_whistle')
out=Path('../../out/beach_whistle')
eng=json.load(open('clock_en.json'));n=eng['frames']*1600
def read(lang):
 x,fs=sf.read(src/f'voice_{lang}.wav',dtype='float32');assert fs==sr
 if x.ndim==2:x=x.mean(1)
 return x
def dub():
 x=read('hi');y=np.zeros(n,np.float32)
 # Listening pass. Source pauses in prepared Hindi and corresponding English cues.
 anchors=[(int(a*sr),int(b*sr)) for a,b in json.load(open('dubcuts.json'))]
 anchors.append((len(x),n-2400))
 for (a,b),(c,d) in zip(anchors,anchors[1:]):
  z=x[a:c].copy()
  scale=(c-a)/(d-b)
  print(round(a/sr,2),round(b/sr,2),round(scale,2))
  assert .48<scale<1.53
  z[:144]*=np.linspace(0,1,144);z[-144:]*=np.linspace(1,0,144)
  speed=max(.88,scale)
  pcm=subprocess.check_output(['ffmpeg','-loglevel','error','-f','f32le','-ar','48000','-ac','1','-i','-','-af',f'atempo={speed}','-f','f32le','-'],input=z.tobytes())
  q=np.frombuffer(pcm,'<f4').copy()[:d-b]
  q[-176:]*=np.linspace(1,0,176)
  y[b:b+len(q)]=q
 sf.write(out/'dub.wav',y,sr,subtype='PCM_24')
 return y
lang=sys.argv[1]
if lang=='hi':
 cuts=json.load(open('dubcuts.json'))
 v=dub()
else:v=read(lang)
bed,fs=sf.read(out/'bed.wav',dtype='float32');assert fs==sr and len(bed)==n
bed[:len(v)]+=v[:,None]
sf.write(out/f'mix_{lang}.wav',bed,sr,subtype='FLOAT')
