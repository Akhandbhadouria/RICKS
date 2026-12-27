// holey_fence · LAYOUT: the clock, one valley in metres, what the wind, the snow and the train do on which frame, and the camera (one key per thing the narration names).
// The railway runs along x at z = 0. North of it (-z) a hill, 4.2 m; on its flat top at z = -19 the hero's fence, 96 holes of 0.42 m in squares of 1.15 m: 42 % open. The wind comes from the north, over the hill, toward the rails.
// East, on level ground beside the rails: the station master's brick wall (x 11..19) and his station (x 20..29). South of the rails a brook.
import { WORDS, SENT, TOTAL } from "./timing"; import { shot, tidy, filmCamera, clock } from "../../kit/film/direct"; import type { CamKey } from "../../kit/camera_path"; import { storyBeats, type Beat, type Secret, type Withheld } from "../../kit/film/story"; import { sm, track } from "./stage"; import { fbm, smooth } from "../../kit/env/place";
export { WORDS, SENT }; export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.56; export type V3 = [number, number, number];
export const { wordOf } = clock(WORDS); const W = wordOf, S = SENT, { max, exp, abs } = Math, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const HILL = 4.2, FZ = -19, HOLE = 0.42, CELL = 1.15, COLS = 24, ROWS = 4, FX = -17.8, FTOP = ROWS * CELL + 0.25, WZ = -2.9, WALL = [11, 19] as const, WTOP = 3.4, HOUSE = [20, 29] as const, BROOK = 9.6;
const pad = (x: number) => smooth(7, 11, x) * (1 - smooth(32, 40, x));
/** the lie of the land */
export const ground = (x: number, z: number) => { const k = pad(x), u = smooth(lerp(-4.5, -11, k), lerp(-13, -18.6, k), z), rough = smooth(-3.2, -6, z), mid = BROOK + 0.5 * Math.sin(x * 0.21), dip = 0.75 * smooth(1.9, 0.9, abs(z - mid));
  return HILL * u + rough * (1 - k * (1 - u)) * 0.34 * fbm(x * 0.32 + 40, z * 0.32 + 40, 3, 3) - 0.17 * smooth(1.72, 1.42, abs(z)) + 0.25 * smooth(4, 7, z) * fbm(x * 0.4 + 70, z * 0.4 + 9, 4, 3) - dip; };

// ---- the moments -----------------------------------------------------------------------------------------------------------------------
export const E = { whistle: W(2, "whistle") + 2, lay: W(3, "solid"), wind: W(4, "wind"), through: W(5, "through"), pour: W(6, "pours"), snow: W(7, "snow"), run: W(8, "run"), freeze: W(8, "freeze."), hoot: W(10, "whistles."), rip1: W(11, "plank,"), rip10: W(11, "planks,"), rip50: W(11, "fifty!") + 6, howl: W(12, "howls"), drop: W(12, "drops"), fill: W(15, "fills"), over: W(15, "blows"), light: W(18, "headlight"), pass: W(18, "roars") + 6, dawn: S[19] - 14, blow: W(20, "whistle") };
/** 0 day, 1 night; the explanation is told in brighter moonlight */
export const nightAt = track([[0, 0], [E.wind + 30, 0.35, 50], [S[6], 0.62, 50], [S[7] + 20, 0.94, 40], [S[13] + 10, 0.74, 30], [S[18], 0.96, 30], [E.dawn, 0.96], [S[19] + 26, 0, 40]]);
/** how hard it blows 0..1 */
export const stormAt = track([[0, 0.06], [E.wind - 4, 0.12, 20], [E.wind + 34, 0.8, 30], [S[7], 0.95, 30], [E.drop + 20, 0.72, 40], [S[13] + 10, 0.42, 30], [S[18] - 10, 0.55, 20], [E.dawn, 0.4], [S[19] + 20, 0.03, 30]]);
/** the planks: nailed on while nobody looks; hole i (0..95) loses its plank on this frame */
export const PLANKED = S[7] - 10, HX = -4.2;
const ORDER = Array.from({ length: COLS * ROWS }, (_, i) => ({ i, d: Math.hypot(FX + (i % COLS + 0.5) * CELL - HX - 1.0, (Math.floor(i / COLS) - 1) * 1.6) + (i % 7) * 0.12 })).sort((a, b) => a.d - b.d).map((q) => q.i), RANK = ORDER.reduce<number[]>((r, i, n) => (r[i] = n, r), []);
export const ripAt = (i: number) => { const n = RANK[i]; return n === 0 ? E.rip1 : n < 10 ? lerp(E.rip1 + 6, E.rip10 + 2, n / 9) : n < 50 ? lerp(E.rip10 + 5, E.rip50, (n - 10) / 39) : lerp(E.rip50, E.howl + 6, (n - 50) / 45); };
export const rippedAt = (F: number) => ORDER.reduce((s, i) => s + (F >= ripAt(i) ? 1 : 0), 0);
export const closedAt = (F: number) => F >= PLANKED && F < E.rip50;
/** heaps: behind the fence, against the wall, over wall and station, on the rails (0..1) */
export const fenceDrift = track([[0, 0.05], [S[5], 0.05], [S[6], 0.16, 60], [E.howl, 0.16], [S[13], 0.55, 80], [W(16, "through"), 0.6, 60], [S[17] + 40, 1, 110]]);
export const wallDrift = track([[0, 0.03], [S[5], 0.1, 60], [S[14], 0.1], [S[15], 0.12, 20], [W(15, "fast,") + 8, 1, 44]]);
export const buried = track([[0, 0], [S[16] + 20, 0], [S[18] - 6, 1, 40]]);
export const railSnow = track([[0, 0.05], [E.snow - 6, 0.12, 40], [W(7, "swallowing"), 0.5, 26], [W(7, "rails,") + 4, 0.85, 24], [W(7, "side.") + 6, 1, 40], [S[13], 1], [S[17], 0.15, 120], [S[18], 0, 30]]);
/** the passenger train: nose on the rails, coming from the west */
export const trainAt = (F: number) => F < S[2] + 40 ? -62 + 0.17 * F : F < S[4] ? -400 : F < S[13] ? -92 + (F - E.hoot) * 0.10 : 1 + (F - E.pass) * 0.9;
/** bricks laid, 0..1 */
export const wallBuilt = track([[0, 0], [S[3] - 4, 0.02, 1], [W(3, "beside"), 0.35, 34], [E.lay, 0.72, 20], [W(3, "one"), 1, 22]]);
/** the hill the way the hero runs */
export const heroRun = (F: number): [number, number] => { const q = sm((F - S[8]) / (E.freeze - S[8] - 2)) * 0.5 + 0.5 * Math.min(1, max(0, (F - S[8]) / (E.freeze - S[8] - 2))); return [lerp(-4.3, -3.2, q), lerp(-2.3, -15.2, q)]; };

// ---- the camera ------------------------------------------------------------------------------------------------------------------------
const G = HILL + 0.1, at = shot.at, run = (f: number): CamKey => { const [x, z] = heroRun(f), y = ground(x, z); return at(f, [x + 2.4, y + 2.5, z + 5.2], [x - 0.1, y + 1.15, z - 0.4], 50); };
export const CAM_KEYS: CamKey[] = tidy([
  // 1 his proud face, the giant fence, the holes
  at(0, [-3.5, G + 1.7, -12.9], [-4.05, G + 1.42, -15.6], 46), at(W(0, "giant"), [-3.3, G + 1.9, -11.6], [-4.1, G + 1.6, -15.8], 48), at(W(0, "fence"), [-1.6, G + 2.0, -6.4], [-4.3, G + 2.2, -18], 56), at(W(0, "blizzard,"), [-2.2, G + 2.1, -6.6], [-4.6, G + 2.2, -18], 56), at(W(0, "full"), [-3.2, G + 1.9, -12.6], [-4.7, G + 1.95, -19], 50), at(W(0, "holes."), [-3.3, G + 1.85, -12.9], [-4.75, G + 1.85, -19], 50),
  // 2 the track below, the train on its way
  at(W(1, "storm"), [1.5, 9.2, 5.5], [-6, 1.6, -4], 54), at(W(1, "track,"), [-6.0, 6.0, 11.5], [-15, 0.4, -0.6], 54), at(W(1, "passenger"), [trainAt(183) + 5.6, 2.9, 8.6], [trainAt(183) - 2.6, 1.9, 0], 52), at(W(1, "coming.") + 4, [trainAt(207) + 4.4, 2.6, 7.8], [trainAt(207) - 4.6, 2.0, 0], 50),
  // 3 the station master laughs, the whistle drops, the cheese
  at(W(2, "master"), [-0.9, G + 1.9, -8.2], [-2.1, G + 1.55, -15], 50), at(W(2, "laughs"), [-0.9, G + 1.75, -10.6], [-1.4, G + 1.45, -14.9], 45), at(E.whistle + 4, [-0.9, G + 1.6, -11.2], [-1.35, G + 1.25, -14.9], 45), at(W(2, "fence,"), [-1.0, G + 1.7, -9.7], [-2.35, G + 1.6, -15.2], 49), at(W(2, "cheese?"), [-1.2, G + 1.75, -9.2], [-2.4, G + 1.75, -15.4], 50), at(W(2, "cheese?") + 10, [-1.2, G + 1.75, -9.1], [-2.4, G + 1.75, -15.4], 50),
  // 4 his own wall
  at(W(3, "builds"), [11.6, 3.6, 8.6], [13.6, 1.5, -2.4], 52), at(W(3, "rails:"), [12.0, 2.4, 6.2], [13.8, 1.4, -2.4], 51), at(W(3, "brick,"), [13.0, 1.9, 3.7], [14.3, 1.45, -2.4], 48), at(W(3, "gap."), [13.2, 1.85, 3.4], [14.35, 1.5, -2.4], 46),
  // 5 the wind; 6 a castle, and straight through
  at(W(4, "wind") + 4, [1.6, 5.6, -3.4], [-2.4, 6.2, -17], 56), at(W(4, "screaming."), [0.6, 5.8, -5.2], [-2.8, 6.1, -17], 56), at(W(5, "wall"), [9.0, 1.3, 6.2], [14.4, 2.1, -2.6], 54), at(W(5, "castle,"), [9.6, 1.2, 5.0], [14.6, 2.1, -2.6], 54), at(W(5, "castle,") + 8, [9.7, 1.2, 4.9], [14.6, 2.1, -2.6], 54), at(W(5, "straight"), [-1.4, G + 2.0, -11.6], [-4.4, G + 1.9, -17.8], 52), at(W(5, "fence."), [-1.9, G + 1.9, -12.4], [-4.6, G + 1.8, -17.8], 50),
  // 7 victory tea
  at(W(6, "pours"), [21.0, 2.15, 2.9], [22.3, 1.75, -2.4], 46), at(W(6, "tea."), [21.4, 2.1, 1.9], [22.3, 1.8, -2.4], 44), at(W(6, "tea.") + 14, [21.4, 2.1, 1.9], [22.3, 1.8, -2.4], 44),
  // 8 snow on the rails, from the hill
  at(W(7, "midnight,"), [5.4, 2.3, 7.2], [-2.0, 0.6, -0.8], 52), at(W(7, "swallowing"), [2.4, 1.2, 3.8], [-4.0, 0.5, -0.9], 52), at(W(7, "rails,"), [2.2, 1.2, 3.7], [-3.9, 0.55, -1.0], 52), at(W(7, "side."), [1.0, 2.3, 6.4], [-5.4, 3.2, -13], 55),
  // 9 up the hill
  run(W(8, "run") + 4), run(W(8, "hill")), run(W(8, "lantern...") + 4), at(E.freeze + 4, [-2.0, G + 1.75, -11.7], [-3.2, G + 1.45, -15.2], 45), at(E.freeze + 16, [-2.0, G + 1.7, -12.0], [-3.2, G + 1.45, -15.2], 44),
  // 10 the planks; 11 far below
  at(W(9, "nailed"), [-0.4, G + 2.3, -8.6], [-4.4, G + 2.2, -18.6], 55), at(W(9, "plank"), [-0.8, G + 2.2, -9.8], [-4.35, G + 2.1, -18.8], 54), at(W(9, "every"), [-1.2, G + 2.1, -11.0], [-4.3, G + 2.0, -19], 53), at(W(9, "hole."), [-1.3, G + 2.0, -11.5], [-4.2, G + 1.9, -19], 51), at(W(10, "below,"), [2.4, G + 2.5, -13.6], [-20, 3.6, -12.4], 52), at(E.hoot + 6, [2.0, G + 2.4, -13.7], [-20, 3.6, -12.4], 50),
  // 12 the hammer
  at(W(11, "hammer"), [-0.5, G + 1.65, -15.8], [-3.7, G + 1.5, -18.2], 52), at(E.rip1, [-0.4, G + 1.75, -15.5], [-3.6, G + 1.65, -18.2], 54), at(E.rip10, [-0.6, G + 1.95, -13.2], [-3.8, G + 1.9, -18.4], 56), at(E.rip50, [-0.4, G + 2.3, -9.8], [-3.8, G + 2.2, -18.4], 57),
  // 13 through the holes, and down behind the fence
  at(W(12, "howls"), [-0.8, G + 2.1, -11.6], [-3.9, G + 2.05, -18.6], 53), at(W(12, "holes...") + 6, [-1.2, G + 2.0, -12.0], [-4.0, G + 2.0, -19], 51), at(W(12, "drops"), [13.8, G + 3.0, -12.4], [4.4, G + 1.3, -17], 52), at(W(12, "fence."), [13.2, G + 2.8, -12.8], [4.4, G + 1.2, -17], 50),
  // 14 why? the fence and the wall in one look
  at(W(13, "holes"), [4.6, G + 2.8, -5.4], [5.4, G + 1.7, -17], 55), at(W(13, "bricks?"), [6.4, 5.2, 9.6], [12.6, 1.8, -3], 54),
  // 15 the river and its sand
  at(W(14, "wind"), [2.4, 2.9, 14.6], [-1.6, 0.6, 4.5], 54), at(W(14, "river") + 2, [0.8, 1.7, 13.2], [-2.6, -0.45, 9.4], 50), at(W(14, "sand."), [-0.6, 0.95, 11.9], [-2.7, -0.6, 9.5], 46),
  // 16 the solid wall in section: full, and over the top
  at(W(15, "wall"), [4.6, 2.9, 0.6], [11.4, 1.7, -4.2], 54), at(W(15, "fast,"), [5.0, 2.7, -0.6], [11.4, 1.8, -4.4], 54), at(W(15, "over."), [5.0, 2.9, -0.2], [11.4, 2.3, -3.2], 56),
  // 17 the fence in section: fast before, slow behind
  at(W(16, "wind"), [16.4, G + 2.6, -17.6], [9.0, G + 1.9, -19.4], 56), at(W(16, "slower,"), [16.2, G + 3.0, -16.2], [8.6, G + 2.4, -17.0], 54), at(W(16, "hold"), [15.2, G + 3.3, -15.4], [7.6, G + 2.7, -16.3], 52), at(W(16, "snow."), [14.9, G + 3.3, -15.2], [7.4, G + 2.7, -16.1], 50),
  // 18 the load up there, the rails down here
  at(W(17, "load"), [3.9, 5.1, -4.0], [0.0, 5.0, -14], 56), at(W(17, "rails."), [5.6, 4.4, 8.4], [-4.6, 1.3, -3.4], 56),
  // 19 the headlight, the train
  at(E.light, [4.6, 1.9, 6.2], [-14, 1.8, -0.4], 52), at(W(18, "cuts") + 10, [4.6, 1.8, 6.0], [-10, 1.8, -0.2], 52), at(E.pass, [4.8, 2.1, 7.6], [-1.5, 1.9, 0], 56), at(W(18, "clean"), [5.4, 2.4, 8.4], [3.6, 1.9, 0], 56), at(W(18, "track.") + 6, [6.0, 2.4, 8.4], [10, 1.6, 0], 55),
  // 20 sunrise, looking for him
  at(W(19, "sunrise,") + 4, [12.4, 2.4, 8.4], [14.9, 1.9, 1.6], 50), at(W(19, "look"), [13.4, 1.9, 6.2], [15.0, 1.45, 2.3], 46), at(W(19, "station"), [13.45, 1.9, 6.1], [15.05, 1.45, 2.3], 46), at(W(19, "master.") + 4, [13.6, 1.9, 6.0], [15.1, 1.45, 2.3], 46),
  // 21 no wall, no station, one whistle
  at(W(20, "wall"), [12.8, 3.4, 12.2], [16.2, 1.9, -5], 54), at(W(20, "station"), [15.2, 4.4, 13.6], [18.2, 2.0, -5], 57), at(W(20, "gone", 1), [15.6, 4.2, 12.8], [18.0, 1.9, -5], 56), at(W(20, "under") + 6, [19.8, 2.7, 7.4], [21.6, 1.4, -2.9], 50), at(W(20, "tiny"), [22.5, 1.9, 2.2], [22.5, 0.95, -2.9], 46), at(E.blow - 2, [22.5, 1.9, 2.4], [22.5, 0.95, -2.9], 46), at(FRAMES - 1, [22.5, 1.85, 2.5], [22.5, 0.95, -2.9], 47),
]);
/** the flights between places, told apart from ordinary moves */
export const SWEEPS = ([[W(0, "holes."), W(1, "track,")], [W(1, "track,"), W(1, "passenger")], [W(1, "coming.") + 4, W(2, "master")], [W(2, "cheese?") + 10, W(3, "builds")], [W(3, "gap."), W(4, "wind") + 4], [W(4, "screaming."), W(5, "wall")], [W(5, "castle,") + 8, W(5, "straight")], [W(5, "fence."), W(6, "pours")], [W(6, "tea.") + 14, W(7, "midnight,")], [W(7, "side."), W(8, "run") + 4], [W(9, "hole."), W(10, "below,")], [E.hoot + 6, W(11, "hammer")], [W(12, "holes...") + 6, W(12, "drops")], [W(12, "fence."), W(13, "holes")], [W(13, "bricks?"), W(14, "wind")], [W(14, "sand."), W(15, "wall")], [W(15, "over."), W(16, "wind")], [W(16, "snow."), W(17, "load")], [W(17, "load"), E.light], [W(18, "track.") + 6, W(19, "look")], [W(19, "master.") + 4, W(20, "station")]] as [number, number][]).map(([f0, f1]) => ({ f0, f1 }));
export const camAt = filmCamera(CAM_KEYS, FPS);

export const STORY: Beat[] = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "fence", note: "a giant fence, seen whole, full of holes" }, { kind: "stakes", s: 1, word: "passenger", note: "a passenger train comes tonight" }, { kind: "mock", s: 2, word: "cheese?", note: "a slice of cheese" },
  { kind: "attempt", s: 3, word: "solid", note: "his own wall, not one gap" }, { kind: "rehook", s: 4, word: "screaming.", note: "the storm" }, { kind: "rehook", s: 5, word: "straight", note: "the wind walks straight through his fence" }, { kind: "headfake", s: 7, word: "side.", note: "the snow comes from the fence" }, { kind: "rehook", s: 9, word: "plank", note: "somebody has closed the holes" },
  { kind: "stakes", s: 10, word: "whistles.", note: "the train is near" }, { kind: "attempt", s: 11, word: "fifty!", note: "the planks fly" }, { kind: "payoff", s: 12, word: "drops", note: "the snow falls behind the fence" }, { kind: "question", s: 13, word: "bricks?", note: "why holes" },
  { kind: "mechanism", s: 16, word: "slower,", note: "slow wind drops its snow" }, { kind: "payoff", s: 18, word: "roars", note: "the train passes" }, { kind: "rehook", s: 19, word: "station", note: "where is he" }, { kind: "payoff", s: 20, word: "whistle", note: "one whistle under the snow" },
]);
export const SECRETS: Secret[] = []; export const WITHHELD: Withheld[] = [{ name: "the planks over the holes", shown: (F) => closedAt(F), from: PLANKED }, { name: "the buried station", shown: (F) => buried(F) > 0.05, from: S[16] + 10 }];
export const heap = { fence: (x: number, z: number) => { const d = z - FZ, e = smooth(FX - 2.5, FX + 2, x) * smooth(FX + COLS * CELL + 2.4, FX + COLS * CELL - 2, x); return e * 2.7 * smooth(0.15, 3.2, d) * smooth(10.6, 4.0, d) * (0.86 + 0.28 * fbm(x * 0.34 + 5, z * 0.4 + 50, 9, 3)); },
  wall: (x: number, z: number) => { const d = WZ - 0.2 - z; return d < 0 ? 0 : smooth(9.6, 11.4, x) * smooth(33, 30, x) * WTOP * 1.03 * exp(-((max(0, d - 0.3) / 4.6) ** 1.7)) * (0.93 + 0.12 * fbm(x * 0.4, z * 0.5 + 60, 5, 3)); },
  tomb: (x: number, z: number) => { const e = smooth(5, 14, x) * smooth(42, 31, x), n = fbm(x * 0.13 + 3, z * 0.16 + 60, 6, 4), d = -1.7 - 0.5 * fbm(x * 0.4, 4, 8, 3) - z; return d < 0 ? 0 : e * (4.9 + 1.6 * (n - 0.5)) * smooth(-0.4, 6.6, d) * (1 - 0.35 * smooth(8, 14, d)); },
  rails: (x: number, z: number, k: number) => { const n = fbm(x * 0.5 + 9, z * 0.9 + 9, 14, 4), e = smooth(-24, -20, x) * smooth(11, 7, x) * smooth(3.2, 1.6, z) * smooth(-4.6, -3, z); return e * max(0, k * 0.66 * (0.45 + 1.1 * n) + 0.14 * k * smooth(1.5, -2.5, z) - 0.10 * (1 - k)); } };
/** the floor somebody stands on */
export const floorAt = (x: number, z: number, F: number) => ground(x, z) + fenceDrift(F) * heap.fence(x, z) + (z > -4.6 && z < 3.2 && x < 11 ? heap.rails(x, z, railSnow(F)) * 0.85 : 0) + (x > 5 && z < -1.7 ? buried(F) * heap.tomb(x, z) : 0);
