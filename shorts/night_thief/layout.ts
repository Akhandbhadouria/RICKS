// night_thief · LAYOUT: the clock (estimated from the text until the voice is recorded), one home in metres (bedroom and kitchen side by side, open to the front like a doll's house), what doors, light, flour, brain and sheet do on which frame, and the camera.
// Bedroom x -3.6..3.6, kitchen x 3.76..10.96; both z -2.1..5.9, ceiling 3.1. The wall between them has a door at DOOR.z and ends at OPEN: in front of that the camera can pass.
import { WORDS, SENT, TOTAL } from "./timing"; import { shot, tidy, filmCamera, clock } from "../../kit/film/direct"; import { track } from "../../kit/film/acts"; import type { CamKey } from "../../kit/camera_path"; import { storyBeats, type Beat, type Secret, type Withheld } from "../../kit/film/story"; import type { Opening } from "../../checkers/story_checks";
export { WORDS, SENT }; export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.56; export type V3 = [number, number, number];
export const { wordOf } = clock(WORDS); const W = wordOf, S = SENT;
export const ROOM = { w: 7.2, d: 8, h: 3.1, z: 1.9 }, BED = { w: 1.5, l: 2.1, base: 0.17, top: 0.43, head: 0.66, leg: 0.2 }, BACK = ROOM.z - ROOM.d / 2, WX = -2.3, KX = 7.36, OPEN = 3.1;
export const BEDZ = BACK + 0.10 + BED.l / 2 + 0.03, TOP = BED.leg + BED.top, DOOR = { x: 3.68, z: 1.75, w: 1.0, h: 2.12 }, CLOSET: V3 = [2.36, 0, BACK + 0.02], ISLAND = { x: 6.9, z: 0.35, w: 2.5, d: 0.85, y: 0.955 }, FRIDGE: V3 = [9.0, 0, BACK + 0.02], FRONT_DOOR: V3 = [KX + ROOM.w / 2 - 0.02, 0, 1.3];
/** on the island */ export const CAKE: V3 = [6.62, ISLAND.y, 0.48], RACK: V3 = [6.02, ISLAND.y, 0.42], ROAST: V3 = [7.50, ISLAND.y, 0.46], TEDDY: V3 = [3.34, 0.86, 0.62], PAD: V3 = [0.50, TOP + 0.13, -0.30];
/** where the sleeper stands and the brain floats */ export const STAGE: [number, number] = [6.35, 1.72], BRAIN: V3 = [6.35, 2.46, 1.74];

// ---- the moments
export const E = { locks: [W(4, "You"), W(4, "change"), W(4, "locks,")], pour: W(5, "spread"), dawn2: S[6], hide: W(7, "hide"), key: W(7, "lock"), video: W(8, "video."), door: W(9, "door"), drop: W(10, "and") + 2, brain: W(12, "only"), lobe: W(12, "woke"), snore: W(13, "thinking"), cook: W(14, "cook,"), wake: W(15, "morning,"), pad: W(17, "video"), closet: W(18, "slowly"), step: W(19, "woman"), wash: W(19, "washes"), tuck: W(19, "tucks") };
export const nightAt = track([[0, 0.72], [S[1] - 6, 0.72], [W(1, "birthday"), 0.08, 26], [S[4], 0.10], [W(4, "locks,"), 0.55, 24], [W(4, "whole"), 0.08, 24], [S[5] - 6, 0.12], [W(5, "you"), 0.72, 24], [S[6] - 4, 0.72], [W(6, "footprints"), 0.12, 32], [S[7] - 4, 0.12], [W(7, "cameras"), 0.6, 30], [S[8] - 6, 0.6], [W(8, "chocolate"), 0.10, 26], [S[9] - 10, 0.12], [W(9, "your"), 0.92, 24], [S[15] - 8, 0.9], [W(15, "you"), 0.06, 30], [S[17] + 8, 0.10], [S[18] + 12, 0.76, 36]]);
export const dawnAt = track([[0, 0.3], [S[1], 0.7, 20], [S[5], 0.5], [S[6], 0.8, 30], [S[8], 0.7], [S[15], 0.8, 30], [S[18], 0.4, 40]]);
/** the door between the rooms, the closet, the fridge: 0 shut, 1 open */
export const doorAt = track([[0, 1], [S[7] + 8, 1], [W(7, "and"), 0, 18], [E.door - 4, 0], [W(9, "opens,") + 6, 1, 26]]), closetAt = track([[0, 0], [E.closet - 2, 0], [W(18, "open.") + 12, 1, 34]]), fridgeAt = track([[0, 1], [S[1] - 4, 1], [S[1] + 18, 0, 20]]);
export const flourAt = track([[0, 0], [E.pour - 2, 0], [W(5, "floor.") + 6, 1, 60], [S[14], 1], [S[15], 0, 1]]), /** the prints come one by one, along the way to the bed: how many are there */ printsOn = (F: number) => F > S[7] + 60 || F < S[6] - 6 ? 0 : 1 + Math.floor(18 * Math.min(1, Math.max(0, (F - S[6] + 6) / (W(6, "straight") + 4 - S[6]))));
/** the sheet over the sleeper: 0 on, 1 on the floor */ export const sheetAt = track([[0, 0], [E.drop, 0], [E.drop + 15, 1, 15]]);
export const brainAt = track([[0, 0], [E.brain - 2, 0], [E.brain + 14, 1, 14], [S[14] - 10, 1], [S[14] + 8, 0, 16]]), wakeAt = track([[0, 0], [E.lobe - 2, 0], [E.lobe + 8, 1, 9]]), snoreAt = track([[0, 0], [E.snore - 8, 0], [E.snore + 6, 1, 12]]);
/** what the tablet plays: the kitchen camera, later the bedroom camera */
export const TABLET = { kitchen: { pos: [8.5, 2.35, 4.6] as V3, target: [6.4, 1.05, 1.4] as V3, fov: 42 }, bedroom: { pos: [-1.5, 2.3, 2.9] as V3, target: [1.25, 1.0, -1.6] as V3, fov: 46 } };
/** the shadow on the kitchen wall in the first picture */ export const shadowX = (F: number) => 7.12 + 0.0034 * F;
export const floorAt = (_x: number, _z: number, _F = 0) => 0;
export const inBed = () => ({ x: 0, y: TOP, z: -1.22 }), /** he snores: the whole body goes up and down */ asleep = (F = 0) => ({ x: 0.010 * Math.sin(F * 0.08), y: TOP + 0.022 * Math.sin(F * 0.16), z: -0.94 });
/** the sleeper's walk in, his walk back */
const lerp = (a: number, b: number, k: number) => a + (b - a) * k, ease = (k: number) => { const t = Math.min(1, Math.max(0, k)); return t * t * (3 - 2 * t) * 0.5 + t * 0.5; }, along = (P: [number, number][], k: number) => { const u = Math.min(0.9999, Math.max(0, k)) * (P.length - 1), i = Math.floor(u); return { x: lerp(P[i][0], P[i + 1][0], u - i), y: 0, z: lerp(P[i][1], P[i + 1][1], u - i) }; };
const IN: [number, number][] = [[2.2, 1.30], [3.4, 1.74], [4.8, 1.75], STAGE], OUT: [number, number][] = [STAGE, [5.2, 1.74], [4.1, 1.75], [2.9, 1.70]];
const RUN: [number, number][] = [[7.62, -0.42], [8.44, -0.36], [8.44, 0.98], [7.25, 1.62]]; export const RUN0 = W(4, "vanishes.") + 12, runRound = (F: number) => along(RUN, (F - RUN0) / 27);
export const IN0 = E.door - 6, walkIn = (F: number) => along(IN, ease((F - IN0) / (W(9, "kitchen.") + 8 - IN0))), OUT0 = W(14, "head") - 4, walkOut = (F: number) => along(OUT, ease((F - OUT0) / (W(14, "robot.") + 4 - OUT0)));

// ---- the camera
const at = shot.at; const FIRST: [V3, V3, number] = [[8.25, 1.66, 2.05], [7.93, 1.62, -1.3], 50];
export const CAM_KEYS: CamKey[] = tidy([
  // 0 you before the open fridge, a shadow behind you
  at(0, ...FIRST), at(W(0, "alone,"), [8.25, 1.66, 1.98], [7.90, 1.63, -1.3], 50), at(W(0, "someone"), [8.22, 1.66, 1.85], [7.84, 1.66, -1.4], 50), at(W(0, "your"), [8.15, 1.62, 1.95], [7.86, 1.58, -1.3], 50), at(W(0, "food."), [8.0, 1.62, 2.2], [7.80, 1.50, -1.1], 51),
  // 1 the empty cake stand
  at(W(1, "entire"), [6.85, 1.62, 2.75], [6.66, 1.28, 0.0], 48), at(W(1, "cake"), [6.72, 1.55, 2.55], [6.68, 1.34, 0.0], 49), at(W(1, "gone."), [6.70, 1.52, 2.40], [6.68, 1.35, 0.0], 49),
  // 2 the officer
  at(W(2, "call"), [6.85, 1.62, 2.85], [6.72, 1.36, -0.4], 50), at(W(2, "officer"), [7.12, 1.62, 3.75], [7.12, 1.36, -0.4], 52), at(W(2, "laughs:"), [7.18, 1.60, 3.65], [7.14, 1.38, -0.4], 52), at(W(2, "rats!"), [7.28, 1.58, 3.25], [7.22, 1.40, -0.4], 52),
  // 3 the plates
  at(W(3, "rats"), [6.72, 1.58, 2.75], [6.38, 1.34, 0.0], 50), at(W(3, "wash"), [6.40, 1.50, 2.45], [6.22, 1.30, 0.0], 49), at(W(3, "dishes."), [6.36, 1.48, 2.35], [6.22, 1.30, 0.0], 49),
  // 4 three locks, no chicken
  at(W(4, "change"), [8.75, 1.62, 3.45], [10.50, 1.36, 1.3], 52), at(W(4, "locks,"), [8.85, 1.60, 3.30], [10.58, 1.38, 1.35], 51), at(W(4, "morning,"), [8.35, 1.70, 3.15], [8.3, 1.25, 0.3], 51), at(W(4, "roast"), [7.45, 1.62, 2.55], [7.42, 1.25, 0.1], 49), at(W(4, "vanishes."), [7.42, 1.55, 2.30], [7.40, 1.24, 0.1], 49),
  // 5 flour
  at(W(5, "you"), [7.45, 1.15, 4.75], [7.30, 1.00, 1.6], 51), at(W(5, "flour"), [6.95, 0.80, 4.60], [6.85, 0.92, 1.6], 52), at(W(5, "floor."), [6.45, 0.85, 4.75], [6.40, 0.88, 1.6], 53),
  // 6 the prints lead to the bed
  at(W(6, "morning,"), [6.20, 1.70, 4.45], [5.85, 0.10, 2.0], 52), at(W(6, "footprints"), [5.15, 1.75, 4.30], [4.70, 0.10, 1.8], 52), at(W(6, "leading"), [2.55, 1.85, 3.50], [1.75, 0.20, 0.7], 52), at(W(6, "back"), [1.55, 1.85, 2.55], [0.75, 0.75, -0.8], 51), at(W(6, "bed."), [0.95, 1.80, 2.05], [0.32, 1.02, -1.0], 52),
  // 7 cameras, the key
  at(W(7, "hide"), [1.55, 1.62, 2.15], [2.95, 1.28, 0.5], 49), at(W(7, "cameras"), [1.75, 1.55, 1.95], [3.08, 1.24, 0.55], 48), at(W(7, "room,"), [1.45, 1.60, 2.70], [3.00, 1.30, 0.9], 50), at(W(7, "lock"), [1.05, 1.60, 3.05], [3.05, 1.28, 1.7], 49), at(W(7, "door."), [1.15, 1.58, 3.00], [3.10, 1.26, 1.7], 48),
  // 8 the chocolate is gone, the tablet
  at(W(8, "morning,"), [0.70, 1.72, 1.65], [0.18, 1.18, -0.9], 50), at(W(8, "chocolate"), [0.42, 1.68, 1.05], [0.12, 1.16, -0.9], 48), at(W(8, "this"), [0.30, 1.60, 0.90], [0.05, 1.34, -1.1], 48), at(W(8, "video."), [0.12, 1.50, 0.42], [0.02, 1.32, -0.9], 46),
  // 9 three at night: the door opens, somebody walks in
  at(W(9, "3"), [0.10, 1.66, 3.7], [2.45, 1.18, 1.4], 51), at(W(9, "your"), [1.0, 1.60, 4.30], [3.45, 1.20, 1.75], 51), at(W(9, "opens,"), [2.4, 1.58, 4.75], [3.95, 1.18, 1.75], 52), at(W(9, "thief"), [4.5, 1.55, 5.00], [4.55, 1.15, 1.75], 52), at(W(9, "kitchen."), [6.15, 1.55, 4.75], [6.15, 1.18, 1.72], 51),
  // 10 it's you
  at(W(10, "zoom"), [6.42, 1.58, 4.05], [6.35, 1.36, 1.72], 48), at(W(10, "and"), [6.45, 1.58, 4.00], [6.35, 1.36, 1.72], 48), at(W(10, "you."), [6.32, 1.55, 3.75], [6.27, 1.38, 1.72], 47),
  // 11 the two of you
  at(W(11, "how"), [6.76, 1.58, 4.30], [6.70, 1.32, 1.72], 51), at(W(11, "yourself"), [6.74, 1.58, 4.45], [6.72, 1.32, 1.72], 51), at(W(11, "sleep?"), [6.70, 1.60, 4.05], [6.72, 1.36, 1.72], 50),
  // 12 the brain
  at(W(12, "only"), [6.75, 1.95, 4.05], [6.50, 1.86, 1.72], 50), at(W(12, "part"), [6.80, 2.10, 3.80], [6.45, 2.02, 1.72], 50), at(W(12, "up."), [6.85, 2.12, 4.25], [6.42, 2.10, 1.72], 50),
  // 13 the part that moves, the part that thinks
  at(W(13, "moves"), [6.55, 1.75, 4.75], [6.40, 1.52, 1.72], 53), at(W(13, "feet"), [6.40, 1.72, 4.85], [6.38, 1.48, 1.72], 53), at(W(13, "awake,"), [6.05, 1.85, 4.35], [6.36, 1.72, 1.72], 51), at(W(13, "thinking"), [5.95, 2.10, 4.15], [6.38, 2.06, 1.76], 50), at(W(13, "asleep."), [6.05, 2.10, 3.95], [6.36, 2.08, 1.76], 50),
  // 14 cook, chew, back to bed
  at(W(14, "cook,"), [6.45, 1.62, 4.05], [6.35, 1.28, 1.72], 50), at(W(14, "chew,"), [6.35, 1.60, 3.65], [6.32, 1.36, 1.72], 48), at(W(14, "back"), [5.55, 1.58, 4.75], [5.55, 1.22, 1.75], 51), at(W(14, "like"), [4.0, 1.58, 5.0], [4.30, 1.20, 1.75], 52), at(W(14, "robot."), [2.3, 1.62, 4.75], [3.0, 1.20, 1.5], 52),
  // 15 morning
  at(W(15, "morning,"), [0.80, 1.72, 2.55], [0.25, 1.28, -1.0], 51), at(W(15, "remember"), [0.45, 1.68, 1.55], [0.10, 1.36, -1.2], 49), at(W(15, "nothing."), [0.35, 1.66, 1.30], [0.06, 1.38, -1.2], 48),
  // 16 relief
  at(W(16, "never"), [0.20, 1.72, 1.45], [0.06, 1.34, -1.2], 49), at(W(16, "stranger"), [0.12, 1.75, 1.60], [0.06, 1.30, -1.2], 50), at(W(16, "relief."), [0.45, 1.75, 1.45], [0.20, 1.14, -0.9], 50),
  // 17 the tablet plays on
  at(W(17, "video"), [0.60, 1.42, 0.85], [0.46, 0.92, -0.35], 48), at(W(17, "playing."), [0.56, 1.18, 0.42], [0.49, 0.86, -0.32], 46),
  // 18 the closet
  at(W(18, "screen,"), [0.72, 1.30, 0.75], [0.80, 1.02, -0.7], 48), at(W(18, "closet"), [1.30, 1.55, 2.0], [1.95, 1.28, -1.8], 49), at(W(18, "open."), [1.55, 1.52, 1.50], [2.25, 1.32, -1.9], 48),
  // 19 she
  at(W(19, "woman"), [1.45, 1.55, 1.75], [2.05, 1.32, -1.5], 49), at(W(19, "washes"), [1.00, 1.62, 2.35], [1.10, 1.28, -0.9], 51), at(W(19, "tucks"), [0.74, 1.68, 2.65], [0.62, 1.20, -0.9], 51), at(W(19, "blanket,"), [0.68, 1.68, 2.60], [0.60, 1.20, -1.0], 50), at(W(19, "night."), [0.62, 1.66, 2.40], [0.57, 1.24, -1.1], 49), at(FRAMES - 1, [0.60, 1.66, 2.30], [0.56, 1.25, -1.1], 49),
]);
/** fast moves inside the home, told apart from ordinary ones */
export const SWEEPS = ([[W(0, "food."), W(1, "entire")], [W(3, "dishes."), W(4, "change")], [W(4, "locks,"), W(4, "roast")], [W(4, "vanishes."), W(5, "you")], [W(5, "floor."), W(6, "bed.")], [W(6, "bed."), W(7, "hide")], [W(7, "door."), W(8, "chocolate")], [W(8, "video."), W(9, "kitchen.")], [W(14, "chew,"), W(15, "remember")], [W(17, "playing."), W(18, "open.")], [W(18, "open."), W(19, "tucks")]] as [number, number][]).map(([f0, f1]) => ({ f0, f1 }));
export const camAt = filmCamera(CAM_KEYS, FPS);

export const STORY: Beat[] = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "alone,", note: "a shadow behind you at the fridge" }, { kind: "stakes", s: 1, word: "cake", note: "a whole cake, gone" }, { kind: "attempt", s: 2, word: "call", note: "the police" }, { kind: "mock", s: 2, word: "laughs:", note: "maybe it's mice" }, { kind: "rehook", s: 3, word: "wash", note: "who washes the plates" }, { kind: "attempt", s: 4, word: "change", note: "new locks" }, { kind: "rehook", s: 4, word: "vanishes.", note: "the chicken too" }, { kind: "attempt", s: 5, word: "flour", note: "flour on the floor" },
  { kind: "rehook", s: 6, word: "footprints", note: "somebody walked here" }, { kind: "rehook", s: 6, word: "back", note: "they stop at your bed" }, { kind: "attempt", s: 7, word: "cameras", note: "a camera in every room" }, { kind: "rehook", s: 8, word: "video.", note: "now it is on video" }, { kind: "rehook", s: 9, word: "opens,", note: "somebody comes out of your room" }, { kind: "headfake", s: 10, word: "you.", note: "no burglar: you" }, { kind: "question", s: 11, word: "how", note: "how, asleep" }, { kind: "mechanism", s: 12, word: "only", note: "one part of the brain is awake" },
  { kind: "rehook", s: 15, word: "remember", note: "you know nothing of it" }, { kind: "headfake", s: 16, word: "never", note: "there never was a stranger" }, { kind: "rehook", s: 17, word: "playing.", note: "the video goes on" }, { kind: "rehook", s: 18, word: "open.", note: "the closet" }, { kind: "payoff", s: 19, word: "woman", note: "she lives in the closet" },
]);
export const SECRETS: Secret[] = [{ name: "the woman in the closet", at: [CLOSET[0], 1.35, CLOSET[2] + 0.3], radius: 0.3, from: W(18, "closet"), /* until then two shut doors are in front of her */ visibleFrom: W(18, "closet") }];
export const WITHHELD: Withheld[] = [{ name: "the open closet", shown: (F) => closetAt(F) > 0.02, from: W(18, "closet") }, { name: "the face under the sheet", shown: (F) => sheetAt(F) > 0.05, from: W(10, "and") }];
export const OPENING: Opening | null = { threat: { name: "the shadow on the wall", at: (F) => [shadowX(F), 1.55, BACK + 0.05], radius: 0.5 }, trouble: W(1, "gone.") };
