// knife_fan_train · LAYOUT: the clock, one mountain pass in metres, what the trains and the snow do on which frame, and the camera (one key per thing the narration names).
// The pass runs along +x. z = 0: the far track, the hero's fan train. z = 5: the near track, the boss's twelve engines. The drift fills x 0..16. The passenger train stands at x 44..63 on a shelf 5 m higher.
import { WORDS, SENT, TOTAL } from "./timing"; import { shot, tidy, filmCamera, clock } from "../../kit/film/direct"; import type { CamKey } from "../../kit/camera_path"; import { storyBeats, type Beat, type Secret, type Withheld } from "../../kit/film/story"; import { sm, track } from "./stage";
export { WORDS, SENT }; export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.56; export type V3 = [number, number, number];
export const { wordOf } = clock(WORDS); const W = wordOf, S = SENT;
export const FAR = 0, NEAR = 5, DRIFT = 16, SHELF = 5, CAR = [44, 56] as const, ENGINES = 12, PITCH = 6.7;
/** height of the railway bed */
export const bed = (x: number) => SHELF * sm((x - 17) / 23);

// ---- the moments -----------------------------------------------------------------------------------------------------------------------
export const E = { boom: S[4] + 2, hit2: W(5, "hit"), hit3: W(5, "harder"), ring: [W(5, "shovels"), W(5, "ring") + 8], radio: W(6, "radio"), slam: W(7, "wedge") + 4, lever: W(9, "lever,"), touch: W(9, "touch"), stop: W(9, "stops"), back: W(11, "back"), bite: S[12], packs: W(14, "packs"), squeeze: W(15, "handful,"), layers: [W(16, "winter"), W(16, "boss"), W(16, "breaking"), W(16, "that"), W(16, "he") - 4, W(16, "building")], open: S[17], shave: W(17, "shave"), light: W(18, "headlight"), nudge: W(19, "chute"), bury: S[20] + 2, home: S[19] - 7, cup: W(20, "cup") };
/** the nose of the boss's wedge on the near track */
const ram = (F: number, hits: [number, number, number][]) => { for (const [f, from, take] of hits) if (F > f - take && F <= f) { const u = (F - f + take) / take; return from * (1 - u * u); } return null; };
const rest = track([[0, -21], [E.boom + 1, 0.5, 1], [E.boom + 26, -5, 24], [E.hit2, 0.5, 1], [E.hit2 + 18, -4.5, 16], [E.hit3, 0.5, 1], [E.hit3 + 22, -6, 20], [E.radio + 60, -24, 50], [E.slam, 0.5, 1], [E.slam + 20, -9.5, 19], [E.slam + 78, -16, 30], [W(14, "pushing") - 4, 0.2, 40], [E.packs + 14, 0.8, 50], [E.layers[0], 0.4, 6], ...E.layers.slice(1).flatMap((f, i): [number, number, number][] => [[f - 5, -2.4, 7], [f, 0.4 - 0.08 * i, 5]]), [E.open + 4, -13.5, 34], [S[18], -16, 20]]);
export const bossAt = (F: number) => ram(F, [[E.boom, -21, 46], [E.hit2, -5, 14], [E.hit3, -4.5, 14], [E.slam, -24, 46]]) ?? rest(F);
/** engine i of the row: couplings take up the shock one after the other */
export const engineAt = (F: number, i: number) => bossAt(F - i * 1.2) - i * PITCH - 2.6;
/** the hero's fan train: nose (the knives), height, and which way it looks. After the rescue it comes back the other way round */
export const heroTrain = (F: number) => { const nose = track([[0, -9], [E.touch, -0.4, 64], [E.back + 18, -3.4, 34], [E.bite, -0.1, 46], [W(12, "arc"), 2.6, 88], [W(14, "pushing"), 5, 60], [E.open + 6, 5.4, 60], [S[18], 8.6, 130], [W(18, "coal") - 6, 31, 1], [E.light + 24, 40, 80]]), home = track([[W(19, "way"), 2.2, 1], [E.bury + 40, -9.2, 190]]);
  if (F >= E.home) return { x: home(F), y: 0, dir: -1 }; const x = nose(F); return { x, y: x > 17 ? bed(x) : 0, dir: 1 }; };
/** how far the fan has eaten into the drift */
export const eaten = track([[0, 0], [E.bite, 0.3, 20], [W(12, "arc"), 2.6, 88], [W(14, "pushing"), 5, 60], [E.open + 6, 5.4, 60], [S[18], 8.6, 130], [S[18] + 20, 16, 20]]);
const spinRate = track([[0, 0.02], [E.lever + 4, 0.05, 4], [E.touch, 0.62, 30], [E.stop - 6, 0.5, 20], [E.stop + 6, 0, 10], [W(11, "ease"), 0.3, 30], [E.bite, 0.75, 20], [S[18], 0.8]]), SPIN: number[] = [0]; for (let f = 1; f <= FRAMES + 60; f++) SPIN[f] = SPIN[f - 1] + spinRate(f);
export const spinAt = (F: number) => SPIN[Math.max(0, Math.min(FRAMES + 60, Math.round(F)))];
/** snow out of the chute 0..1, and where the chute points (x, z) */
export const jetAt = track([[0, 0], [E.bite + 4, 1, 6], [S[18], 1], [S[18] + 6, 0, 6], [E.home, 0.4, 1], [E.nudge - 6, 0.4], [E.nudge + 12, 1, 14], [E.bury + 62, 0, 14]]);
export const chuteAt = (F: number): [number, number] => { const a = track([[0, 1.25], [S[14], 1.25], [E.open, 0.55, 30], [E.home, 1.9, 1], [E.nudge + 12, 2.62, 24]])(F); return [Math.cos(a), Math.sin(a)]; };
/** the drift opens like a doll's house: first its outer hump, then the slab with the near track; and the passenger car's wall */
export const humpAt = track([[0, 1], [W(14, "pushing") - 4, 0, 34]]), slabAt = track([[0, 1], [E.shave - 4, 0, 30]]), wallAt = track([[0, 1], [W(18, "train,") + 6, 0, 26]]);
/** packed layers in the cut face, 0..8 */
export const layersAt = track([[0, 0], [E.packs + 6, 2, 26], ...E.layers.map((f, i): [number, number, number] => [f + 3, 3 + i, 5])]);
export const buryAt = (F: number, i: number) => sm((F - E.bury - 2 - i * 4) / 32);
export const cupAt = track([[0, 0], [E.cup + 2, 1, 14]]), creamAt = track([[0, 0], [W(20, "topped") + 8, 1, 14]]);
/** 0 afternoon, 1 night: the rescue is at night, the way back in the morning */
export const nightAt = (F: number) => 0.86 * sm((F - W(17, "clear")) / 40) * (1 - sm((F - S[19] + 12) / 34));

// ---- the camera ------------------------------------------------------------------------------------------------------------------------
const at = shot.at, hx = (f: number) => heroTrain(f).x;
export const CAM_KEYS: CamKey[] = tidy([
  // 1 his face and the knife on the blade, back to the whole train, in on the knives
  at(0, [-5.6, 1.75, 4.3], [-8.3, 1.55, 1.5], 46), at(W(0, "fan"), [-5.0, 2.1, 4.3], [-8.7, 1.75, 0.6], 46), at(W(0, "train"), [-1.6, 3.0, 8.2], [-10.4, 2.1, 0.6], 52), at(W(0, "knife"), [-4.6, 2.3, 2.6], [-9.0, 1.9, 0.3], 46), at(W(0, "blade."), [-4.9, 2.2, 2.0], [-9.0, 1.9, 0.15], 42),
  // 2 round to the wall
  at(W(1, "mountain"), [-9.5, 4.6, 12.5], [-4.5, 2.6, 0.5], 54), at(W(1, "blocked"), [-13.5, 3.6, 10.5], [0, 3.0, 1.5], 54), at(W(1, "engine."), [-13.8, 1.5, 8.6], [-1, 3.0, 1.5], 56),
  // 3 the boss and his coffee, the answer
  at(W(2, "boss"), [-6.5, 1.75, 7.9], [-6.45, 1.4, 2.7], 46), at(W(2, "coffee:"), [-5.7, 1.65, 5.9], [-5.8, 1.42, 2.7], 42), at(W(2, "making"), [-6.6, 1.75, 8.2], [-6.62, 1.36, 2.7], 44), at(W(2, "milkshakes?") + 8, [-6.65, 1.75, 8.0], [-6.65, 1.36, 2.7], 44), at(W(2, "Both.") + 7, [-7.2, 1.65, 5.8], [-7.4, 1.5, 2.7], 42),
  // 4 twelve engines, the wedge, full speed; 5 the hit
  at(W(3, "twelve"), [-12.5, 8.4, 14.5], [-31, 1.2, 4.0], 58), at(W(3, "wedge,"), [-15.0, 2.3, 13.4], [-21.2, 1.8, 5], 52), at(W(3, "speed."), [-7.6, 2.4, 14.2], [-6.5, 2.0, 5], 54), at(E.boom + 3, [-6.6, 2.9, 14.4], [-1.6, 2.4, 4.8], 54), at(W(4, "valley"), [-10.5, 7.6, 21.5], [-3, 2.6, 2.5], 56),
  // 6 harder with every hit, the shovel
  at(E.hit2, [-6.2, 3.0, 13.4], [-1.4, 2.4, 5], 52), at(E.hit3, [-5.4, 2.4, 12.8], [-0.9, 2.1, 5.6], 50), at(W(5, "shovels"), [-2.4, 1.8, 13.0], [-0.1, 1.2, 8.9], 46), at(W(5, "it."), [-2.1, 1.7, 12.7], [-0.1, 1.2, 8.9], 44),
  // 7 the radio, then up to the buried train
  at(E.radio + 4, [-5.4, 1.85, 13.7], [-6.65, 1.3, 8.6], 46), at(W(6, "crackles:"), [-5.6, 1.9, 13.4], [-6.65, 1.35, 8.6], 45), at(W(6, "train"), [42, 11.5, 18], [50.5, 6.0, 0], 54), at(W(6, "top,"), [47.5, 8.6, 13], [50.2, 6.5, 0], 52), at(W(6, "morning."), [49.4, 7.6, 7.6], [49.4, 7.0, 1.2], 44),
  // 8 all twelve; the wedge comes back like a ball
  at(W(7, "twelve,"), [-15.5, 6.4, 18.5], [-24.5, 1.7, 4.8], 56), at(E.slam, [-7.4, 2.7, 14.2], [-2.0, 2.3, 4.9], 54), at(W(7, "ball."), [-11.4, 3.2, 17.2], [-11.6, 2.0, 5], 54),
  // 9 everybody, then him
  at(W(8, "everyone") + 6, [-10.0, 2.0, 5.4], [-4.2, 1.25, 7.65], 50), at(W(8, "at"), [-9.8, 1.95, 5.5], [-4.2, 1.25, 7.65], 48), at(S[9] + 1, [-9.3, 2.95, 5.6], [-11.6, 2.6, 0.9], 46),
  // 10 the lever, the touch, the stop
  at(E.lever, [hx(E.lever) - 0.9, 3.0, 5.4], [hx(E.lever) - 2.7, 2.5, 0.8], 45), at(E.lever + 9, [hx(E.lever + 9) - 0.9, 3.0, 5.4], [hx(E.lever + 9) - 2.5, 2.5, 0.8], 45), at(E.touch + 6, [-3.4, 3.0, 8.2], [-1.0, 2.1, 0.2], 50), at(E.stop, [-1.3, 2.7, 6.6], [-0.5, 2.05, 0.1], 48), at(W(9, "dead."), [-1.1, 2.6, 6.2], [-0.45, 2.05, 0.1], 46),
  // 11 the boss smiles; 12 back, half speed, again
  at(W(10, "boss") + 4, [-6.9, 1.7, 6.0], [-4.2, 1.45, 7.6], 42), at(S[11] - 4, [-6.7, 1.68, 6.1], [-4.2, 1.45, 7.6], 41), at(W(11, "up,"), [-4.2, 3.1, 5.8], [-5.4, 2.5, 0.9], 46), at(W(11, "speed,"), [-4.6, 3.05, 5.4], [-5.9, 2.55, 0.9], 44), at(W(11, "ease"), [-4.6, 3.3, 6.2], [-1.0, 2.25, 0.1], 52),
  // 13 the arc over the valley; 14 one against twelve
  at(W(12, "Snow"), [-9.4, 3.8, 12.8], [0.4, 4.2, 1.5], 54), at(W(12, "arc."), [-14.5, 6.6, 19.5], [1.5, 5.4, 5], 58), at(W(13, "fan"), [-9.5, 9.0, 23], [-5.5, 2.4, 2.4], 58), at(W(13, "twelve"), [-5.0, 12.0, 27], [-5.4, 1.4, 2.6], 60),
  // 15 the drift opens: what a push does
  at(W(14, "pushing"), [-0.6, 3.4, 16.6], [0.6, 2.4, 5], 52), at(W(14, "packs"), [0.9, 2.7, 12.4], [1.5, 2.2, 5], 48), at(E.squeeze, [-0.4, 1.7, 11.6], [-1.15, 1.35, 8.6], 44), at(W(15, "rock."), [-0.7, 1.65, 11.1], [-1.2, 1.38, 8.6], 40),
  // 17 all winter
  at(W(16, "winter,"), [0.2, 3.1, 15.6], [0.9, 2.3, 5], 52), at(W(16, "building"), [1.0, 2.8, 13.6], [1.7, 2.3, 5], 50),
  // 18 the knives and the chute
  at(E.shave + 2, [4.4, 2.9, 11.4], [5.4, 2.1, 0], 50), at(W(17, "throws"), [2.6, 3.8, 16.2], [6.2, 4.3, 0.6], 54), at(W(17, "track."), [4.4, 5.0, 17.4], [7.6, 4.8, 0.6], 54),
  // 19 inside the passenger train
  at(W(18, "train,"), [44, 9.0, 16], [49, 6.2, 0], 54), at(W(18, "coal"), [49.9, 7.35, 5.5], [48.6, 6.75, 0], 48), at(W(18, "headlight") + 4, [50.5, 7.5, 5.7], [46.6, 6.95, -0.2], 57), at(W(18, "appears.") + 6, [50.7, 7.55, 5.7], [46.75, 6.95, -0.2], 58),
  // 20 the way back, the fresh coffee, the chute
  at(W(19, "back,"), [-11.5, 4.6, 9.5], [0.6, 2.2, 0.3], 52), at(W(19, "has"), [-10.4, 1.85, 12.4], [-12.35, 1.4, 8.4], 44), at(W(19, "coffee,") + 6, [-10.7, 1.8, 12.1], [-12.35, 1.42, 8.4], 43), at(W(19, "turn") + 4, [hx(W(19, "turn")) + 1.0, 3.2, 6.4], [hx(W(19, "turn")) + 2.6, 2.5, 0], 48), at(E.nudge + 14, [hx(E.nudge) - 2.6, 3.4, 10.6], [hx(E.nudge) + 0.5, 3.6, 0.2], 54),
  // 21 twelve engines vanish; one cup
  at(W(20, "vanish,"), [-10.5, 10.5, 21], [-24, 1.0, 4.2], 58), at(E.cup, [-10.4, 3.5, 13.8], [-12.4, 2.5, 8.4], 46), at(W(20, "whipped"), [-11.2, 3.35, 12.2], [-12.4, 2.85, 8.4], 40), at(FRAMES - 1, [-11.3, 3.3, 11.8], [-12.4, 2.9, 8.4], 38),
]);
/** the flights between places and the quick turns, told apart from ordinary moves */
export const SWEEPS = [[W(0, "blade."), W(1, "blocked")], [W(2, "Both.") + 7, W(3, "twelve")], [W(6, "crackles:"), W(6, "top,")], [W(6, "morning."), W(7, "twelve,")], [W(7, "ball."), S[9] + 1], [W(9, "dead."), W(11, "up,")], [W(17, "track."), W(18, "coal")], [W(18, "appears.") + 6, W(19, "back,")], [W(19, "back,"), W(19, "has")], [W(19, "coffee,") + 6, W(19, "turn") + 4]].map(([f0, f1]) => ({ f0, f1 }));
const film = filmCamera(CAM_KEYS, FPS), HITS: [number, number][] = [[E.boom, 0.22], [E.hit2, 0.09], [E.hit3, 0.09], [E.slam, 0.24], [E.stop, 0.06]];
export const camAt = (F: number) => { const c = film(F); for (const [f, a] of HITS) if (F >= f && F < f + 14) { const y = a * Math.exp(-(F - f) / 4) * Math.cos((F - f) * 1.9); c.pos[1] += y; c.target[1] += y * 1.3; } return c; };

export const STORY: Beat[] = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "fan", note: "knives on a train's fan" }, { kind: "stakes", s: 1, word: "blocked", note: "the only way over the mountain is shut" }, { kind: "mock", s: 2, word: "milkshakes?", note: "the boss laughs at the fan" },
  { kind: "attempt", s: 4, word: "Boom!", note: "twelve engines ram the wall" }, { kind: "rehook", s: 5, word: "harder,", note: "every hit makes it harder" }, { kind: "stakes", s: 6, word: "train", note: "passengers, coal until morning" }, { kind: "attempt", s: 7, word: "wedge", note: "all twelve at once, and it bounces" },
  { kind: "headfake", s: 9, word: "stops", note: "the fan stops dead" }, { kind: "attempt", s: 11, word: "ease", note: "slower" }, { kind: "attempt", s: 12, word: "arc.", note: "it works, but why?" }, { kind: "question", s: 13, word: "fan", note: "how can one beat twelve" }, { kind: "mechanism", s: 14, word: "packs", note: "pushing packs snow" },
  { kind: "reveal", s: 16, word: "building", note: "he built the wall himself" }, { kind: "payoff", s: 18, word: "headlight", note: "the rescue" }, { kind: "rehook", s: 19, word: "coffee,", note: "the boss is back with a cup" }, { kind: "payoff", s: 20, word: "whipped", note: "the cup" },
]);
export const SECRETS: Secret[] = []; export const WITHHELD: Withheld[] = [{ name: "the packed layers in the cut wall", shown: (F) => layersAt(F) > 0.05, from: W(14, "pushing") }, { name: "whipped cream on the cup", shown: (F) => creamAt(F) > 0.05, from: W(20, "topped") - 8 }];
