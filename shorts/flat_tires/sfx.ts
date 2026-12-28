// flat_tires · SOUND EFFECTS: every cue sits on the frame the picture moves (layout.ts E). The owner's recordings are the narration, never cut; no effect is a human voice.
//   npx tsx scripts/export_cues.ts flat_tires && .venv312/bin/python -I shorts/flat_tires/takes.py && .venv312/bin/python -I audio/film_mix.py flat_tires <voice.wav> out/flat_tires/mix_en.wav
// "sea/..." = a real beach (freesound 177700 by kyles, CC0, found with Openverse), "own/..." = audio/foley.py, the others = earshot.
import { SENT as S } from "./timing"; import { E, FRAMES, wordOf as W } from "./layout";
export type Cue = { f: number; sound: string; db?: number; dur?: number; seed?: number; rate?: number; pan?: number; fade_in?: number; fade_out?: number; max?: number; loop?: number; note?: string };
const n = (k: number) => Array.from({ length: Math.max(0, k) }, (_, i) => i), sec = (a: number, b: number) => (b - a) / 30;
const hit = (f: number, sound: string, db: number, note: string, o: Partial<Cue> = {}): Cue => ({ f: Math.max(0, Math.round(f)), sound, db, note, ...o });
/** a sound that lasts from one frame to another */
const run = (a: number, b: number, sound: string, db: number, note: string, o: Partial<Cue> = {}): Cue => hit(a, sound, db, note, { loop: sec(a, b), fade_in: 0.15, fade_out: 0.3, ...o });
/** a wave: its loudest moment lands on frame f */
const wave = (f: number, k: string, pk: number, db: number, note: string, o: Partial<Cue> = {}) => hit(f - pk * 30, "sea/" + k, db, note, o);
const strokes = n(5).map((i) => W(18, "pump") + i * 9).filter((f) => f < W(18, "again") + 4);
export const SFX: Cue[] = [
  run(0, FRAMES, "sea/bed", -25, "the beach", { fade_in: 0.05, fade_out: 0.4 }),
  // 1 the air goes out
  hit(0, "own/hiss", -13, "the valve opens", { dur: 1.2, seed: 1 }), run(24, W(0, "sinking"), "own/hiss", -21, "all four tires", { dur: 2.5, seed: 2, fade_out: 0.6 }), hit(W(0, "four"), "tick/metal", -18, "the valve cap", { seed: 1 }), hit(W(0, "tide") - 2, "own/cloth", -18, "he turns to the sea", { seed: 1 }), hit(W(0, "sinking"), "own/creak", -15, "the car settles", { dur: 0.7, seed: 1 }),
  // 2 the first wave
  hit(W(1, "first") - 6, "water/plop", -18, "it creeps closer"), wave(E.lick + 6, "lick", 0.5, -14, "the first wave"), hit(W(1, "bumper.") + 13, "splash/small", -16, "at the bumper"),
  // 3 the tow truck
  run(E.roll, E.lean, "tractor/idle", -13, "a big diesel comes", { fade_in: 0.5, fade_out: 0.5, rate: 1.15 }), hit(W(2, "size"), "chain/rattle", -18, "its hook swings", { seed: 1 }), hit(E.stop, "own/hiss", -14, "the air brake", { dur: 0.6, seed: 4 }), hit(E.stop + 3, "own/thunk", -14, "it stops", { seed: 1 }), hit(E.lean - 2, "own/creak", -15, "he leans out", { dur: 0.7, seed: 12 }),
  // 4 the mocker
  run(E.lean + 4, S[4] + 10, "tractor/idle", -23, "the diesel idles", { rate: 0.9 }), hit(W(3, "Flat"), "own/cloth", -19, "a sandwich in his hand", { seed: 3 }), hit(W(3, "Planning"), "own/tap", -18, "he taps the door", { seed: 1 }), hit(W(3, "here?"), "jump/spring", -18, "very funny", { max: 0.5 }),
  // 5 the chain
  hit(E.hook - 4, "chain/rattle", -12, "the chain", { seed: 2 }), hit(E.hooked - 4, "own/clink", -11, "hooked", { rate: 0.8, seed: 1 }), run(E.floor - 4, E.slide, "tractor/idle", -13, "he floors it", { rate: 1.45, fade_in: 0.1 }), hit(E.floor + 6, "own/twang", -13, "the chain pulls tight", { rate: 0.7, seed: 1 }),
  // 6 one whole metre
  run(E.slide, E.slid, "own/slither", -13, "the car slides", { dur: 1.2, seed: 1 }), run(E.slide, W(5, "road."), "tractor/idle", -20, "the truck pulls", { rate: 1.3 }), hit(E.slid, "own/thunk", -13, "one metre", { seed: 2 }), hit(W(5, "taste"), "own/cloth", -19, "he grins", { seed: 4 }), hit(W(5, "road.") + 2, "own/tap", -17, "he pats the wheel", { seed: 9 }),
  // 7 the giant wheels
  run(E.spin - 4, E.grave, "tractor/idle", -12, "the engine screams", { rate: 1.75, fade_in: 0.1, fade_out: 0.2 }), run(E.spin, E.grave, "own/sift", -14, "sand flies", { dur: 2.5, seed: 1 }), hit(E.sand, "own/dig", -11, "the sand is thrown", { seed: 1 }), hit(E.sand + 16, "own/dig", -12, "again", { seed: 2 }), hit(W(6, "dig"), "own/dig", -12, "deeper", { seed: 3 }), hit(E.grave, "own/deep", -9, "its own grave", { dur: 0.9, seed: 1 }), hit(E.grave + 6, "own/creak", -14, "the frame groans", { dur: 0.9, seed: 3, rate: 0.7 }),
  // 8 both on one chain
  hit(W(7, "both") - 10, "whoosh/heavy", -18, "up into the air"), hit(W(7, "sinking,"), "own/creak", -14, "both go down", { dur: 0.8, seed: 5, rate: 0.8 }), hit(W(7, "chained") - 8, "chain/rattle", -12, "the chain", { seed: 2 }), hit(W(7, "heavy"), "own/deep", -12, "the heavy one", { dur: 0.7, seed: 2 }),
  // 9 the sandwich
  wave(E.jump + 6, "crash", 0.55, -7, "the wave jumps"), hit(E.window, "splash/big", -10, "through the window"), hit(E.steal, "water/plop", -13, "his sandwich goes"), hit(E.gone + 4, "splash/small", -13, "it lands", { seed: 2, rate: 0.8 }),
  // 10 the chain comes off, a toe on the gas
  hit(E.unhook, "own/clink", -11, "off the hook", { seed: 3 }), hit(E.unhook + 9, "metal/drop", -15, "it falls on the sand", { rate: 0.8 }), hit(W(9, "touch") - 6, "whoosh/heavy", -21, "to the pedal", { rate: 1.3 }), hit(E.gas, "own/creak", -18, "the pedal", { dur: 0.4, seed: 6, rate: 1.5 }), hit(W(9, "egg."), "own/tap", -17, "like an egg", { seed: 3, rate: 1.5 }),
  // 11 one turn
  hit(E.once - 14, "car_engine/start", -16, "your car wakes", { max: 1.6 }), run(E.once, E.once + 34, "own/slither", -14, "the wheels turn once", { dur: 1, seed: 3 }), hit(E.nothing, "own/boing", -15, "nothing", { seed: 1, max: 0.6 }), ...n(4).map((i) => hit(W(10, "happens.") + i * 4, "own/tap", -19, "a crab walks off", { seed: i, rate: 1.8 })),
  // 12 how
  hit(W(11, "how"), "own/cloth", -18, "hands up", { seed: 5 }), hit(W(11, "beat") - 4, "whoosh/heavy", -20, "round to the truck"), hit(W(11, "truck?"), "own/creak", -15, "the truck sinks on", { dur: 0.9, seed: 7, rate: 0.7 }),
  // 13 the hard tire
  hit(S[12] - 10, "own/whoosh", -18, "into the sand", { dur: 0.7, seed: 2 }), hit(W(12, "tire"), "own/thunk", -13, "a hard tire", { seed: 4 }), hit(W(12, "heel:"), "own/tap", -12, "a high heel", { seed: 5, rate: 1.4 }), hit(W(12, "weight"), "own/deep", -13, "all that weight", { dur: 0.6, seed: 4 }), hit(W(12, "tiny"), "tick/metal", -14, "one tiny spot", { seed: 3 }),
  // 14 every spin
  run(E.dig, W(13, "deeper.") + 8, "own/slither", -13, "it spins", { dur: 1.4, seed: 5 }), hit(W(13, "cuts"), "own/dig", -12, "it cuts", { seed: 5 }), hit(W(13, "deeper."), "own/dig", -11, "deeper", { seed: 6 }),
  // 15 the soft tire
  hit(W(14, "soft") - 4, "own/whoosh", -20, "to the soft one", { dur: 0.6, seed: 3 }), hit(E.soft, "own/hiss", -15, "the air goes", { dur: 1.1, seed: 6 }), hit(W(14, "flat,"), "toy/squeak", -19, "the rubber spreads", { rate: 0.6 }), hit(W(14, "snowshoe."), "step/snow", -12, "a snowshoe"),
  // 16 the sand holds
  hit(W(15, "car,"), "own/tap", -16, "same car", { seed: 7 }), hit(W(15, "sand,"), "own/sift", -17, "same sand", { dur: 0.6, seed: 4 }), hit(W(15, "hold"), "own/thunk", -13, "it holds", { seed: 6 }), hit(W(15, "it."), "own/lamp", -16, "it works"),
  // 17 out
  run(W(16, "press"), E.road, "tractor/idle", -19, "your engine, gently", { rate: 1.3, fade_in: 0.4, fade_out: 0.6 }), hit(W(16, "gently,"), "own/creak", -18, "the pedal", { dur: 0.4, seed: 8, rate: 1.5 }), run(E.out, E.free, "own/slither", -13, "out of the hole", { dur: 1.6, seed: 8 }), hit(E.free, "own/thunk", -13, "free", { seed: 8 }), hit(E.free + 6, "own/whoosh", -17, "away", { dur: 0.8, seed: 5 }),
  // 18 the hole
  wave(E.fill + 12, "wash", 0.5, -8, "the next wave"), hit(W(17, "fills"), "splash/big", -13, "into the hole"), hit(W(17, "top."), "bubble/rise", -13, "full"),
  // 19 the road
  hit(W(18, "road,") - 6, "own/whoosh", -20, "up to the road", { dur: 0.6, seed: 6 }), ...strokes.flatMap((f, i) => [hit(f, "own/hiss", -14, "the pump", { dur: 0.25, seed: 10 + i }), hit(f + 4, "own/thunk", -18, "the handle", { seed: 10 + i, rate: 1.4 })]), hit(W(18, "back."), "own/cloth", -17, "he looks back", { seed: 8 }),
  // 20 only the roof
  hit(S[19] - 10, "own/whoosh", -18, "out to sea", { dur: 0.8, seed: 7 }), wave(W(19, "roof,"), "roll", 0.6, -12, "the sea over the truck"), hit(W(19, "roof,"), "own/deep", -13, "only a roof", { dur: 0.7, seed: 6 }), hit(W(19, "driver,"), "water/plop", -14, "water all round"), hit(W(19, "hugging"), "toy/squeak", -17, "he hugs the tire", { rate: 0.7, seed: 1 }), hit(W(19, "tire:") + 8, "own/creak", -16, "the roof rocks", { dur: 0.8, seed: 9 }), hit(W(19, "sleeping") - 6, "own/creak", -16, "a sign", { dur: 0.5, seed: 10, rate: 1.3 }), hit(W(19, "here.") + 6, "own/boing", -13, "no sleeping here", { seed: 3 }), wave(W(19, "here.") + 22, "lick", 0.5, -14, "the last wave"),
];
