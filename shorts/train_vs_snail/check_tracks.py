from faster_whisper import WhisperModel
from pathlib import Path
for name,model,code in [('final_english_video.mp4','small.en','en'),('hindi_audio_track.mp3','base','hi')]:
 m=WhisperModel(model,device='cpu',compute_type='int8',cpu_threads=4,local_files_only=True)
 segments,_=m.transcribe(str(Path('out/train_vs_snail/final')/name),language=code,beam_size=2,temperature=0,condition_on_previous_text=False,initial_prompt='अपनी शादी, इंजन, डोम, रेत, घोंघा, चर्च, बेस्ट मैन, दूल्हा, दुल्हन' if code=='hi' else None)
 for s in segments:print(code,round(s.start,2),round(s.end,2),s.text,flush=True)
 del m
