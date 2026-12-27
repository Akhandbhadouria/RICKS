"""Both source mixes use the same unretimed 48 kHz English take."""
from pathlib import Path
from scipy.io import wavfile
import numpy as np
D=Path('out/spider_bed')
sr,main=wavfile.read(D/'spider_bed_mix.wav')
r,opening=wavfile.read(D/'cinema/natural/performance.wav')
assert r==sr==48000 and main.shape==(60*sr,2)
# Crossfade in the sentence gap. Complementary gains keep common material at unity.
lo,hi=int(sr*19.14),int(sr*19.54)
w=.5-.5*np.cos(np.linspace(0,np.pi,hi-lo))[:,None]
main[:lo]=opening[:lo]
main[lo:hi]=(1-w)*opening[lo:hi]+w*main[lo:hi]
wavfile.write(D/'cinema/master.wav',sr,main)
