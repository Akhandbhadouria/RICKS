from pathlib import Path
from PIL import Image
import json,numpy as np
D=Path('out/spider_bed/cinema')
read=lambda mode:json.loads((D/mode/'stats.json').read_text())
trace=read('preview')
a=np.array([r['state'] for r in trace])
assert len(a)==590 and all(i==r['f'] for i,r in enumerate(trace)) and np.isfinite(a).all()
p=np.linalg.norm(np.diff(a[:,:3],axis=0),axis=1)
q=np.rad2deg(2*np.arccos(np.minimum(1,np.abs((a[1:,3:7]*a[:-1,3:7]).sum(axis=1)))))
print('peak movement',p.max(),'peak rotation',q.max())
assert p.max()<2 and q.max()<7 and min(p+q)>1e-8
for mode in ['control','second','preview']:
 ms=[r['ms'] for r in read(mode)][2:]
 print(mode,'median/p95 ms excluding first 2',np.round(np.percentile(ms,[50,95]),1))
def pixels(mode,f):
 with Image.open(D/mode/('%04d.jpg'%f)) as im:
  im.draft('RGB',(90,160))
  return np.array(im.resize((90,160)),float)
allframes=np.stack([pixels('preview',i) for i in range(590)])
diff=np.abs(np.diff(allframes,axis=0)).mean(axis=(1,2,3))
print('duplicates',sum(diff==0),'minimum brightness',allframes.mean(axis=(1,2,3)).min(),'peak change',diff.argmax())
assert min(diff)>0 and allframes.mean(axis=(1,2,3)).min()>12
for mode in ['control','second','preview']:
 for f in [216,313]:
  x=pixels(mode,f)
  print(mode,f,'upper third luminance std',round(x[:53].mean(axis=2).std(),1),'orange bottle centroid y',round(np.where((x[:,:,0]>210)&(x[:,:,1]>110)&(x[:,:,1]<202)&(x[:,:,2]<70))[0].mean()/160,3) if f==313 else '-')
