"""Regression checks for the isolated sleeveless/net pass."""
from pathlib import Path
import json,subprocess,hashlib
import numpy as np
from PIL import Image
D=Path('out/spider_bed/cinema')
def digest(file):
 return subprocess.check_output(['ffmpeg','-v','error','-i',str(file),'-map','0:a:0','-c:a','copy','-f','hash','-hash','sha256','-']).decode().strip()
def check(temp,folder='revised',source='Spider-Bed-Cinematic.mp4'):
 pair=['revised','relit'] if folder=='relit' else ['final','revised']
 before,after=[json.loads((D/sub/'stats.json').read_text()) for sub in pair]
 assert len(after)==len(before)==1800
 for key in ['state','joints','focus','f']:
  a,b=[np.asarray([row[key] for row in data]) for data in [before,after]]
  print(key,'max delta',abs(a-b).max())
  assert np.isfinite(b).all() and np.allclose(a,b,rtol=0,atol=1e-11)
 src=D.parent/source
 audio=digest(src)
 assert audio==digest(temp)
 print('Identical AAC stream',audio)
 for f in range(1800):
  with Image.open(D/folder/('%04d.jpg'%f)) as im:assert im.size==(1080,1920)
 for f in [131,258,462,710,763]:
  old,new=[np.asarray(Image.open(D/sub/('%04d.jpg'%f)).convert('RGB'),float) for sub in pair]
  print('Frame',f,'mean difference',abs(new-old).mean())
 print('PASS motion, camera, dimensions, audio')
