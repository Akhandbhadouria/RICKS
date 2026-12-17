// raising_chicago · SOUND EFFECTS (earshot, audio/sfx_earshot.py): every cue is computed from the SAME frame numbers as the animation
// and the camera, so a sound can never drift off its action. Levels (db) are against the voice: hits -8..-12, actions -13..-17,
// steps -17..-20, whooshes -18..-22, beds -24..-30. Frame 0 must land with a sound. No sound that sounds like a voice (no laughs).
//   npx tsx scripts/export_cues.ts raising_chicago && .venv312/bin/python -I audio/sfx_earshot.py --cues shorts/raising_chicago/sfx_cues.json --voice public/raising_chicago/voice_en.wav --out out/raising_chicago/raising_chicago_mix.wav
import { FRAMES, FPS, CAM_KEYS, SENT, wordOf, LIFT_F0, LIFT_F1, WHISTLE_F, wagonX } from "./layout";
import { STEP_F } from "../../kit/character/motion";

export type Cue = { f: number; sound: string; db?: number; dur?: number; events?: number; seed?: number; rate?: number; pitch?: number; pan?: number; fade_in?: number; fade_out?: number; note?: string };
const s = (f: number) => f / FPS;
/** a whoosh sized to the camera move that starts at f */
const moveDur = (f: number) => { const i = CAM_KEYS.findIndex((k) => k.f >= f); const a = CAM_KEYS[Math.max(0, i - 1)], b = CAM_KEYS[i] ?? a; return Math.max(0.5, s(b.f - a.f)); };
const whoosh = (f: number, db = -20, note = "camera move"): Cue => ({ f, sound: "whoosh/soft", dur: Math.min(2.5, moveDur(f + 2) * 0.9), db, note });
const sq = wordOf(1, "squirt"), planks = wordOf(0, "planks");
// the whistle steps of the lift (same clock as liftAt / leverAt / whistleAt)
const steps: number[] = []; for (let f = LIFT_F0; f < LIFT_F1; f += WHISTLE_F) steps.push(f);

export const SFX: Cue[] = [
  { f: 0, sound: "step/mud", db: -10, note: "frame 0 lands with a sound: a boot in the mud" },
  { f: 0, sound: "city/distant", dur: s(SENT[11]), db: -29, fade_in: 0.3, fade_out: 2, note: "1850s town bed" },
  { f: 0, sound: "wind/trees", dur: s(FRAMES), db: -30, fade_in: 0.3, fade_out: 2, note: "air" },
  // the wagon creaking through the mud (it moves until sq + 60)
  { f: 4, sound: "door/creak", db: -22, rate: 0.7, pan: -0.3, note: "wagon wheels creak" },
  ...[0, 1, 2, 3].map((i) => ({ f: 10 + Math.round(i * STEP_F * 2), sound: "step/mud", seed: i, db: -21, note: "the carter's boots" })),
  ...[0, 1, 2, 3, 4].map((i) => ({ f: planks - 8 + i * 4, sound: "hit/wood", seed: i, db: -14 - i, note: "planks slap down" })),
  { f: wordOf(1, "sink") - 2, sound: "downlifter/sub_sink", db: -17, note: "the planks sink" },
  { f: sq, sound: "splash/big", db: -10, note: "sewage squirts up through the cracks" },
  { f: sq + 4, sound: "splash/small", db: -15, pan: 0.2 },
  { f: sq + 60, sound: "thump/soft", db: -14, note: "wagon sticks" },
  whoosh(SENT[2] - 8, -19, "rise to the aerial over the lake"),
  { f: SENT[2] + 10, sound: "waves/rocks", dur: 3, db: -24, fade_in: 0.5, fade_out: 1, note: "the lake" },
  whoosh(SENT[3] - 10, -20),
  ...[0, 1, 2, 3].map((i) => ({ f: wordOf(3, "brick") + i * 6, sound: "tock/wood", seed: i, db: -16, note: "bricks laid" })),
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ f: wordOf(3, "buries") + i * 9, sound: "land/dirt", seed: i, db: -15 - (i % 2), note: "dirt shovelled over the sewer" })),
  { f: wordOf(4, "drains"), sound: "stream/river", dur: 1.6, db: -21, fade_out: 0.6, note: "the street drains" },
  ...[0, 1, 2, 3].map((i) => ({ f: SENT[4] - 6 + i * 11, sound: "step/wood", seed: i, db: -18, note: "the lady down the ladder rungs" })),
  { f: wordOf(5, "laughs"), sound: "slapstick/crack", db: -18, note: "the rival's cane-tap of a laugh (no voice)" },
  { f: wordOf(6, "lift"), sound: "impact/swell", db: -12, note: "the decision" },
  ...[0, 1, 2, 3].map((i) => ({ f: SENT[7] + 2 + i * 12, sound: "land/dirt", seed: 10 + i, db: -17, note: "the crews dig under the walls" })),
  whoosh(wordOf(7, "jackscrews") - 22, -19, "drop into the trench"),
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ f: wordOf(7, "jackscrews") - 4 + i * 5, sound: "metal/drop", seed: i, db: -14 - i, note: "screws slid in" })),
  { f: wordOf(7, "lever"), sound: "chain/rattle", db: -19, note: "lever bars" },
  { f: wordOf(8, "man") , sound: "ratchet/wrench", db: -17, dur: 1.4, note: "one man strains" },
  whoosh(wordOf(9, "lift") - 20, -19),
  whoosh(wordOf(10, "screw") - 14, -20, "down to the macro"),
  { f: wordOf(10, "ramp"), sound: "pop/soft", db: -14, note: "the ramp graphic appears" },
  { f: wordOf(10, "ramp") + 8, sound: "rise/air", db: -17, note: "the ramp winds round the pole" },
  { f: wordOf(11, "around") - 10, sound: "ratchet/wrench", dur: 1.6, db: -18, note: "the long way around" },
  { f: wordOf(11, "hair"), sound: "tick/metal", db: -15, note: "up a hair" },
  { f: wordOf(11, "advantage"), sound: "sting/reveal", db: -13, note: "mechanical advantage" },
  // the lift: a whistle and a ratchet click on every step
  ...steps.map((f, i) => ({ f, sound: "whistle/referee", db: i === 0 ? -11 : -17, seed: i, note: "the whistle" })),
  ...steps.map((f, i) => ({ f: f + 6, sound: "ratchet/wrench", dur: 0.5, db: -18, seed: i, note: "every lever turns together" })),
  { f: LIFT_F0 + 4, sound: "rumble/quake", dur: s(LIFT_F1 - LIFT_F0), db: -26, fade_in: 0.5, fade_out: 1, note: "the building creaks up" },
  { f: wordOf(13, "late"), sound: "door/creak", db: -15, rate: 0.6, note: "the late corner strains" },
  { f: wordOf(13, "crack"), sound: "break/rock", db: -10, note: "the walls crack" },
  { f: wordOf(14, "coffee"), sound: "cup/set", db: -14, note: "coffee upstairs" },
  { f: wordOf(14, "noticing"), sound: "cutlery/plate", db: -20 },
  ...[0, 1, 2].map((i) => ({ f: wordOf(15, "foundation") - 4 + i * 7, sound: "land/heavy", seed: i, db: -14, note: "stone foundation set" })),
  { f: wordOf(16, "tremont"), sound: "success/rise", db: -15, note: "the real Tremont House" },
  whoosh(SENT[17] - 20, -19, "out to the river"),
  { f: SENT[17], sound: "stream/river", dur: s(FRAMES - SENT[17]), db: -22, fade_in: 0.5, fade_out: 1.5, note: "the river" },
  { f: wordOf(18, "backward") - 6, sound: "whoosh/deep", db: -15, note: "the river turns" },
  { f: wordOf(18, "backward"), sound: "slam/title", db: -12, note: "the punchline" },
  whoosh(FRAMES - 75, -21, "the aerial pull-back"),
];
void wagonX;
