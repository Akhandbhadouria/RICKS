// tent_hideout · SOUND EFFECTS (earshot, audio/sfx_earshot.py): every cue is computed from the SAME frame numbers as the animation
// and the camera (the story clock T, the walks, the swing cadences in acting.ts), so a sound can never drift off its action.
// Levels (db) are against the voice: hits -8..-12, actions -13..-17, steps -17..-20, whooshes -18..-22, beds -24..-30.
//   npx tsx scripts/export_cues.ts tent_hideout && .venv312/bin/python -I audio/sfx_earshot.py --cues shorts/tent_hideout/sfx_cues.json --voice public/tent_hideout/voice_en.wav --out out/tent_hideout/tent_hideout_mix.wav
import { wordOf as w, FRAMES, FPS, T, WALK1, WALK3 } from "./layout";
import { CAM_KEYS } from "./camera";
import { STEP_F } from "../../kit/character/motion";

export type Cue = { f: number; sound: string; db?: number; dur?: number; events?: number; seed?: number; rate?: number; pitch?: number; pan?: number; fade_in?: number; fade_out?: number; note?: string };
const s = (f: number) => f / FPS;
const moveDur = (f: number) => { const i = CAM_KEYS.findIndex((k) => k.f >= f); const a = CAM_KEYS[Math.max(0, i - 1)], b = CAM_KEYS[i] ?? a; return Math.max(0.5, s(b.f - a.f)); };
const whoosh = (f: number, db = -20, note = "camera move"): Cue => ({ f, sound: "whoosh/soft", dur: Math.min(2.5, moveDur(f + 2) * 0.9), db, note });
/** a repeated action (a swing every `every` frames from f0 to f1, the hit `at` of the way into each cycle) */
const every = (f0: number, f1: number, period: number, at: number, cue: Omit<Cue, "f">): Cue[] => {
  const out: Cue[] = []; for (let i = 0, f = f0 + period * at; f < f1; i++, f = f0 + period * (i + at)) out.push({ ...cue, f: Math.round(f), seed: i }); return out; };
const steps = (f0: number, n: number, sound: string, db = -19, note = "steps"): Cue[] =>
  Array.from({ length: n }, (_, i) => ({ f: Math.round(f0 + STEP_F * (i + 0.7)), sound, seed: i, db, note }));

export const SFX: Cue[] = [
  // beds: the camp in the afternoon, the forest at dawn, the waterfall when we are near it
  { f: 0, sound: "knock/soft", db: -11, note: "frame 0: her head pokes through the tent flap" },
  { f: 0, sound: "wind/trees", dur: s(T.dawn[0]), db: -29, fade_in: 0.2, fade_out: 2, note: "camp ambience" },
  { f: 0, sound: "forest/morning", dur: s(FRAMES), db: -31, fade_in: 0.5, fade_out: 2, note: "birds" },
  { f: 58, sound: "knock/soft", db: -13, seed: 1, note: "she pokes in again" },
  // 0 · the dig, the tent drop, the branches
  ...every(w(0, "dig"), T.tentDown + 4, 22, 0.62, { sound: "step/gravel", db: -14, note: "the shovel bites the dirt" }),
  { f: T.tentDown, sound: "land/heavy", db: -14, note: "the tent drops into the pit" },
  ...every(T.branches[0], T.branches[1], 9, 0.5, { sound: "step/leaves", db: -18, note: "branches laid over" }),
  { f: w(0, "hideout.") - 4, sound: "sting/soft", db: -20, note: "the hideout" },
  // 1 · she walks over the branches and falls in on top of them
  ...steps(WALK1.f0, WALK1.steps, "step/grass", -19, "her steps to the branches"),
  { f: T.fall - 2, sound: "slapstick/crack", db: -11, note: "the branches snap" },
  { f: T.fall + 1, sound: "step/leaves", db: -14, seed: 9, note: "branches give way" },
  { f: T.fall + 17, sound: "land/heavy", db: -10, note: "she lands on top of them" },
  // 2 · trees, logs, dirt and moss
  whoosh(w(2, "So,") - 6, -21),
  ...every(w(2, "cut") - 14, T.logs[0] - 2, 14, 0.7, { sound: "knock/door", dur: 0.25, db: -13, note: "axe chops" }),
  { f: T.treesDown - 30, sound: "tree/fall", dur: 2.6, db: -14, fade_out: 0.6, note: "the trees come down" },
  ...every(T.logs[0], T.dirt[0], 10, 0.6, { sound: "thump/door", db: -15, note: "each log laid across the hole" }),
  ...every(T.dirt[0], w(3, "Now,"), 18, 0.6, { sound: "step/gravel", db: -16, note: "dirt shovelled on top" }),
  { f: w(2, "trap") - 4, sound: "door/open", db: -15, note: "the trap door opens" },
  // 3 · she walks right over them, humming
  ...steps(WALK3.f0, WALK3.steps, "step/lawn", -18, "her steps over the moss roof"),
  // 4-5 · inside: dark and stuffy, the pipe, the lantern
  whoosh(w(4, "But") + 2, -19, "down through the trap door"),
  { f: w(4, "But") + 10, sound: "door/creak", db: -18, note: "the hatch overhead" },
  { f: w(4, "dark"), sound: "thump/door", db: -17, seed: 3, note: "the hatch drops shut over them" },
  { f: w(4, "stuffy") - 4, sound: "mosquito/buzz", dur: 2.4, db: -25, fade_in: 0.3, fade_out: 0.6, note: "a mosquito in the stuffy cabin" },
  { f: T.pipeUp[0] + 2, sound: "metal/drop", dur: 0.6, db: -17, rate: 1.2, note: "the pipe pushed up through the moss" },
  { f: T.pipeUp[1] - 4, sound: "step/leaves", db: -19, seed: 4, note: "it breaks through the moss" },
  { f: w(5, "air"), sound: "whoosh/deep", db: -22, note: "fresh air" },
  { f: T.lantern + 6, sound: "match/strike", db: -15, note: "the lantern lit" },
  { f: T.lantern + 12, sound: "fire/camp", dur: 1.6, db: -26, fade_out: 0.8, note: "lantern flame" },
  // 6 · she trips over the pipe and yells down it (her words are the narrator's)
  whoosh(T.hatchCam[1] - 14, -20, "up out of the hatch"),
  { f: T.trip + 4, sound: "hit/metal", db: -13, rate: 0.85, note: "her foot hits the pipe" },
  { f: T.trip + 10, sound: "hurt/thud", db: -15, note: "she stumbles" },
  // 7 · the entrance moves into a hollow tree
  whoosh(w(7, "So,") - 4, -20),
  { f: T.hatchGone[0], sound: "step/gravel", db: -16, seed: 11, note: "moss over the old trap door" },
  { f: T.treeDoor, sound: "door/creak", db: -15, seed: 2, note: "the bark door swings" },
  { f: T.pipeDown[0] + 2, sound: "metal/drop", dur: 0.5, db: -18, rate: 1.3, seed: 2, note: "the pipe slid down inside the trunk" },
  { f: T.pipeDown[1] - 4, sound: "tock/wood", db: -17, note: "it settles" },
  { f: T.doorShut[0] + 8, sound: "thump/door", db: -14, note: "the bark door shuts" },
  // 8 · she spots them sneaking in
  { f: w(8, "spots") - 2, sound: "sting/reveal", db: -16, note: "spotted" },
  ...steps(w(8, "spots") - 6, 4, "step/leaves", -20, "their tiptoe steps"),
  { f: w(8, "tree.") + 6, sound: "door/creak", db: -17, seed: 3 },
  // 9 · up the trunk, the zip line, the room behind the water
  whoosh(w(9, "climb") - 4, -19, "up the trunk"),
  ...every(w(9, "climb"), w(9, "trunk,") + 6, 8, 0.5, { sound: "step/wood", db: -19, note: "climbing inside the trunk" }),
  { f: w(9, "string"), sound: "whoosh/rope", db: -15, note: "the line thrown to the cliff" },
  { f: w(9, "cliff,"), sound: "knock/soft", db: -16, seed: 5, note: "it catches on the cliff" },
  { f: T.zip[0], sound: "zipper/pull", dur: 0.6, db: -14, rate: 0.6, note: "the pulley bites" },
  { f: T.zip[0] + 4, sound: "rise/air", dur: s(T.zip[1] - T.zip[0] - 8), db: -15, fade_out: 0.2, note: "the zip ride" },
  { f: T.zip[0] + 8, sound: "stream/river", dur: s(FRAMES - T.zip[0] - 8), db: -24, fade_in: 1.5, fade_out: 1.5, note: "the waterfall" },
  { f: T.zip[1] - 6, sound: "splash/small", db: -14, note: "through the water curtain" },
  { f: T.zip[1] + 4, sound: "land/heavy", db: -16, note: "into the room" },
  // 10 · reel the rope in
  ...every(T.reel[0], T.reel[1], 14, 0.3, { sound: "zipper/pull", dur: 0.5, db: -17, note: "hand over hand" }),
  { f: w(10, "follow.") - 2, sound: "hurt/thud", db: -15, seed: 2, note: "she stamps at the pool" },
  // 11 · the drone flies in and crashes into the waterfall
  { f: w(11, "sit"), sound: "thump/soft", db: -17, note: "they sit on the bench" },
  { f: T.drone[0], sound: "mosquito/buzz", dur: s(T.drone[1] - T.drone[0] + 2), db: -17, rate: 0.55, fade_in: 0.4, note: "the drone's rotors" },
  { f: T.drone[1], sound: "splash/big", db: -10, note: "the drone hits the waterfall" },
  { f: T.drop[1] - 6, sound: "splash/plunge", db: -15, note: "into the pool" },
  // 12 · peace
  { f: w(12, "Now,"), sound: "sting/soft", db: -21, note: "the sunrise, at last" },
];
