import json,subprocess
from pathlib import Path
p=Path('out/toy_car_to_space')
q=Path('shorts/toy_car_to_space')
w=json.loads((p/'source_en.json').read_text())
assert len(w)==235
for a in w:
 for k in 'ab':a[k]=round(a[k]/1.024,5)
w[-1]['b']=68.62
(q/'words_en.json').write_text(json.dumps(w))
subprocess.run(['python3','audio/make_timing.py',str(q)],check=True)
