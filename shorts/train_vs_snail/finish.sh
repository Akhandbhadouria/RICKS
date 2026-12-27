set -eu
O=out/train_vs_snail
F=$O/final
V=$F/final_english_video.mp4
H=$F/hindi_audio_track.mp3
.venv/bin/python shorts/train_vs_snail/verify_picture.py
test -s "$O/picture.mp4"
ffmpeg -v error -nostdin -n -i "$O/picture.mp4" -i "$O/track_en.m4a" -map 0:v:0 -map 1:a:0 -metadata:s:a:0 language=eng -c copy -movflags +faststart "$V"
cp -n "$O/track_hi.mp3" "$H"
for f in "$V" "$H"; do
ffprobe -v error -count_packets -show_entries stream=codec_name,width,height,avg_frame_rate,r_frame_rate,nb_read_packets,duration,sample_rate,channels,bit_rate -of compact "$f"
ffmpeg -v error -xerror -nostdin -i "$f" -f null -
done
python3 scripts/youtube_meta.py train_vs_snail
ls -lh "$F"
.venv312/bin/python -I shorts/train_vs_snail/check_tracks.py > "$O/verified_words.log"
