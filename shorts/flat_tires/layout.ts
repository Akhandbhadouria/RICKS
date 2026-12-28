// flat_tires · LAYOUT: the clock, one beach in metres, what the tide, the sand, the car and the truck do on which frame, and the camera (one key per thing the narration names).
// The sea lies toward -z, the coast road toward +z (z 21..27, 2.6 m up). The car stands at the origin with its nose to the road; the truck pulls from z 8.5. The cut through the sand (lines 13-16) is a trench at x -30..-20.
import { WORDS, SENT, TOTAL } from "./timing"; import { shot, tidy, filmCamera, clock } from "../../kit/film/direct"; import { track, sm } from "../../kit/film/acts"; import { fbm, smooth } from "../../kit/env/place";
import type { CamKey } from "../../kit/camera_path"; import { storyBeats, type Beat, type Secret, type Withheld } from "../../kit/film/story"; import type { Opening } from "../../checkers/story_checks";
export { WORDS, SENT }; export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.56; export type V3 = [number, number, number];
export const { wordOf } = clock(WORDS); const W = wordOf, S = SENT, { max, min, exp, sin, cos, hypot, abs } = Math, lerp = (a: number, b: number, k: number) => a + (b - a) * k, sat = (x: number) => min(1, max(0, x));

// ---- the moments -----------------------------------------------------------------------------------------------------------------------
export const E = { lick: W(1, "licking"), roll: S[2] - 6, stop: W(2, "and"), lean: W(2, "leans"), hook: W(4, "chain"), hooked: W(4, "car"), floor: W(4, "floors"), slide: W(5, "slide"), slid: W(5, "meter,") + 6, spin: W(6, "wheels"), sand: W(6, "spit"), grave: W(6, "grave."),
  jump: W(8, "jumps"), window: W(8, "window"), steal: W(8, "steals"), gone: W(8, "sandwich."), unhook: W(9, "chain"), gas: W(9, "gas"), once: W(10, "turn"), nothing: W(10, "nothing"), cut0: S[12] - 60, cut1: S[16] - 4, dig: S[13], soft: W(14, "stretches"), out: W(16, "climbs") - 12, free: W(16, "hole.") + 6, fill: W(17, "wave"), road: W(18, "road,") - 10, back: W(18, "look") };

// ---- the car ----------------------------------------------------------------------------------------------------------------------------
type XZ = [number, number];
/** a curve through points, walked by distance: position and heading */
const route = (P: XZ[]) => { const at = (t: number): XZ => { const n = P.length - 1, i = min(n - 1, max(0, Math.floor(t))), u = t - i, g = (j: number) => P[min(n, max(0, j))], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u)) as XZ; };
  const N = 400, L = [0], n = P.length - 1; for (let i = 1; i <= N; i++) { const a = at((i - 1) / N * n), b = at(i / N * n); L.push(L[i - 1] + hypot(b[0] - a[0], b[1] - a[1])); }
  const T = (d: number) => { let i = 1; while (i < N && L[i] < d) i++; return (i - 1 + sat((d - L[i - 1]) / max(1e-6, L[i] - L[i - 1]))) / N * n; };
  return { length: L[N], at: (d: number) => { const t = T(d), p = at(t), a = at(max(0, t - 0.02)), b = at(min(n, t + 0.02)); return { x: p[0], z: p[1], yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) }; } }; };
export const ROAD = { z0: 21, z1: 27.4, y: 2.6 }, PARK: XZ = [-13, 23.4], HOLE_Z = 1;
const WAY_OUT = route([[0, 1], [0.05, 2.9], [2.7, 4.7], [5.6, 8.2], [6.2, 13], [3.6, 19], [-3, 22.8], [-9, 23.4], PARK]);
/** metres on the way out: a slow climb, then away */
const wentOut = (F: number) => { if (F <= E.out) return 0; const n = E.free - E.out, d1 = 2.1; if (F < E.free) return d1 * ((F - E.out) / n) ** 1.7; const m = E.road - E.free, u = sat((F - E.free) / m), v = d1 * 1.7 / n * m, L = WAY_OUT.length; return d1 * (2 * u ** 3 - 3 * u * u + 1) + v * (u ** 3 - 2 * u * u + u) + L * (3 * u * u - 2 * u ** 3); };
/** how deep the wheels stand in the sand */
export const carSink = track([[0, 0.12], [W(0, "sinking"), 0.20, 80], [E.slide, 0.20], [E.slid, 0.23, 40], [W(7, "sinking,"), 0.29, 50], [W(9, "egg."), 0.29], [E.nothing, 0.31, 20]]);
/** air let out (metres the tire is squashed); on the road they are pumped up again */
export const squash = (F: number) => F < E.road - 40 ? lerp(0.015, 0.135, sm((F + 40) / 190)) : lerp(0.135, 0.012, sm((F - W(18, "pump")) / (W(18, "again") - W(18, "pump"))));
export const slope = (z: number) => z < 12 ? (z > -14 ? 0.045 * z : -0.63 + 0.06 * max(-28, z + 14)) : 0.54 + (ROAD.y - 0.54) * smooth(12, 20.4, z) + 1.2 * smooth(30, 46, z);
export const carAt = (F: number) => { const slid = (F < E.slide ? 0 : F > E.slid ? 1 : sm((F - E.slide) / (E.slid - E.slide))), d = wentOut(F), p = F > E.out ? WAY_OUT.at(d) : { x: 0, z: slid * HOLE_Z, yaw: 0 }, up = sm(d / 2.3), k = carSink(F) * (1 - up), y = slope(p.z) - k, e = 1.2, fx = sin(p.yaw), fz = cos(p.yaw), rise = Math.atan2(slope(p.z + e * fz) - slope(p.z - e * fz), 2 * e); void fx;
  const nose = track([[E.grave, 0], [W(7, "chained"), 0.05, 40], [E.unhook, 0.05], [E.unhook + 10, 0.01, 10]])(F), climb = F > E.out && F < E.free + 14 ? -0.13 * sin(Math.PI * sat((F - E.out) / (E.free + 14 - E.out))) : 0, shake = F > E.slide && F < E.slid ? 0.012 * sin(F * 1.9) : F > E.once && F < E.nothing ? 0.008 * sin(F * 2.1) : 0;
  return { x: p.x, y, z: p.z, yaw: p.yaw, pitch: -rise + nose + climb + shake, d }; };
/** turns of the car's wheels (radians) */
export const carRoll = (F: number) => (carAt(F).x === 0 && F <= E.out ? carAt(F).z : 1 + carAt(F).d) / 0.42 + 6.3 * sm((F - E.once) / 34);

// ---- the tow truck ----------------------------------------------------------------------------------------------------------------------
const WAY_IN = route([[-20, 3.4], [-12, 3.7], [-5.6, 4.2], [-1.4, 5.7], [0, 8.5]]), HAUL = 1;
export const truckSink = track([[E.spin + 8, 0], [E.sand + 20, 0.34, 26], [E.grave, 0.74, 60], [W(7, "sinking,"), 0.86, 40], [E.window, 0.98, 90], [E.nothing, 1.12, 160], [E.fill, 1.4, 300], [S[19] - 6, 1.92, 150]]);
export const truckSeen = (F: number) => F >= E.roll;
export const truckAt = (F: number) => { const u = sat((F - E.roll) / (E.stop - E.roll)), L = WAY_IN.length, p = WAY_IN.at(L * (1 - (1 - u) ** 1.55)), z = p.z + HAUL * (carAt(min(F, E.out)).z), s = truckSink(F), end = u >= 1, jolt = F > E.stop ? 0.05 * exp(-(F - E.stop) / 9) * cos((F - E.stop) * 0.5) : 0, shake = F > E.spin && F < E.grave ? 0.013 * sin(F * 2.3) : 0;
  return { x: end ? 0 : p.x, y: slope(z) - s, z, yaw: end ? 0 : p.yaw, pitch: -0.045 * smooth(-3, 3, p.x) + jolt + shake - 0.11 * sm((F - E.sand) / 70) * (1 - 0.6 * sm((F - S[17]) / 150)), roll: 0.05 * sm((F - S[8]) / 80) + 0.4 * shake, went: L * (1 - (1 - u) ** 1.55) }; };
export const truckRoll = (F: number, rear: boolean) => truckAt(F).went / 0.72 + (carAt(min(F, E.out)).z) / 0.72 + (rear ? 0.62 * max(0, min(F, E.grave + 6) - E.spin) : 0);
/** a point of a vehicle in the world */
export const onto = (o: { x: number; y: number; z: number; yaw: number; pitch: number }, p: V3): V3 => { const y = p[1] * cos(o.pitch) - p[2] * sin(o.pitch), z = p[1] * sin(o.pitch) + p[2] * cos(o.pitch); return [o.x + p[0] * cos(o.yaw) + z * sin(o.yaw), o.y + y, o.z - p[0] * sin(o.yaw) + z * cos(o.yaw)]; };
export const HOOKS = { car: [0, 0.44, 1.94] as V3, truck: [0, 0.86, -3.26] as V3 };

// ---- the sand ---------------------------------------------------------------------------------------------------------------------------
/** the cut through the sand: its face, the hard tire on the left, the soft one on the right */
export const CUT = { x0: -30, x1: -20.2, z: 7.4, z1: 13.6, floor: -1.35, hard: -26.0, heel: -24.78, soft: -23.1, shoe: -22.6, R: 0.72 };
export const CUT_TOP = slope(CUT.z), cutSeen = (F: number) => F > E.cut0 && F < E.cut1;
/** how far the two tires of the cut have gone in, and how flat the soft one is */
export const hardIn = track([[E.cut0, 0.06], [W(12, "tiny"), 0.13, 60], [E.dig, 0.13], [W(13, "deeper.") + 6, 0.52, 44]]), softFlat = track([[E.soft - 14, 0.03], [W(14, "flat,"), 0.215, 46]]);
/** the hollow a tire presses: half its length on the sand from the circle itself */
const dent = (dx: number, R: number, flat: number, deep: number) => { const l = Math.sqrt(R * R - (R - flat) ** 2), a = abs(dx), out = a < l ? 0 : R - flat - Math.sqrt(max(0, R * R - min(R, a) ** 2)); return max(0, deep - max(0, out)); };
export const cutTop = (x: number, F: number) => { const a = dent(x - CUT.hard, CUT.R, 0.02, hardIn(F)), b = dent(x - CUT.soft, CUT.R, softFlat(F), 0.05), k = hardIn(F) - 0.06, d = abs(x - CUT.hard); return -a - b + 0.32 * k * exp(-(((d - 0.92) / 0.2) ** 2)); };
/** what never changes */
export const still = (x: number, z: number) => { const e = smooth(54, 60, abs(x)); return lerp(slope(z), -1.2, e) + (z < ROAD.z0 - 1 || z > ROAD.z1 + 1 ? 0.05 * (fbm(x * 0.7 + 90, z * 0.7 + 90, 4, 3) - 0.5) * smooth(CUT.z + 1.2, CUT.z + 1.4, abs(z)) + 0.35 * (fbm(x * 0.11 + 40, z * 0.16 + 40, 6, 3) - 0.5) * smooth(13, 17, z) * smooth(20.8, 18, z) : 0); };
/** what wheels and people do to it */
export const dug = (x: number, z: number, F: number) => { let y = 0;
  if (abs(x) < 3.4 && z > -4 && z < 14) { const zc = F < E.out ? carAt(F).z : HOLE_Z, k = carSink(min(F, E.out)), dz = z - zc; let q = 0; if (abs(dz) < 3) { const body = 0.66 * smooth(1.45, 0.75, hypot(x / 1.0, dz / 1.95)); for (const w of [1.15, -1.2]) q = max(q, smooth(0.46, 0.13, abs(abs(x) - 0.72)) * smooth(0.75, 0.3, abs(dz - w))); y -= k * max(body, q); y += 0.35 * k * exp(-(((hypot(x / 1.35, dz / 2.35) - 1.05) / 0.16) ** 2)); }
    const t = sm((F - E.sand) / 80), tz = z - truckAt(F).z; if (t > 0 && abs(tz) < 6) { y -= 0.34 * t * smooth(1.35, 0.7, hypot(x / 1.5, (tz + 1.6) / 1.9)); y += 0.42 * t * exp(-(((abs(x) - 1.05) / 0.42) ** 2) - (((tz + 3.55) / 0.6) ** 2)) + 0.16 * t * exp(-(((hypot(x / 1.7, (tz + 0.4) / 3.5) - 1.05) / 0.12) ** 2)); } }
  if (cutSeen(F) && x > CUT.x0 - 1 && x < CUT.x1 + 1) { if (z > CUT.z && z < CUT.z1 && x > CUT.x0 && x < CUT.x1) return CUT.floor - still(x, z); if (z <= CUT.z && z > CUT.z - 0.62) y += cutTop(x, F) * smooth(CUT.z - 0.62, CUT.z - 0.42, z); }
  return y; };
export const groundAt = (x: number, z: number, F: number) => still(x, z) + dug(x, z, F);
export const floorAt = (x: number, z: number, F = 0) => z > ROAD.z0 && z < ROAD.z1 ? ROAD.y + 0.04 : groundAt(x, z, F);

// ---- the tide ---------------------------------------------------------------------------------------------------------------------------
/** the level of the sea: it creeps up through the story and comes in fast while you are on the road */
export const tide = track([[0, -0.17], [S[1], -0.155, 170], [S[6], -0.12, 420], [S[8], -0.07, 240], [S[16], -0.05, 700], [E.fill - 6, -0.04, 60], [E.fill + 34, 0.15, 36], [S[18] + 6, 0.17], [S[19] - 4, 1.22, 120]]);
type Wave = { /** crest at `reach` on this frame */ f: number; reach: number; v: number; h: number; hold: number };
export const WAVES: Wave[] = [{ f: 26, reach: -2.9, v: 0.07, h: 0.3, hold: 24 }, { f: E.lick + 6, reach: -1.7, v: 0.075, h: 0.34, hold: 26 }, { f: S[2] + 116, reach: -2.4, v: 0.07, h: 0.2, hold: 20 }, { f: S[4] + 38, reach: -2.2, v: 0.07, h: 0.2, hold: 20 }, { f: S[5] + 76, reach: -1.5, v: 0.07, h: 0.2, hold: 20 }, { f: S[6] + 142, reach: -1.4, v: 0.08, h: 0.24, hold: 24 },
  { f: E.jump + 6, reach: 6.2, v: 0.17, h: 0.62, hold: 40 }, { f: S[9] + 83, reach: -1.2, v: 0.07, h: 0.17, hold: 20 }, { f: S[11] + 35, reach: -1.5, v: 0.07, h: 0.19, hold: 20 }, { f: S[12] + 88, reach: -3, v: 0.07, h: 0.18, hold: 20 }, { f: S[14] + 19, reach: -3, v: 0.07, h: 0.18, hold: 20 }, { f: S[15] + 48, reach: -3, v: 0.07, h: 0.18, hold: 20 }, { f: S[16] + 55, reach: -1.7, v: 0.07, h: 0.2, hold: 16 }, { f: E.fill + 14, reach: 2.6, v: 0.13, h: 0.34, hold: 60 },
  { f: S[19] + 27, reach: 6, v: 0.09, h: 0.16, hold: 20 }, { f: S[19] + 140, reach: 7, v: 0.09, h: 0.16, hold: 20 }, { f: S[19] + 252, reach: 7, v: 0.09, h: 0.16, hold: 20 }];
/** water surface and foam 0..1 at a point */
export const seaAt = (x: number, z: number, F: number): [number, number] => { let y = tide(F) + 0.022 * sin(F * 0.075) + smooth(-5, -26, z) * (0.09 * sin(z * 0.8 - F * 0.07 + 0.4 * sin(x * 0.12)) + 0.05 * sin(x * 0.35 + z * 0.5 + F * 0.045)) + 0.012 * sin(x * 1.3 + F * 0.09) * sin(z * 1.7 - F * 0.08), foam = 0;
  for (const w of WAVES) { const t = F - w.f; if (t < -190 || t > w.hold + 80) continue; const zc = w.reach + min(0, t * w.v) + 0.5 * sin(x * 0.42 + w.f) + 0.22 * sin(x * 1.15 + w.f * 2), d = z - zc, on = sm((t + 190) / 70) * (1 - sm((t - w.hold) / 80)), s = exp(-((d / (d > 0 ? 0.5 : 3.4)) ** 2)); y += w.h * on * s; foam = max(foam, on * exp(-(((d - 0.05) / 0.55) ** 2)), 0.45 * on * exp(-(((d + 1.7) / 0.9) ** 2))); } return [y, foam]; };

// ---- the camera -------------------------------------------------------------------------------------------------------------------------
const at = shot.at, tk = (F: number, p: V3) => onto(truckAt(F), p), cr = (F: number, p: V3) => onto(carAt(F), p), add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const cab = (F: number, off: V3, aim: V3, fov: number): CamKey => at(F, add(tk(F, [0.9, 2.2, 0.8]), off), add(tk(F, [0.9, 2.2, 0.8]), aim), fov), seat = (F: number, off: V3, aim: V3, fov: number): CamKey => at(F, add(cr(F, [0.36, 1.55, -0.2]), off), add(cr(F, [0.36, 1.55, -0.2]), aim), fov), C = CUT;
export const CAM_KEYS: CamKey[] = tidy([
  // 1 the hissing tire, you beside it, the sea right behind
  at(0, [2.45, 0.86, 3.75], [1.02, 0.78, 0.55], 50), at(W(0, "air"), [2.3, 0.8, 3.45], [1.0, 0.68, 0.7], 48), at(W(0, "tires,"), [3.4, 1.35, 4.6], [0.9, 0.95, 0.1], 52), at(W(0, "tide"), [4.4, 2.0, 5.2], [0.5, 0.75, -1.4], 55), at(W(0, "sinking"), [4.0, 1.4, 4.2], [0.8, 0.85, 0.1], 53),
  // 2 the wave at the bumper
  at(W(1, "first"), [3.5, 0.95, 1.0], [1.05, 0.62, -1.9], 54), at(E.lick, [2.9, 0.8, 0.5], [0.85, 0.66, -2.4], 56), at(W(1, "bumper."), [3.0, 0.86, 0.8], [0.85, 0.72, -2.3], 56),
  // 3 the tow truck
  at(W(2, "tow") + 4, [6.4, 1.5, 9.2], [-1.0, 1.3, 1.2], 58), at(W(2, "size"), [8.2, 1.35, 13.6], [-0.7, 1.75, 4.4], 60), at(E.stop, [7.8, 1.4, 13.4], [0.0, 1.8, 5.4], 60), cab(E.lean, [2.9, -0.2, -1.6], [0.0, -0.38, 0.0], 50),
  // 4 the mocker
  cab(W(3, "Flat"), [2.4, 0.0, -1.0], [0.1, -0.34, 0.05], 48), cab(W(3, "Planning"), [2.45, 0.0, -0.85], [0.1, -0.34, 0.05], 48), cab(W(3, "here?"), [2.45, -0.05, -0.8], [0.1, -0.36, 0.05], 48),
  // 5 the chain, hooked and pulled tight
  at(W(4, "hooks"), [2.7, 1.5, 5.0], [0.0, 0.8, 2.5], 52), at(E.hook, [2.5, 1.25, 4.9], [-0.15, 0.8, 2.4], 52), at(E.hooked - 4, [3.0, 1.15, 5.1], [0.0, 0.95, 2.7], 54), at(E.floor - 9, [3.0, 1.15, 6.0], [0.0, 0.85, 5.7], 50), at(E.floor + 4, [7.0, 1.4, 4.0], [0.0, 0.95, 3.75], 60), at(W(4, "it.") + 8, [6.8, 1.4, 3.9], [0.0, 0.95, 3.7], 60),
  // 6 one whole metre
  seat(E.slide + 6, [2.0, 0.15, 3.0], [0.0, -0.35, 0.2], 52), seat(W(5, "meter,"), [1.9, 0.1, 2.9], [0.0, -0.3, 0.2], 50), seat(W(5, "taste"), [1.55, 0.05, 2.4], [0.0, -0.22, 0.2], 48), seat(W(5, "road."), [1.6, 0.08, 2.4], [0.0, -0.22, 0.2], 48),
  // 7 the giant wheels
  at(W(6, "giant"), [3.9, 0.95, 5.2], [0.9, 0.95, 7.8], 54), at(E.sand, [4.3, 0.9, 5.0], [0.8, 1.35, 7.7], 57), at(W(6, "sky,"), [5.0, 0.95, 4.6], [0.4, 1.9, 7.6], 60), at(W(6, "own"), [4.6, 1.1, 5.0], [0.7, 0.85, 7.9], 56), at(E.grave, [4.4, 1.15, 5.2], [0.7, 0.75, 7.9], 55),
  // 8 both, from above, on one chain
  at(W(7, "both"), [4.6, 7.6, 11.2], [0.1, 0.4, 5.2], 60), at(W(7, "chained"), [3.4, 8.0, 10.4], [0.0, 0.4, 5.2], 60), at(W(7, "one."), [3.9, 5.8, 9.6], [0.1, 0.6, 5.8], 58),
  // 9 the wave takes the sandwich
  cab(E.jump, [3.5, 0.35, -2.0], [-0.2, 0.0, -0.1], 52), cab(E.window, [3.3, 0.3, -1.5], [0.2, -0.05, 0.0], 52), cab(E.steal + 6, [3.5, 0.35, -1.7], [0.7, -0.2, -0.3], 52), at(E.gone, [4.9, 1.8, 8.3], [1.9, 0.85, 10.2], 52), at(E.gone + 14, [4.9, 1.6, 8.3], [2.3, 0.6, 10.1], 52),
  // 10 the chain comes off, one toe on the gas
  at(W(9, "unhook"), [-1.9, 1.5, 5.2], [0.3, 0.75, 2.9], 52), at(E.unhook, [-1.7, 1.35, 4.9], [0.35, 0.72, 2.9], 50), at(E.unhook + 15, [-1.5, 0.85, 5.1], [0.4, 0.12, 4.9], 46), at(E.gas - 5, [-1.45, 1.5, 3.1], [0.34, 1.0, 1.1], 50), at(W(9, "egg.") - 8, [-0.50, 1.02, 0.98], [0.27, 0.46, 1.17], 54), at(W(9, "egg.") + 5, [-0.48, 1.01, 0.99], [0.27, 0.46, 1.18], 53),
  // 11 one turn, nothing; a crab watches
  at(W(10, "wheels") + 2, [2.5, 0.42, 3.9], [0.85, 0.32, 2.05], 48), at(W(10, "once,"), [2.55, 0.42, 3.9], [0.9, 0.3, 2.05], 48), at(W(10, "happens."), [2.6, 0.62, 4.0], [0.8, 0.62, 1.9], 50),
  // 12 how could flat tires beat a truck
  seat(W(11, "how"), [1.7, 0.05, 2.7], [0.1, -0.25, 0.2], 48), at(W(11, "truck?"), [3.6, 2.3, -1.9], [0.3, 1.2, 5.6], 58),
  // 13 the cut: the hard tire and the high heel
  at(W(12, "hard"), [C.hard + 0.55, 1.15, 11.6], [C.hard + 0.45, 0.72, C.z], 54), at(W(12, "sand"), [C.hard + 0.55, 0.75, 10.9], [C.hard + 0.6, 0.55, C.z], 52), at(W(12, "heel:"), [C.heel + 0.25, 0.62, 9.6], [C.heel - 0.12, 0.42, C.z], 46), at(W(12, "one"), [C.hard + 0.75, 0.5, 11.5], [C.hard + 0.48, 0.5, C.z], 55), at(W(12, "spot."), [C.hard + 0.7, 0.45, 11.4], [C.hard + 0.45, 0.45, C.z], 55),
  // 14 every spin
  at(W(13, "spin"), [C.hard + 0.5, 0.45, 11.7], [C.hard + 0.32, 0.5, C.z], 56), at(W(13, "deeper."), [C.hard + 0.5, 0.35, 11.5], [C.hard + 0.32, 0.42, C.z], 56),
  // 15 the soft tire and the snowshoe
  at(W(14, "tire"), [C.soft - 0.65, 0.6, 11.7], [C.soft - 0.62, 0.72, C.z], 55), at(W(14, "long"), [C.soft - 0.55, 0.5, 11.5], [C.soft - 0.55, 0.66, C.z], 55), at(W(14, "snowshoe."), [C.soft - 0.9, 0.95, 11.3], [C.soft - 0.9, 0.95, C.z - 0.3], 54),
  // 16 the same sand can hold it
  at(W(15, "sand,"), [-24.3, 1.0, 13.4], [-24.3, 0.75, C.z], 60), at(W(15, "hold"), [C.soft - 0.65, 0.6, 11.7], [C.soft - 0.62, 0.7, C.z], 55), at(W(15, "it."), [C.soft - 0.62, 0.55, 11.5], [C.soft - 0.6, 0.68, C.z], 55),
  // 17 gently, and out
  seat(W(16, "press"), [1.7, 0.15, 3.1], [0.0, -0.4, 0.3], 50), at(W(16, "gently,"), [2.2, 0.75, 5.2], [0.35, 0.75, 1.7], 52), at(W(16, "climbs"), [2.5, 0.8, 6.0], [0.3, 0.75, 2.0], 54), at(W(16, "hole."), [3.6, 2.2, 7.4], [0.4, 0.5, 2.6], 56),
  // 18 the hole, from above, and the wave
  at(W(17, "next"), [2.7, 4.6, 6.0], [0.0, 0.0, 0.8], 54), at(W(17, "fills"), [2.0, 4.3, 5.0], [0.0, 0.0, 0.7], 53), at(W(17, "top."), [2.0, 4.6, 5.1], [0.0, 0.0, 0.8], 54),
  // 19 the road
  at(W(18, "road,"), [-9.4, 4.7, 28.2], [-12.4, 3.4, 23.2], 54), at(W(18, "pump"), [-11.9, 4.0, 28.4], [-13.05, 3.4, 24.5], 50), at(W(18, "hard"), [-12.0, 3.9, 28.2], [-13.05, 3.4, 24.5], 50), at(E.back, [-12.0, 4.2, 28.2], [-13.05, 3.7, 24.4], 50), at(W(18, "back."), [-11.9, 4.3, 28.3], [-12.95, 3.75, 24.3], 50),
  // 20 only the roof, and who sleeps on it
  at(W(19, "truck"), [0.6, 4.4, 20.6], [0.2, 1.25, 8.8], 54), at(W(19, "roof,"), [1.0, 3.6, 17.2], [0.1, 1.45, 9.6], 50), at(W(19, "driver,"), [0.9, 2.95, 14.7], [0.05, 1.75, 10.3], 46), at(W(19, "tire:"), [0.8, 2.85, 14.3], [0.05, 1.78, 10.3], 45), at(W(19, "sleeping"), [1.5, 3.2, 18.0], [0.98, 1.7, 10.4], 54), at(FRAMES - 1, [1.6, 3.3, 18.6], [1.12, 1.7, 10.4], 55),
]);
/** the flights between places, told apart from ordinary moves */
export const SWEEPS = ([[W(2, "size"), E.lean], [W(3, "here?"), W(4, "hooks")], [W(4, "it.") + 8, E.slide + 6], [E.hooked, E.floor + 4], [W(5, "road."), W(6, "giant")], [E.grave, W(7, "both")], [W(7, "one."), E.jump], [E.gone + 14, W(9, "unhook")], [E.unhook, W(9, "egg.") - 8], [W(9, "egg.") + 5, W(10, "wheels") + 2], [W(10, "happens."), W(11, "how")], [W(11, "how"), W(12, "hard")], [W(15, "it."), W(16, "press")], [W(17, "top."), W(18, "road,")], [W(18, "back."), W(19, "truck")]] as [number, number][]).map(([f0, f1]) => ({ f0, f1 }));
export const camAt = filmCamera(CAM_KEYS, FPS);
export const nightAt = (_F: number) => 0;
/** a bright afternoon; the light warms toward the end of the tide */
export const dawnAt = track([[0, 0.1], [S[18], 0.1], [S[19], 0.34, 120]]), stormAt = track([[0, 0.03]]);

export const STORY: Beat[] = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "air", note: "you let the air out of your own tires" }, { kind: "stakes", s: 0, word: "sinking", note: "your car sinks in front of the tide" }, { kind: "rehook", s: 1, word: "licking", note: "the first wave reaches it" }, { kind: "mock", s: 3, word: "Planning", note: "planning to sleep here" }, { kind: "attempt", s: 4, word: "chain", note: "he hooks you to his truck" },
  { kind: "rehook", s: 5, word: "meter,", note: "one whole metre: it works" }, { kind: "rehook", s: 6, word: "spit", note: "the giant wheels dig themselves in" }, { kind: "headfake", s: 7, word: "chained", note: "the rescuer sinks too, and you hang on him" }, { kind: "rehook", s: 8, word: "steals", note: "a wave takes his sandwich" }, { kind: "attempt", s: 9, word: "unhook", note: "off the chain, one toe on the gas" }, { kind: "rehook", s: 10, word: "happens.", note: "nothing happens" },
  { kind: "question", s: 11, word: "how", note: "how could flat tires beat a truck" }, { kind: "mechanism", s: 12, word: "hard", note: "the hard tire on its tiny spot" }, { kind: "payoff", s: 16, word: "climbs", note: "your car climbs out" }, { kind: "rehook", s: 17, word: "fills", note: "the sea takes the hole" }, { kind: "rehook", s: 18, word: "look", note: "what became of him" }, { kind: "payoff", s: 19, word: "sleeping", note: "he is the one sleeping here" },
]);
export const SECRETS: Secret[] = [];
export const WITHHELD: Withheld[] = [{ name: "the truck under water", shown: (F) => tide(F) > 0.8, from: E.back - 40 }, { name: "the long soft footprint", shown: (F) => softFlat(F) > 0.1, from: S[14] }];
/** the danger: the sea at the car's back, and the first bad news */
export const OPENING: Opening | null = { threat: { name: "the sea behind the car", at: () => [0.2, 0.1, -6], radius: 1.2 }, trouble: W(0, "sinking") };
void cr;
