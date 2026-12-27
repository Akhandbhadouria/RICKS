from pathlib import Path
import numpy as np,subprocess as sp,json,sys
from scipy.io import wavfile
p=Path('out/toy_car_to_space')
q=Path('shorts/toy_car_to_space')
S=48000
N=int((q/'timing.ts').read_text().split('TOTAL = ')[1].split(';')[0])*1600
def read(name):
 sr,x=wavfile.read(Path.home()/'Downloads'/f'toy_car_rocket_{name}.wav')
 assert sr==24000
 return x.astype('f')/32768
def tempo(a,s):
 raw=sp.check_output(['ffmpeg','-loglevel','error','-f','f32le','-ar','24000','-ac','1','-i','-','-af',f'atempo={s:.7f},aresample=48000','-f','f32le','-'],input=a.astype('f').tobytes())
 return np.frombuffer(raw,dtype='<f4').copy()
def fit(a,n):
 x=np.zeros(n,'f')
 l=min(n,len(a)); x[:l]=a[:l]; x[l-240:l]*=np.linspace(1,0,240)
 return x
en=fit(tempo(read('english'),1.024),N)
wavfile.write(p/'spoken_en.wav',S,en)
hi=read('hindi')
cuts=[0,3.81,7.88,11.26,14,17.19,20.45,26.24,31.34,34.58,37.16,39.53,43.4,45.11,49.81,54.59,58.36,60.04,64.24,68.86,74.02,len(hi)/24000]
targets=[0,3.87,7.5,10.55,13.05,15.88,18.52,23.05,28.55,31.78,34.55,36.92,40.27,41.79,45.98,50.7,54.27,56.02,59.71,63.41,67.65]
t=[round(S*a/1.024) for a in targets]+[N]
dub=np.zeros(N,'f')
for i,(a,b) in enumerate(zip(cuts,cuts[1:])):
 x=hi[round(a*24000):round(b*24000)]
 n=t[i+1]-t[i]
 speed=max(.98,len(x)*2/(n-1050))
 y=tempo(x,speed)
 y[:96]*=np.linspace(0,1,96)
 print(i+1,round(speed,3),round((n-len(y))/S,4))
 dub[t[i]:t[i+1]]=fit(y,n)
wavfile.write(p/'spoken_hi.wav',S,dub)
