// nine_reindeer · SOUND EFFECTS (earshot): every cue uses the same frame numbers as the animation (layout.ts E, the camera keys). No effect is a human voice.
import { E, FRAMES, FPS, SENT, SWEEPS, CAM_KEYS, wordOf } from "./layout";
export type Cue = { f: number; sound: string; db?: number; dur?: number; events?: number; seed?: number; rate?: number; pitch?: number; pan?: number; fade_in?: number; fade_out?: number; max?: number; note?: string };
const s = (f: number) => f / FPS;
const run = (a: number, b: number, every: number, sound: string, db: number, note: string, o: Partial<Cue> = {}): Cue[] => Array.from({ length: Math.max(1, Math.floor((b - a) / every)) }, (_, i) => ({ f: Math.round(a + every * (i + 0.6)), sound, seed: i % 4, db: db - (i % 2), note, ...o }));
const bed = (a: number, b: number, sound: string, db: number, note: string, fi = 0.4, fo = 0.6): Cue => ({ f: a, sound, dur: s(b - a), db, fade_in: fi, fade_out: fo, note });
const trot = (a: number, b: number, db: number, note: string, o: Partial<Cue> = {}): Cue => ({ f: a, sound: "horse/trot", dur: s(b - a), events: Math.max(4, Math.round((b - a) / 5)), db, fade_in: 0.15, fade_out: 0.25, rate: 0.85, note, ...o });
const fleeSteps = Math.max(6, Math.round((E.shatter - E.out) / 5.4));
export const SFX: Cue[] = [
  { f: 0, sound: "hit/wood", db: -11, note: "frame 0: the stable door post" },
  bed(0, FRAMES, "wind/trees", -28, "night wind", 0.2, 2),
  { f: wordOf(0, "steal"), sound: "whoosh/fast", db: -17, note: "the carrot is snatched" },
  { f: wordOf(0, "Santa's"), sound: "keys/jingle", db: -21, pan: 0.4, note: "harness bells behind him" },
  { f: E.spotted - 1 - 15, sound: "impact/swell", max: 1.6, db: -16, note: "he sees her" },
  // the gallop
  ...run(E.run0, E.run1, 5.2, "step/snow", -17, "his running steps"),
  trot(E.run0 + 8, E.run1 - 20, -18, "the gallop behind him", { pan: -0.4 }),
  { f: wordOf(1, "fifty"), sound: "keys/jingle", db: -20, pan: -0.4, note: "bells at the gallop" },
  // cocoa
  { f: E.sit, sound: "land/soft", db: -15, note: "sits against the trunk" },
  { f: wordOf(2, "hot") - 2, sound: "bottle/open", db: -15, note: "the flask" }, ...[0, 9, 18].map((d, i): Cue => ({ f: wordOf(2, "cocoa") - 4 + d, sound: "drip/bloop", seed: i, db: -15, rate: 0.8, note: "gulps" })),
  { f: E.blue - 1, sound: "impact/deep", db: -16, max: 1.2, note: "the eyes light up" }, { f: E.blue, sound: "shine/glint", db: -18, note: "eyeshine" },
  // the drift
  { f: E.bury, sound: "land/heavy", db: -12, note: "into the snow" }, ...run(E.bury + 2, E.bury + 16, 5, "step/snow", -15, "snow closes over him"),
  { f: wordOf(4, "breath"), sound: "heart/beat", dur: s(E.click[0] - wordOf(4, "breath") + 100), db: -17, fade_out: 0.6, note: "his heart" },
  ...E.click.map((f, i): Cue => ({ f, sound: "knuckles/crack", seed: i, max: 0.16, db: -11, note: "the ankle click" })), ...E.click.map((f): Cue => ({ f, sound: "step/snow", db: -16, rate: 0.75, note: "a hoof beside his face" })),
  { f: E.tendon, sound: "shine/glint", db: -19, note: "the x-ray" }, { f: wordOf(5, "snapping"), sound: "knuckles/crack", seed: 5, max: 0.5, db: -13, rate: 0.85, note: "the tendon snaps over the bone" },
  { f: E.smell, sound: "blow/puff", db: -14, pan: -0.3, note: "she sniffs" }, { f: E.smell + 16, sound: "blow/puff", seed: 1, db: -13, rate: 0.9, pan: -0.2, note: "sniffs closer" },
  // the lake
  { f: E.out, sound: "whoosh/fast", db: -14, note: "bursts out of the snow" }, ...run(E.out + 4, E.shatter, (E.shatter - E.out) / fleeSteps, "step/snow", -16, "his run"),
  { f: E.ice - 5, sound: "ice/crack", db: -12, note: "the star of cracks" }, { f: E.shatter, sound: "break/glass", db: -15, rate: 0.7, note: "the ice shatters" }, { f: E.shatter + 5, sound: "splash/big", db: -12, note: "through the ice" },
  bed(E.shatter + 10, E.santa, "stream/river", -22, "black water"), { f: E.float - 6, sound: "splash/big", seed: 2, db: -14, pan: -0.4, rate: 0.8, note: "she jumps in and floats" },
  ...run(E.float + 6, E.santa - 6, 15, "splash/small", -18, "swimming strokes"),
  // Santa
  { f: E.santa + 12, sound: "note/hand_bell", db: -17, note: "Santa" }, { f: E.relax, sound: "whoosh/soft", db: -19, note: "the wave" }, { f: wordOf(9, "friendly") + 8, sound: "note/hand_bell", seed: 1, db: -19, rate: 1.2, note: "his bell" },
  // the eight and the cyclone
  { f: E.eight, sound: "braam/hit", db: -15, note: "eight more on the ridge" }, { f: E.eight + 6, sound: "keys/jingle", db: -18, note: "all their bells" },
  trot(E.race, E.perch + 40, -18, "nine at the gallop"), trot(E.race + 3, E.perch + 30, -14, "nine at the gallop", { db: -21, seed: 1, rate: 0.75, pan: 0.5 }), trot(E.race + 5, E.perch + 30, -14, "nine at the gallop", { db: -21, seed: 2, rate: 0.95, pan: -0.5 }),
  bed(E.race, E.perch + 20, "wind/gale", -25, "the cyclone"),
  ...run(E.climb, E.perch + 6, 8, "knock/wood", -15, "hands and boots on the bark"),
  // the wait
  { f: wordOf(13, "One"), sound: "clock/tick", db: -13, note: "one hour" }, { f: wordOf(13, "Two"), sound: "clock/tick", seed: 1, db: -13, note: "two hours" }, { f: wordOf(13, "Nothing"), sound: "blow/puff", seed: 2, db: -19, note: "a cold puff" },
  { f: wordOf(14, "aren't"), sound: "impact/swell", max: 1.6, db: -16, note: "the twist" }, { f: wordOf(14, "females") - 1, sound: "keys/jingle", db: -18, note: "she tosses her antlers" },
  // the ramming
  ...run(E.ram - 6, E.fall, 12, "knock/wood", -14, "antlers on the trunk", { rate: 0.6 }), ...run(E.ram - 6, E.fall, 12, "impact/deep", -19, "the trunk shakes", { max: 0.8 }),
  { f: E.fall - 4, sound: "tree/fall", dur: 2.4, max: 2.4, db: -15, fade_out: 0.5, note: "the pine goes" },
  { f: E.ask + 18, sound: "floor/creak", db: -16, note: "the hanging trunk creaks" }, { f: wordOf(17, "one") - 6, sound: "floor/creak", seed: 1, db: -17, note: "creaks" },
  { f: E.salt - 15, sound: "impact/swell", max: 1.6, db: -16, note: "the answer: salt" }, bed(E.salt, SENT[19] + 6, "fire/camp", -20, "the camp fire"), ...run(E.salt + 4, E.siberia + 26, 13, "thump/soft", -19, "tongues on the salt"),
  { f: wordOf(18, "pee"), sound: "drip/drop", db: -13, note: "the yellow patch" },
  { f: wordOf(19, "drank"), sound: "bottle/open", seed: 1, db: -15, note: "the empty flask" }, { f: E.cocoa + 24, sound: "secret/reveal", db: -16, note: "the idea" },
  { f: E.drop + 14, sound: "land/heavy", db: -10, note: "he lands, the pine comes down" }, { f: E.drop + 8, sound: "impact/slam", db: -12, note: "the trunk hits the snow" },
  { f: E.sign, sound: "drink/pour", max: s(E.signed - E.sign), db: -14, note: "the writing" }, trot(E.drop + 6, E.brakes, -19, "the nine come on"),
  { f: E.brakes - 7, sound: "ice_skate/glide", max: 0.8, db: -11, note: "nine brakes" }, { f: E.brakes + 2, sound: "keys/jingle", seed: 1, db: -17, note: "bells stop" },
  ...run(E.lick, E.dawn + 8, 7, "thump/soft", -15, "nine tongues"),
  // sunrise
  bed(E.dawn, FRAMES, "forest/morning", -23, "morning", 0.8, 1.2), ...run(E.walk0 + 14, E.home, 8.5, "step/snow", -18, "the walk home"), { f: wordOf(22, "puppies"), sound: "keys/jingle", db: -18, note: "friendly bells" },
  { f: wordOf(22, "carrot"), sound: "pop/soft", db: -15, note: "the carrot" }, { f: E.one, sound: "note/hand_bell", seed: 2, db: -16, note: "one carrot" }, { f: E.nine - 15, sound: "impact/swell", max: 1.6, db: -16, note: "nine faces" },
  // the camera flights, sized to the move
  ...SWEEPS.map(({ f0, f1 }): Cue => ({ f: f0, sound: "whoosh/soft", dur: Math.min(2.2, Math.max(0.5, s(f1 - f0))), db: -19, note: "camera flight" })),
];
void CAM_KEYS;
