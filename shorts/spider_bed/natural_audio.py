from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
D=Path('out/spider_bed')
sr,voice=wavfile.read(D/'voice.wav')
assert sr==48000
rng=np.random.default_rng(825)
mix=np.zeros((20*sr,2))
mix[:]=voice[:len(mix),None]*.86
def clock(d):return np.arange(round(sr*d))/sr
def add(t,a,v,pan=0):
 i=round(t*sr);n=min(len(a),len(mix)-i)
 mix[i:i+n]+=a[:n,None]*v*np.sqrt([1-pan,1+pan])
def note(t,f,d,v,p=0,end=None,k=5):
 x=clock(d);w=2*np.pi*(f*x+((end or f)-f)*x*x/(2*d))
 add(t,(np.sin(w)+.18*np.sin(2.005*w)+.06*np.sin(3.01*w))*np.exp(-k*x/d)*np.minimum(1,x/.004)*np.minimum(1,(d-x)/.015),v,p)
def hiss(t,d,lo,hi,v,p=0,rise=False):
 x=clock(d);noise=sosfilt(butter(2,[lo,hi],fs=sr,btype='band',output='sos'),rng.normal(size=len(x)))
 env=np.sin(np.pi*x/d)**2 if rise else np.exp(-6*x/d)*np.minimum(1,x/.002)
 add(t,noise*env*v/np.std(noise),1,p)
# Plucked minor-key theme and soft bass pulses
for i in range(35):
 t=i*.5625
 if 31.8<t<34.2 or 41.95<t<44.6:continue
 step=[0,7,12,15,14,7,8,3,0,7,12,15,19,15,14,7][i%16]
 if i%2==0:note(t,73.416*(1 if i%16<8 else .89),.75,.033,0,k=4)
 if i%8!=7:note(t,146.83*2**(step/12),.37,.019,(-1)**i*.32)
 if i%4==3:note(t+.285,587.33,.21,.009,.28)
import json
from scipy.signal import resample_poly
folder=D/'cinema/natural'
def cue(name,peak,vol,pan=0,rate=1,tail=.6):
 r,clip=wavfile.read(folder/'foley'/(name+'.wav'))
 a=clip.astype(float).mean(axis=1)
 a=resample_poly(a,sr,round(r*rate))
 a/=max(abs(a))
 k=np.argmax(abs(a))
 a=a[:k+round(tail*sr)]
 f=min(round(sr*.085),len(a)//3)
 a[-f:]*=np.linspace(1,0,f)
 add(peak-k/sr,a,vol,pan)
note(0,385,.22,.061,0,240)
for t in [1.06,1.54,2.04,2.32]:
 cue('steel',t,.073,-.16 if t<2 else .2,1.2,.24)
for a,b in [(3.25,4.57),(7.65,9.28),(14.18,15.42)]:
 for i,t in enumerate(np.arange(a,b,.134)):
  hiss(t,.049,1250,6200,.019,(-1)**i*.29);note(t,445+i*12,.047,.018)
for t in [6.23,8.54,9.5,14.62,17.95]:
 cue('fabric',t,.046,.02,1.06)
for i in range(4):cue('oil',10.35+i*.29,.062,.27,.76+.05*i)
note(12.4,880,1.12,.038,-.15,115,1.6)
hiss(12.45,.98,650,3400,.014,0,True)
for t in [13.49,17.57]:
 note(t,155,.38,.091,0,42);hiss(t,.17,180,3600,.033)
note(15.72,910,1.85,.016,.14,230,1.1)
cue('startle',17.68,.134,-.09,1.02,.26)
cue('fear',18.02,.139,.04,.81,.365)
wavfile.write(folder/'performance.wav',sr,mix.astype(np.float32))
