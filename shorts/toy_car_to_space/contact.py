from pathlib import Path
import json,subprocess as sp
p=Path('out/toy_car_to_space')
key=json.loads((p/'anchors.json').read_text())
frames=sorted(set(key+[(a+b)//2 for a,b in zip(key,key[1:])]+[2067]))
sel='+'.join('eq(n\\,%d)'%f for f in frames)
sp.run(['ffmpeg','-v','error','-i',p/'final/final_english_video.mp4','-vf','select='+sel+',scale=126:224,tile=8x4','-fps_mode','passthrough','-q:v','2',p/'verify%02d.jpg'],check=True)
