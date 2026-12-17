// ghost_army · SOUND EFFECTS (earshot, audio/sfx_earshot.py): every cue is computed from the SAME frame numbers as the animation
// and the camera, so a sound can never drift off its action. Levels (db) are against the voice: hits -8..-12, actions -13..-17,
// steps -17..-20, whooshes -18..-22, beds -24..-30. Frame 0 must land with a sound. Find sounds: `earshot sounds --search WORDS`.
//   npx tsx scripts/export_cues.ts ghost_army && .venv312/bin/python -I audio/sfx_earshot.py --cues shorts/ghost_army/sfx_cues.json --voice public/ghost_army/voice_en.wav --out out/ghost_army/ghost_army_mix.wav
//   emotion vocals (kit/sound): npx tsx scripts/emotion_cues.ts ghost_army, then add --vox shorts/ghost_army/vox_cues.json to the line above
import { wordOf, SENT, FRAMES, FPS, CAM_KEYS, DOZER, PLANE } from "./layout";

/** rate: playback speed ratio (1.2 = higher and faster) · pitch: a NOTE in Hz (e.g. 440), not a ratio */
export type Cue = { f: number; sound: string; db?: number; dur?: number; events?: number; seed?: number; rate?: number; pitch?: number; pan?: number; fade_in?: number; fade_out?: number; note?: string };
const s = (f: number) => f / FPS;
const moveDur = (f: number) => { const i = CAM_KEYS.findIndex((k) => k.f >= f); const a = CAM_KEYS[Math.max(0, i - 1)], b = CAM_KEYS[i] ?? a; return Math.max(0.5, s(b.f - a.f)); };
const whoosh = (f: number, db = -20, note = "camera move"): Cue => ({ f, sound: "whoosh/soft", dur: Math.min(2.5, moveDur(f + 2) * 0.9), db, note });

export const SFX: Cue[] = [
  { f: 0, sound: "shine/air", db: -13, dur: s(wordOf(0, "tank")), events: Math.max(1, Math.round(wordOf(0, "tank") / 11.4)), note: "frame 0: the pump, one breath per stroke (acting sin(F*0.55))" },
  { f: 0, sound: "wind/trees", dur: s(FRAMES), db: -28, fade_in: 0.3, fade_out: 2, note: "land ambience" },
  { f: wordOf(0, "army") - 2, sound: "pop/soft", db: -11, note: "the whole park pops up" },
  whoosh(wordOf(1, "enemy") - 24),
  { f: PLANE[0].f0, sound: "pass/jet", rate: 0.75, dur: s(PLANE[0].f1 - PLANE[0].f0), db: -18, fade_in: 1, fade_out: 1 },
  { f: DOZER.f0, sound: "tractor/idle", dur: s(DOZER.f1 - DOZER.f0 + 10), db: -15, fade_out: 0.6 },
  { f: SENT[4], sound: "night/crickets", dur: s(SENT[9] - SENT[4]), db: -26, fade_in: 1, fade_out: 1 },
  { f: wordOf(5, "play") - 2, sound: "tractor/idle", rate: 0.8, dur: s(SENT[7] + 30 - wordOf(5, "play")), db: -17, fade_out: 1, note: "the recordings from the speakers: engines" },
  { f: wordOf(5, "play") - 6, sound: "crackle/vinyl", dur: s(SENT[7] + 30 - wordOf(5, "play")), db: -24, fade_out: 1, note: "the record" },
  { f: wordOf(8, "tapping") - 30, sound: "countdown/beep", dur: 3, events: 9, db: -19 },
  { f: SENT[9], sound: "cafe/busy", dur: s(SENT[11] - SENT[9]), db: -24, fade_in: 0.6, fade_out: 0.8 },
  whoosh(SENT[11] - 4, -19),
  { f: PLANE[1].f0, sound: "pass/jet", rate: 0.75, dur: s(PLANE[1].f1 - PLANE[1].f0), db: -17, fade_in: 1, fade_out: 1 },
  { f: wordOf(13, "find"), sound: "camera/shutter", db: -12, note: "the photo flash" },
  { f: wordOf(14, "move") - 10, sound: "tractor/idle", rate: 0.85, dur: 2.6, db: -17 },
  { f: wordOf(15, "lift"), sound: "boom/deep", db: -13, note: "the lift" },
  { f: wordOf(17, "ghost"), sound: "sting/reveal", db: -14 },
  whoosh(SENT[19] + 60, -19, "the flight east"),
  { f: SENT[19], sound: "tractor/idle", rate: 0.7, dur: s(FRAMES - SENT[19]), db: -18, fade_in: 1 },
  // fill every stretch > 4 s with an action sound (from the words the animation is keyed on)
  { f: wordOf(4, "listens"), sound: "step/grass", events: 3, dur: 1.2, db: -19, note: "the observer shifts on the far bank" },
  { f: wordOf(5, "truck") - 2, sound: "slam/door", db: -13, note: "the truck door" },
  { f: wordOf(5, "speakers"), sound: "metal/drop", db: -16, rate: 1.2, note: "the horns clank into place" },
  whoosh(wordOf(6, "miles") - 12, -19, "the sound carries"),
  { f: wordOf(7, "radios"), sound: "blip/soft", events: 4, dur: 1.2, db: -18, note: "radio blips" },
  { f: wordOf(9, "brag"), sound: "cup/set", db: -15, note: "a cup set down at the café" },
  { f: wordOf(10, "patches"), sound: "glass/clink", db: -17 },
  whoosh(wordOf(12, "seen") - 8, -19),
  { f: wordOf(13, "hide"), sound: "pop/pluck", db: -20, note: "a light accent on \"hide\"" },
  { f: wordOf(15, "general"), sound: "step/lawn", events: 2, dur: 0.8, db: -18, note: "the general steps forward" },
  { f: wordOf(15, "jeep"), sound: "slam/door", db: -15, note: "the painted jeep" },
  { f: wordOf(15, "bicycles"), sound: "bell/bike", db: -14, note: "the farmers' bells" },
];
