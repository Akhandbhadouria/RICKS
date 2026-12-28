// car_heater · LAYOUT: world map, story clock, vehicle/dashboard mechanics, camera keys, and story checks.
import { WORDS, SENT, TOTAL } from "./timing";
import { shot, follow, tidy, filmCamera, clock } from "../../kit/film/direct";
import { track } from "../../kit/film/acts";
import type { CamKey } from "../../kit/camera_path";
import { storyBeats, type Beat, type Secret, type Withheld } from "../../kit/film/story";
import type { Opening } from "../../checkers/story_checks";
export { WORDS, SENT };

export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.56;
export type V3 = [number, number, number];
export const LAND = 0;

/** One connected world map: street with traffic at [0,0,0], shaded workshop at [28,0,-5.5] */
export const PLACES = { street: [0, LAND, 0], workshop: [28, LAND, -5.5] } as const;
export type Place = keyof typeof PLACES;
export const { wordOf, wordF } = clock(WORDS);

const sm = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const ramp = (F: number, a: number, b: number) => sm((F - a) / Math.max(1, b - a));
function lerp(a: number, b: number, k: number) { return a + (b - a) * k; }

// ---- Story clocks (pure functions of frame F) -----------------------------------------------------------
const DRIVE_F0 = wordOf(16, "drops") + 15;
const DRIVE_F1 = wordOf(17, "workshop") + 25;
export const carAt = (F: number): V3 => {
  const k = ramp(F, DRIVE_F0, DRIVE_F1);
  return [28 * k, LAND, -4.6 * sm(k)];
};
export const carYaw = (F: number): number => {
  const k = ramp(F, DRIVE_F0, DRIVE_F1);
  return Math.PI / 2 + 0.14 * Math.sin(Math.PI * k);
};

const TOW_F0 = wordOf(18, "flatbed") - 15;
const TOW_F1 = FRAMES - 1;
export const towAt = (F: number): V3 => {
  const k = ramp(F, TOW_F0, TOW_F1);
  return [39 - 13 * k, LAND, 2.4];
};

const JUMP_OUT = wordOf(6, "jumps");
const SPLASH_F = wordOf(7, "splash");
const KNOCK_F = wordOf(7, "knocks");
const IN_TOW = wordOf(18, "flatbed") - 30;
export const friendAt = (F: number): V3 => {
  if (F < JUMP_OUT - 8) {
    const c = carAt(F);
    return [c[0] - 0.15, 0.52, c[2] + 0.42];
  }
  if (F < SPLASH_F) {
    const k = ramp(F, JUMP_OUT - 8, JUMP_OUT + 18);
    return [lerp(-0.15, 2.55, k), lerp(0.52, 0, k), lerp(0.42, 1.15, k)];
  }
  if (F < IN_TOW) {
    const k = ramp(F, KNOCK_F - 2, KNOCK_F + 20);
    return [lerp(2.55, 3.15, k), 0, lerp(1.15, 2.35, k)];
  }
  const t = towAt(F);
  return [t[0] - 1.9, 1.05, t[2] + 0.45];
};

export const heaterDial = track([
  [0, 1],
  [wordOf(2, "Your"), 1],
  [wordOf(3, "slams"), 0, 10],
  [wordOf(9, "crank"), 1, 12],
]);
export const acDial = track([
  [0, 0],
  [wordOf(3, "AC"), 1, 10],
  [wordOf(9, "kill"), 0, 8],
]);
export const tempNeedle = track([
  [0, 0.9],
  [wordOf(1, "slams"), 1.0, 8],
  [wordOf(16, "drops"), 0.34, 24],
]);
export const hoodOpen = track([
  [0, 0],
  [wordOf(6, "pops"), 1, 16],
  [DRIVE_F0 - 5, 0, 18],
]);
export const dashCut = track([
  [0, 0],
  [wordOf(12, "dashboard") + 14, 1, 14],
  [wordOf(16, "needle"), 0, 14],
]);
export const steamPower = track([
  [0, 0.55],
  [wordOf(5, "thicker"), 1.0, 12],
  [wordOf(7, "geyser"), 1.6, 8],
  [wordOf(8, "Traffic"), 0.75, 16],
  [wordOf(16, "drops"), 0.08, 22],
]);

export const floorAt = (_x: number, _z: number, _F?: number) => LAND;

// ---- Camera path (0 cuts, continuous spline) ------------------------------------------------------------
const heroHead = (F: number): V3 => {
  const c = carAt(F);
  return [c[0] - 0.15, 0.52 + 1.05, c[2] - 0.42];
};
const cabinCenter = (F: number): V3 => {
  const c = carAt(F);
  return [c[0] + 0.2, 1.05, c[2]];
};
const hoodPoint = (F: number): V3 => {
  const c = carAt(F);
  return [c[0] + 1.5, 1.05, c[2]];
};
const heaterCorePoint: V3 = [0.92, 0.88, 0.12];

export const CAM_KEYS: CamKey[] = tidy([
  // 0: Hook — hero & red dial + steaming hood in frame, pull back on "steam"
  shot.at(0, [-1.85, 1.68, 2.85], [0.48, 1.18, -0.05], 58),
  shot.at(wordOf(0, "heater"), [-1.55, 1.60, 2.45], [0.42, 1.18, -0.06], 54),
  shot.wide(wordOf(0, "steam"), [0.25, 1.15, -0.1], { yaw: 0.85, dist: 5.2, h: 1.5 }),
  // 1: Gauge slams red limit (hero + gauge visible)
  shot.at(wordOf(1, "slams"), [1.45, 1.55, 1.75], [-0.05, 1.15, -0.25], 52),
  shot.at(wordOf(1, "limit"), [1.35, 1.52, 1.65], [-0.05, 1.15, -0.25], 50),
  // 2: Friend wipes sweat and mocks
  shot.closeUp(wordOf(2, "friend"), [0.05, 1.50, 0.35], { yaw: 0.65, dist: 2.5 }),
  shot.closeUp(wordOf(2, "roast"), [-0.05, 1.50, 0.35], { yaw: 0.72, dist: 2.6 }),
  // 3: Friend slams AC dial (cabin view keeping both in frame)
  shot.medium(wordOf(3, "AC"), cabinCenter(0), { yaw: 0.75, dist: 3.3, h: 1.3 }),
  // 4: Cold air hits face, friend grins
  shot.medium(wordOf(4, "cold"), cabinCenter(0), { yaw: 0.85, dist: 3.5, h: 1.2 }),
  // 5: Warning chime & thicker steam blasts from grille
  shot.wide(wordOf(5, "thicker"), [0.7, 1.05, 0], { yaw: 0.85, dist: 5.2, h: 1.4 }),
  // 6: Friend jumps out with water bottle and pops hood
  ...follow(wordOf(6, "jumps"), wordOf(7, "splash"), (f) => {
    const p = friendAt(f); return [p[0], p[1] + 1.0, p[2]];
  }, [2.2, 1.7, 3.4], 52),
  shot.medium(wordOf(6, "pops"), [1.8, 1.1, 0.8], { yaw: 0.6, dist: 4.5, h: 1.4 }),
  // 7: Boiling geyser knocks friend backward
  shot.wide(wordOf(7, "knocks"), [2.0, 1.1, 1.1], { yaw: 0.55, dist: 5.6, h: 1.5 }),
  // 8: Traffic ahead stops dead, needle pins red wall
  shot.crane(wordOf(8, "Traffic"), [4.0, 1.15, 0], { yaw: 1.05, dist: 9.5, h: 3.6 }),
  shot.medium(wordOf(8, "needle"), cabinCenter(0), { yaw: 0.75, dist: 3.4, h: 1.3 }),
  // 9: Hero kills AC, drops windows, cranks heater full right
  shot.medium(wordOf(9, "kill"), cabinCenter(0), { yaw: 0.85, dist: 3.2, h: 1.2 }),
  shot.medium(wordOf(9, "crank"), cabinCenter(0), { yaw: 0.72, dist: 3.0, h: 1.25 }),
  // 10: Ten seconds pass in an oven, needle doesn't budge
  shot.closeUp(wordOf(10, "budge"), heroHead(0), { yaw: 0.65, dist: 2.3 }),
  // 11: Viewer's question aloud — face to camera
  shot.closeUp(wordOf(11, "how"), heroHead(0), { yaw: 0.45, dist: 2.1 }),
  // 12-15: Mechanism cutaway — high front-right angle looking over hood/in front of windshield into glowing heater core + hero
  shot.at(wordOf(12, "dashboard"), [1.35, 2.35, 2.45], [0.40, 1.02, -0.08], 52),
  shot.at(wordOf(13, "pipes"), [1.45, 2.35, 2.40], [0.38, 1.04, -0.10], 52),
  shot.at(wordOf(14, "fan"), [1.40, 2.35, 2.45], [0.35, 1.04, -0.10], 52),
  shot.wide(wordOf(15, "AC"), [0.7, 1.15, 0], { yaw: 0.75, dist: 4.8, h: 1.8 }),
  // 16: Red needle drops, hood stops rattling
  shot.medium(wordOf(16, "drops"), cabinCenter(0), { yaw: 0.75, dist: 3.4, h: 1.3 }),
  // 17: Car rolls smoothly into shaded workshop ahead
  ...follow(DRIVE_F0 + 10, DRIVE_F1, (f) => {
    const c = carAt(f); return [c[0] + 0.3, 1.1, c[2]];
  }, [-3.0, 2.1, 4.8], 54),
  // 18: Flatbed tow truck rumbles past workshop
  shot.wide(wordOf(18, "flatbed"), [31, 1.4, -1.0], { yaw: 0.25, dist: 10.5, h: 2.3 }),
  // 19: Payoff — smoking SUV on flatbed, friend in cab fanning himself, pull back wide
  shot.medium(wordOf(19, "SUV"), [towAt(wordOf(19, "SUV"))[0] - 0.5, 1.6, 2.4], { yaw: 0.25, dist: 6.5, h: 1.8 }),
  shot.aerial(FRAMES - 1, [27, 1.8, -1.0], { yaw: 0.35, dist: 16, h: 6.5 }),
]);

export const SWEEPS: { f0: number; f1: number }[] = [
  { f0: wordOf(7, "knocks"), f1: wordOf(8, "Traffic") + 10 },
];
export const camAt = filmCamera(CAM_KEYS, FPS);
export const nightAt = (_F: number) => 0;
export const dawnAt = (_F: number) => 0;
export const stormAt = (_F: number) => 0;

// ---- Story & Opening checks (checkers/story_checks.ts) --------------------------------------------------
export const STORY: Beat[] = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "heater", note: "crank heater to max in 40C heat while steam pours out" },
  { kind: "stakes", s: 1, word: "limit", note: "red needle slams limit and hood shakes" },
  { kind: "mock", s: 2, word: "roast", note: "friend mocks: Cool the engine, not roast us!" },
  { kind: "attempt", s: 3, word: "AC", note: "friend slams freezing AC to max" },
  { kind: "rehook", s: 5, word: "thicker", note: "warning chime screams and thicker steam blasts" },
  { kind: "headfake", s: 7, word: "knocks", note: "water splash erupts into boiling geyser" },
  { kind: "rehook", s: 8, word: "Traffic", note: "traffic stopped dead, needle pinned red" },
  { kind: "rehook", s: 9, word: "crank", note: "hero kills AC and cranks heater full right" },
  { kind: "rehook", s: 10, word: "budge", note: "ten seconds in an oven and needle doesn't budge" },
  { kind: "question", s: 11, word: "how", note: "But how can hot air cool an engine?" },
  { kind: "reveal", s: 12, word: "dashboard", note: "dashboard cutaway reveals hidden second radiator (heater core)" },
  { kind: "mechanism", s: 14, word: "fan", note: "blower fan pulls trapped heat into cabin" },
  { kind: "payoff", s: 19, word: "SUV", note: "smoking SUV on flatbed, friend fanning himself" },
]);

export const SECRETS: Secret[] = [
  { name: "heaterCore", at: heaterCorePoint, radius: 0.35, from: wordOf(12, "dashboard"), disguised: [[0, wordOf(12, "dashboard") - 4]] },
];
export const WITHHELD: Withheld[] = [
  { name: "heaterCoreCutaway", shown: (F) => dashCut(F) > 0.05, from: wordOf(12, "dashboard") },
];
export const OPENING: Opening | null = {
  threat: { name: "hood steam", at: (F) => hoodPoint(F), radius: 0.45 },
  trouble: wordOf(0, "steam"),
};
