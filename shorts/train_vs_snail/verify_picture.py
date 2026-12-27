from pathlib import Path
import subprocess as sp,json,sys
out=Path("out/train_vs_snail")
r=out/'render'
jobs=json.loads((r/'chunks.json').read_text())
files=[]
for i,(lo,hi) in enumerate(jobs):
 p=r/f'c{i:02}_{lo}_{hi}.mp4'
 if not p.exists():break
 info=json.loads(sp.check_output(['ffprobe','-v','error','-count_packets','-show_streams','-of','json',p]))['streams'][0]
 assert (int(info['nb_read_packets']),info['width'],info['height'],info['r_frame_rate'])==(hi-lo+1,1080,1920,'30/1'),info
 files.append(p)
 print(p,info['nb_read_packets'],'PASS',flush=True)
if len(files)<len(jobs):sys.exit(0)
(r/'list.txt').write_text(''.join(f"file '{p.name}'\n" for p in files))
video=out/'picture.mp4'
if not video.exists():
 sp.run(['ffmpeg','-v','error','-n','-f','concat','-safe','0','-i',r/'list.txt','-c','copy','-movflags','+faststart',video],check=True)
with open(out/'decode.log','w') as log:
 sp.run(['ffmpeg','-nostdin','-xerror','-i',video,'-vf','scale=216:384,freezedetect=n=-48dB:d=0.35,blackdetect=d=0.1','-f','null','-'],stderr=log,check=True)
sp.run(['ffmpeg','-nostdin','-v','error','-i',video,'-filter:v','fps=1,scale=162:288,tile=6x4','-fps_mode','vfr','-q:v','2',out/'film_%02d.jpg'],check=True)
with open(out/'flaw.log','w') as log:
 sp.run([sys.executable,'checkers/flaw_scan.py',video,out/'flaws'],stdout=log,stderr=log)
