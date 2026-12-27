import sys,json
from pathlib import Path
import numpy as np,soundfile as sf
sys.path.insert(0,str(Path('audio').resolve()))
import foley as fx
from loudness import momentary_max,integrated,stereo
O=Path('out/train_vs_snail')
S=48000
N=2144*1600
bed=np.zeros(N)
rng=np.random.default_rng(563)
cues=[]
def add(f,name,level,d=None):
 if name=='bell':
  t=fx.T(2.25)
  x=fx.modes(t,[183,369,447,549,739,1009,1510],[1.35,1.03,.65,.75,.65,.29,.16],[.29,.76,.46,.38,1,.47,.23],rng)*np.minimum(1,t/.002)
 else:x=fx.OWN[name](rng,*([d] if d else []))
 if x.ndim==2:x=x.mean(axis=0)
 x=x[:N-f*1600]
 x*=10**((level-momentary_max(stereo(x)))/20)
 x[:48]*=np.linspace(0,1,48);x[-1200:]*=np.linspace(1,0,1200)
 bed[f*1600:f*1600+len(x)]+=x
 cues.append([f,name,level,d])
add(0,'clink',-34);add(0,'sift',-36,1.74);add(56,'brass',-37);add(88,'hiss',-41)
add(146,'gust',-40);add(204,'storm',-39,1.5);add(206,'sift',-43,1.4)
add(297,'clink',-38);add(344,'cloth',-39);add(400,'gust',-41)
for f in [437,455,473]:add(f,'bell',-33 if f==437 else -36)
add(514,'cloth',-38);add(554,'hiss',-40);add(590,'lever',-30);add(614,'rumble',-32,3);add(621,'hiss',-34)
for f in range(632,708,7):add(f,'chuff',-36)
for f in range(703,805,13):add(f,'cloth',-36)
add(808,'gust',-41);add(874,'brass',-41);add(953,'slither',-39)
for f in (1014,1026,1041):add(f,'sweep',-37)
add(1077,'rumble',-39);add(1153,'hiss',-38);add(1211,'gust',-41);add(1295,'cloth',-37)
for f in range(1343,1420,11):add(f,'chuff',-39)
add(1376,'thunk',-32)
for f in [1465,1478,1495,1508]:add(f,'sweep',-35)
add(1535,'rumble',-37);add(1595,'hiss',-37);add(1635,'lever',-37)
add(1650,'sift',-34,3.67);add(1762,'thunk',-30);add(1765,'rumble',-32,4.15)
for f in [1766,1782,1797,1810,1821,1830,1838,1845,1852,1859,1866,1873,1880]:add(f,'chuff',-34)
for f in [1800,1816,1831,1847,1863,1879]:add(f,'tap',-36)
add(1903,'bell',-39);add(1948,'cloth',-39);add(1998,'brass',-38);add(2022,'cloth',-36);add(2065,'clink',-34)
json.dump(cues,open(O/'foley.json','w'))
print(len(cues),'effects',flush=True)
for lang in ['english','aligned']:
 x,sr=sf.read(O/(lang+'.wav'),always_2d=True)
 assert sr==S
 x=x[:N].copy()
 if lang=='aligned':
  # Share the long pause after the opening between sentence and clause boundaries.
  for lo,hi,shift in [(5.137,6.974,-.41),(6.974,8.605,-.19)]:
   i,j,k=map(lambda v:round(S*v),(lo,hi,shift))
   x[i+k:j+k]=x[i:j].copy()
   x[j+k:j]=0
 x[:len(bed)]+=bed[:len(x),None]
 x[-960:]*=np.linspace(1,0,960)[:,None]
 gain=min(-14-integrated(x.T),-1.55-20*np.log10(abs(x).max()))
 print(lang,len(x),gain,flush=True)
 sf.write(O/('mix_en.wav' if lang=='english' else 'mix_hi.wav'),x*10**(gain/20),S,subtype='PCM_24')
