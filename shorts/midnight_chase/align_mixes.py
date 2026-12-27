"""Fit the owner's stereo Hindi mix to the English camera. Times in seconds.
Use sample-aligned copy for shared meme cues, WSOLA for intervening speech.
"""
from pathlib import Path
import numpy as np,subprocess as sp,soundfile as sf
out=Path('out/midnight_chase')
R=48000
def read(lang):
 p=Path.home()/f'Downloads/new_year_24_{lang}_meme_mix.mp3'
 return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(p),'-f','f32le','-ar',str(R),'-ac','2','-']),dtype='<f4').reshape(-1,2)
def tempo(x,s):
 if abs(s-1)<.00001:return x
 a=['-ar',str(R),'-ac','2','-f','f32le']
 return np.frombuffer(sp.run(['ffmpeg','-v','error',*a,'-i','-','-af',f'atempo={s:.8f}',*a,'-'],input=x.tobytes(),capture_output=True,check=True).stdout,dtype='<f4').reshape(-1,2)
en=read('english');hi=read('hindi')
assert len(en)==round(R*60.2)
sf.write(out/'mix_en.wav',en,R,subtype='PCM_24')
points=[(0,0),(2.66,3.18),(9.91,10.14),(11.96,12.02),(16.39,16.22),(16.99,16.82),
 (24.86,23.26),(25.54,23.94),(29.79,27.82),(30.36,28.39),(34.17,31.55),(34.81,32.19),
 (38.2,35.9),(41.23,38.7),(44.49,41.76),(45.03,42.30),(48.19,44.82),(51.64,48.95),
 (53.56,50.64),(54.11,51.19),(55.3,52.34),(58.4,55.87),(61.02,58.02),(63.14,60.14)]
result=np.zeros_like(en)
for (a,t),(b,u) in zip(points,points[1:]):
 r=(b-a)/(u-t)
 left=round(a*R);right=round(b*R);start=round(t*R);end=round(u*R)
 # Include a short guard sample beyond the endpoint, then join at the exact target.
 data=tempo(hi[left:right+round(.08*R)],r)
 overlap=min(384,end-start) if start else 0
 if overlap:
  alpha=np.linspace(0,1,overlap)[:,None]
  result[start:start+overlap]=result[start:start+overlap]*(1-alpha)+data[:overlap]*alpha
 n=min(len(data),end-start+384)
 assert start+n>=end
 result[start+overlap:start+n]=data[overlap:n]
 print('%.2f..%.2f -> %.2f..%.2f x%.3f'%(a,b,t,u,r))
sf.write(out/'mix_hi.wav',result,R,subtype='FLOAT')
