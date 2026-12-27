import json,sys,subprocess,pathlib,math,soundfile as sf
from pathlib import Path
lang=sys.argv[1]
src=Path('../../audio/align_translit.py').read_text().replace('d / "words_en.json"',f'd / "aligned_{lang}.json"').replace('w.replace("़", "")','w.casefold().replace("़", "")')
sys.argv=['align','.','--tts',f'voice_{lang}.txt','--caption',f'voice_{lang}.txt','--heard',f'words_{lang}.json']
exec(src,{})
a=json.load(open(f'aligned_{lang}.json'))
rows=sorted(json.load(open('../../review/beach_whistle/frames/timings.json')))
k=0;knots=[]
for i,l in enumerate(open(f'voice_{lang}.txt')):
 n=len(l.split());start=a[k]['a'];end=a[k+n-1]['b'];print(i+1,start,end,l.strip()[:19])
 knots.append([start,rows[i][0]]);k+=n
dur=sf.info(f'../../public/beach_whistle/voice_{lang}.wav').duration
knots.append([dur+.29,63.15])
json.dump(dict(knots=knots,frames=math.ceil((dur+.29)*30),words=a),open(f'clock_{lang}.json','w'))
