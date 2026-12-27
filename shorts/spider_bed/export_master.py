from pathlib import Path
import subprocess,time,json
D=Path('out/spider_bed/cinema')
master=D.parent/'Spider-Bed-Cinematic.mp4'
temp=D/'rendered.mp4'
cmd=['ffmpeg','-v','error','-y','-framerate','30','-f','image2pipe','-c:v','mjpeg','-i','pipe:0','-i',str(D/'master.m4a'),'-map','0:v','-map','1:a','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:v','libx264','-threads','4','-preset','veryfast','-crf','16','-c:a','copy','-movflags','+faststart','-metadata','title=Spider vs Stickman',str(temp)]
with subprocess.Popen(cmd,stdin=subprocess.PIPE) as child:
 for f in range(1800):
  path=D/'final'/('%04d.jpg'%f)
  end=time.monotonic()+150
  while True:
   if path.exists():
    data=path.read_bytes()
    if data.endswith(b'\xff\xd9'):break
   if time.monotonic()>end:raise RuntimeError('waiting for '+str(path))
   time.sleep(.25)
  child.stdin.write(data)
  if f%300==299:print('encoded input',f+1,flush=True)
 child.stdin.close()
 assert child.wait()==0
subprocess.run(['.venv312/bin/python','shorts/spider_bed/check_master.py'],check=True)
streams=json.loads(subprocess.check_output(['ffprobe','-v','error','-of','json','-show_entries','stream=codec_name,width,height,nb_frames,duration,channels,r_frame_rate',str(temp)]))['streams']
print(streams)
v,a=streams
assert v['width']==1080 and v['height']==1920 and v['nb_frames']=='1800' and v['r_frame_rate']=='30/1'
assert a['channels']==2 and float(a['duration'])==float(v['duration'])==60
temp.replace(master)
