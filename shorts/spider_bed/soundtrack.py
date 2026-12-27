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
for i in range(5):note(10.4+i*.21,540,.13,.047,.2,910)
note(12.31,880,1.12,.041,-.15,115,1.6)
hiss(12.45,.98,650,3400,.016,0,True)
for t in [13.54,18.72,24.17,27.45,40.85,57.78]:
 note(t,155,.38,.129,0,42);hiss(t,.17,180,3600,.047)
for t in [5.05,9.49,15.45,19.6,20.37,27.43,37.29,44.38,51.66,57.25]:
 hiss(t,.37,180,2000,.032,-.15,True)
note(16.17,910,1.85,.019,.14,230,1.1)
note(20.91,195,.41,.091,0,66);hiss(20.95,.37,130,4100,.056)
for t in [24.26,24.42,24.56]:note(t,285,.2,.037,0,125)
hiss(27.7,1.92,510,5900,.015,0,True)
for j,f in enumerate([392,494,587,784]):note(32.25+.19*j,f,1.03,.029,.26)
x=clock(5.68);phase=2*np.pi*np.cumsum(510+44*np.sin(6*x)+24*np.cos(15*x)+200*np.clip(x-5,0,1))/sr
buzz=(np.sin(phase)+.32*np.sin(2*phase)+.14*np.sin(3*phase))*np.sin(np.pi*x/5.68)**.55
for j in range(2):mix[round(34.31*sr):round(34.31*sr)+len(x),j]+=.017*buzz*(1+(-1)**j*.69*np.sin(3*x))
for t in [37.48,40.35]:
 hiss(t,.61,1200,6600,.022,0,True)
 for i in range(19):hiss(t+i*.024,.022,2200,8400,.026)
note(41.29,1800,.06,.045)
for i in range(3):note(44.75+i*.28,1380+i*145,.22,.011,.42,2150)
for t in [46.46,47.63,48.68,49.62,50.45,51.25,52.83,53.72,54.55,55.34,56.04]:
 note(t,83,.33,.105,0,45);note(t+.156,72,.23,.068,0,43)
for t in [47.03,47.57,49.81,50.3]:hiss(t,.59,210,3900,.021,.19,True)
x=clock(5.22)
add(51.69,np.sin(2*np.pi*(92*x+5*x*x))*np.sin(np.pi*x/5.22)**.6,.033)
for i in range(92):
 t=rng.uniform(57.75,59.8);hiss(t,.07,800,6800,.036,rng.uniform(-.84,.84))
for f in [73,110,146,155,311]:note(57.83,f,2.12,.058,0,f*.83,2)
hiss(57.84,.86,70,2400,.061)
mix[-9600:]*=np.linspace(1,0,9600)[:,None]
wavfile.write(D/'mix.wav',sr,mix.astype(np.float32))
