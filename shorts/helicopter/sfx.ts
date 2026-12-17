// helicopter · SOUND EFFECTS (earshot, audio/sfx_earshot.py): every cue comes from the SAME frame numbers as the animation and the
// camera (layout.ts T, craftAt, goatAt), so a sound never drifts off its action. Levels (db) against the voice: hits -8..-12,
// actions -13..-17, steps -17..-20, whooshes -18..-22, beds -24..-30. Frame 0 lands with a sound.
import { wordOf, FRAMES, FPS, CAM_KEYS, T, craftAt } from "./layout";

export type Cue = { f: number; sound: string; db?: number; dur?: number; events?: number; seed?: number; rate?: number; pitch?: number; pan?: number; fade_in?: number; fade_out?: number; note?: string };
const s = (f: number) => f / FPS;
const moveDur = (f: number) => { const i = CAM_KEYS.findIndex((k) => k.f >= f); const a = CAM_KEYS[Math.max(0, i - 1)], b = CAM_KEYS[i] ?? a; return Math.max(0.5, s(b.f - a.f)); };
const whoosh = (f: number, db = -21, note = "camera move"): Cue => ({ f, sound: "whoosh/soft", dur: Math.min(2.5, moveDur(f + 2) * 0.9), db, note });
/** the first frame the machine's ground point is within 3 cm of the given height after f0 (touchdowns from craftAt) */
const touch = (f0: number, y: number) => { for (let f = f0; f < FRAMES; f++) if (craftAt(f).p[1] - y < 0.03) return f; return f0; };

export const SFX: Cue[] = [
  { f: 0, sound: "hit/wood", db: -13, note: "frame 0 lands with a sound" },
  { f: 0, sound: "wind/mountain", dur: s(FRAMES), db: -29, fade_in: 0.3, fade_out: 2, note: "high wind bed" },
  { f: 0, sound: "lawn_mower/run", dur: s(T.stops - 0), db: -30, fade_in: 0.2, fade_out: 0.3, note: "the little engine idles (until it stops)" },
  { f: 40, sound: "chirp/robin", db: -26, pan: -0.4 },
  whoosh(wordOf(0, "mountain") - 14, -20, "pull back to the peak"),
  { f: T.plank - 2, sound: "pop/soft", db: -15, note: "the plank lands on the mast" },
  { f: T.spin0, sound: "helicopter/rotor", dur: s(T.safely + 60 - T.spin0), db: -27, fade_in: 0.8, fade_out: 1.5, note: "the rotor chop under everything while it turns" },
  { f: wordOf(1, "slices"), sound: "whoosh/fast", db: -19, note: "the flat plank slices the air" },
  { f: T.carve, sound: "saw/wood", db: -17, dur: 1.4, note: "carving the blades" },
  { f: T.tilted, sound: "tock/wood", db: -16, note: "the blades set at their tilt" },
  { f: T.down - 6, sound: "whoosh/soft", dur: 1.0, db: -20, note: "air pushed down" },
  { f: T.up - 2, sound: "rise/air", db: -17, note: "lift-off" },
  { f: wordOf(4, "rotor"), sound: "sting/soft", db: -19 },
  { f: T.spins, sound: "whoosh/deep", db: -18, dur: 2.2, note: "the chair spins round" },
  { f: T.tail - 2, sound: "ratchet/wrench", db: -16, note: "the tail bolted on" },
  { f: T.fan, sound: "pop/soft", db: -15 },
  { f: T.upDown - 4, sound: "rise/air", db: -20 }, { f: T.dn - 4, sound: "downlifter/sub_sink", db: -21 },
  { f: T.stick - 2, sound: "lock/latch", db: -15, note: "the stick clicks in" },
  { f: T.forward - 6, sound: "whoosh/fast", db: -17, note: "fly forward" },
  { f: touch(T.forward + 20, 1.6), sound: "land/dirt", db: -14, note: "touchdown on the rocks" },
  { f: T.tip + 4, sound: "hit/wood", db: -12, note: "the chair legs tip on the rock" },
  { f: T.tip + 6, sound: "thump/soft", db: -14 },
  { f: T.tubes - 2, sound: "metal/drop", db: -14, note: "the two tubes" },
  { f: T.tubes + 10, sound: "hit/metal", db: -16, note: "it rights itself on the skids" },
  { f: T.without - 6, sound: "rise/air", db: -18 },
  { f: T.stops - 2, sound: "cough/person", db: -19, rate: 0.7, note: "NO: voice-like; replaced below" },
  { f: T.stops + 8, sound: "glitch/short", db: -18, note: "the engine dies" },
  { f: T.rushing, sound: "wind/gale", dur: s(T.land - T.rushing + 10), db: -24, fade_in: 0.4, fade_out: 0.6, note: "rushing air through the blades" },
  { f: touch(T.stops, 1.6 + 0.32), sound: "land/dirt", db: -13, note: "safe touchdown on the pad" },
  { f: T.safely + 4, sound: "success/rise", db: -18 },
  { f: T.ladder - 2, sound: "chain/rattle", db: -17, note: "the rope ladder unrolls" },
  { f: T.light - 2, sound: "switch/industrial", db: -16, note: "the searchlight" },
  { f: T.goat - 8, sound: "goat/bleat", db: -15, pan: 0.3, note: "the goat" },
  { f: T.wont + 6, sound: "goat/bleat", db: -13, pan: 0.3, rate: 0.9, note: "it won't get in" },
  { f: T.rescue, sound: "sting/reveal", db: -16, note: "every rescue helicopter" },
  whoosh(wordOf(19, "pilot") + 8, -19, "the aerial pull-back"),
  { f: T.built, sound: "success/rise", db: -17 },
].filter((c) => !c.note?.startsWith("NO:"));
