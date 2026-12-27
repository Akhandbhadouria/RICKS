// tent_snake · LAYOUT: the clock (the owner's recording), one camp in the desert in metres, what the tent, the rope, the ditch and the tracks do on which frame, and the camera (one key per thing the narration names).
// The tent stands at the origin, its door looks to +z. Two trees at x ±3.1. Rope circle r 2.45, ditch r 3.9. The cowboy camps at x 10.5. A bank with a burrow (cutaway) at x -14.
import { WORDS, SENT, TOTAL } from "./timing"; import { shot, tidy, filmCamera, clock } from "../../kit/film/direct"; import { track, sm } from "../../kit/film/acts"; import type { CamKey } from "../../kit/camera_path"; import { storyBeats, type Beat, type Secret, type Withheld } from "../../kit/film/story"; import { smooth, hash2 } from "../../kit/env/place";
export { WORDS, SENT }; export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.56, LAND = 0; export type V3 = [number, number, number];
export const { wordOf } = clock(WORDS); const W = wordOf, S = SENT, { sin, cos, PI, hypot, max, min, atan2, abs } = Math, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const TENT = { L: 2.8, w: 2.1, h: 1.75, wall: 0.35, door: 0.56, doorTop: 0.86 }, TREE = { x: 3.1, z: -0.15, h: 5.6 }, HANG = 0.95, ROPE = 2.45, DITCH = { r: 3.9, w: 0.42, d: 0.34 }, CAMP: V3 = [10.5, 0, 0.6], CAMP_R = 1.7, BANK: V3 = [-14, 0, -4], HOLE_X = 0.98, ADULT: V3 = [-6.3, 0, 5.2], TINY: V3 = [0.95, 0, 3.22];

// ---- the moments -----------------------------------------------------------------------------------------------------------------------
export const E = { zip0: W(2, "close") - 4, zip1: W(2, "zip.") + 8, throw0: W(4, "throws"), catch: W(4, "rope:") + 6, lay0: W(5, "lay"), lay1: W(5, "circle.") + 6, hang0: W(7, "hang"), hang1: W(7, "trees,") - 2, sleep: W(7, "sleep"), dig0: W(9, "dig"), dig1: W(9, "around,") + 6, pour: W(9, "pour"), full: W(9, "water.") + 12, down: W(11, "climb"), side: W(12, "your"), rattle: W(19, "rattle."), run: W(20, "run") - 6, there: W(20, "cowboy.") + 14 };
/** 0 day, 1 night; the first light of the morning, 0..1 */
export const nightAt = track([[0, 0], [S[2], 0, 10], [E.zip1 - 4, 0.12, 20], [E.zip1 + 9, 0.85, 12], [S[3] + 16, 0, 16], [W(7, "trees,"), 0, 10], [E.sleep + 10, 0.95, 22], [S[8] + 2, 0.95], [W(8, "sunrise,") + 6, 0, 16], [E.full + 2, 0, 10], [S[10] + 10, 0.96, 24], [S[11] - 8, 0.96], [S[11] + 12, 0, 20]]);
export const dawnAt = track([[0, 0.55], [S[1], 0.3, 40], [S[2], 0.8, 30], [S[3] + 6, 0.8], [S[4], 0.25, 30], [S[6], 0.7, 30], [S[7], 0.3, 40], [S[8], 0.85, 30], [S[9], 0.35, 40], [S[11], 0.8, 40], [S[14], 0.25, 60]]);
export const zipAt = track([[0, 1], [E.zip0, 1], [E.zip1, 0, E.zip1 - E.zip0], [E.sleep - 8, 0], [E.sleep + 4, 1, 10]]);
export const liftAt = track([[0, 0], [E.hang0, 0], [E.hang1, 1, E.hang1 - E.hang0]]);
export const ropeAt = track([[0, 0], [E.lay0, 0.02, 2], [E.lay1, 1, E.lay1 - E.lay0], [S[7] - 2, 1], [E.hang0 + 4, 0, 8]]);
export const ditchAt = track([[0, 0], [E.dig0 - 2, 0], [E.dig1, 1, E.dig1 - E.dig0]]);
export const waterAt = track([[0, 0], [E.pour + 6, 0], [E.full, 1, E.full - E.pour - 6]]);
/** how the hanging tent swings about its ridge (rad), and the height of its floor */
export const swayAt = (F: number) => liftAt(F) * (0.045 + 0.03 * smooth(S[7], E.sleep + 20, F) * smooth(S[9], S[8], F)) * sin(F * 0.085) + 0.012 * liftAt(F) * sin(F * 0.21);
export const floorY = (F: number) => 0.03 + (HANG - 0.03) * liftAt(F);
/** the sill of the hanging tent, where the hero sits: his feet hang free */
export const sillAt = (F: number) => ({ x: 0.0, y: floorY(F) - 0.37, z: 1.02 + TENT.h * sin(swayAt(F)) });

// ---- the tracks: every one starts at the tent, and every hook points away from it --------------------------------------------------------------
export type Track = { /** direction it leaves the tent */ a: number; /** metres from the middle of the tent */ r0: number; r1: number; from: number; to?: [number, number] };
const BOOTS: [number, number] = [CAMP[0] - 0.62, CAMP[2] + 0.62], NIGHT1 = E.zip1 + 4, NIGHT2 = W(5, "circle.") + 14, NIGHT3 = E.sleep + 26, NIGHT4 = S[10] + 24;
export const TRACKS: Track[] = [{ a: 0.62, r0: 1.45, r1: 7.6, from: -1 }, { a: -0.55, r0: 1.45, r1: 7, from: NIGHT1 }, { a: 1.12, r0: 1.75, r1: 9, from: NIGHT2, to: [BOOTS[0] + 0.12, BOOTS[1] - 0.18] }, { a: -1.05, r0: 1.7, r1: 6.4, from: NIGHT2 },
  { a: 0.16, r0: 0.75, r1: 6.6, from: NIGHT3 }, { a: -0.2, r0: 0.8, r1: 6, from: NIGHT3 }, { a: 1.42, r0: 1.2, r1: 9, from: NIGHT3, to: [BOOTS[0] + 0.02, BOOTS[1] - 0.62] },
  ...[1.72, 2.1, 2.55, 3.0, -2.75, -2.3, -1.85, -1.45].map((a, i): Track => ({ a, r0: 1.35, r1: 5.8 + 1.6 * hash2(i, 3), from: NIGHT4, ...(i < 1 ? { to: [BOOTS[0] + 0.0, BOOTS[1] - 1.05] as [number, number] } : {}) })), { a: 0.9, r0: 1.5, r1: 6.4, from: NIGHT4 }];
/** a point of a track (0..1) and where it is heading */
export const trackAt = (t: Track, k: number): { x: number; z: number; dir: number } => { const p = (q: number): [number, number] => { const r = lerp(t.r0, t.to ? 5 : t.r1, t.to ? min(1, q * 2) : q), w = 0.10 * sin(q * 7 + t.a * 5), x = sin(t.a + w * 0.4) * r, z = cos(t.a + w * 0.4) * r; if (!t.to || q <= 0.5) return [x, z]; const u = (q - 0.5) * 2, e = u * u * (3 - 2 * u), s: [number, number] = [sin(t.a) * (5 + 2.2 * u), cos(t.a) * (5 + 2.2 * u)]; return [lerp(s[0], t.to[0], e), lerp(s[1], t.to[1], e)]; }, a = p(max(0, k - 0.01)), b = p(min(1, k + 0.01)), c = p(k); return { x: c[0], z: c[1], dir: atan2(b[0] - a[0], b[1] - a[1]) }; };
export const trackLength = (t: Track) => { let s = 0, a = trackAt(t, 0); for (let i = 1; i <= 40; i++) { const b = trackAt(t, i / 40); s += hypot(b.x - a.x, b.z - a.z); a = b; } return s; };
/** height of the sand (the ditch is dug from the front to both sides) */
export const dugAt = (x: number, z: number, F: number) => { const a = abs(atan2(x, z)) / PI; return smooth(a - 0.12, a + 0.02, ditchAt(F) * 1.15 - 0.125); };
export const ground = (x: number, z: number, F: number) => { const r = hypot(x, z), d = abs(r - DITCH.r), n = 0.05 * (hash2(Math.round(atan2(x, z) * 60), 4) - 0.5), k = dugAt(x, z, F); return k <= 0 ? 0 : k * (-DITCH.d * smooth(DITCH.w + 0.06 + n, DITCH.w - 0.2, d) + (r < DITCH.r ? 0.012 : 0.085) * smooth(DITCH.w - 0.05, DITCH.w + 0.14, d) * smooth(DITCH.w + 0.5 + n, DITCH.w + 0.16, d)); };
export const floorAt = (x: number, z: number, F = 0) => ground(x, z, F);
/** the barefoot run to the cowboy, with a jump over the ditch */
export const runAt = (F: number) => { const k = min(1, max(0, (F - E.run) / (E.there - E.run))), x = lerp(1.2, 8.1, k), z = lerp(2.3, 2.1, k), r = hypot(x, z); return { x, y: 0.42 * smooth(1.05, 0, abs(r - DITCH.r)), z }; };
/** the coil of rope on its way from the cowboy to the hero */
export const throwAt = (F: number): V3 => { const k = min(1, max(0, (F - E.throw0 - 6) / (E.catch - E.throw0 - 6))); return [lerp(5.05, 3.95, k), 1.25 + 0.95 * sin(PI * k), lerp(1.95, 1.9, k)]; };

// ---- the camera ------------------------------------------------------------------------------------------------------------------------
const at = shot.at, follow = (f: number): CamKey => { const p = runAt(f); return at(f, [p.x + 3.0, 1.55, p.z + 3.9], [p.x + 0.25, 1.0, p.z], 50); };
export const CAM_KEYS: CamKey[] = tidy([
  // 1 his face, the first track, the tent
  at(0, [2.5, 1.65, 4.7], [1.95, 1.42, 2.0], 42), at(W(0, "new"), [2.4, 1.75, 5.2], [1.75, 1.2, 1.9], 47), at(W(0, "track"), [2.5, 1.35, 5.4], [1.5, 0.25, 2.1], 46), at(W(0, "tent,"), [2.3, 2.1, 7.6], [0.65, 0.85, 0.8], 52), at(W(0, "fortress."), [1.9, 1.9, 6.9], [0.8, 0.95, 0.8], 50),
  // 2 the desert; the sidewinder and its horns
  at(W(1, "desert,"), [-8.2, 3.6, 11.4], [-1.2, 0.7, 0], 54), at(W(1, "tracks") + 4, [-7.4, 1.3, 8.4], [-6.0, 0.15, 5.0], 48), at(W(1, "sidewinder:"), [-6.75, 0.62, 7.0], [-6.22, 0.05, 5.25], 44), at(W(1, "horns."), [-5.35, 0.24, 5.97], [-5.80, 0.05, 5.46], 30), at(W(1, "horns.") + 8, [-5.27, 0.20, 5.84], [-5.775, 0.05, 5.46], 28),
  // 3 the zip
  at(W(2, "close"), [-0.75, 1.55, 4.1], [0.3, 1.0, 0.9], 48), at(W(2, "zip."), [-0.6, 1.1, 3.7], [0.28, 0.72, 1.0], 48), at(E.zip1 + 2, [-0.4, 1.3, 4.1], [0.25, 0.75, 1.0], 48),
  // 4 two tracks
  at(W(3, "are"), [0.6, 2.7, 7.4], [0.1, 0.3, 2.2], 52), at(W(3, "tracks."), [0.3, 2.9, 7.6], [0.1, 0.35, 2.2], 54),
  // 5 the cowboy and his rope
  at(W(4, "cowboy"), [5.6, 1.7, 5.6], [5.3, 1.25, 1.9], 48), at(W(4, "throws"), [4.7, 1.75, 7.9], [4.45, 1.1, 1.9], 52), at(E.catch, [4.5, 1.75, 7.8], [4.4, 1.1, 1.9], 52), at(W(4, "never"), [4.15, 1.65, 5.5], [4.95, 1.3, 1.95], 48), at(W(4, "kid."), [4.1, 1.6, 5.1], [5.05, 1.35, 1.95], 46),
  // 6 the perfect circle, from above
  at(W(5, "lay"), [2.6, 3.6, 6.6], [0.5, 0.3, 1.2], 54), at(W(5, "perfect"), [1.0, 7.9, 7.4], [0.0, 0.0, 0.5], 56), at(W(5, "circle."), [0.4, 9.2, 6.4], [0, 0, 0.35], 57), at(W(5, "circle.") + 10, [0.3, 9.2, 6.3], [0, 0, 0.35], 57),
  // 7 straight over the rope
  at(W(6, "four"), [-0.4, 1.5, 5.5], [0.5, 0.05, 2.0], 48), at(W(6, "straight"), [1.0, 0.72, 4.3], [1.45, 0.03, 1.95], 42), at(W(6, "rope."), [1.25, 0.62, 4.0], [1.6, 0.03, 1.95], 40), at(W(6, "rope.") + 8, [1.3, 0.64, 4.0], [1.6, 0.05, 1.95], 41),
  // 8 up between the trees; asleep in the wind
  at(W(7, "hang"), [1.6, 1.6, 9.3], [0.5, 1.6, 0], 58), at(W(7, "trees,"), [0.4, 1.7, 9.0], [0.1, 1.9, 0], 60), at(W(7, "swinging"), [-1.0, 1.75, 5.2], [0, 1.55, 0.8], 52), at(W(7, "wind."), [-1.1, 1.7, 4.4], [0.0, 1.5, 0.9], 48),
  // 9 the tracks begin right under his feet
  at(W(8, "sunrise,"), [-0.9, 1.75, 4.2], [0.0, 1.55, 0.95], 48), at(W(8, "tracks"), [1.3, 2.4, 4.6], [0.15, 0.6, 1.4], 52), at(W(8, "right"), [1.1, 3.0, 4.6], [0.1, 0.62, 1.35], 54), at(W(8, "feet."), [0.95, 3.1, 4.4], [0.1, 0.62, 1.25], 54), at(W(8, "feet.") + 10, [0.95, 3.0, 4.5], [0.1, 0.66, 1.25], 54),
  // 10 angry; the ditch; the last water
  at(W(9, "angry:"), [1.6, 1.7, 5.4], [1.2, 1.45, 2.85], 44), at(W(9, "dig"), [2.6, 2.7, 8.2], [1.0, 0.7, 3.0], 52), at(W(9, "around,"), [1.4, 6.6, 8.6], [0.2, 0.4, 1.0], 56), at(W(9, "pour"), [2.2, 2.0, 7.4], [1.25, 0.8, 3.2], 48), at(W(9, "last"), [2.7, 1.9, 7.2], [1.35, 0.72, 3.2], 50), at(W(9, "water."), [2.7, 2.0, 7.0], [1.35, 0.66, 3.3], 50), at(E.full, [1.9, 1.3, 7.2], [1.0, 0.5, 3.2], 48),
  // 11 a quiet night
  at(W(10, "night,"), [-0.6, 1.9, 9.4], [0, 1.4, 0], 56), at(W(10, "happens."), [-2.2, 1.7, 8.8], [0, 1.35, 0], 55), at(S[11] - 6, [-2.4, 1.7, 8.4], [0, 1.35, 0.3], 54),
  // 12 down he comes; one tiny snake at the water
  at(W(11, "climb") + 4, [-1.0, 1.9, 6.6], [0.1, 1.1, 1.6], 52), at(W(11, "smiling,"), [0.2, 1.8, 6.2], [0.4, 1.1, 2.3], 50), at(W(11, "find"), [1.0, 1.7, 5.9], [0.6, 0.95, 2.6], 50), at(W(11, "tiny"), [1.55, 0.95, 4.65], [0.98, 0.06, 3.35], 38), at(W(11, "snake,"), [1.28, 0.50, 4.0], [0.97, 0.0, 3.40], 29), at(W(11, "water."), [1.25, 0.44, 3.90], [0.98, 0.0, 3.33], 31),
  // 13 on YOUR side
  at(E.side - 8, [1.5, 0.6, 4.8], [0.95, 0.1, 3.2], 38), at(W(12, "side."), [1.9, 4.9, 8.6], [0.4, 0.5, 1.7], 52), at(W(12, "side.") + 9, [1.9, 5.0, 8.7], [0.4, 0.5, 1.7], 52),
  // 14 his face
  at(W(13, "get"), [0.75, 1.65, 4.75], [0.45, 1.42, 2.6], 42), at(W(13, "in?") + 8, [0.7, 1.6, 4.6], [0.45, 1.45, 2.6], 40),
  // 15 one J, and its hook
  at(W(14, "leaves"), [0.65, 0.75, 6.35], [0.88, 0.0, 5.3], 38), at(W(14, "letter"), [0.92, 1.35, 6.1], [1.0, 0.0, 5.45], 40), at(W(14, "hook"), [0.98, 1.2, 6.15], [1.03, 0.0, 5.53], 38), at(W(14, "going."), [0.95, 0.95, 6.5], [1.05, 0.0, 5.85], 38),
  // 16 all of them, from above
  at(W(15, "check"), [0.5, 3.6, 8.2], [0.2, 0.3, 2.4], 54), at(W(15, "every"), [0.1, 10.5, 7.4], [0, 0, 0.6], 58), at(W(15, "away"), [0.05, 13.0, 5.4], [0, 0, 0.3], 58), at(W(15, "tent."), [0.0, 13.6, 4.8], [0, 0, 0.25], 57),
  // 17 out, through a hole the size of a coin
  at(W(16, "nobody"), [0.5, 5.5, 7.4], [0.4, 0.6, 1.0], 54), at(W(16, "breaking"), [1.1, 1.25, 3.5], [0.85, 0.85, 1.1], 46), at(W(16, "moving"), [1.22, 0.95, 2.7], [0.98, 0.78, 1.05], 40), at(W(16, "hole"), [1.12, 1.12, 2.15], [HOLE_X, 1.0, 1.05], 32), at(W(16, "coin."), [1.1, 1.1, 1.95], [HOLE_X, 0.99, 1.05], 28), at(W(16, "coin.") + 8, [1.1, 1.1, 1.95], [HOLE_X, 0.98, 1.05], 29),
  // 18 the burrow, cut open
  at(W(17, "birth"), [BANK[0] + 0.5, 1.45, BANK[2] + 3.2], [BANK[0], 1.0, BANK[2]], 48), at(W(17, "babies,"), [BANK[0] + 0.16, 1.20, BANK[2] + 1.05], [BANK[0], 0.80, BANK[2] - 0.26], 38), at(W(17, "dark,"), [BANK[0] - 0.10, 1.10, BANK[2] + 0.85], [BANK[0], 0.79, BANK[2] - 0.27], 37), at(W(17, "burrow."), [BANK[0] - 0.2, 1.2, BANK[2] + 1.4], [BANK[0], 0.88, BANK[2] - 0.2], 43),
  // 19 the sleeping bag
  at(W(18, "burrow"), [0.6, 1.95, 4.6], [0, 1.45, 0.4], 48), at(W(18, "your"), [0.25, 1.85, 3.1], [0, 1.25, 0.1], 48), at(W(18, "sleeping"), [0.2, 1.95, 3.1], [0, 1.2, 0], 48), at(W(18, "bag."), [0.12, 1.9, 2.75], [0, 1.17, 0], 47),
  // 20 behind you
  at(W(19, "behind"), [0.35, 1.75, 5.3], [0.35, 1.4, 2.0], 48), at(W(19, "bag"), [-0.25, 1.75, 5.7], [0.22, 1.36, 1.6], 47), at(E.rattle + 6, [-0.35, 1.72, 5.3], [0.2, 1.36, 1.5], 46),
  // 21 her tent now; the run
  at(W(20, "mother") + 1, [0.45, 1.42, 2.7], [0.14, 1.12, 0.6], 40), at(W(20, "tent,") + 2, [1.1, 1.6, 4.6], [0.6, 1.15, 1.3], 48), follow(W(20, "barefoot")), follow(W(20, "to")), follow(E.there - 4),
  // 22 he snores in his own circle; every hook points at his boots
  at(W(21, "snoring"), [9.6, 1.75, 5.0], [10.2, 1.05, 0.7], 48), at(W(21, "circle"), [9.1, 2.9, 5.6], [10.2, 0.6, 0.7], 52), at(W(21, "every"), [8.5, 1.9, 4.4], [9.6, 0.25, 1.1], 48), at(W(21, "straight"), [8.5, 1.75, 4.5], [10.0, 0.68, 0.85], 50), at(W(21, "boots."), [8.6, 1.6, 4.2], [10.05, 0.70, 0.8], 50), at(W(21, "boots.") + 22, [8.9, 1.5, 4.2], [10.1, 0.6, 0.8], 48), at(FRAMES - 1, [7.6, 3.4, 7.2], [9.4, 0.7, 0.8], 54),
]);
/** the flights between places, told apart from ordinary moves */
export const SWEEPS = ([[W(0, "fortress."), W(1, "sidewinder:")], [W(1, "horns.") + 8, W(2, "close")], [E.zip1 + 2, W(3, "are")], [W(3, "tracks."), W(4, "cowboy")], [W(4, "kid."), W(5, "lay")], [W(5, "circle.") + 10, W(6, "four")], [W(6, "rope.") + 8, W(7, "hang")], [W(16, "coin.") + 8, W(17, "birth")], [W(17, "burrow."), W(18, "burrow")], [E.there - 4, W(21, "snoring")], [W(13, "in?") + 8, W(14, "leaves")], [W(9, "around,"), W(9, "pour")], [W(15, "tent."), W(16, "breaking")], [E.side - 8, W(12, "side.")], [W(12, "side.") + 9, W(13, "get")]] as [number, number][]).map(([f0, f1]) => ({ f0, f1 }));
export const camAt = filmCamera(CAM_KEYS, FPS); void sm;

export const STORY: Beat[] = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "track", note: "a new track every morning" }, { kind: "stakes", s: 1, word: "horns.", note: "a rattlesnake with horns" }, { kind: "attempt", s: 2, word: "zip.", note: "every zip is closed" }, { kind: "rehook", s: 3, word: "tracks.", note: "closed zips: two tracks" }, { kind: "mock", s: 4, word: "kid.", note: "the cowboy's rope" }, { kind: "attempt", s: 6, word: "straight", note: "four tracks over the rope" },
  { kind: "rehook", s: 8, word: "feet.", note: "tracks that start under him" }, { kind: "attempt", s: 9, word: "water.", note: "a ditch with the last water" }, { kind: "headfake", s: 12, word: "side.", note: "stopped on his own side" }, { kind: "question", s: 13, word: "in?", note: "how did it get in" }, { kind: "mechanism", s: 14, word: "hook", note: "the hook points where it goes" },
  { kind: "reveal", s: 16, word: "out,", note: "they were moving out" }, { kind: "rehook", s: 18, word: "bag.", note: "born in his bed" }, { kind: "rehook", s: 19, word: "rattle.", note: "she is still in there" }, { kind: "payoff", s: 21, word: "boots.", note: "every hook points at the cowboy" },
]);
export const SECRETS: Secret[] = [{ name: "the burrow with the babies", at: [BANK[0], 0.9, BANK[2]], radius: 0.4, from: W(17, "live") - 20, visibleFrom: S[17] - 24 }];
export const WITHHELD: Withheld[] = [{ name: "babies at the hole", shown: (F) => F >= S[16] - 4 && F < S[17] + 12, from: S[16] - 4 }];
