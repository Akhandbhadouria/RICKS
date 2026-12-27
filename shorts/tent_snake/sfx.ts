// tent_snake · SOUND EFFECTS: every cue sits on the frame the picture moves (layout.ts E, acting.ts keys). The owner's recording already carries its own effects, so these stay under it and leave its loud spots
// (10.4, 18.1, 19.8, 24.4, 26.7, 52.3-53, 62.8, 70.1 s) free. No effect is a human voice. Takes: audio/foley.py.
import { SENT as S } from "./timing"; import { E, FRAMES, runAt, wordOf as W } from "./layout"; void runAt;
export type Cue = { f: number; sound: string; db?: number; dur?: number; seed?: number; rate?: number; pan?: number; fade_in?: number; fade_out?: number; max?: number; loop?: number; note?: string };
const hit = (f: number, sound: string, db: number, note: string, o: Partial<Cue> = {}): Cue => ({ f: Math.round(f), sound, db, note, ...o }), n = (k: number) => Array.from({ length: k }, (_, i) => i);
const bed = (a: number, b: number, sound: string, db: number, note: string, fi = 0.5, fo = 0.6, o: Partial<Cue> = {}): Cue => ({ f: Math.round(a), sound, dur: 12, loop: (b - a) / 30, db, fade_in: fi, fade_out: fo, note, ...o });
const steps = (a: number, b: number, gap: number, db: number, note: string) => n(Math.max(1, Math.floor((b - a) / gap))).map((i) => hit(a + i * gap, "own/step", db, note, { seed: i % 6, pan: i % 2 ? 0.1 : -0.1 }));
const digs = n(Math.floor((E.dig1 - E.dig0 - 4) / 14)).flatMap((i) => [hit(E.dig0 + 5 + 14 * i, "own/dig", -9, "the spade bites", { seed: i }), hit(E.dig0 + 13 + 14 * i, "own/fall", -17, "sand flies", { seed: i, dur: 0.5 })]);
export const SFX: Cue[] = [
  bed(0, FRAMES, "own/storm", -31, "a light wind over the dunes", 0.2, 0.8),
  // the track, the desert, the snake
  hit(0, "own/cloth", -17, "frame 0: the tent stirs"), hit(W(0, "track") - 4, "own/cloth", -15, "he bends down", { seed: 1 }), hit(W(0, "track") + 5, "own/deep", -17, "the track", { dur: 0.6 }), hit(W(0, "tent,"), "own/cloth", -17, "he points", { seed: 2 }), hit(W(0, "fortress.") + 2, "own/whoosh", -17, "a fortress", { dur: 0.6 }),
  hit(W(1, "desert,") - 8, "own/gust", -15, "the wide desert", { dur: 1.4 }), hit(W(1, "tracks") + 2, "own/whoosh", -18, "down to the sand", { dur: 0.8, seed: 1 }), ...n(3).map((i) => hit(W(1, "sidewinder:") - 14 + i * 20, "own/slither", -11, "it winds along", { seed: i })), hit(W(1, "horns."), "own/rattle", -10, "the rattle", { dur: 0.7 }),
  // zip, morning
  hit(E.zip0 + 2, "own/zip", -7, "the zip closes", { dur: Math.max(0.5, (E.zip1 - E.zip0 - 4) / 30) }), hit(E.zip1 + 4, "own/cloth", -16, "he stands up, proud", { seed: 3 }), hit(W(3, "two"), "own/deep", -16, "one", { dur: 0.5, seed: 1 }), hit(W(3, "tracks."), "own/deep", -14, "two", { dur: 0.6, seed: 2 }),
  // the rope
  ...steps(S[4] - 8, S[4] + 14, 8, -15, "he goes over"), hit(E.throw0 - 3, "own/cloth", -15, "the cowboy swings", { seed: 4 }), hit(E.throw0 + 5, "own/whoosh", -12, "the rope flies", { dur: 0.6, seed: 2 }), hit(E.catch, "own/cloth", -10, "caught", { seed: 5 }), hit(E.catch + 1, "own/rope", -14, "the coil", { dur: 0.35 }), hit(W(4, "kid.") + 4, "thump/soft", -15, "kid"),
  ...steps(E.lay0 - 10, E.lay1, 10, -16, "round the tent"), ...n(3).map((i) => hit(E.lay0 + 4 + i * 12, "own/slither", -13, "the rope falls into the sand", { seed: 3 + i, dur: 0.5 })), hit(E.lay1 + 8, "own/whoosh", -18, "done", { dur: 0.5, seed: 3 }),
  hit(W(6, "straight") - 2, "own/whoosh", -17, "along the tracks", { dur: 0.7, seed: 4 }), hit(W(6, "over"), "own/slither", -13, "over the rope", { seed: 6 }),
  // between the trees
  hit(E.hang0, "own/rope", -10, "he pulls", { seed: 1 }), hit(E.hang0 + 8, "own/rope", -10, "and pulls", { seed: 2 }), hit(E.hang0 + 16, "own/rope", -11, "up", { seed: 3 }), hit(E.hang1, "own/cloth", -10, "the tent hangs", { seed: 6 }), hit(W(7, "swinging"), "own/rope", -14, "it swings", { seed: 4, dur: 0.9 }), hit(W(7, "in"), "own/gust", -14, "wind", { dur: 1.3, seed: 1 }), hit(W(7, "wind.") + 10, "own/rope", -14, "back", { seed: 5, dur: 0.9 }), bed(E.sleep, S[8] + 14, "night/crickets", -27, "night"),
  hit(W(8, "begin"), "own/rope", -17, "he leans out", { seed: 6 }), hit(W(8, "under"), "own/slither", -14, "right under him", { seed: 7 }), hit(W(8, "feet."), "own/deep", -13, "under his feet", { dur: 0.7, seed: 3 }),
  // the ditch and the water
  hit(W(9, "angry:"), "own/step", -13, "he stamps", { seed: 1 }), hit(W(9, "angry:") + 8, "own/step", -13, "and again", { seed: 2 }), ...digs, hit(E.pour + 4, "own/pour", -9, "the last water", { dur: Math.max(0.8, (E.full - E.pour) / 30) }), hit(E.pour + 8, "own/brook", -17, "it runs round", { dur: 1.6 }),
  bed(E.full + 14, S[11] + 4, "night/crickets", -23, "nothing happens", 0.4, 0.3), hit(W(10, "nothing") + 10, "own/rope", -19, "only the ropes", { seed: 7, dur: 0.9 }),
  // on your side
  ...steps(E.down + 6, W(11, "smiling,") + 14, 8, -14, "he hops down"), hit(W(11, "tiny") - 4, "own/whoosh", -18, "down to it", { dur: 0.6, seed: 5 }), ...n(3).map((i) => hit(W(11, "tiny") + 6 + i * 22, "own/slither", -13, "the tiny one", { seed: 8 + i, dur: 0.6 })), hit(W(11, "water."), "own/brook", -17, "stopped by the water", { dur: 0.8, seed: 1 }),
  hit(E.side - 10, "own/swell", -14, "wait", { dur: 0.6 }), hit(W(12, "side."), "own/deep", -9, "your side", { dur: 1.1, seed: 4 }), hit(W(13, "get"), "own/cloth", -16, "he shrugs", { seed: 7 }),
  // the letter J
  hit(W(14, "leaves") - 4, "own/whoosh", -18, "close to the sand", { dur: 0.7, seed: 6 }), ...n(4).map((i) => hit(W(14, "marks") + i * 12, "own/slither", -13, "mark after mark", { seed: 11 + i, dur: 0.4 })), hit(W(14, "hook"), "own/clink", -20, "the hook", { rate: 0.8 }), hit(W(14, "going."), "own/slither", -13, "that way", { seed: 4, dur: 0.6 }),
  hit(W(15, "check") - 4, "own/step", -15, "he looks round", { seed: 3 }), hit(W(15, "all,"), "own/step", -15, "and round", { seed: 4 }), hit(W(15, "every"), "own/whoosh", -16, "up over the camp", { dur: 0.9, seed: 7 }), hit(W(15, "away"), "own/deep", -11, "away from the tent", { dur: 1.0, seed: 5 }),
  // moving out
  hit(W(16, "nobody") + 4, "own/whoosh", -18, "down to the wall", { dur: 0.8, seed: 8 }), hit(W(16, "moving") - 8, "own/swell", -16, "closer", { dur: 0.6, seed: 1 }), ...[S[16] + 8, W(16, "through") - 4, W(16, "size") + 1].flatMap((f, i) => [hit(f + 6, "own/slither", -12, "a baby comes out", { seed: 15 + i, dur: 0.6 }), hit(f + 62, "own/step", -17, "it drops on the sand", { seed: i, max: 0.2 })]).filter((c) => c.f < 1562),
  hit(S[17] + 2, "own/whoosh", -18, "into the dark", { dur: 0.8, seed: 9 }), hit(W(17, "live") - 2, "own/slither", -12, "babies", { seed: 20 }), hit(W(17, "eighteen,") - 6, "own/slither", -13, "all of them", { seed: 21, dur: 1.2 }), hit(W(17, "dark,"), "own/rattle", -18, "the mother", { dur: 0.6, seed: 1 }),
  // the bag
  hit(S[18] + 4, "own/whoosh", -18, "back to the camp", { dur: 0.7, seed: 10 }), hit(W(18, "sleeping"), "own/cloth", -13, "the bag breathes", { seed: 8 }), hit(W(18, "bag."), "own/deep", -10, "your sleeping bag", { dur: 1.1, seed: 6 }), hit(W(18, "bag.") + 12, "own/cloth", -13, "something moves in it", { seed: 9 }),
  ...n(4).map((i) => hit(W(19, "bag") + i * 7, "own/cloth", -13 + i, "it shakes", { seed: 10 + i })), hit(E.rattle - 4, "own/rattle", -6, "the mother rattles", { dur: 1.5, seed: 2 }), hit(W(20, "leave"), "own/step", -13, "he backs off", { seed: 5 }), hit(W(20, "mother"), "own/rattle", -11, "her tent now", { dur: 0.8, seed: 3 }),
  ...steps(E.run + 3, E.there, 6, -10, "he runs"), hit(E.run + 2, "own/whoosh", -14, "off", { dur: 0.6, seed: 11 }), hit(E.run + Math.round((E.there - E.run) * 0.4), "own/brook", -12, "through the ditch", { dur: 0.5, seed: 2 }), hit(E.there + 4, "own/fall", -14, "he slides to a stop", { dur: 0.6, seed: 3 }),
  // the cowboy
  hit(W(21, "circle"), "own/rope", -17, "his circle of rope", { seed: 8, dur: 0.6 }), ...["little", "points", "straight"].map((w, i) => hit(W(21, w), "own/slither", -13, "another one goes to his boots", { seed: 24 + i, dur: 0.5 })), hit(W(21, "boots.") - 2, "own/rattle", -12, "at his boots", { dur: 0.5, seed: 4 }),
];
