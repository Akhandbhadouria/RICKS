// killer_reindeer · SOUND EFFECTS (earshot, audio/sfx_earshot.py): every cue is computed from the SAME frame numbers as the animation
// and the camera, so a sound can never drift off its action. Levels (db) are against the voice: hits -8..-12, actions -13..-17,
// steps -17..-20, whooshes -18..-22, beds -24..-30. Frame 0 must land with a sound. Find sounds: `earshot sounds --search WORDS`.
//   npx tsx scripts/export_cues.ts killer_reindeer && .venv312/bin/python -I audio/sfx_earshot.py --cues shorts/killer_reindeer/sfx_cues.json --voice public/killer_reindeer/voice_en.wav --out out/killer_reindeer/killer_reindeer_mix.wav
//   emotion vocals (kit/sound): npx tsx scripts/emotion_cues.ts killer_reindeer, then add --vox shorts/killer_reindeer/vox_cues.json to the line above
import { wordOf, FRAMES, FPS, CAM_KEYS, WALK } from "./layout";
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
  { f: 30, sound: "chirp/robin", db: -24, pan: -0.4 },
  { f: wordOf(0, "gone") - 2, sound: "impact/swell", db: -13, note: "the shock" },
  whoosh(wordOf(1, "square") - 20),
  ...Array.from({ length: WALK.steps }, (_, i) => ({ f: Math.round(WALK.f0 + STEP_F * (i + 0.7)), sound: "step/grass", seed: i, db: -19, note: "his steps (the walker plants a foot every STEP_F frames)" })),
  whoosh(wordOf(2, "hill") - 30, -19),
  { f: wordOf(3, "roof"), sound: "sting/reveal", db: -14, note: "the reveal" },
  { f: wordOf(4, "storm"), sound: "wind/gale", dur: 3.5, db: -20, fade_in: 0.4, fade_out: 1 },
  { f: wordOf(5, "door"), sound: "door/creak", db: -14 },
  whoosh(FRAMES - 75, -21, "the aerial pull-back"),
];
