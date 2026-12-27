from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
D=Path('out/spider_bed')
sr,voice=wavfile.read(D/'voice.wav')
assert sr==48000
rng=np.random.default_rng(825)
mix=np.zeros((60*sr,2))
mix[:len(voice)]=voice[:,None]*.86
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
for i in range(86):
 t=i*.5625
 if 31.8<t<34.2 or 41.95<t<44.6:continue
 step=[0,7,12,15,14,7,8,3,0,7,12,15,19,15,14,7][i%16]
 if i%2==0:note(t,73.416*(1 if i%16<8 else .89),.75,.033,0,k=4)
 if i%8!=7:note(t,146.83*2**(step/12),.37,.019,(-1)**i*.32)
 if i%4==3:note(t+.285,587.33,.21,.009,.28)
for t in [0,1.06,1.54,2.04,2.32]:
 note(t,430,.24,.054,0,315);note(t,1450,.25,.024);hiss(t,.1,320,4800,.033)
for a,b in [(3.25,4.57),(7.53,9.28),(14.18,15.48),(25.28,26.92)]:
 for i,t in enumerate(np.arange(a,b,.104)):
  hiss(t,.052,1100,6400,.027,(-1)**i*.33);note(t,440+i*13,.05,.027)
for i in range(5):note(10.28+i*.23,540,.13,.047,.2,910)
note(12.4,880,1.12,.041,-.15,115,1.6)
hiss(12.45,.98,650,3400,.016,0,True)
for t in [13.49,17.57,23.46,29.46,40.85,57.78]:
 note(t,155,.38,.129,0,42);hiss(t,.17,180,3600,.047)
for t in [20.37,27.79,44.38,51.66,57.25]:
 hiss(t,.37,180,2000,.032,-.15,True)
note(15.72,910,1.85,.019,.14,230,1.1)
note(20.91,195,.41,.091,0,66);hiss(20.95,.37,130,4100,.056)
for t in [23.54,23.67,23.83]:note(t,285,.2,.037,0,125)
hiss(27.7,1.92,510,5900,.015,0,True)
for j,f in enumerate([392,494,587,784]):note(32.25+.19*j,f,1.03,.029,.26)
x=clock(5.96);phase=2*np.pi*np.cumsum(510+44*np.sin(6*x)+24*np.cos(15*x)+200*np.clip(x-5,0,1))/sr
buzz=(np.sin(phase)+.32*np.sin(2*phase)+.14*np.sin(3*phase))*np.sin(np.pi*x/5.96)**.55
for j in range(2):mix[round(34.14*sr):round(34.14*sr)+len(x),j]+=.017*buzz*(1+(-1)**j*.69*np.sin(3*x))
for t in [37.48,40.24]:
 hiss(t,.61,1200,6600,.022,0,True)
 for i in range(19):hiss(t+i*.024,.022,2200,8400,.026)
note(40.85,1800,.06,.045)
for i in range(3):note(44.75+i*.28,1380+i*145,.22,.011,.42,2150)
for t in [46.46,47.63,48.68,49.62,50.45,51.25,52.83,53.72,54.55,55.34,56.04]:
 note(t,83,.33,.105,0,45);note(t+.156,72,.23,.068,0,43)
for t in [47.03,47.57,49.81,50.3]:hiss(t,.59,210,3900,.021,.19,True)
x=clock(5.22)
add(51.69,np.sin(2*np.pi*(92*x+5*x*x))*np.sin(np.pi*x/5.22)**.6,.033)
for i in range(92):
 t=rng.uniform(57.69,59.8);hiss(t,.07,800,6800,.036,rng.uniform(-.84,.84))
for f in [73,110,146,155,311]:note(57.83,f,2.12,.058,0,f*.83,2)
hiss(57.84,.86,70,2400,.061)
import json
from scipy.signal import resample_poly,find_peaks
trace=np.asarray(json.loads((D/'one_take/trace.json').read_text()))
# Scale the air movement to the speed of the actual camera.
speed=np.linalg.norm(np.diff(trace[:,:3],axis=0),axis=1)
for f in find_peaks(speed,distance=20,height=.081)[0]:
 hiss(max(0,f/30-.19),.38,135,1670,min(.027,speed[f]*.14),.24*np.sign(trace[f+1,0]-trace[f,0]),True)
# Short breaths following body recoils, and a release at the safe beat.
for i,(a,b,kind) in enumerate([(17.42,17.93,'gasp'),(32,32.4,'sigh'),(34.41,34.96,'gasp'),(57.65,58.16,'gasp')]):
 frames=np.arange(round(a*30),round(b*30))
 peak=frames[np.argmin(trace[frames,9])]+1 if kind=='gasp' else frames[0]+4
 rate,clip=wavfile.read('public/vox/A_%s_%s.wav'%(kind,i%2))
 clip=clip.astype(float)
 if clip.ndim==2:clip=clip.mean(axis=1)
 clip=resample_poly(clip,sr,rate)
 clip/=np.max(abs(clip))
 add(peak/30-np.argmax(abs(clip))/sr,clip,.092 if kind=='gasp' else .061,np.clip(trace[peak,7]-.2*trace[peak,0],-.55,.55))
# Contact sounds and material movement
for t in [6.36,8.94,14.94,17.73,28.95,32.18,36.84,42.84,46.03,49.68,51.82,53.84]:
 hiss(t-.12,.43,227,3240,.017,.09,True);note(t,125,.25,.029,.07,76)
for t in [10.28,10.57,10.86,11.15,11.44]:hiss(t,.11,670,2630,.018,.33)
for t in [20.05,20.34,20.66,21.35,29.46]:note(t,840,.12,.033,.09,534)
for t in [47.05,47.8,48.59,49.49,50.08,50.62,51.21,52.13,53.07,53.85]:
 hiss(t-.14,.52,347,6100,.016,.34*np.sin(t*4),True)
for j in range(14):
 t=(round((57.69+j*.064)*30))/30
 hiss(t,.071,2200,7300,.03,.4*np.sin(j));note(t,1400,.046,.018,.31,410)
mix[-9600:]*=np.linspace(1,0,9600)[:,None]
wavfile.write(D/'spider_bed_mix.wav',sr,mix.astype(np.float32))
