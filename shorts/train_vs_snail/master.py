from pathlib import Path
import numpy as np,soundfile as sf,sys
sys.path.insert(0,str(Path('audio').resolve()))
from loudness import integrated
from scipy.ndimage import gaussian_filter1d
O=Path("out/train_vs_snail")
for lang in ['en','hi']:
 x,s=sf.read(O/f'mix_{lang}.wav')
 # Slow gain riding. Treat both channels together and ignore the room floor.
 h=s//10
 a=np.mean(x[:len(x)//h*h].reshape(-1,h*2)**2,axis=1)
 p=gaussian_filter1d(a,8)
 g=gaussian_filter1d(np.clip(0.5*(10*np.log10(p+1e-9)+16),-1.8,2.2),5)
 x*=10**(-np.interp(np.arange(len(x)),(np.arange(len(g))+.5)*h,g)[:,None]/20)
 x*=10**((-13.97-integrated(x.T))/20)
 sf.write(O/f'pre_{lang}.wav',x,s,subtype="FLOAT")
