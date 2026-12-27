from faster_whisper import WhisperModel
import json, pathlib,sys
lang=sys.argv[1]
root=pathlib.Path('out/midnight_chase')
file=root/('final/final_english_video.mp4' if lang=='en' else 'hindi_audio_track.mp3')
model=WhisperModel('small.en' if lang=='en' else 'small',device='cpu',compute_type='int8',cpu_threads=3,local_files_only=True)
segments,_=model.transcribe(str(file),language=lang,word_timestamps=True,beam_size=3,condition_on_previous_text=False)
words=[]
for s in segments:
 print(s.start,s.end,s.text,flush=True)
 words.extend(dict(w=x.word.strip(),a=x.start,b=x.end) for x in s.words)
(root/f'encoded_{lang}.json').write_text(json.dumps(words,ensure_ascii=False))
