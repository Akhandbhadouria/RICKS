set -eu
.venv312/bin/python shorts/spider_bed/mascot_review.py mascot
cd out/spider_bed/mascot
python3 - <<'PY'
import json
def read(path):return json.load(open(path+'/stats.json'))
base,updated,master=read('referenceRig'),read('mascot'),read('../cinema/natural')[270:570]
assert len(base)==len(updated)==len(master)==300
assert all(a['f']==b['f']==c['f'] and a['state']==b['state'] and max(abs(x-y) for x,y in zip(b['state'],c['state']))<1e-12 for a,b,c in zip(base,updated,master))
assert all(len(a['joints'])==len(b['joints'])==36 for a,b in zip(base,updated))
delta=max(abs(x-y) for a,b in zip(base,updated) for x,y in zip(a['joints'],b['joints']))
print('300 frames, camera and scene states identical. Max coordinate deviation for 12 skeletal points:',delta)
assert delta<1e-8
PY
ffmpeg -v error -y -framerate 30 -i mascot/%04d.jpg -ss 9 -t 10 -i ../cinema/natural/Spider-Bed-19s.mp4 -map 0:v -map 1:a -t 10 -ar 48000 -c:a aac -b:a 224k -vf 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p' -colorspace bt709 -color_trc bt709 -color_primaries bt709 -c:v libx264 -threads 5 -preset veryfast -crf 15 -movflags +faststart Mascot-10s.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration,channels,r_frame_rate -of compact Mascot-10s.mp4
ffmpeg -loglevel error -y -i Mascot-10s.mp4 -vf 'fps=3,scale=124:220,tile=6x5' -frames:v 1 -q:v 2 Playback.jpg
