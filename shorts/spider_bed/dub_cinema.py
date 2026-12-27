from pathlib import Path
import sys,os
from types import SimpleNamespace
import numpy as np,soundfile as sf
sys.path.insert(0,str(Path('audio').resolve()))
import dub
os.environ['HF_HUB_OFFLINE']='1'
S=Path('shorts/spider_bed')
D=Path('out/spider_bed')
a=SimpleNamespace(model=dub.DEFAULT_MODEL,lang='hi',voice='hi-in-storyteller-1',style='Conversational native Hindi, a brisk suspenseful YouTube Shorts storyteller, clear diction, playful disbelief. Brief pauses between lines. Sound relieved at चलो, then build tension and land the creepy final twist.')
cache=S/'dub_hi'/a.voice
cache.mkdir(exist_ok=True,parents=True)
lines=(S/'voice_hi.txt').read_text().strip().splitlines()
paths=dub.one_take(lines,a,str(cache))
assert paths and len(paths)==15
for i,path in enumerate(paths):
 print(i,round(len(dub.trim(dub.load48(path)))/48000,3),path)
# Listening pass on the cached Gemini take. Keep intra-sentence events on
# the original oil, slide, landing, seal, corner check and sleep cues.
assert Path(paths[0]).name=='take_f9f3c9aa36_00.wav'
take=dub.load48(str(cache/'take_f9f3c9aa36.wav'))
r=48000
cues=[(0,0,.95),(2.91,3.21,.97),(4.41,5.14,1),(8.42,9.66,.95),(10.28,11.9,.94),(11.96,14.18,1.03),(17.82,19.84,.99),(20.18,22.70,.94),(21.45,24.96,.92),(23.03,27.49,.95),(25.31,29.9,.96),(26.7,32.22,.96),(28.54,34.14,.96),(31.02,37.12,1.16),(34.82,40.3,1),(36.02,41.37,1.07),(37.04,42.45,.95),(38.31,44.54,.92),(42.14,49.18,1.05),(44.71,51.78,.98),(49.63,57.24,.94)]
track=np.zeros(60*r)
for i,(a,t,tempo) in enumerate(cues):
 b,end,_=cues[i+1] if i+1<len(cues) else (52,60,1)
 p=str(cache/f'cue_{i:02}.wav')
 sf.write(p,take[round(a*r):round(b*r)],r,subtype='FLOAT')
 y=dub.trim(dub.load48(p,tempo),db=-48,pad=.018)
 n=round(t*r)
 print(i,t,round(t+len(y)/r,3),end)
 assert n+len(y)<=round(end*r)
 y[:240]*=np.linspace(0,1,240);y[-240:]*=np.linspace(1,0,240)
 track[n:n+len(y)]=y
master,sr=sf.read(D/'cinema/master.wav')
en,er=sf.read(D/'voice.wav')
assert er==sr==r and len(master)==len(track)
master[:len(en)]-=.86*en[:,None]
assert abs(np.corrcoef(master[:len(en),0],en)[0,1])<.01
track*=np.linalg.norm(en)/np.linalg.norm(track)
sf.write(D/'voice_hi.wav',track*.93/abs(track).max(),r,subtype='PCM_24')
sf.write(D/'cinema/hi-premix.wav',master+.86*track[:,None],r,subtype='FLOAT')
