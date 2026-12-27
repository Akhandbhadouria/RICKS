import numpy as np,soundfile as sf,json
from pathlib import Path
from earshot import sounds
from scipy import signal
sr=48000
d=Path('../../out/beach_whistle')
clock=json.load(open('clock_en.json')); n=clock['frames']*1600
a=np.zeros((n,2),np.float32);cue=[]
cache=Path('beach_sounds');cache.mkdir(exist_ok=True)
def sound(id,t,db,pan=0,length=None,seed=2,rate=1):
 f=cache/(id.replace('/','-')+str(seed)+'.wav')
 if not f.exists():
  x,meta=sounds.render(id,seed=seed,check=False)
  sf.write(f,x,sr);print(id,meta['dur_s'],flush=True)
 x,_=sf.read(f,always_2d=True,dtype='float32')
 if rate!=1:x=signal.resample_poly(x,100,round(rate*100),axis=0)
 if length:x=x[:int(length*sr)]
 i=int(sr*t);x=x[:n-i]
 fade=min(len(x)//3,3000)
 x[-fade:]*=np.linspace(1,0,fade)[:,None]
 gain=min(.28/np.max(abs(x)),10**(db/20)/max(1e-5,np.sqrt(np.mean(x*x))))
 a[i:i+len(x)]+=x*gain*np.array([1-max(pan,0),1+min(pan,0)])
 cue.append([t,id,len(x)/sr,db])
 return len(x)/sr
t=0
while t<n/sr-.1:t+=sound('waves/sand',t,-43,0,seed=6)
for t in [3.79,5.36,59.43]:sound('whistle/referee',t,-31,.26,.58 if t!=5.36 else .28,rate=1.03)
for t in [2.71,11.12,18.14,35.82,51.14,57.59]:sound('whoosh/soft',t,-37,0,.48)
for t in [6.14,26.15,48.05]:sound('hit/wood',t,-36,0,.26)
for t in [7.94,30.63,41.91,58.4]:sound('pop/pluck',t,-36,.22,.22)
for t in [12.05,19.13,22.84,23.33,27.13,27.8,28.52,32.74,38.05,38.39]:sound('splash/small',t,-34,.18,.45,rate=.85 if t<14 else 1)
for t in [12.24,46.02,60.07]:sound('laugh/person',t,-38,.31,.65,rate=1.24)
for t in [13.46,14.05,14.51,15.29,21.03,21.45,23.96,24.18,24.47,45.85,46.09,46.32,46.56,46.81]:sound('step/gravel',t,-37,.08,.31,rate=1.11)
sound('water/plop',19.36,-34,.18,.81)
sound('water/pour',22.37,-35,.16,1.3)
sound('splash/big',23.82,-32,0,.91)
sound('motorboat/run',31.95,-41,.15,3.3,rate=1.24)
sound('gasp/breath',35.56,-34,-.26,.53)
sound('splash/plunge',37.22,-29,-.24,.96)
for t in [38.74,39.1,39.46]:sound('step/puddle',t,-33,0,.31)
for t in [41.82,43.57,45.96]:sound('paper/card',t,-34,0,.31)
for i,t in enumerate([52.67,54.26,55.18,56.85]):
 sound('note/metal_ping',t,-36,.18,.33,rate=1.18 if i==1 else .93)
# Original swung mallet and muted bass accompaniment
def note(t,midi,amp,pan):
 i=int(t*sr);u=np.arange(min(n-i,int(sr*.55)))/sr
 f=440*2**((midi-69)/12);p=2*np.pi*f*u
 x=(np.sin(p)+.27*np.sin(2*p)*np.exp(-16*u)+.12*np.sin(4.01*p)*np.exp(-32*u))*(1-np.exp(-520*u))*np.exp(-(10 if midi>52 else 7)*u)
 a[i:i+len(u)]+=x[:,None]*amp*np.array([1-pan,1+pan])
for bar in range(32):
 t=bar*1.92
 if t>60 or 33<t<39:continue
 root,third=[(48,4),(45,3),(41,4),(43,4)][bar%4]
 note(t,root,.026,0);note(t+.96,root+7,.018,0)
 for j,k in enumerate([12,12+third,19,24 if bar%2 else 19,12+third]):
  note(t+[.24,.52,.8,1.21,1.54][j],root+k,.013+(.004 if j==2 else 0),.24*(-1)**j)
a[-19600:]*=np.linspace(1,0,19600)[:,None]
sf.write(d/'bed.wav',a,sr,subtype='PCM_24')
json.dump(cue,open('beach_cues.json','w'))
