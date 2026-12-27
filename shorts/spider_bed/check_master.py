import json
import numpy as np
from pathlib import Path
from PIL import Image
D=Path('out/spider_bed/cinema')
trace=json.loads((D/'final/stats.json').read_text())
assert len(trace)==1800 and all(row['f']==f for f,row in enumerate(trace))
a=np.array([row['state'] for row in trace])
j=np.array([row['joints'] for row in trace]).reshape(1800,12,3)
assert np.isfinite(a).all() and np.isfinite(j).all()
q=np.rad2deg(2*np.arccos(np.minimum(1,np.abs((a[1:,3:7]*a[:-1,3:7]).sum(axis=1)))))
step=np.linalg.norm(np.diff(a[:,:3],axis=0),axis=1)
print('camera max step, degrees',step.max(),q.max())
assert step.max()<2 and q.max()<7
staging=json.loads((D/'staging/stats.json').read_text())
assert np.allclose(a[15::30,:7],np.array([r['state'][:7] for r in staging]))
for start,end,name in [(10,13.75,'oil'),(32,34,'safe'),(43.8,45.6,'sleep'),(49.8,51.45,'lift'),(57.6,59.7,'hatch')]:
 rows=j[round(start*30):round(end*30)]
 print(name,'hip travel',np.linalg.norm(np.diff(rows[:,0],axis=0),axis=1).sum(),'hand travel',np.linalg.norm(np.diff(rows[:,5],axis=0),axis=1).sum())
 if name=='oil':
  print('ankle drift',np.ptp(rows[:,9:11],axis=0).max())
  # The rig offsets ankle tips .007 local units above the foot targets.
  # Recover the scaled up axis from the two original rig anchors in look5.ts.
  shoulder=(rows[:,1]+rows[:,2])*.5-rows[:,0]
  head=rows[:,11]-rows[:,0]
  up=(.082*shoulder-.034*head)/(.872*.082-1.49*.034)
  contact=rows[:,9:11]-.007*up[:,None,:]
  print('planted foot drift',np.ptp(contact,axis=0).max())
  assert np.ptp(contact,axis=0).max()<1e-5
  assert np.allclose(contact,[[.178,.009,1.634],[.502,.009,1.506]])
assert (Path('kit/character/toon/vector/art.ts').read_bytes()==(D/'pre_full/art.ts').read_bytes())
for i in range(1800):
 with Image.open(D/'final'/('%04d.jpg'%i)) as frame: assert frame.size==(1080,1920)
print('PASS character art, pose trace, camera and 1800 source frames')
