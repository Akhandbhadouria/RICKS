#!/usr/bin/env python3
"""
Encodes the final 54-second 1080x1920 30fps MP4 for:
  "CHRISTMAS REINDEER CHASE — FULL CINEMATIC DIRECTION SCRIPT"
- Synthesizes festive 130 BPM Christmas celesta/pizzicato + sleigh bells music bed
  and beat-synced SFX matching every action cue (running hooves, tree creak,
  hovering magical whoosh, snow burst impacts, brass bell, sniff & rage hum,
  scraping snow, gift box lid creak, carrot whoosh, sleigh landing, comedic sting).
- Encodes all 1,620 rendered 1080x1920 frames + audio into H.264 + AAC MP4.
"""
import math
import os
import subprocess
import wave
import numpy as np

ROOT = "/Users/lambardaar/Downloads/cartoon-shorts_test_gemini"
OUT = os.path.join(ROOT, "out/santa_reindeer_chase")
FRAMES_DIR = os.path.join(OUT, "frames")
FFMPEG = "/opt/homebrew/bin/ffmpeg"
FFPROBE = "/opt/homebrew/bin/ffprobe"

os.makedirs(OUT, exist_ok=True)

vo_in = os.path.join(OUT, "voiceover.wav")
vo_fit = os.path.join(OUT, "voiceover_54s.wav")
bed_54 = os.path.join(OUT, "music_sfx.wav")
mix_wav = os.path.join(OUT, "full_mix.wav")
mix_mp3 = os.path.join(OUT, "full_mix.mp3")
final_mp4 = os.path.join(OUT, "santa_reindeer_chase_final.mp4")

print("1/3 Synthesizing 54.0s Christmas music bed & beat-synced SFX...")
SR = 48000
DUR = 54.0
N = int(SR * DUR)
L = np.zeros(N, dtype=np.float32)
R = np.zeros(N, dtype=np.float32)

def add_tone(start_s, dur_s, freq, amp, pan=0.0, decay=4.5, harmonics=True):
    i0 = int(start_s * SR)
    n = int(dur_s * SR)
    if i0 >= N or n <= 0:
        return
    i1 = min(N, i0 + n)
    n = i1 - i0
    tt = np.arange(n, dtype=np.float32) / SR
    env = np.minimum(1.0, tt / 0.008) * np.exp(-decay * tt)
    sig = np.sin(2.0 * np.pi * freq * tt)
    if harmonics:
        sig += 0.35 * np.sin(2.0 * np.pi * freq * 2.0 * tt) * np.exp(-decay * 1.4 * tt)
        sig += 0.14 * np.sin(2.0 * np.pi * freq * 3.0 * tt) * np.exp(-decay * 2.0 * tt)
    sig *= env * amp
    L[i0:i1] += sig * math.sqrt(0.5 * (1.0 - pan))
    R[i0:i1] += sig * math.sqrt(0.5 * (1.0 + pan))

def add_jingle(start_s, amp=0.055, dur_s=0.15, pan=0.0):
    i0 = int(start_s * SR)
    n = int(dur_s * SR)
    if i0 >= N:
        return
    i1 = min(N, i0 + n)
    n = i1 - i0
    tt = np.arange(n, dtype=np.float32) / SR
    env = np.minimum(1.0, tt / 0.004) * np.exp(-17.0 * tt)
    sig = (
        0.50 * np.sin(2.0 * np.pi * 2793.0 * tt) +
        0.40 * np.sin(2.0 * np.pi * 3520.0 * tt) +
        0.35 * np.sin(2.0 * np.pi * 4698.0 * tt) +
        0.25 * np.sin(2.0 * np.pi * 6271.0 * tt)
    ) * env * amp
    L[i0:i1] += sig * math.sqrt(0.5 * (1.0 - pan))
    R[i0:i1] += sig * math.sqrt(0.5 * (1.0 + pan))

def add_whoosh(start_s, dur_s=0.8, f0=260.0, f1=620.0, amp=0.09, pan=0.0):
    i0 = int(start_s * SR)
    n = int(dur_s * SR)
    if i0 >= N or n <= 0:
        return
    i1 = min(N, i0 + n)
    n = i1 - i0
    tt = np.arange(n, dtype=np.float32) / SR
    sig = np.sin(np.pi * tt / dur_s) * amp * np.sin(2.0 * np.pi * (f0 + (f1 - f0) * tt / dur_s) * tt)
    L[i0:i1] += sig * math.sqrt(0.5 * (1.0 - pan))
    R[i0:i1] += sig * math.sqrt(0.5 * (1.0 + pan))

beat = 60.0 / 130.0
bass_seq = [196.0, 246.94, 293.66, 246.94, 164.81, 196.0, 246.94, 196.0,
            130.81, 164.81, 196.0, 164.81, 146.83, 185.0, 220.0, 185.0]
mel_seq  = [783.99, 987.77, 1174.66, 987.77, 880.0, 783.99, 659.25, 783.99,
            1046.5, 987.77, 880.0, 783.99, 739.99, 880.0, 1174.66, 987.77]

step = 0
cur = 0.0
while cur < DUR - 0.2:
    intensity = 0.72 if 21.0 <= cur < 28.0 else (1.15 if cur >= 44.0 else 1.0)
    add_tone(cur, 0.35, bass_seq[step % len(bass_seq)], 0.085 * intensity, pan=-0.15, decay=6.5, harmonics=False)
    if step % 2 == 0:
        add_tone(cur, 0.40, mel_seq[(step // 2) % len(mel_seq)], 0.052 * intensity, pan=0.22, decay=5.0, harmonics=True)
    add_jingle(cur + beat * 0.5, amp=0.032 * intensity, dur_s=0.11, pan=0.25 if step % 2 == 0 else -0.25)
    cur += beat
    step += 1

# Beat 1 (0-7s): rapid footsteps & heavy snow hooves + whip-pan whoosh
for s in np.arange(0.2, 6.8, 0.22):
    add_tone(float(s), 0.07, 88.0 + (int(s * 10) % 3) * 14, 0.09, pan=-0.1, decay=26.0, harmonics=False)
add_whoosh(6.4, 0.65, 220.0, 480.0, amp=0.08, pan=-0.2)

# Beat 2 (7-14s): tree climb creak + hovering magical shimmer
add_tone(7.6, 0.25, 160.0, 0.07, pan=-0.2, decay=12.0, harmonics=True)
for k, f in enumerate([1046.5, 1318.5, 1568.0, 2093.0, 2637.0]):
    add_tone(10.2 + k * 0.25, 0.9, f, 0.068, pan=0.15, decay=2.5, harmonics=True)

# Beat 3 (14-21s): snow landing thud + brass bell ring
add_tone(15.0, 0.22, 95.0, 0.17, pan=-0.15, decay=14.0, harmonics=False)
for bt in [17.8, 18.4, 19.0, 19.7]:
    add_jingle(bt, amp=0.16, dur_s=0.35, pan=-0.1)
    add_tone(bt, 0.45, 1760.0, 0.085, pan=-0.1, decay=6.0, harmonics=True)

# Beat 4 (21-28s): landing thud + red-nose turbo rage swell + scraping hooves
add_tone(23.4, 0.24, 86.0, 0.18, pan=0.1, decay=13.0, harmonics=False)
i0, i1 = int(24.0 * SR), int(28.0 * SR)
tt = np.arange(i1 - i0, dtype=np.float32) / SR
swell = np.sin(np.pi * tt / 4.0) * 0.15 * np.sin(2.0 * np.pi * (65.0 + 40.0 * tt / 4.0) * tt)
L[i0:i1] += swell
R[i0:i1] += swell

# Beat 5 (28-35s): gift box dive thud & lid creak
add_tone(30.4, 0.18, 110.0, 0.18, pan=-0.2, decay=16.0, harmonics=False)
add_tone(31.2, 0.14, 240.0, 0.09, pan=-0.2, decay=14.0, harmonics=False)

# Beat 6 (35-42s): carrot flip + throw whoosh + airborne leap
add_whoosh(37.6, 0.9, 320.0, 880.0, amp=0.10, pan=0.2)
add_whoosh(39.0, 0.8, 240.0, 660.0, amp=0.08, pan=0.1)

# Beat 7-8 (42-54s): descending Santa sleigh bells, landing spray, comedic sting
for st in np.arange(44.5, 50.5, 0.32):
    add_jingle(float(st), amp=0.08, dur_s=0.22, pan=math.sin(float(st)) * 0.35)
add_tone(49.0, 0.24, 105.0, 0.16, pan=0.0, decay=12.0, harmonics=False)
for f in [523.25, 659.25, 783.99, 1046.5]:
    add_tone(52.4, 1.6, f, 0.085, pan=0.0, decay=2.0, harmonics=True)

stereo = np.stack([np.clip(L, -0.95, 0.95), np.clip(R, -0.95, 0.95)], axis=1)
pcm = (stereo * 32767.0).astype(np.int16)
with wave.open(bed_54, "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(pcm.tobytes())

if os.path.isfile(vo_in) and os.path.getsize(vo_in) > 10000:
    print("2/3 Mixing voiceover.wav + Christmas music/SFX bed...")
    orig_dur = float(
        subprocess.check_output([
            FFPROBE, "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", vo_in
        ]).decode().strip()
    )
    tempo = max(0.85, min(1.35, orig_dur / 53.2))
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error", "-i", vo_in,
        "-af", f"atempo={tempo:.4f},highpass=f=85,acompressor=threshold=-16dB:ratio=3:attack=8:release=120,loudnorm=I=-16:TP=-1.5:LRA=7,apad=whole_dur=54.0",
        "-t", "54.0", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", vo_fit
    ])
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error", "-i", vo_fit, "-i", bed_54,
        "-filter_complex", "[0:a]volume=1.18[v];[1:a]volume=0.45[b];[v][b]amix=inputs=2:duration=first:dropout_transition=0,alimiter=limit=0.92:attack=5:release=60[out]",
        "-map", "[out]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", mix_wav
    ])
else:
    print("2/3 Mastering Christmas music + beat-synced SFX track...")
    subprocess.check_call([
        FFMPEG, "-y", "-v", "error", "-i", bed_54,
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=7,alimiter=limit=0.92:attack=5:release=60",
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", mix_wav
    ])

subprocess.check_call([
    FFMPEG, "-y", "-v", "error", "-i", mix_wav,
    "-c:a", "libmp3lame", "-b:a", "256k", "-ar", "48000", "-ac", "2", mix_mp3
])

print("3/3 Encoding 1080x1920 30fps H.264 + AAC MP4...")
subprocess.check_call([
    FFMPEG, "-y", "-v", "error",
    "-framerate", "30", "-start_number", "0",
    "-i", os.path.join(FRAMES_DIR, "%05d.jpg"),
    "-i", mix_wav,
    "-c:v", "libx264", "-preset", "medium", "-crf", "17",
    "-pix_fmt", "yuv420p",
    "-vf", "scale=out_color_matrix=bt709:out_range=tv",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
    "-movflags", "+faststart", "-shortest",
    final_mp4
])

probe = subprocess.check_output([
    FFPROBE, "-v", "error",
    "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels:format=duration,size",
    "-of", "compact", final_mp4
]).decode().strip()
print("FINAL_MP4_READY:", final_mp4)
print(probe)
