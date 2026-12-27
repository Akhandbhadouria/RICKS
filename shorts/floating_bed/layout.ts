// floating_bed · LAYOUT: the clock (the owner's recording), one bedroom in metres, what the bed, the magnets, the cables and the lever do on which frame, and the camera (one key per thing the narration names).
// The bed's middle is the origin, its foot looks to +z. The room runs x -3.6..3.6, z -2.1..5.9, the ceiling is at 3.1. The lever stands right of the bed, the door is in the right wall.
import * as THREE from "three"; import { WORDS, SENT, TOTAL } from "./timing"; import { shot, tidy, filmCamera, clock } from "../../kit/film/direct"; import { track } from "../../kit/film/acts"; import type { CamKey } from "../../kit/camera_path"; import { storyBeats, type Beat, type Secret, type Withheld } from "../../kit/film/story"; import { smooth } from "../../kit/env/place";
export { WORDS, SENT }; export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.56; export type V3 = [number, number, number];
export const { wordOf } = clock(WORDS); const W = wordOf, S = SENT, { sin, cos, PI, min, max, exp, abs } = Math, lerp = (a: number, b: number, k: number) => a + (b - a) * k, k01 = (F: number, a: number, b: number) => min(1, max(0, (F - a) / (b - a)));
export const ROOM = { w: 7.2, d: 8, h: 3.1, z: 1.9 }, BED = { w: 1.5, l: 2.1, base: 0.17, top: 0.43, head: 0.66, leg: 0.36 }, SMALL = { w: 0.92, l: 1.55, top: 0.5, z: 0.35 }, STOOL: V3 = [-0.6, 0.46, 2.35], LEVER: V3 = [1.7, 0, 0.95], TRAY = 0.02;

// ---- the moments -----------------------------------------------------------------------------------------------------------------------
export const E = { legs: [W(0, "cut") + 5, W(0, "all") + 4, W(0, "four") + 3, W(0, "legs") + 2], nun0: S[1] - 4, floorSet: W(2, "set") - 6, bedSet: W(2, "under") - 8, rise: W(4, "rises"), slide: W(4, "slides"), flip: W(4, "flips") - 4, slam: W(4, "down"), magnet0: W(5, "magnet") - 4, magnetFall: W(5, "balance") - 2, balls: W(5, "like") - 4, ballFall: W(5, "balance", 1), swap: W(5, "ball.", 1) - 2,
  cables: [W(6, "tie") + 2, W(6, "corners"), W(6, "down") + 4, W(6, "four") + 3], stays: W(6, "stays."), roll: W(7, "roll"), rock: W(7, "rocks"), sheet0: W(8, "slide") - 8, sheet1: W(8, "underneath.") + 4, swirl: W(8, "currents"), stop: W(8, "stop."), spoons: W(10, "arrive."), keys: W(10, "keys."), pan: W(10, "pan."), plate0: S[11] - 2, plate1: W(11, "mattress") + 2, drop: W(11, "soaks"),
  jump: W(12, "jumps"), land: W(12, "on,"), hit: W(12, "hit") + 1, ceil: W(13, "magnets") - 2, press: W(13, "down,"), flip1: W(13, "flips"), lift: W(13, "lift"), low: W(13, "sweeping.") + 24, pull: W(17, "ceiling"), turn: W(17, "stops"), tug: W(17, "starts"), snaps: [W(18, "snaps."), W(18, "Two."), W(18, "Three."), W(18, "Four.")], up: W(18, "Four.") + 14, small0: W(20, "your") - 8, small1: W(20, "up") + 2 };
/** 0 day, 1 night */
export const nightAt = track([[0, 0.12], [S[7], 0.12], [W(7, "roll"), 0.55, 24], [W(7, "boat,"), 0.95, 24], [W(7, "hell."), 0.95], [S[8] + 8, 0.12, 20], [E.stop, 0.12], [S[9] + 6, 0.95, 24], [S[11] - 6, 0.95], [S[11] + 10, 0.12, 16], [E.low - 10, 0.12], [W(14, "you"), 0.9, 34]]);
export const dawnAt = track([[0, 0.45], [S[2], 0.3, 60], [S[8], 0.6, 30], [S[11], 0.5, 30]]);

// ---- the bed ---------------------------------------------------------------------------------------------------------------------------
const CEIL = ROOM.h - 0.27 - BED.top, bedY = track([[0, BED.leg], [E.legs[3] + 6, BED.leg], [W(0, "never"), 0.52, 18], [E.bedSet - 8, 0.52], [E.bedSet + 12, 0.64, 16], [S[3] + 4, 0.64], [S[3] + 30, 0.12, 22], [E.rise - 2, 0.12], [E.rise + 13, 0.70, 14], [E.slide - 2, 0.66, 12], [E.flip + 6, 1.10, 18], [E.slam, 0.38, 14], [E.swap - 1, 0.38], [E.swap + 9, 1.0, 9], [E.swap + 20, 0.50, 11], [E.land, 0.50], [E.land + 5, 0.27, 5], [E.land + 18, 0.70, 12], [E.land + 34, 0.46, 14], [E.land + 48, 0.52, 14], [E.press - 6, 0.52], [E.press + 6, 0.45, 10], [E.flip1 + 6, 0.45], [E.lift + 14, 1.02, 18], [E.low - 14, 1.02], [E.low + 6, 0.52, 18], [E.tug - 4, 0.52], [E.tug + 14, 0.64, 16],
  [E.snaps[0], 0.64], [E.snaps[0] + 6, 0.76, 6], [E.snaps[1], 0.76], [E.snaps[1] + 5, 0.86, 5], [E.snaps[2], 0.86], [E.snaps[2] + 5, 1.00, 5], [E.snaps[3] + 1, 1.02], [E.up, CEIL, 12]]);
const bedX = track([[0, 0], [E.slide, 0], [E.flip + 4, 0.62, 24], [E.slam, 0.78, 20], [E.swap - 1, 0.78], [E.swap + 18, 0, 18]]), flip = track([[0, 0], [E.flip, 0], [E.slam, -PI + 0.05, E.slam - E.flip], [E.swap, -PI + 0.05], [E.swap + 18, -2 * PI, 18]]);
const rock = track([[0, 0], [E.rock - 26, 0], [E.rock + 4, 1, 26], [W(7, "hell."), 1], [S[8] + 30, 0.55, 40], [E.swirl, 0.75, 30], [E.swirl + 14, 0.75], [E.stop, 0, E.stop - E.swirl - 14]]);
/** how fast the bed moves over the copper, 0..1: it drives the currents */
export const swirlAt = (F: number) => F < E.sheet1 || F > E.stop + 40 ? 0 : max(0, rock(F) * 1.25 * smooth(E.swirl - 26, E.swirl + 2, F));
const tiltR = track([[0, 0], [E.snaps[0], 0], [E.snaps[0] + 5, 0.13, 5], [E.snaps[1], 0.13], [E.snaps[1] + 5, -0.03, 5], [E.snaps[2], -0.03], [E.snaps[2] + 5, -0.17, 5], [E.snaps[3], -0.17], [E.up, 0, 11]]), tiltP = track([[0, 0], [E.snaps[0], 0], [E.snaps[0] + 5, -0.05, 5], [E.snaps[1], -0.05], [E.snaps[1] + 5, 0.03, 5], [E.snaps[2], 0.03], [E.snaps[2] + 5, -0.09, 5], [E.snaps[3], -0.09], [E.up, 0, 11]]);
export type BedState = { x: number; y: number; z: number; roll: number; pitch: number };
/** x, z of the middle, y = the underside of the frame. It turns about the middle of the mattress */
export const bedAt = (F: number): BedState => { const r = rock(F), free = F > E.swap && F < E.up ? 1 : F < E.rise ? 1 : 0.2, shove = F > E.stays - 14 && F < S[7] + 10 ? 0.13 * exp(-(F - E.stays + 14) / 13) * sin((F - E.stays + 14) * 0.42) : 0, strain = smooth(E.tug, E.tug + 14, F) * smooth(E.up, E.snaps[3], F), slam = F > E.slam ? 0.10 * exp(-(F - E.slam) / 5) * abs(sin((F - E.slam) * 0.6)) : 0, thud = F > E.up ? -0.03 * exp(-(F - E.up) / 6) * cos((F - E.up) * 0.8) : 0, calm = F > E.stop && F < E.tug ? 0.6 : 1;
  return { x: bedX(F) + r * 0.13 * sin(F * 0.115 + 0.9) + shove + strain * 0.008 * sin(F * 2.3), y: bedY(F) + free * calm * 0.010 * sin(F * 0.09) + r * 0.05 * sin(F * 0.21) + slam + thud + strain * 0.006 * sin(F * 1.9), z: r * 0.05 * sin(F * 0.083), roll: flip(F) + r * 0.17 * sin(F * 0.115) + tiltR(F) - shove * 0.35, pitch: r * 0.035 * sin(F * 0.17) + tiltP(F) }; };
const PIV = 0.25, m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), v4 = new THREE.Vector3();
export const bedMatrix = (F: number, out = new THREE.Matrix4()) => { const b = bedAt(F); return out.compose(new THREE.Vector3(b.x, b.y + PIV, b.z), q4.setFromEuler(e4.set(b.pitch, 0, b.roll)), new THREE.Vector3(1, 1, 1)).multiply(m4.makeTranslation(0, -PIV, 0)); };
/** a point of the bed (from the middle of its underside) in the world */
export const bedPoint = (F: number, x: number, y: number, z: number): V3 => { v4.set(x, y, z).applyMatrix4(bedMatrix(F)); return [v4.x, v4.y, v4.z]; };
const on = (x: number, z: number, y = BED.top) => (F: number) => { const p = bedPoint(F, x, y, z); return { x: p[0], y: p[1], z: p[2] }; };
/** in bed, hips on the mattress, head on the pillow; and sitting on the foot of the bed */
export const inBed = on(0, -0.10), atFoot = on(0, 1.16, BED.top - 0.36), pinned = on(0, 0.42, 0.44);
/** under the bed after the flip: flat on his belly on the floor, his head and hands out at the foot */
export const under = (_F: number) => ({ x: 0.80, y: 0.02, z: 0.52 });
/** between mattress and ceiling: he lies on the mattress, his head out over the foot */
export const squashed = pinned;

// ---- cables, lever, plates, small bed --------------------------------------------------------------------------------------------------
export const CORNERS: [number, number][] = [[0.68, 0.98], [-0.68, -0.98], [-0.68, 0.98], [0.68, -0.98]], ANCHOR = (i: number): V3 => [CORNERS[i][0] * 1.42, 0.03, CORNERS[i][1] * 1.22];
/** tied 0..1, and the frames since it snapped (-1: whole). Tied in the order front right, front left, back right, back left */
export const cableAt = (i: number, F: number) => ({ tied: smooth(E.cables[[0, 3, 1, 2][i]] - 5, E.cables[[0, 3, 1, 2][i]] + 5, F), gone: F >= E.snaps[i] ? F - E.snaps[i] : -1 });
/** the lever: 0 = the ceiling pushes, 1 = it pulls */
export const leverAt = track([[0, 0], [E.flip1 - 6, 0], [E.flip1 + 4, 1, 9], [E.low - 10, 1], [E.low + 2, 0, 9], [E.pull + 2, 0], [E.turn + 3, 1, 9]]);
export const ceilFlip = (i: number, F: number) => track([[0, 0], [E.flip1 + 2 + i * 0.4, 0], [E.flip1 + 14 + i * 0.4, 1, 10], [E.low - 6 + i * 0.4, 1], [E.low + 6 + i * 0.4, 0, 10], [E.turn + 4 + i * 0.6, 0], [E.turn + 18 + i * 0.6, 1, 12]])(F);
export const sheetX = track([[0, 4.6], [E.sheet0, 4.6], [E.sheet1, 0, E.sheet1 - E.sheet0]]), plateX = track([[0, 3.2], [E.plate0 - 14, 3.2], [E.plate0 + 2, 1.9, 14], [E.plate0 + 10, 1.9], [E.plate1 + 2, 0, E.plate1 - E.plate0 - 8]]);
export const smallX = track([[0, 4.6], [E.small0 - 10, 4.6], [E.small1, 0, E.small1 - E.small0 + 10]]);
/** who pushes the plate and the small bed, step by step */
export const pushPlate = (F: number) => ({ x: plateX(F) + 0.95, y: 0, z: 0.80 }), pushBed = (F: number) => ({ x: smallX(F) + 0.98, y: 0, z: SMALL.z + 0.62 });
/** thrown off the mattress up to the ceiling and back down */
const TOP = 0.50 + BED.top, HIGH = ROOM.h - 1.86, FALL = E.hit + 12, BACK = S[13] - 1;
export const thrown = (F: number) => { const a = k01(F, E.land + 4, E.hit), b = k01(F, FALL, BACK); return { x: 0, y: F < E.land + 4 ? inBed(F).y : F < FALL ? lerp(TOP - 0.15, HIGH, 1 - (1 - a) ** 2) : F < BACK ? lerp(HIGH, inBed(F).y, b * b) : inBed(F).y, z: 0.10 }; };
/** the brother's run and jump onto the bed, and his seat there */
export const leap = (F: number) => { const a = k01(F, S[12] - 4, E.jump), b = k01(F, E.jump, E.land), p = bedPoint(F, 0.36, BED.top, 0.72); return F < E.jump ? { x: lerp(2.7, 1.55, a), y: 0, z: lerp(2.6, 1.5, a) } : F < E.land ? { x: lerp(1.55, p[0], b), y: lerp(0, p[1], b) + 0.75 * sin(PI * b) * (1 - 0.3 * b), z: lerp(1.5, p[2], b) } : { x: p[0], y: p[1], z: p[2] }; };
export const smallSeat = (F: number) => ({ x: smallX(F), y: SMALL.top + 0.062, z: SMALL.z + 0.02 });
/** the nun: up from under the bed, through the floor boards, then off to the left */
export const nunPath = (F: number) => { const a = smooth(E.nun0 + 2, W(1, "it") + 4, F), b = k01(F, W(1, "need"), S[2] + 6); return { x: lerp(-0.25, -0.98, a) - 1.9 * b, y: -2.15 * (1 - a), z: lerp(0.85, 1.75, a) + 1.3 * b }; };
export const nunEnd = (F: number) => ({ x: -0.76, y: -2.3 + 1.22 * smooth(W(20, "bed.") + 8, W(20, "bed.") + 24, F), z: 1.72 });
/** the stool with the two demonstrations: the brother puts it down, and carries it off again */
export const stoolAt = (F: number): V3 => { const k = smooth(E.swap + 14, E.swap + 38, F); return [STOOL[0] - 2.7 * k, 0.22 * smooth(0, 0.12, k), STOOL[2] + 0.1 * k]; };
export const floorAt = (_x: number, _z: number, _F = 0) => 0;

// ---- the camera ------------------------------------------------------------------------------------------------------------------------
const at = shot.at;
export const CAM_KEYS: CamKey[] = tidy([
  // 0 his face, the saw, four legs fall, the bed hangs in the air
  at(0, [0.75, 1.05, 3.3], [0.92, 0.78, 0.9], 44), at(W(0, "cut"), [0.7, 0.95, 3.4], [0.86, 0.66, 0.9], 46), at(W(0, "legs"), [0.5, 0.75, 4.3], [0.35, 0.50, 0.6], 50), at(W(0, "never"), [0.75, 0.95, 5.3], [0.42, 0.92, 0.6], 51), at(W(0, "floor?"), [0.7, 0.85, 5.3], [0.42, 0.96, 0.6], 51),
  // 1 the nun moves out
  at(W(1, "ghost"), [0.05, 0.85, 4.6], [-0.25, 0.75, 1.0], 50), at(W(1, "under"), [-0.35, 1.25, 4.6], [-0.75, 1.05, 1.6], 50), at(W(1, "need"), [-0.6, 1.35, 4.5], [-0.98, 1.15, 1.7], 50), at(W(1, "room."), [-0.7, 1.35, 5.0], [-1.3, 1.1, 2.0], 52),
  // 2 two magnets push each other apart; one set in the floor, one under the bed
  at(W(2, "see,") + 6, [1.15, 1.45, 4.3], [1.25, 1.22, 1.5], 46), at(W(2, "poles"), [1.12, 1.42, 3.7], [1.25, 1.24, 1.5], 44), at(W(2, "each"), [1.1, 1.42, 3.7], [1.25, 1.24, 1.5], 45), at(W(2, "set"), [0.55, 0.72, 3.7], [0.05, 0.22, 0.3], 48), at(W(2, "floor"), [0.45, 0.62, 3.5], [0.0, 0.24, 0.3], 48), at(W(2, "under"), [0.3, 0.36, 3.4], [0.0, 0.40, 0.3], 48), at(W(2, "bed."), [0.25, 0.38, 3.3], [0, 0.44, 0.3], 49),
  // 3 the brother laughs
  at(W(3, "little") + 4, [1.6, 1.2, 4.2], [2.15, 0.95, 1.6], 46), at(W(3, "laughs."), [1.75, 1.2, 3.9], [2.2, 0.95, 1.6], 44), at(W(3, "legs."), [1.8, 1.15, 3.7], [2.2, 0.98, 1.6], 42),
  // 4 up, sideways, over, down
  at(E.rise, [0.8, 1.45, 4.9], [0.1, 1.18, 0.8], 50), at(E.slide, [0.8, 1.45, 5.1], [0.25, 1.22, 0.8], 51), at(E.flip, [0.8, 1.45, 5.2], [0.55, 1.22, 0.7], 52), at(W(4, "slams"), [0.75, 1.3, 5.0], [0.68, 0.95, 0.8], 52), at(E.slam, [0.7, 1.2, 4.7], [0.78, 0.66, 0.9], 51), at(W(4, "ass"), [0.75, 0.72, 4.1], [0.80, 0.36, 1.2], 46), at(W(4, "it."), [0.75, 0.66, 3.8], [0.80, 0.34, 1.3], 44),
  // 5 but why? a magnet on a magnet, a ball on a ball
  at(W(5, "why?"), [0.72, 0.62, 3.7], [0.80, 0.36, 1.3], 43), at(S[5] + 22, [0.7, 0.64, 3.7], [0.72, 0.38, 1.3], 44), at(E.magnet0, [0.05, 1.05, 4.9], [-0.18, 0.72, 2.0], 48), at(W(5, "magnet,", 1), [-0.3, 1.0, 4.4], [-0.45, 0.70, 2.2], 46), at(W(5, "ball"), [-0.4, 1.02, 4.0], [-0.58, 0.76, 2.25], 46), at(W(5, "ball.", 1), [-0.45, 0.98, 3.95], [-0.60, 0.74, 2.25], 45), at(W(5, "ball.", 1) + 8, [-0.45, 0.98, 3.95], [-0.62, 0.70, 2.25], 45),
  // 6 four cables
  at(W(6, "tie"), [0.75, 1.1, 4.9], [0.55, 0.80, 0.9], 50), at(W(6, "corners"), [0.7, 1.1, 5.0], [0.45, 0.80, 0.9], 51), at(W(6, "cables,"), [0.65, 1.2, 5.3], [0.35, 0.90, 0.8], 51), at(E.stays, [0.65, 1.3, 5.4], [0.33, 1.02, 0.8], 51), at(E.stays + 16, [0.6, 1.4, 5.2], [0.30, 1.05, 0.7], 51),
  // 7 like a boat; two o'clock; seasick
  at(E.roll - 6, [0.55, 2.15, 3.8], [0, 1.0, -0.1], 48), at(E.rock + 6, [0.5, 1.9, 4.4], [0, 0.98, 0.1], 50), at(W(7, "boat,"), [0.45, 1.85, 4.4], [0, 0.98, 0.1], 50), at(W(7, "two") - 2, [1.12, 1.05, 0.55], [1.28, 0.80, -1.75], 40), at(W(7, "a.m.") + 4, [1.12, 1.02, 0.45], [1.28, 0.80, -1.75], 40), at(W(7, "seasick") + 3, [0.35, 1.9, 3.3], [0, 1.24, 0.0], 48), at(W(7, "hell."), [0.3, 1.88, 3.15], [0, 1.24, 0.0], 47),
  // 8 the copper sheet, and the currents in it
  at(W(8, "slide") + 4, [-0.1, 1.45, 5.3], [-0.30, 0.82, 0.8], 51), at(W(8, "underneath."), [-0.25, 1.35, 5.2], [-0.38, 0.80, 0.8], 50), at(W(8, "doesn't"), [-0.55, 1.35, 4.7], [-0.92, 1.00, 1.6], 47), at(W(8, "magnets,"), [-0.6, 1.4, 4.4], [-0.95, 1.12, 1.6], 45), at(W(8, "magnet"), [0.1, 0.42, 3.0], [0, 0.26, 0.2], 48), at(E.swirl, [0.25, 0.52, 2.5], [0, 0.18, 0.2], 48), at(W(8, "drag"), [0.3, 0.55, 2.5], [0, 0.20, 0.2], 49), at(E.stop, [0.3, 0.62, 2.8], [0, 0.26, 0.2], 50), at(E.stop + 6, [0.3, 0.66, 2.9], [0, 0.30, 0.2], 50),
  // 9 silence
  at(W(9, "silence."), [0.35, 1.95, 3.9], [0, 0.98, 0.0], 47), at(W(9, "silence.") + 16, [0.35, 1.95, 3.7], [0, 1.02, 0.0], 46),
  // 10 spoons, keys, the pan
  at(E.spoons, [0.75, 1.8, 4.1], [0.30, 0.95, 0.1], 49), at(W(10, "keys."), [0.75, 1.75, 3.9], [0.25, 0.98, 0], 48), at(W(10, "frying"), [0.55, 1.75, 3.5], [0.18, 1.08, -0.2], 47), at(E.pan + 8, [0.45, 1.7, 3.2], [0.14, 1.12, -0.3], 46),
  // 11 the steel plate
  at(W(11, "steel"), [1.1, 1.55, 5.3], [1.35, 1.00, 0.7], 53), at(W(11, "mattress"), [0.8, 1.45, 5.0], [0.75, 0.92, 0.7], 51), at(W(11, "up"), [0.7, 1.3, 5.0], [0.42, 0.82, 0.8], 50), at(W(11, "pull."), [0.7, 1.35, 5.1], [0.42, 0.90, 0.8], 51),
  // 12 the jump, the ceiling
  at(W(12, "brother") + 2, [0.4, 1.7, 5.2], [0.62, 1.12, 0.8], 53), at(E.land, [0.4, 1.75, 5.0], [0.22, 1.38, 0.5], 53), at(E.hit, [0.35, 1.7, 4.4], [0.0, 2.15, 0.1], 54), at(W(12, "ceiling.") + 5, [0.3, 1.8, 4.1], [0.0, 2.3, 0.1], 52),
  // 13 magnets up there too, pushing down; one lever; sweeping
  at(W(13, "magnets"), [0.3, 1.45, 4.4], [0.0, 2.30, 0.2], 56), at(W(13, "there"), [0.35, 1.35, 4.5], [0, 2.25, 0.2], 57), at(E.press, [0.5, 1.45, 5.1], [0.1, 1.65, 0.4], 58), at(W(13, "lever") - 4, [1.45, 1.35, 3.4], [1.78, 1.12, 0.9], 48), at(E.flip1, [1.4, 1.3, 3.5], [1.75, 1.15, 0.9], 49), at(E.lift + 8, [0.7, 1.35, 5.4], [0.38, 1.12, 0.8], 53), at(W(13, "sweeping."), [0.7, 1.25, 5.2], [0.38, 1.00, 0.9], 52), at(W(13, "sweeping.") + 14, [0.6, 1.45, 5.1], [0.3, 1.05, 0.8], 51),
  // 14 asleep on air
  at(W(14, "you"), [0.75, 1.75, 4.9], [0, 0.98, 0.2], 48), at(W(14, "air."), [-0.65, 1.65, 4.7], [0, 0.98, 0.2], 47), at(W(14, "air.") + 14, [-0.6, 1.65, 4.6], [0.05, 1.0, 0.2], 47),
  // 15 "can I try?"
  at(W(15, "I"), [0.85, 1.3, 4.0], [0.72, 1.0, 0.4], 48), at(W(15, "try?") + 6, [0.8, 1.35, 3.9], [0.62, 1.02, 0.3], 48), at(W(15, "beds"), [0.55, 1.4, 3.6], [0.25, 1.06, 0.0], 48), at(W(15, "legs.") + 8, [0.6, 1.4, 3.6], [0.32, 1.06, 0.0], 48),
  // 16 the little hand on the lever
  at(W(16, "night,"), [0.9, 1.35, 4.8], [0.75, 0.95, 0.5], 51), at(W(16, "little"), [1.45, 1.25, 4.0], [1.70, 1.00, 0.9], 46), at(W(16, "finds"), [1.5, 1.15, 3.3], [1.80, 0.98, 0.9], 42), at(W(16, "lever."), [1.5, 1.12, 3.1], [1.78, 0.98, 0.9], 41),
  // 17 the ceiling turns round
  at(E.pull + 2, [1.45, 1.1, 3.3], [1.70, 1.05, 0.9], 44), at(W(17, "pushing"), [0.55, 1.15, 4.4], [0.1, 2.35, 0.2], 56), at(W(17, "starts"), [0.5, 1.1, 4.6], [0.1, 1.9, 0.2], 58), at(W(17, "pulling."), [0.5, 1.0, 4.9], [0.1, 1.20, 0.3], 56),
  // 18 one, two, three, four
  at(W(18, "cable"), [0.95, 0.72, 4.0], [0.55, 0.52, 0.7], 50), at(E.snaps[0] + 4, [0.9, 0.75, 4.1], [0.45, 0.62, 0.6], 52), at(E.snaps[1], [0.4, 0.9, 4.8], [0.0, 0.85, 0.3], 54), at(E.snaps[2], [0.0, 1.0, 5.0], [0.0, 0.95, 0.4], 55), at(E.snaps[3], [0.1, 1.2, 5.1], [0.0, 1.25, 0.4], 56), at(E.up - 2, [0.15, 1.6, 4.9], [0.0, 2.2, 0.6], 54),
  // 19 the filling
  at(W(19, "screwed:") - 4, [0.25, 2.15, 4.0], [0.0, 2.66, 1.2], 46), at(W(19, "filling"), [0.3, 2.3, 3.5], [0.0, 2.72, 1.3], 42), at(W(19, "mattress"), [-0.2, 2.3, 3.4], [0.0, 2.72, 1.3], 42), at(W(19, "ceiling."), [-0.2, 2.25, 3.6], [0.0, 2.68, 1.2], 44),
  // 20 and below, a bed with legs
  at(W(20, "empty"), [0.1, 1.55, 5.0], [0.15, 1.55, 0.6], 54), at(W(20, "brother"), [0.2, 1.4, 5.2], [0.2, 1.35, 0.6], 55), at(W(20, "own"), [0.15, 1.35, 5.3], [0.05, 1.35, 0.6], 56), at(W(20, "bed."), [0.1, 1.25, 5.2], [0.0, 1.28, 0.6], 56), at(W(20, "legs."), [0.05, 1.18, 5.25], [0.0, 1.28, 0.6], 56), at(FRAMES - 1, [0.0, 1.15, 5.4], [0.0, 1.32, 0.6], 57),
]);
/** fast moves inside the room, told apart from ordinary ones */
export const SWEEPS = ([[W(1, "room."), W(2, "see,") + 6], [W(2, "each"), W(2, "set")], [W(2, "bed."), W(3, "little") + 4], [W(3, "legs."), E.rise], [W(5, "why?"), W(5, "magnet,", 1)], [W(7, "boat,"), W(7, "seasick") + 3], [W(7, "hell."), W(8, "slide") + 4], [E.stop + 6, W(9, "silence.")], [E.pan + 8, W(11, "steel")], [E.land, E.hit], [E.press, W(13, "lever") - 4], [E.flip1, E.lift + 8], [E.pull + 2, W(17, "pushing")], [W(17, "starts"), W(18, "cable")], [E.snaps[3], W(19, "screwed:") - 4], [W(19, "ceiling."), W(20, "empty")]] as [number, number][]).map(([f0, f1]) => ({ f0, f1 }));
export const camAt = filmCamera(CAM_KEYS, FPS);

export const STORY: Beat[] = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "cut", note: "a bed without legs hangs in the air" }, { kind: "rehook", s: 1, word: "room.", note: "the ghost under it moves out" }, { kind: "context", s: 2, word: "push", note: "matching poles push" }, { kind: "mock", s: 3, word: "legs.", note: "beds have legs" }, { kind: "attempt", s: 4, word: "slams", note: "it flips" }, { kind: "stakes", s: 4, word: "under", note: "he lies under his own bed" }, { kind: "question", s: 5, word: "why?", note: "why does it fall" }, { kind: "attempt", s: 6, word: "cables,", note: "four cables" }, { kind: "rehook", s: 7, word: "rocks", note: "it rocks like a boat" }, { kind: "attempt", s: 8, word: "currents", note: "currents in the copper brake it" },
  { kind: "headfake", s: 9, word: "silence.", note: "it seems done" }, { kind: "rehook", s: 10, word: "spoons", note: "the kitchen comes flying" }, { kind: "attempt", s: 11, word: "steel", note: "the plate shields it" }, { kind: "rehook", s: 12, word: "ceiling.", note: "the brother jumps on" }, { kind: "attempt", s: 13, word: "lever", note: "magnets above, one lever" }, { kind: "reveal", s: 14, word: "air.", note: "yes, you can sleep on it" }, { kind: "rehook", s: 15, word: "legs.", note: "the brother is refused" }, { kind: "rehook", s: 16, word: "lever.", note: "he finds the lever" }, { kind: "rehook", s: 17, word: "pulling.", note: "the ceiling pulls" }, { kind: "payoff", s: 20, word: "legs.", note: "his own bed, with legs" },
]);
export const SECRETS: Secret[] = [], WITHHELD: Withheld[] = [{ name: "the brother's own bed", shown: (F) => F >= E.small0 - 10, from: E.small0 - 10 }];
