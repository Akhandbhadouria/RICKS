// nine_reindeer · LAYOUT: the clock (timing.ts), the places on one world map (metres, snow at y = 0), and the camera keys, one per thing the
// narration names, on that word. The story runs along +x: stable → forest → drift → lake → lone pine → (camp behind) → home.
import { WORDS, SENT, TOTAL } from "./timing";
import { shot, tidy, filmCamera, clock } from "../../kit/film/direct";
import type { CamKey } from "../../kit/camera_path";
import { storyBeats, type Beat, type Secret, type Withheld } from "../../kit/film/story";
export { WORDS, SENT };
export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.56;
export type V3 = [number, number, number];
export const { wordOf, wordF } = clock(WORDS);
/** the places (x, z) */
export const YARD = [0, 0], HIDE = [32, 0.8], DRIFT = [50, 3], LAKE = { at: [68, 0], rx: 13, rz: 9 }, HOLE = { at: [61.5, 2], rx: 5.4, rz: 3 }, SANTA_AT = [66, -10.2], RIDGE = [75, -19], PINE = [100, 0], SIGN = [100.9, 6.4], LETTERS = [102.3, 3.7], CAMP = [116, -28], SALT = [114.6, -25.2], HOME = [147, 1.5];
export const PLACES = { world: [0, 0, 0] } as const;
/** story events, all from words */
export const E = {
  spotted: wordOf(0, "even"), run0: wordOf(0, "bother"), run1: wordOf(2, "forest") + 6, sit: wordOf(2, "chugging") - 4, blue: wordOf(3, "blue"), bury: wordOf(4, "bury"),
  click: [0, 1, 2].map((n) => wordOf(5, "click", n)), tendon: wordOf(5, "tendons"), smell: wordOf(6, "smell"), out: wordOf(7, "run") - 6, ice: wordOf(7, "ice"), shatter: wordOf(7, "shatters"),
  float: wordOf(8, "floats"), santa: wordOf(9, "Santa"), relax: wordOf(9, "Relax"), eight: wordOf(10, "eight"), race: wordOf(11, "race"), climb: wordOf(12, "climb") - 8, perch: wordOf(12, "males"),
  hours: SENT[13], proud: SENT[14], ram: wordOf(15, "ram"), fall: wordOf(15, "falling"), ask: SENT[16], salt: wordOf(17, "salt"), siberia: wordOf(18, "Siberia"), cocoa: SENT[19], drop: SENT[20], sign: wordOf(20, "sign"), signed: wordOf(20, "snow") + 6,
  brakes: wordOf(21, "brakes"), lick: wordOf(21, "lick"), dawn: wordOf(21, "cream") + 4, walk0: SENT[22] - 12, home: wordOf(22, "return") - 8, one: wordOf(22, "One"), nine: wordOf(22, "Nine"),
};
export const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** the first run, stable → forest */
export const RUN = { a: [0.9, 1.7], b: [31.4, 1.6] };
export const runX = (F: number) => lerp(RUN.a[0], RUN.b[0], Math.min(1, Math.max(0, (F - E.run0) / (E.run1 - E.run0))));
/** how far the pine leans toward −x (rad) */
export const leanAt = (F: number) => 0.05 * smooth(E.ram, E.ram + 14, F) + 0.62 * smooth(E.fall - 8, E.fall + 26, F) + 0.42 * smooth(E.cocoa + 8, E.drop + 6, F) + 0.44 * smooth(E.drop, E.drop + 16, F);
/** the eyeshine of the leader: dark until "blue" */
export const glowAt = (F: number) => F < E.run1 ? 0.5 : F < E.bury ? 1.5 * smooth(E.blue - 3, E.blue + 6, F) : 0.8 * (1 - smooth(E.brakes, E.lick, F));
const at = shot.at, track = (f: number, o: V3, t: V3, fov: number): CamKey => { const x = runX(f); return at(f, [x + o[0], o[1], RUN.a[1] + o[2]], [x + t[0], t[1], RUN.a[1] + t[2]], fov); };
const CLIMB_TOP = 4.4;
/** the dash over the drift onto the ice */
export const fleeX = (F: number) => lerp(DRIFT[0], 60.6, Math.min(1, Math.max(0, (F - E.out - 6) / (E.shatter - E.out - 6)))) ;
const dash = (f: number, o: V3, fov: number): CamKey => { const x = fleeX(f); return at(f, [x + o[0], o[1], 2.6 + o[2]], [x + 0.35, 0.9, 2.5], fov); };

export const CAM_KEYS: CamKey[] = tidy([
  // 1 the theft: his face and the stolen carrot, the leader's head right behind him; pull back as he bolts
  at(0, [0.75, 1.75, 4.6], [0.95, 1.72, 0], 40),
  at(wordOf(0, "steal"), [0.72, 1.74, 4.75], [0.96, 1.7, 0], 40),
  at(E.spotted, [0.6, 1.7, 5.4], [1.0, 1.65, 0], 44),
  track(E.run0 + 14, [1.2, 1.6, 6.8], [-0.9, 1.5, 0], 52),
  // 2 the gallop, tracked from the front side; the moon side opens on "sunrise"
  track(wordOf(1, "fifty"), [3.4, 1.15, 5.6], [-0.9, 1.45, 0], 54),
  track(wordOf(1, "sunrise"), [4.8, 1.0, 5.2], [-1.6, 1.75, -0.4], 56),
  track(wordOf(1, "away"), [4.2, 1.5, 6.0], [-0.6, 1.7, -0.6], 54),
  // 3 through the trunks to the hiding place, then the cocoa
  track(wordOf(2, "hide"), [3.6, 1.7, 6.2], [0, 1.6, -0.6], 53),
  at(wordOf(2, "forest") + 4, [34.2, 1.9, 6.8], [31.6, 1.5, 0], 52),
  at(wordOf(2, "cocoa"), [32.9, 1.35, 4.2], [32.05, 1.2, 0.6], 46),
  at(SENT[3] - 6, [33.1, 1.5, 3.7], [32.3, 1.3, 0.2], 46),
  // 4 past his shoulder into the dark: the eyes
  at(wordOf(3, "eyes"), [35.0, 1.6, 0.4], [36.6, 1.75, -6], 40),
  at(E.blue + 6, [35.8, 1.65, -1.6], [36.7, 1.72, -6], 34),
  at(wordOf(3, "dark") + 2, [36.1, 1.62, -2.2], [36.7, 1.72, -6], 34),
  // 5 the snow drift
  at(E.bury + 6, [51.2, 1.7, 7.2], [50, 0.75, 3], 46),
  at(wordOf(4, "breath"), [50.7, 0.75, 5.8], [50, 0.4, 3], 40),
  // 6 the clicks: snow level, the legs come in over his face; the ankle on "tendons"; back to the face
  at(E.click[0], [50.9, 0.5, 6.0], [49.9, 0.6, 3], 44),
  at(E.click[2], [51.3, 0.42, 5.7], [50.1, 0.6, 3], 44),
  at(E.tendon + 4, [51.7, 0.55, 5.2], [50.4, 0.52, 2.7], 40),
  at(wordOf(5, "bone") + 4, [51.6, 0.55, 5.1], [50.4, 0.52, 2.7], 40),
  at(wordOf(5, "face"), [50.7, 0.5, 6.3], [50, 0.62, 3], 46),
  // 7 the nose comes down to the carrot
  at(wordOf(6, "food"), [51.3, 0.75, 6.4], [49.6, 0.75, 3], 46),
  at(wordOf(6, "snow"), [51.0, 0.6, 5.6], [49.8, 0.5, 3], 40),
  // 8 up over the lake; the star of cracks
  dash(E.out + 5, [1.2, 1.6, 5.4], 50),
  dash(Math.round((E.out + E.ice) / 2) + 2, [1.8, 3.0, 6.6], 52),
  at(E.ice, [62.4, 5.2, 9.6], [60.2, 0.5, 2.2], 54),
  at(E.shatter + 6, [63.2, 4.4, 8.6], [61.2, 0.2, 2.2], 52),
  // 9 down to the water: the antlers behind him
  at(E.float, [65.0, 1.6, 7.0], [61.4, 0.6, 2.1], 50),
  at(wordOf(8, "faster"), [66.2, 1.5, 6.8], [63.1, 0.6, 2.2], 48),
  at(wordOf(8, "you"), [67.4, 1.45, 6.9], [64.1, 0.6, 2.2], 48),
  // 10 Santa on the far shore
  at(E.santa + 14, [66.9, 1.5, -4.4], [66.1, 1.35, -10.2], 44),
  at(E.relax, [66.8, 1.5, -5.0], [66.08, 1.38, -10.2], 43),
  at(wordOf(9, "friendly"), [66.7, 1.5, -5.6], [66.05, 1.4, -10.2], 42),
  // 11 the ridge behind him
  at(E.eight + 4, [69.6, 2.0, -3.6], [73, 3.4, -18], 52),
  at(wordOf(10, "up") + 4, [73.4, 2.3, -5.2], [75, 3.75, -19], 46),
  // 12 over the cyclone
  at(SENT[11] - 1, [73.8, 2.3, -4.6], [75, 3.7, -19], 46),
  at(E.race + 12, [97.5, 6.0, 15.5], [100, 1.7, 0], 50),
  at(wordOf(11, "cyclone"), [102.5, 7.2, 15.0], [100, 1.5, 0], 50),
  at(wordOf(11, "antlers"), [104.2, 4.8, 11.6], [100.2, 1.5, 0.3], 48),
  // 13 up the trunk with him
  at(E.climb + 14, [102.8, 2.8, 7.6], [100.4, 2.1, 0.4], 50),
  at(wordOf(12, "males"), [102.8, 4.8, 7.0], [100.6, 4.3, 0.2], 48),
  at(wordOf(12, "Christmas"), [103.2, 5.9, 7.6], [100.6, 3.9, 0], 52),
  // 14 the wait: a slow drift, the ring below
  at(wordOf(13, "Two"), [102.8, 5.8, 7.8], [100.6, 3.8, 0], 52),
  at(wordOf(13, "off"), [102.2, 5.3, 7.2], [100.6, 3.6, -0.2], 52),
  // 15 down to the leader's proud face
  at(wordOf(14, "aren't"), [101.0, 2.5, 1.5], [101.5, 1.95, -2.6], 44),
  at(wordOf(14, "keep"), [101.0, 2.1, 1.0], [101.5, 2.05, -2.6], 44),
  // 16 the ramming, seen whole; the tree goes
  at(E.ram, [103.6, 3.4, 9.6], [100.3, 2.7, 0], 54),
  at(E.fall, [102.6, 3.0, 11.4], [99.3, 2.7, 0], 54),
  // 17 the question, on his face
  at(wordOf(16, "stop"), [99.2, 3.5, 6.6], [97.9, 3.0, 0.2], 48),
  at(wordOf(16, "them") + 4, [98.8, 3.5, 5.4], [97.9, 3.1, 0.2], 46),
  at(wordOf(17, "can't"), [98.6, 3.6, 5.2], [97.9, 3.1, 0.2], 46),
  // 18 the answer: the salt block; 19 the camp around it
  at(E.salt - 4, [115.9, 1.5, -21.6], [114.6, 1.0, -25.2], 40),
  at(E.salt + 14, [115.8, 1.45, -22.2], [114.6, 1.0, -25.2], 38),
  at(wordOf(18, "herders"), [117.8, 3.0, -16.9], [115.7, 1.4, -26], 52),
  at(wordOf(18, "pee"), [118.2, 2.5, -17.4], [117.2, 0.95, -24.6], 52),
  // 20 back to him: the empty flask, then us
  at(wordOf(19, "drank"), [98.5, 3.0, 6.0], [97.7, 2.6, 0.2], 46),
  at(wordOf(19, "cocoa") + 2, [98.2, 2.9, 5.5], [97.6, 2.5, 0.2], 44),
  // 21 from behind: the writing appears, the nine come on
  at(E.sign - 4, [102.6, 4.6, 13.2], [101.6, 1.0, 4.4], 50),
  at(E.signed, [102.9, 5.8, 13.0], [101.8, 0.6, 4.2], 50),
  // 22 along the snow: brakes, tongues
  at(E.brakes, [102.6, 3.3, 14.6], [102.0, 0.9, 3.6], 50),
  at(E.lick + 2, [102.7, 2.6, 13.8], [102.0, 0.9, 3.7], 48),
  at(wordOf(21, "cream"), [102.8, 2.4, 13.5], [102.0, 0.9, 3.6], 48),
  // 23 sunrise: the walk home, the carrot, the nine faces
  at(E.dawn + 16, [140.2, 4.6, 15.5], [133.6, 1.4, 5], 52),
  at(wordOf(22, "puppies"), [144.8, 3.0, 13.8], [139.6, 1.4, 4.8], 52),
  at(E.home, [144.4, 2.3, 12.4], [141.6, 1.4, 5], 50),
  at(wordOf(22, "carrot"), [143.6, 1.9, 10.8], [142.2, 1.4, 5], 48),
  at(E.one + 4, [143.3, 1.65, 9.2], [142.45, 1.5, 5], 38),
  at(FRAMES - 1, [148.2, 5.4, 14.4], [139.9, 1.3, 4.9], 50),
]);
/** the flights between places */
export const SWEEPS: { f0: number; f1: number }[] = [[wordOf(3, "dark"), E.bury + 8], [wordOf(6, "snow"), E.ice], [SENT[8] + 10, E.santa + 10], [E.eight, E.race + 8], [wordOf(17, "one"), E.salt], [wordOf(18, "pee"), wordOf(19, "drank")], [wordOf(19, "cocoa"), E.sign], [wordOf(21, "cream"), E.dawn + 18]].map(([f0, f1]) => ({ f0, f1 }));
export const camAt = filmCamera(CAM_KEYS, FPS);
export { CLIMB_TOP };
/** night until the last line, then sunrise (hours: ["dawn", "night"]) */
export const nightAt = (F: number) => 1 - 0.84 * smooth(wordOf(21, "cream") - 4, E.dawn + 24, F);

export const STORY: Beat[] = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "steal", note: "the last carrot is stolen under the owner's nose" },
  { kind: "stakes", s: 1, word: "fifty", note: "it is faster than you and the night is long" },
  { kind: "attempt", s: 2, word: "hide", note: "the forest, with hot cocoa (planted)" },
  { kind: "headfake", s: 3, word: "blue", note: "it sees in the dark" },
  { kind: "attempt", s: 4, word: "bury", note: "under the snow" },
  { kind: "rehook", s: 5, word: "tendons", note: "what the clicking is" },
  { kind: "headfake", s: 6, word: "smell", note: "snow hides nothing" },
  { kind: "attempt", s: 7, word: "run", note: "the lake; the ice breaks" },
  { kind: "headfake", s: 8, word: "floats", note: "it swims faster" },
  { kind: "mock", s: 9, word: "Relax", note: "Santa is no help" },
  { kind: "rehook", s: 10, word: "eight", note: "there are nine" },
  { kind: "attempt", s: 12, word: "climb", note: "wait for the antlers to drop" },
  { kind: "headfake", s: 14, word: "aren't", note: "they are female: the antlers stay" },
  { kind: "question", s: 16, word: "stop", note: "how do you stop nine" },
  { kind: "reveal", s: 17, word: "salt", note: "the one thing they cannot resist" },
  { kind: "mechanism", s: 18, word: "herders", note: "it really works in Siberia" },
  { kind: "reveal", s: 19, word: "cocoa", note: "the plant pays off" },
  { kind: "payoff", s: 21, word: "lick", note: "nine monsters become puppies" },
]);
export const SECRETS: Secret[] = [{ name: "the salt block", at: [SALT[0], 1, SALT[1]], radius: 0.35, from: E.salt - 6 }];
export const WITHHELD: Withheld[] = [{ name: "the eyes glow blue", shown: (F) => F > SENT[2] && glowAt(F) > 0.6, from: E.blue - 2 }];
