set -eu
o=out/toy_car_to_space
f=$o/final
v=$f/final_english_video.mp4
ffmpeg -nostdin -n -v error -i "$o/master.mp4" -i "$o/english.m4a" -map 0:v:0 -map 1:a:0 -c copy -movflags +faststart "$v"
cp -n "$o/hindi.mp3" "$f/hindi_audio_track.mp3"
for file in "$v" "$f/hindi_audio_track.mp3"; do
 ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,r_frame_rate,duration -of compact "$file"
done
.venv/bin/python checkers/hit_scan.py "$o/master.log" --cam "$o/camera.json"
.venv/bin/python checkers/flaw_scan.py "$v" "$o/scan" --meta shorts/toy_car_to_space/flaw_meta.json --print 6 --sheets 0 || echo "Review scan output"
ffmpeg -hide_banner -nostats -i "$v" -vf 'blackdetect=d=0.03:pix_th=0.06,freezedetect=n=-50dB:d=0.5' -af 'ebur128=peak=true' -f null - >"$o/verify.log" 2>&1
grep -E 'black_start|freeze_start|Error' "$o/verify.log" || true
tail -14 "$o/verify.log"
ls -lh "$f"
