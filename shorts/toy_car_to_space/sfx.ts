// toy_car_to_space · SOUND EFFECTS (earshot, audio/sfx_earshot.py): every cue is computed from the SAME frame numbers as the animation
// and the camera, so a sound can never drift off its action. Levels (db) are against the voice: hits -8..-12, actions -13..-17,
// steps -17..-20, whooshes -18..-22, beds -24..-30. Frame 0 must land with a sound. Find sounds: `earshot sounds --search WORDS`.
//   npx tsx scripts/export_cues.ts toy_car_to_space && .venv312/bin/python -I audio/sfx_earshot.py --cues shorts/toy_car_to_space/sfx_cues.json --voice public/toy_car_to_space/voice_en.wav --out out/toy_car_to_space/toy_car_to_space_mix.wav
//   emotion vocals (kit/sound): npx tsx scripts/emotion_cues.ts toy_car_to_space, then add --vox shorts/toy_car_to_space/vox_cues.json to the line above
import { wordOf, FRAMES, FPS, CAM_KEYS, at } from "./layout";
import { STEP_F } from "../../kit/character/motion";

/** rate: playback speed ratio (1.2 = higher and faster) · pitch: a NOTE in Hz (e.g. 440), not a ratio */
export type Cue = { f: number; sound: string; db?: number; dur?: number; events?: number; seed?: number; rate?: number; pitch?: number; pan?: number; fade_in?: number; fade_out?: number; note?: string };
const s = (f: number) => f / FPS;
/** a whoosh sized to the camera move that starts at f */
const moveDur = (f: number) => { const i = CAM_KEYS.findIndex((k) => k.f >= f); const a = CAM_KEYS[Math.max(0, i - 1)], b = CAM_KEYS[i] ?? a; return Math.max(0.5, s(b.f - a.f)); };
const whoosh = (f: number, db = -20, note = "camera move"): Cue => ({ f, sound: "whoosh/soft", dur: Math.min(2.5, moveDur(f + 2) * 0.9), db, note });

export const SFX: Cue[] = [
  { f: 0, sound: "hit/wood", db: -12, note: "frame 0 lands with a sound" },
  { f: 0, sound: "wind/trees", dur: s(FRAMES), db: -28, fade_in: 0.3, fade_out: 2, note: "land ambience" },
 {f:at[11],sound:"hit/wood",db:-12,note:"window"},
 ...[3,6,9,10,13,15,18,21,23,29,31,32,34,38,41,45,46].map(i=>whoosh(at[i-1])),
]
