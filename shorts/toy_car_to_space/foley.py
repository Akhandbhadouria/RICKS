# Original nonmusical sound effects driven by the camera and animation keys
import json,numpy as np
from pathlib import Path
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
p=Path('out/toy_car_to_space')
s=48000
A=np.array(json.loads((p/'anchors.json').read_text()))/30
rng=np.random.default_rng(42)
out=np.zeros(len(wavfile.read(p/'spoken_en.wav')[1]))
log=[]
def fx(when,kind,d,db,hz=250):
 t=np.arange(round(d*s))/s
 u=t/d
 def band(a,b):
  x=sosfilt(butter(2,[a,b],fs=s,btype='band',output='sos'),rng.normal(size=len(t)))
  return x/(1e-8+np.std(x))
 def ring(f):return np.sin(2*np.pi*t*f)
 env=np.minimum(1,t/.004)*np.minimum(1,(d-t)/.02)
 if kind in ('lock','glass','tap'):
  x=(band(270,6000)*np.exp(-u*36)+(.65*ring(hz)+.35*ring(hz*1.62)+.28*ring(hz*2.71))*np.exp(-u*(4 if kind=='glass' else 13)))
 elif kind=='rubber':
  x=np.sin(2*np.pi*hz*(t-.29*t*u+.003*np.sin(t*105)))+.33*band(1100,4000)
  env*=np.sin(np.pi*u)**2
 elif kind=='jet':
  x=(band(42,155)+.48*band(110,530)+.22*band(510,4100))*(.82+.12*np.sin(34*t)+.06*np.sin(121*t))
  env*=np.minimum(1,(d-t)/.22)*(.72+.52*np.exp(-t*5))
 elif kind=='spray':
  x=band(80,600)*np.exp(-9*u)+.4*band(700,6500)*np.exp(-3*u)+.13*band(200,1700)*np.sin(70*t)*np.exp(-2*u)
 elif kind=='waves':
  x=band(120,1200)+.3*band(1600,4800)
  env*=np.sin(np.pi*u)**.6*(.64+.36*np.sin(3*t))
 else:
  x=band(hz,hz*6)
  env*=np.sin(np.pi*u)**(1 if kind=='wind' else 2)
  if kind=='paper':x*=.6+.4*np.sin(135*t+np.sin(t*70))
 x*=env
 x*=10**(db/20)/max(.01,np.std(x))
 i=round(when*s)
 out[i:i+len(t)]+=x[:len(out[i:i+len(t)])]
 log.append((round(when,3),kind))
def hit(k,*args):fx(A[k],*args)
hit(0,'tap',.25,-32,186)
fx(.4,'rubber',.28,-40,680)
hit(1,'lock',.15,-40,550)
fx(2.6,'rubber',.48,-41,500)
fx(3.94,'wind',2.81,-35,1060)
for j in range(13):fx(A[2]+j*.155,'tap',.08,-46,180+20*j)
for j in range(6):fx(A[2]+.12+j*.33,'tap',.14,-43,111)
hit(3,'tap',.21,-36,152)
hit(4,'rubber',.36,-39,530)
fx(8.9,'wind',2.75,-35,805)
for j in range(3):fx(11.62+j*.15,'wind',.14,-36-j*2,805)
hit(5,'tap',.31,-33,97)
hit(6,'paper',.53,-44,420)
hit(7,'wind',.2,-42,510)
fx(15.65,'paper',.65,-36,830)
hit(8,'tap',.15,-36,350)
fx(17.74,'wind',2.4,-32,920)
hit(9,'rubber',.26,-38,1090)
hit(10,'wind',.66,-34,250)
hit(11,'glass',.64,-30,1120)
hit(11,'tap',.31,-31,168)
hit(12,'paper',.46,-40,540)
hit(13,'lock',.22,-32,331)
for a,b in [(14,19),(22,23),(27,28),(31,33)]:
 hit(a,'jet',A[b]-A[a],-30)
 hit(a,'spray',.43,-35)
 hit(b,'tap',.18,-35,124)
for k in [15,16,18,20,24,30,32,37,39,43,46]:
 fx(A[k]-.3,'wind',.68,-37,145)
for k in [17,21,26,29,34,35,40,42]:
 hit(k,'lock',.22,-33,315)
 fx(A[k]+.09,'lock',.16,-39,520)
for j in range(3):fx(A[19]-.44+j*.161,'jet',.14,-32-2*j)
hit(20,'wind',A[21]-A[20],-40,301)
hit(24,'tap',.47,-35,98)
hit(25,'wind',1.43,-43,112)
hit(29,'spray',.64,-31)
hit(36,'wind',.8,-37,1140)
hit(37,'lock',.27,-34,179)
hit(38,'jet',A[41]-A[38],-34)
hit(41,'paper',.48,-32,350)
hit(41,'tap',.4,-30,115)
hit(42,'wind',.61,-32,135)
hit(44,'spray',1.3,-28)
hit(44,'waves',len(out)/s-A[44],-37)
hit(45,'spray',.52,-39)
hit(46,'rubber',.17,-38,605)
hit(47,'tap',.24,-37,186)
wavfile.write(p/'effects.wav',s,out.astype('f'))
log.sort()
print(len(log),log[0],max(np.diff([i[0] for i in log])))
(p/'effects.json').write_text(json.dumps(log))
