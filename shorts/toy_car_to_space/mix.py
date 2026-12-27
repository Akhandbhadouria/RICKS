import subprocess as sp,re
from pathlib import Path
p=Path('out/toy_car_to_space')
def measure(file):
 log=sp.run(['ffmpeg','-nostats','-i',file,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True,check=True).stderr.split('Summary:')[-1]
 print(file,*re.findall(r'(?:I|LRA|Peak):\s+[-.0-9]+',log))
 return float(re.search('I:\\s+([-.0-9]+)',log)[1])
for l,vol in [('en',1.4),('hi',-.4)]:
 g=3
 for i in range(3):
  out=p/f'mix_{l}.wav'
  chain=f'[0:a]highpass=f=65,volume={vol}dB,acompressor=threshold=0.088:ratio=2.6:attack=9:release=160:knee=3:makeup=1.48[v];[v][1:a]amix=inputs=2:normalize=0,volume={g}dB,aresample=96000,alimiter=limit=0.775:level=false:attack=4:release=66:latency=true,aresample=48000,pan=stereo|c0=c0|c1=c0[a]'
  sp.run(['ffmpeg','-v','error','-y','-i',p/f'spoken_{l}.wav','-i',p/'effects.wav','-filter_complex',chain,'-map','[a]','-c:a','pcm_s24le',out],check=True)
  delta=-14-measure(out)
  if abs(delta)<.11:break
  g+=delta
 dest=p/('english.m4a' if l=='en' else 'hindi.mp3')
 sp.run(['ffmpeg','-v','error','-y','-i',out,'-b:a','256k',dest],check=True)
 measure(dest)
