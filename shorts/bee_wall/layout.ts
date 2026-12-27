// bee_wall · LAYOUT: the clock (estimated from the text until the voice is recorded), one bedroom in metres, what the wall, the honey, the bees and the box do on which frame, and the camera (one key per thing the narration names).
// The room runs x -3.6..3.6, z -2.1..5.9, the ceiling is at 3.1. The bed's head stands against a chimney breast (front at WZ); in it, behind a wallpaper panel, hangs the hive. Window left, light switch right of the breast, door in the right wall.
import { WORDS, SENT, TOTAL } from "./timing"; import { shot, tidy, filmCamera, clock } from "../../kit/film/direct"; import { track } from "../../kit/film/acts"; import type { CamKey } from "../../kit/camera_path"; import { storyBeats, type Beat, type Secret, type Withheld } from "../../kit/film/story"; import type { Opening } from "../../checkers/story_checks";
export { WORDS, SENT }; export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.56; export type V3 = [number, number, number];
export const { wordOf } = clock(WORDS); const W = wordOf, S = SENT;
export const ROOM = { w: 7.2, d: 8, h: 3.1, z: 1.9 }, BED = { w: 1.5, l: 2.1, base: 0.17, top: 0.43, head: 0.66, leg: 0.2 }, BACK = ROOM.z - ROOM.d / 2, WX = -2.3;
/** the breast and the opening in it: 2.12 m = seven feet of comb */
export const WZ = -1.76, NICHE = { w: 1.72, y0: 0.55, y1: 2.67, out: 1.0 }, BEDZ = WZ + BED.l / 2 + 0.03, TOP = BED.leg + BED.top;
export const CRACK: V3 = [0.46, 1.50, WZ], SWITCH: V3 = [1.18, 1.32, BACK + 0.012], HEATER: V3 = [1.25, 0, 0.75], BOX: V3 = [1.38, 0.40, 0.72], MIRROR: V3 = [-1.5, 0, 0.5], WINDOW: V3 = [WX, 1.62, BACK], VAC: V3 = [-1.12, 0, -0.25];

// ---- the moments -----------------------------------------------------------------------------------------------------------------------
export const E = { out: W(1, "squeezes"), fly: W(1, "crack."), tape: W(2, "tape"), taped: W(2, "crack,"), pour: W(2, "pour"), call: W(3, "call"), laugh: W(3, "laughs:"), crank: W(4, "crank"), soft: W(5, "wax"), honey: W(5, "honey"), dawn: S[6] - 4, rob: W(6, "every"), hits: [W(7, "smash"), W(7, "smash") + 13, W(7, "open.") + 4], open: W(7, "open.") + 7, rain: S[9], land: W(9, "down"), suck: W(10, "vacuum"), suck1: W(10, "shut"), shut: W(10, "box."), burst: W(12, "lid,"), split: W(13, "straight"), back: W(13, "back"), bend: W(16, "sits,"), hide: S[18], quiet: W(18, "stops,"), mirror: W(19, "mirror."), show: W(20, "queen") };
/** 0 day, 1 night */
export const nightAt = track([[0, 0.8], [E.dawn, 0.8], [W(6, "bee"), 0.10, 34], [S[11] - 6, 0.10], [W(11, "silence."), 0.8, 24], [S[12] - 4, 0.8], [W(12, "landlord"), 0.12, 26], [S[16], 0.12], [S[17], 0.45, 60], [S[18] - 8, 0.45], [W(18, "warm."), 0.8, 60]]);
export const dawnAt = track([[0, 0.3], [E.dawn, 0.3], [W(6, "bee"), 0.8, 30], [S[9], 0.35, 60], [S[12], 0.4]]);
/** how clearly the hive shines through the wallpaper, 0..1 */
export const xrayAt = track([[0, 1], [W(0, "pillow."), 1], [E.out - 14, 0, 30], [E.crank, 0], [E.soft, 0.6, 40], [E.honey, 0.35, 24], [S[6], 0, 30]]);
/** the softened wall pushes forward, metres */
export const bulgeAt = track([[0, 0], [S[5], 0], [W(5, "runs"), 0.13, 55], [E.hits[0], 0.13]]), honeyAt = (F: number) => Math.max(0, F - E.soft - 8) / 150;
/** the lid: 0 shut, 1 open; and when the box stands there */
export const lidAt = track([[0, 1], [E.shut - 8, 1], [E.shut + 2, 0, 8], [W(12, "lifts"), 0], [E.burst - 4, 0.35, 12], [E.burst + 4, 1, 7]]);
export const heaterOn = (F: number) => F > W(3, "rent.") + 6 && F < S[6] + 40, boxOn = (F: number) => F > E.suck + 14;
export const floorAt = (_x: number, _z: number, _F = 0) => 0;
/** on the mattress: sitting against the headboard, lying, standing before the wall */
export const inBed = () => ({ x: 0, y: TOP, z: -1.02 }), asleep = () => ({ x: 0, y: TOP, z: -0.72 }), onBed = () => ({ x: -0.40, y: TOP, z: -0.92 }), atWall = () => ({ x: -0.42, y: TOP, z: -1.06 }), atPillow = () => ({ x: 0.42, y: TOP, z: -0.66 });
export const HEAD: V3 = [0, 1.62, -1.0];

// ---- the camera ------------------------------------------------------------------------------------------------------------------------
const at = shot.at; const FIRST: [V3, V3, number] = [[0.42, 1.62, 1.12], [0.12, 1.62, -1.3], 47], /** the first picture again, a step wider: now somebody stands beside the bed */ LAST: [V3, V3, number] = [[0.50, 1.62, 1.62], [0.24, 1.52, -1.3], 50];
export const CAM_KEYS: CamKey[] = tidy([
  // 0 you, and the hive behind your pillow
  at(0, ...FIRST), at(W(0, "bees"), [0.36, 1.64, 1.0], [0.12, 1.64, -1.3], 47), at(W(0, "wall"), [0.30, 1.70, 0.85], [0.10, 1.72, -1.6], 47), at(W(0, "pillow."), [0.34, 1.62, 0.55], [0.14, 1.60, -1.5], 46),
  // 1 the crack beside your ear
  at(W(1, "first"), [0.62, 1.60, -0.55], [0.40, 1.52, -1.7], 45), at(W(1, "squeezes"), [0.58, 1.55, -1.38], [0.452, 1.50, WZ], 44), at(W(1, "crack."), [0.56, 1.545, -1.41], [0.452, 1.505, WZ], 44),
  // 2 tape; out of the switch
  at(W(2, "tape"), [0.95, 1.72, -0.10], [0.30, 1.52, -1.5], 49), at(W(2, "crack,"), [0.95, 1.70, -0.20], [0.34, 1.51, -1.5], 49), at(W(2, "pour"), [0.92, 1.52, -0.72], [1.12, 1.36, -2.0], 47), at(W(2, "switch."), [0.98, 1.52, -0.42], [1.16, 1.36, -2.0], 48),
  // 3 the landlord
  at(W(3, "call"), [0.85, 1.62, 3.7], [1.25, 1.34, 0.9], 50), at(W(3, "landlord,"), [0.95, 1.6, 4.1], [1.75, 1.34, 0.9], 52), at(W(3, "laughs:"), [1.05, 1.56, 4.1], [1.92, 1.36, 0.9], 51), at(W(3, "owe"), [1.2, 1.52, 3.7], [2.02, 1.40, 0.9], 50), at(W(3, "rent."), [1.25, 1.52, 3.6], [2.0, 1.42, 0.9], 50),
  // 4 the heater
  at(W(4, "crank"), [0.95, 0.95, 3.8], [1.20, 0.98, 0.5], 50), at(W(4, "heater"), [1.0, 0.72, 3.3], [1.14, 0.92, 0.5], 50), at(W(4, "out."), [0.95, 0.80, 3.7], [1.20, 1.05, 0.3], 51),
  // 5 the wall goes soft, honey
  at(W(5, "wax"), [0.45, 1.75, 1.15], [0.05, 1.68, -1.76], 49), at(W(5, "honey"), [0.35, 1.88, 0.55], [0.0, 1.78, -1.76], 47), at(W(5, "down"), [0.30, 1.80, 0.45], [0.0, 1.42, -1.6], 47), at(W(5, "wall."), [0.35, 1.78, 0.75], [0.0, 1.38, -1.5], 48),
  // 6 morning, strangers at the window
  at(W(6, "morning,"), [0.75, 1.65, 1.9], [-0.85, 1.55, -1.8], 52), at(W(6, "bee"), [-0.35, 1.68, 1.0], [-1.95, 1.60, -2.2], 50), at(W(6, "neighborhood"), [-0.75, 1.70, 0.55], [-2.05, 1.62, -2.3], 48), at(W(6, "it,"), [-0.45, 1.72, 0.9], [-1.70, 1.62, -2.0], 50), at(W(6, "steal"), [0.35, 1.75, 1.5], [-0.35, 1.62, -1.7], 51), at(W(6, "it.", 1) + 6, [0.55, 1.75, 1.6], [-0.05, 1.62, -1.6], 51),
  // 7 the hammer
  at(W(7, "grab"), [0.55, 1.80, 1.9], [-0.22, 1.72, -1.2], 50), at(W(7, "hammer"), [0.60, 1.82, 1.65], [-0.22, 1.76, -1.2], 50), at(W(7, "smash"), [0.70, 1.88, 1.35], [-0.06, 1.76, -1.4], 51), at(W(7, "open."), [0.75, 1.82, 1.55], [0.0, 1.68, -1.5], 52),
  // 8 seven feet, from the floor to the top
  at(W(8, "Behind"), [0.95, 1.30, 1.25], [0.02, 1.20, -1.7], 50), at(W(8, "seven"), [0.85, 1.40, 1.35], [0.0, 1.30, -1.7], 51), at(W(8, "honeycomb,"), [0.70, 2.05, 1.10], [0.0, 1.98, -1.8], 50), at(W(8, "moving."), [0.42, 1.95, 0.25], [0.0, 1.85, -1.8], 48),
  // 9 on your face
  at(W(9, "Dust,"), [0.34, 1.72, 0.62], [0.03, 1.72, -1.1], 47), at(W(9, "bees"), [0.24, 1.68, 0.50], [0.02, 1.66, -1.0], 46), at(W(9, "face."), [0.16, 1.66, 0.40], [0.01, 1.62, -1.0], 45),
  // 10 the vacuum, the box
  at(W(10, "vacuum") + 4, [0.70, 1.88, 1.65], [-0.10, 1.70, -1.2], 51), at(W(10, "gently,"), [0.72, 1.92, 1.30], [-0.06, 1.74, -1.3], 50), at(W(10, "shut"), [1.05, 1.60, 2.45], [1.28, 1.02, 0.4], 50), at(W(10, "box."), [1.55, 1.52, 2.45], [1.34, 0.95, 0.4], 49),
  // 11 silence
  at(W(11, "silence."), [0.15, 1.75, 3.0], [0.10, 1.18, -0.9], 50), at(W(11, "silence.") + 14, [0.12, 1.75, 2.9], [0.10, 1.18, -0.9], 50),
  // 12 the landlord and the lid
  at(W(12, "landlord"), [1.15, 1.55, 3.9], [1.05, 1.20, 0.5], 50), at(W(12, "lifts"), [1.25, 1.45, 3.5], [1.08, 1.12, 0.6], 49), at(W(12, "lid,"), [1.22, 1.42, 3.4], [1.10, 1.12, 0.6], 49), at(W(12, "tenants."), [0.95, 1.55, 3.9], [0.95, 1.40, 0.4], 52),
  // 13 past him, to you
  at(W(13, "straight"), [0.45, 1.66, 3.7], [0.55, 1.50, 0.0], 53), at(W(13, "him,"), [0.22, 1.70, 3.2], [0.22, 1.55, -0.5], 52), at(W(13, "back"), [0.15, 1.72, 2.0], [0.05, 1.62, -1.0], 50), at(W(13, "you."), [0.20, 1.70, 1.05], [0.03, 1.62, -1.0], 47),
  // 14 why you? (from here on you hug a cushion: it covers the chin)
  at(W(14, "why"), [0.12, 1.69, 0.72], [0.0, 1.64, -1.0], 46), at(W(14, "you?"), [0.06, 1.69, 0.56], [0.0, 1.64, -1.0], 45),
  // 15 not the wall, the queen
  at(W(15, "care"), [-0.15, 1.75, 1.05], [0.0, 1.72, -1.2], 48), at(W(15, "wall."), [-0.30, 1.85, 1.35], [0.0, 1.86, -1.7], 50), at(W(15, "queen."), [-0.55, 1.88, 1.60], [0.05, 1.88, -0.9], 50),
  // 16 the scent
  at(W(16, "sits,"), [-0.70, 1.95, 2.20], [0.10, 1.90, -0.8], 53), at(W(16, "scent"), [-0.25, 1.92, 2.10], [0.05, 1.86, -0.9], 52), at(W(16, "home."), [0.18, 1.74, 1.05], [0.0, 1.70, -1.0], 48),
  // 17 the comb, the box, the pillow
  at(W(17, "search"), [0.65, 1.88, 1.75], [-0.10, 1.72, -1.2], 51), at(W(17, "honeycomb,"), [0.70, 1.86, 1.85], [-0.08, 1.70, -1.2], 51), at(W(17, "box,"), [0.85, 1.70, 3.2], [0.98, 1.10, 0.3], 52), at(W(17, "pillow."), [0.65, 1.80, 2.4], [0.18, 1.50, -0.8], 52), at(W(17, "queen."), [0.45, 1.86, 2.0], [0.16, 1.72, -0.8], 52),
  // 18 the buzzing stops
  at(W(18, "buzzing"), [0.16, 1.93, 0.35], [0.0, 1.70, -1.0], 45), at(W(18, "chin"), [0.10, 1.92, 0.12], [0.0, 1.68, -1.0], 44), at(W(18, "warm.") - 4, [0.16, 1.92, 0.12], [0.0, 1.69, -1.0], 44),
  // 19 over your shoulder to the mirror
  at(S[19] - 18, [0.20, 1.93, 0.10], [0.0, 1.70, -1.0], 44), at(S[19] - 3, [0.86, 2.0, -0.22], [-0.04, 1.84, -1.0], 48), at(W(19, "turn"), [1.28, 2.04, -0.76], [-0.18, 1.82, -0.92], 51), at(W(19, "mirror."), [1.16, 1.98, -1.36], [-0.56, 1.58, -0.42], 53),
  // 20 she sits on your chin
  at(W(20, "queen"), [0.42, 1.55, 0.62], [0.0, 1.52, -1.0], 46), at(W(20, "sitting"), [0.20, 1.45, 0.35], [0.0, 1.44, -1.0], 44), at(W(20, "chin,"), [0.16, 1.44, 0.22], [0.0, 1.42, -1.0], 44), at(W(20, "80,000"), [0.36, 1.58, 0.95], [0.12, 1.56, -1.2], 47), at(W(20, "in."), ...LAST), at(FRAMES - 1, ...LAST),
]);
/** fast moves inside the room, told apart from ordinary ones */
export const SWEEPS = ([[W(0, "pillow."), W(1, "squeezes")], [W(2, "crack,"), W(2, "pour")], [W(2, "switch."), W(3, "call")], [W(3, "rent."), W(4, "crank")], [W(4, "out."), W(5, "wax")], [W(5, "wall."), W(6, "bee")], [W(6, "it,"), W(6, "steal")], [W(8, "moving."), W(9, "Dust,")], [W(9, "face."), W(10, "vacuum") + 4], [W(10, "gently,"), W(10, "shut")], [W(10, "box."), W(11, "silence.")], [W(11, "silence.") + 14, W(12, "landlord")], [W(12, "tenants."), W(13, "you.")], [W(16, "home."), W(17, "search")], [W(17, "honeycomb,"), W(17, "box,")], [W(17, "box,"), W(17, "pillow.")], [W(17, "queen."), W(18, "buzzing")], [W(18, "warm.") - 4, W(19, "mirror.")], [W(19, "mirror."), W(20, "queen")]] as [number, number][]).map(([f0, f1]) => ({ f0, f1 }));
export const camAt = filmCamera(CAM_KEYS, FPS);

export const STORY: Beat[] = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "bees", note: "80,000 bees glow in the wall behind your pillow" }, { kind: "rehook", s: 1, word: "squeezes", note: "the first one gets out" }, { kind: "stakes", s: 1, word: "crack.", note: "right beside your ear" }, { kind: "attempt", s: 2, word: "tape", note: "tape over the crack" }, { kind: "rehook", s: 2, word: "pour", note: "they come out of the light switch" }, { kind: "mock", s: 3, word: "rent.", note: "the landlord wants rent from them" },
  { kind: "attempt", s: 4, word: "crank", note: "heat drives them out" }, { kind: "rehook", s: 5, word: "honey", note: "the wax melts, honey runs" }, { kind: "rehook", s: 6, word: "bee", note: "every bee around comes to steal it" }, { kind: "attempt", s: 7, word: "smash", note: "hammer into the wall" }, { kind: "rehook", s: 8, word: "seven", note: "seven feet of comb" }, { kind: "rehook", s: 9, word: "bees", note: "it rains down on your face" }, { kind: "attempt", s: 10, word: "vacuum", note: "a gentle vacuum" },
  { kind: "headfake", s: 11, word: "silence.", note: "it seems over" }, { kind: "rehook", s: 12, word: "lid,", note: "the landlord opens the box" }, { kind: "rehook", s: 13, word: "back", note: "they ignore him and want you" }, { kind: "question", s: 14, word: "why", note: "why you" }, { kind: "mechanism", s: 15, word: "queen.", note: "they follow their queen" }, { kind: "attempt", s: 17, word: "search", note: "where is she" }, { kind: "rehook", s: 18, word: "warm.", note: "the chin feels warm" }, { kind: "payoff", s: 20, word: "queen", note: "she sits on your chin, and they have moved in" },
]);
export const SECRETS: Secret[] = [{ name: "the queen on your chin", at: [0, 1.36, -0.76], radius: 0.022, from: W(20, "queen"), visibleFrom: E.rain,
  /** in the rain she is one of thirty bees on your face; after it she sits under the chin, on its lower side, and behind the cushion you hug: the lens meets the place, not her */ disguised: [[E.rain, E.show]] }];
export const WITHHELD: Withheld[] = [{ name: "the beard of bees", shown: (F) => F >= E.show, from: E.show }];
/** the danger in the first second, the first thing that goes wrong (checkers/story_checks.ts) */
export const OPENING: Opening | null = { threat: { name: "the hive in the wall", at: () => [0, 1.75, WZ - 0.1], radius: 0.8 }, trouble: W(1, "squeezes") };
