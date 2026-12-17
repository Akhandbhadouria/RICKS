// turtle · LAYOUT: the clock (timing.ts), the places on one world map, the Turtle's own clock (where it is, how deep, what
// its screw, drill and keg are doing) and the camera keys (one key per thing the narration names, on that word).
// Map (metres, y up, sea at 0): the colony's shore z ≤ 0 with a wooden pier out to z 14; the Turtle moored at the pier end;
// the British warship anchored broadside at z 62 (keel at y −4.2, waterline at 0); the far shore z ≥ 150; sea bed at y −10.
import { WORDS, SENT, TOTAL } from "./timing";
import { shot, follow, tidy, filmCamera, clock } from "../../kit/film/direct";
import type { CamKey } from "../../kit/camera_path";
import { storyBeats, type Beat, type Secret, type Withheld } from "../../kit/film/story";
export { WORDS, SENT };

export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.6;
export type V3 = [number, number, number];
export const LAND = 1.6;
export const MAINLAND = { x: [-160, 200] as [number, number], z: [-260, 0] as [number, number] };
export const FARBANK = { x: [-200, 260] as [number, number], z: [150, 420] as [number, number] };
export const SEABED = -10;
export const PLACES = { dock: [3.5, 0, 12], ship: [30, -4.2, 62], town: [0, LAND, -14] } as const;
export type Place = keyof typeof PLACES;
/** the pier: from the shore (z 0) to z 15, x −1.5..1.5, deck at the land's height */
export const PIER = { x: 0, w: 3, z1: 15, y: LAND };
export const SHIP_AT: V3 = [30, -4.2, 62];
/** the ship's deck (world y) and the rail on the dock side (z) */
export const DECK_Y = SHIP_AT[1] + 9.4, SHIP_SIDE_Z = SHIP_AT[2] - 6.1;
export const { wordOf, wordF } = clock(WORDS);

const sm = (k: number) => { const c = Math.min(1, Math.max(0, k)); return c * c * (3 - 2 * c); };
const ramp = (F: number, a: number, b: number) => sm((F - a) / Math.max(1, b - a));
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ---------------- the Turtle's clock ----------------
// The model's nose (+x) points along +z (rotation.y −π/2), always: the pilot faces +z. The near hull half (the cutaway) is on world −x.
/** floating at the pier (hull top 0.7 m out), sunk to the tower, under the ship (the drill can reach the hull) */
export const Y_FLOAT = -0.6, Y_SUB = -3.6, Y_DEEP = -5.2, Y_CRUISE = -2.05, Y_UNDER = -7.95;
const DOCK_T: V3 = [-3.5, Y_FLOAT, 12];
export const ATTACK1: V3 = [26, Y_UNDER, 62], ATTACK2: V3 = [36, Y_UNDER, 62];
/** keyed waypoints: [frame, position] (smoothstep between them) */
const TK = (): [number, V3][] => [
  [0, DOCK_T],
  [wordOf(2, "floats") - 4, DOCK_T],
  [wordOf(2, "floats") + 8, [-3.5, Y_FLOAT + 0.45, 12]],
  [wordOf(2, "sneak"), DOCK_T],
  [wordOf(3, "sink") - 6, DOCK_T],
  [wordOf(3, "sink") + 40, [-3.5, Y_SUB, 12]],
  [wordOf(4, "pushes"), [-3.5, Y_SUB, 12]],
  [wordOf(4, "rise") + 10, [-3.5, Y_SUB + 1.0, 12]],
  [SENT[5], [-3.5, Y_SUB + 0.6, 12]],
  [wordOf(5, "oars"), [-3.5, Y_DEEP, 12.6]],
  [wordOf(6, "crank"), [-3.5, Y_DEEP, 13.2]],
  [SENT[9] - 10, [-3.5, Y_DEEP, 26]],
  [wordOf(9, "cruise"), [-2.5, Y_CRUISE, 29]],
  [SENT[11] - 10, [16, Y_CRUISE, 48]],
  [wordOf(12, "drill") - 6, ATTACK1],
  [wordOf(12, "gone") - 2, ATTACK1],
  [SENT[13] + 30, [26, Y_UNDER, 53]],
  [SENT[14] - 14, [26, Y_UNDER, 53]],
  [wordOf(14, "built") + 6, [26, Y_FLOAT, 50]],
  [SENT[16] - 6, [28, Y_FLOAT, 51]],
  [wordOf(16, "under") + 10, ATTACK2],
  [wordOf(17, "go") + 6, ATTACK2],
  [FRAMES, [36, Y_DEEP, 40]],
];
let TKC: [number, V3][] | null = null;
export const turtleP = (F: number): V3 => { const K = (TKC ??= TK()); if (F <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (F <= K[i][0]) return lerp3(K[i - 1][1], K[i][1], sm((F - K[i - 1][0]) / Math.max(1, K[i][0] - K[i - 1][0])));
  return K[K.length - 1][1]; };
/** the bob on the waves when afloat (none once deep) */
export const bob = (F: number, y: number) => (y > -3 ? 0.05 * Math.sin(F * 0.09) + 0.02 * Math.sin(F * 0.23) : 0);
/** the Turtle's world position (model origin), with the bob */
export const turtleAt = (F: number): V3 => { const p = turtleP(F); return [p[0], p[1] + bob(F, p[1]), p[2]]; };
/** model-local (x fwd, y up, z = model z) → world, for the fixed heading */
export const tw = (F: number, mx: number, my: number, mz: number): V3 => { const t = turtleAt(F); return [t[0] - mz, t[1] + my, t[2] + mx]; };
/** the two hull halves come together on "together" (the near half starts 1.4 m out to −x) */
export const shellsApart = (F: number) => 1 - ramp(F, wordOf(0, "seal") + 2, wordOf(0, "together") + 6);
/** the cutaway: the near half is hidden (0..1 fades the hull with a quick slide) */
export const cutAt = (F: number) => {
  const w = (a: number, b: number) => ramp(F, a - 8, a) * (1 - ramp(F, b, b + 8));
  return Math.max(F < wordOf(0, "together") + 6 ? 1 : 0, w(SENT[3] + 4, SENT[5] - 4), w(SENT[6] - 4, wordOf(6, "blade") - 6), w(SENT[7] - 6, SENT[9] - 4), w(wordOf(13, "gauge") - 12, wordOf(13, "keel") - 8), w(wordOf(13, "fish") - 16, SENT[14] - 4), w(SENT[14] - 2, SENT[15] - 6), w(SENT[16] - 6, wordOf(16, "cranked") + 26));
};
/** ballast water inside (0 empty, 1 full) */
export const waterIn = (F: number) => ramp(F, wordOf(3, "river"), wordOf(3, "sink") + 30) * (1 - 0.6 * ramp(F, wordOf(4, "pushes"), wordOf(4, "rise") + 6)) + 0.6 * ramp(F, SENT[5], wordOf(5, "oars"));
/** the bow screw spins while cranking (radians) */
export const screwAngle = (F: number) => { const on = (a: number, b: number) => Math.max(0, Math.min(F, b) - a); return 0.35 * (on(wordOf(6, "crank"), SENT[9]) + on(SENT[9], wordOf(12, "drill") - 6) * 0.6 + on(wordOf(12, "gone") - 2, SENT[13] + 30) + on(SENT[16] - 6, wordOf(16, "under") + 10) + on(wordOf(17, "go"), FRAMES)); };
export const cranking = (F: number) => (F > wordOf(6, "crank") && F < SENT[7] - 4) || (F > SENT[9] && F < SENT[10]) || (F > wordOf(12, "gone") - 2 && F < SENT[13] + 30) || (F > SENT[16] && F < wordOf(16, "under") + 10) || F > wordOf(17, "go");
/** the drill out of the tower (0..1) and its skid on the metal (s16) */
export const drillOut = (F: number) => Math.max(ramp(F, wordOf(12, "drill"), wordOf(12, "screw") + 6) * (1 - ramp(F, SENT[13] + 10, SENT[13] + 20)), ramp(F, wordOf(16, "drill") - 4, wordOf(16, "hit")) * (1 - ramp(F, wordOf(17, "go") - 4, wordOf(17, "go") + 6)));
export const skid = (F: number) => { const m = wordOf(16, "metal"); return F > m - 4 && F < m + 26 ? Math.sin(F * 2.3) * (1 - (F - m + 4) / 30) : 0; };
/** the keg: on the Turtle's back, hung on the drill under the hull (s12), back on the Turtle (reset off screen at s14), let go (s17) */
export const KEG_BACK: V3 = [-1.15, 1.85, 0];
export const kegHang = (F: number) => ramp(F, wordOf(12, "hang"), wordOf(12, "gunpowder") + 4) * (1 - (F > SENT[14] + 10 ? 1 : 0));
export const KEG_HUNG: V3 = [ATTACK1[0], SHIP_AT[1] - 0.7, ATTACK1[2] + 0.15];
export const kegFree = (F: number) => ramp(F, wordOf(17, "go") - 2, wordOf(17, "exploded"));
export const kegAt = (F: number): V3 => {
  const back = tw(F, KEG_BACK[0], KEG_BACK[1], KEG_BACK[2]);
  if (F > wordOf(17, "go") - 2) { const g = wordOf(17, "go") - 2, b0 = tw(g, KEG_BACK[0], KEG_BACK[1], KEG_BACK[2]), k = kegFree(F); return [b0[0] + 8 * k, b0[1] + (-0.3 - b0[1]) * k, b0[2] - 14 * k]; }
  return lerp3(back, KEG_HUNG, kegHang(F)); };
/** the explosion in the East River (s17), 0..1 over ~60 f, never before its word */
export const BOOM_F = wordOf(17, "exploded");
export const boomAt = (F: number) => (F < BOOM_F ? 0 : Math.min(1, (F - BOOM_F) / 70));
/** the pilot's grin pop out of the hatch is drawn by the acting; the fish (s13) swims to the porthole */
export const fishAt = (F: number): V3 => { const p = tw(F, 0.05, 1.62, 1.4), a = wordOf(13, "fish") - 26, k = ramp(F, a, a + 22); return [p[0] - 3 * (1 - k), p[1] + 0.5 * (1 - k), p[2] + 1.5 * (1 - k)]; };
/** the candle (s7) burns down; foxfire (s8) glows */
export const candle = (F: number) => ramp(F, wordOf(7, "candle") - 8, wordOf(7, "candle")) * (1 - ramp(F, wordOf(7, "air") - 4, wordOf(7, "air") + 16));
export const foxfire = (F: number) => ramp(F, wordOf(8, "foxfire") - 6, wordOf(8, "foxfire") + 6) * (1 - ramp(F, SENT[9] + 40, SENT[9] + 60)) + ramp(F, SENT[11], SENT[11] + 20) * (1 - ramp(F, SENT[14], SENT[14] + 20)) + ramp(F, SENT[16], SENT[16] + 20);
/** underwater darkness inside (s7) */
export const darkAt = (F: number) => ramp(F, SENT[7] - 4, wordOf(7, "dark") + 2) * (1 - ramp(F, SENT[8] + 20, SENT[8] + 40));
/** the sailors laugh at the barrel (s10) */
export const LAUGH = [wordOf(10, "barrel") - 4, SENT[11] + 6];
/** night: afternoon until "thirty", then a blue bright night for the attack */
export const nightAt = (F: number) => ramp(F, SENT[9], SENT[9] + 110);

// ---------------- camera ----------------
const T = (F: number, dx = 0, dy = 0, dz = 0): V3 => { const t = turtleAt(F); return [t[0] + dx, t[1] + dy, t[2] + dz]; };
const head = (F: number) => T(F, 0, 1.62, 0.05);
export const CAM_KEYS: CamKey[] = tidy([
  // 0 hook: the pilot's face between the two shells on frame 0; the near shell slides in; pull back to the Turtle at the pier
  shot.at(0, T(0, -2.7, 1.75, 0.8), T(0, 0, 1.75, 0.05), 50),
  shot.at(wordOf(0, "shells"), T(wordOf(0, "shells"), -3.4, 1.8, 0.6), head(wordOf(0, "shells")), 46),
  shot.at(wordOf(0, "together"), T(wordOf(0, "together"), -3.2, 2.2, -1.2), T(wordOf(0, "together"), 0, 1.6, 0), 48),
  shot.at(wordOf(0, "submarine"), T(wordOf(0, "submarine"), -7, 3.6, -6), T(wordOf(0, "submarine"), 0, 1.2, 1), 52),
  // 1 the warship blocks the harbor (over the Turtle toward it), then high over the pier, then the empty pier: no navy
  shot.at(wordOf(1, "warship"), [-6.5, 3.2, 4], [24, 7, 62], 50),
  shot.at(wordOf(1, "harbor"), [-14, 18, -10], [18, 2, 40], 54),
  shot.at(wordOf(1, "navy"), [-9, 3.4, 7.5], [-1.5, 2.2, 12.4], 50),
  // 2 wood floats: low at the waterline
  shot.at(wordOf(2, "floats"), T(wordOf(2, "floats"), -6.5, 0.8, 1.5), T(wordOf(2, "floats"), 0, 1.4, 0), 50),
  // 3 the valve, the river in, sink: the cutaway from −x, then just under the surface
  shot.at(wordOf(3, "valve"), T(wordOf(3, "valve"), -3.8, 1.8, 0.4), T(wordOf(3, "valve"), 0, 1.45, 0), 52),
  shot.at(wordOf(3, "sink"), [-3.5 - 6.5, -1.4, 11.2], [-3.5, Y_SUB + 1.3, 12], 54),
  // 4 water ballast, the foot pump, rise
  shot.at(wordOf(4, "ballast"), T(wordOf(4, "ballast"), -3.8, 1.2, 0.8), T(wordOf(4, "ballast"), 0, 1.0, 0), 52),
  shot.at(wordOf(4, "pump"), T(wordOf(4, "pump"), -3.8, 1.5, 0.6), T(wordOf(4, "pump"), 0, 1.4, 0), 52),
  shot.at(wordOf(4, "rise") + 6, T(wordOf(4, "rise") + 6, -6, 1.0, 1), T(wordOf(4, "rise") + 6, 0, 1.6, 0), 52),
  // 5 underwater: no wind, no oars (a wide of the harbor floor)
  shot.at(wordOf(5, "wind"), [-13, -3.0, 5], [-3.5, -4.0, 14], 58),
  shot.at(wordOf(5, "oars"), [-11, -4.2, 8], [-3.5, -3.6, 13], 54),
  // 6 crank (inside), the spiral blade (outside at the bow), and away like a corkscrew
  shot.at(wordOf(6, "crank"), T(wordOf(6, "crank"), -3.0, 1.6, 0.6), T(wordOf(6, "crank"), 0, 1.3, 0.3), 48),
  shot.at(wordOf(6, "blade"), T(wordOf(6, "blade"), -2.2, 1.6, 3.0), T(wordOf(6, "blade"), 0, 1.25, 1.3), 50),
  ...follow(wordOf(6, "screws"), SENT[7] - 20, (f) => T(f, 0, 1.6, 0), [-5.5, 0.6, -1.5], 54, 30),
  // 7 pitch dark inside, the candle eats the air
  ...follow(wordOf(7, "dark"), wordOf(8, "foxfire") - 24, (f) => T(f, 0.05, 1.55, 0.3), [-2.2, 0.2, 0.5], 46, 20),
  // 8 the compass in foxfire (a macro), following the moving Turtle
  ...follow(wordOf(8, "foxfire"), SENT[9] - 24, (f) => T(f, -0.32, 1.45, 0.6), [-0.75, 0.35, -0.75], 42, 20),
  // 9 thirty minutes of air → up to the surface; cruise at dusk with the hatch above the waves toward the lanterns
  shot.at(wordOf(9, "thirty"), T(wordOf(9, "thirty"), -5, 0.8, -1), T(wordOf(9, "thirty"), 0, 1.8, 0.5), 52),
  shot.at(wordOf(9, "cruise") + 10, T(wordOf(9, "cruise") + 10, -2.6, 3.4, -6), [24, 6, 62], 52),
  ...follow(wordOf(9, "hatch"), SENT[10] - 10, (f) => T(f, 0, 2.6, 0), [-3, 1.6, -6.5], 52, 30),
  // 10 the mocker: up the warship's side to the sailors laughing at a barrel
  shot.at(wordOf(10, "barrel"), [17, 4.5, 44], [24, DECK_Y + 1.1, SHIP_SIDE_Z + 1], 50),
  shot.at(wordOf(10, "warship"), [14, 3.2, 42], [24, DECK_Y - 1, SHIP_SIDE_Z], 54),
  // 11 being slow: under the surface, the Turtle slides under the dark hull
  shot.at(wordOf(11, "slow"), [12, -6.4, 46], T(wordOf(11, "slow"), 0, 1.4, 0), 56),
  shot.at(wordOf(11, "mistake"), [16, -7.6, 50], [24, -5.5, 60], 56),
  // 12 the mechanism: drill into the belly, the keg, the clock, away
  shot.at(wordOf(12, "drill"), [ATTACK1[0] - 3.4, -6.2, ATTACK1[2] - 2.2], [ATTACK1[0], -4.9, ATTACK1[2]], 50),
  shot.at(wordOf(12, "belly"), [ATTACK1[0] - 2.6, -5.8, ATTACK1[2] - 2.6], [ATTACK1[0], -4.4, ATTACK1[2]], 48),
  shot.at(wordOf(12, "keg"), [ATTACK1[0] - 2.8, -5.6, ATTACK1[2] - 3.0], [ATTACK1[0], -4.9, ATTACK1[2] - 0.3], 48),
  shot.at(wordOf(12, "clock"), [ATTACK1[0] - 1.4, -4.9, ATTACK1[2] - 1.4], KEG_HUNG, 40),
  shot.at(wordOf(12, "gone"), [ATTACK1[0] - 7, -6.0, ATTACK1[2] - 9], [ATTACK1[0], -5.6, ATTACK1[2] - 3], 54),
  // 13 the brass depth gauge (inside), the lead keel (outside, low), the confused fish at the window
  ...follow(wordOf(13, "gauge"), wordOf(13, "keel") - 16, (f) => T(f, -0.32, 1.45, 0.6), [-0.9, 0.4, -0.9], 44, 12),
  shot.at(wordOf(13, "keel"), T(wordOf(13, "keel"), -3.4, 0.2, 2.2), T(wordOf(13, "keel"), 0, 0.45, 0), 54),
  ...follow(wordOf(13, "fish") - 6, SENT[14] - 8, (f) => fishAt(f), [-0.7, 0.15, 1.4], 42, 10),
  // 14 congratulations: up at the surface, the pilot cheers (the cutaway)
  shot.at(wordOf(14, "built"), T(wordOf(14, "built"), -3.6, 2.2, 1.2), T(wordOf(14, "built"), 0, 1.5, 0), 48),
  shot.at(SENT[15] - 6, T(SENT[15] - 6, -4.0, 2.4, 1.6), T(SENT[15] - 6, 0, 1.5, 0), 50),
  // 15 this really happened: the night harbor wide (the warship's lanterns, the Turtle a dot)
  shot.at(wordOf(15, "happened"), [-10, 14, 20], [26, 3, 58], 50),
  shot.at(SENT[16] - 14, [-6, 13, 22], [26, 3, 58], 50),
  // 16 Ezra Lee (his face), under the flagship Eagle (its stern lanterns), New York Harbor, the drill hits metal
  ...follow(SENT[16] + 4, wordOf(16, "cranked") + 6, (f) => head(f), [-2.6, 0.3, 0.9], 48, 12),
  shot.at(wordOf(16, "eagle"), [ATTACK2[0] - 16, 3, ATTACK2[2] - 20], [SHIP_AT[0] - 22, 7, SHIP_AT[2]], 52),
  shot.at(wordOf(16, "harbor"), [ATTACK2[0] - 6, -6.5, ATTACK2[2] - 7], [ATTACK2[0], -5.2, ATTACK2[2]], 54),
  shot.at(wordOf(16, "metal"), [ATTACK2[0] - 1.8, -4.9, ATTACK2[2] - 1.9], [ATTACK2[0], -4.3, ATTACK2[2]], 42),
  // 17 the bomb lets go and drifts off; the East River erupts; aerial pull-back over the night harbor
  shot.at(wordOf(17, "go") + 10, [ATTACK2[0] - 5, -3.5, ATTACK2[2] - 10], [ATTACK2[0] + 2, -4.5, ATTACK2[2] - 4], 54),
  shot.at(BOOM_F + 6, [ATTACK2[0] - 10, 6, 22], [ATTACK2[0] + 8.5, 4, 48], 56),
  shot.at(wordOf(17, "river") + 4, [ATTACK2[0] - 20, 18, 10], [ATTACK2[0] + 6, 4, 50], 54),
  shot.aerial(FRAMES - 1, [28, 0, 46], { yaw: 3.0, dist: 115, h: 55 }),
]);
/** fast flights the checker allows (declared on purpose) */
export const SWEEPS: { f0: number; f1: number }[] = [
  { f0: wordOf(0, "submarine"), f1: wordOf(1, "harbor") },
  { f0: wordOf(15, "happened") - 20, f1: wordOf(16, "lee") + 4 },
  { f0: wordOf(16, "lee"), f1: wordOf(16, "metal") },
  { f0: wordOf(17, "go"), f1: FRAMES },
];
export const camAt = filmCamera(CAM_KEYS, FPS);

/** THE STORY (references/storytelling.md): one beat per turn on its word */
export const STORY: Beat[] = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "shells", note: "two wooden shells close round a man: a submarine" },
  { kind: "stakes", s: 1, word: "warship", note: "a giant warship blocks the harbor; no navy" },
  { kind: "attempt", s: 2, word: "floats", note: "wood floats: it bobs like a cork" },
  { kind: "rehook", s: 3, word: "sink", note: "let the river in: it sinks" },
  { kind: "context", s: 4, word: "ballast", note: "this is called water ballast" },
  { kind: "rehook", s: 5, word: "oars", note: "no wind, no oars underwater" },
  { kind: "attempt", s: 6, word: "crank", note: "the hand crank and the spiral blade" },
  { kind: "rehook", s: 7, word: "dark", note: "pitch dark; a candle would eat the air" },
  { kind: "attempt", s: 8, word: "foxfire", note: "glowing fungus on the compass" },
  { kind: "rehook", s: 9, word: "thirty", note: "thirty minutes of air" },
  { kind: "mock", s: 10, word: "barrel", note: "sailors laugh at a barrel" },
  { kind: "headfake", s: 11, word: "slow", note: "being slow is the point" },
  { kind: "mechanism", s: 12, word: "drill", note: "drill, keg, clock, gone" },
  { kind: "payoff", s: 14, word: "built", note: "you built the Turtle" },
  { kind: "reveal", s: 15, word: "happened", note: "it really happened" },
  { kind: "rehook", s: 16, word: "metal", note: "the drill hits metal" },
  { kind: "payoff", s: 17, word: "exploded", note: "the East River erupts" },
]);
export const SECRETS: Secret[] = [];
export const WITHHELD: Withheld[] = [
  { name: "the drill comes out", shown: (F) => drillOut(F) > 0.01, from: wordOf(12, "drill") },
  { name: "the explosion", shown: (F) => boomAt(F) > 0, from: wordOf(17, "exploded") },
];
