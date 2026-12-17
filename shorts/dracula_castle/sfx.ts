// dracula_castle · SOUND EFFECTS (earshot, audio/sfx_earshot.py): every cue is computed from the SAME frame numbers as the animation
// and the camera, so a sound can never drift off its action. Levels (db) are against the voice: hits -8..-12, actions -13..-17,
// steps -17..-20, whooshes -18..-22, beds -24..-30. Frame 0 must land with a sound. Find sounds: `earshot sounds --search WORDS`.
//   npx tsx scripts/export_cues.ts dracula_castle && .venv312/bin/python -I audio/sfx_earshot.py --cues shorts/dracula_castle/sfx_cues.json --voice public/dracula_castle/voice_en.wav --out out/dracula_castle/dracula_castle_mix.wav
//   emotion vocals (kit/sound): npx tsx scripts/emotion_cues.ts dracula_castle, then add --vox shorts/dracula_castle/vox_cues.json to the line above
import { FRAMES, FPS, CAM_KEYS, wordOf as W, SENT, DROP, SPLASH } from "./layout";

/** rate: playback speed ratio (1.2 = higher and faster) · pitch: a NOTE in Hz (e.g. 440), not a ratio */
export type Cue = { f: number; sound: string; db?: number; dur?: number; events?: number; seed?: number; rate?: number; pitch?: number; pan?: number; fade_in?: number; fade_out?: number; note?: string };
const s = (f: number) => f / FPS;
/** a whoosh sized to the camera move that starts at f */
const moveDur = (f: number) => { const i = CAM_KEYS.findIndex((k) => k.f >= f); const a = CAM_KEYS[Math.max(0, i - 1)], b = CAM_KEYS[i] ?? a; return Math.max(0.5, s(b.f - a.f)); };
const whoosh = (f: number, db = -20, note = "camera move"): Cue => ({ f, sound: "whoosh/soft", dur: Math.min(2.5, moveDur(f + 2) * 0.9), db, note });

// beds by place and hour, then every action on the frame the animation does it
const bed = (sound: string, f0: number, f1: number, db: number, note: string): Cue => ({ f: f0, sound, dur: s(f1 - f0), db, fade_in: 0.8, fade_out: 1.2, note });
export const SFX: Cue[] = [
  { f: 0, sound: "wolf/howl", db: -14, note: "frame 0 lands with a sound: the wolves" },
  bed("wind/mountain", 0, FRAMES, -27, "mountain wind all through"),
  bed("night/crickets", SENT[3] - 10, SENT[8], -30, "the first nights"),
  bed("night/crickets", SENT[12] - 10, SENT[15], -29, "the last night"),
  { f: W(0, "wolves") - 2, sound: "wolf/howl", db: -15, seed: 2, pan: -0.3 },
  { f: W(1, "his") + 22, sound: "boom/door", db: -12, note: "the gate shuts behind him" },
  { f: W(2, "lock") + 4, sound: "lock/key", db: -14, note: "he locks his door" },
  { f: W(2, "morning") + 4, sound: "door/opening", db: -16, note: "trying the gallery doors" },
  { f: W(2, "morning") + 18, sound: "lock/key", db: -17, seed: 2 },
  { f: W(2, "locked") - 6, sound: "door/opening", db: -16, seed: 3 },
  { f: W(3, "window") - 4, sound: "door/creak", db: -17, note: "the window opens" },
  { f: W(3, "freeze") - 2, sound: "sting/reveal", db: -13, note: "something on the wall" },
  { f: W(4, "crawling"), sound: "delete/sweep", events: 6, dur: 2.2, db: -17, note: "his hands and feet on the stone" },
  { f: W(5, "garlic"), sound: "hit/wood", db: -18, note: "hanging the garlic" },
  { f: W(5, "cross") + 2, sound: "hit/wood", db: -16, seed: 2, note: "the cross on the door" },
  { f: W(5, "stops") - 20, sound: "door/creak", db: -15, seed: 2, note: "the door swings open" },
  { f: W(6, "smiles") - 2, sound: "sting/soft", db: -17 },
  { f: W(8, "tear"), sound: "cloth/tear", db: -14, note: "tearing the sheets" },
  { f: W(8, "tear") + 14, sound: "cloth/tear", db: -15, seed: 2 },
  { f: W(8, "daylight"), sound: "owl/hoot", db: -22, note: "dawn: the last night bird" },
  { f: W(9, "chapel") - 6, sound: "step/stone", events: 4, dur: 1.4, db: -18, note: "creeping into the chapel" },
  { f: W(10, "open") - 1, sound: "sting/reveal", db: -10, seed: 2, note: "his eyes open" },
  { f: W(12, "wolves") - 4, sound: "wolf/howl", db: -12, seed: 3 },
  { f: W(12, "wolves") + 20, sound: "wolf/howl", db: -15, seed: 4, pan: 0.4 },
  { f: W(12, "climbs") - 4, sound: "delete/sweep", events: 7, dur: 2.4, db: -16, seed: 2, note: "climbing the wall" },
  bed("stream/river", W(13, "Well") - 20, FRAMES, -20, "the river below, louder from here on"),
  { f: W(15, "lower"), sound: "door/creak", db: -18, seed: 3, note: "the rope takes his weight" },
  { f: DROP, sound: "whoosh/deep", db: -14, note: "the drop" },
  { f: SPLASH, sound: "splash/big", db: -8, note: "into the river" },
  { f: W(16, "edge") - 2, sound: "sting/soft", db: -15, seed: 3, note: "he stops dead at the water" },
  { f: W(18, "sunrise"), sound: "success/rise", db: -17 },
  whoosh(FRAMES - 75, -21, "the aerial pull-back"),
];
