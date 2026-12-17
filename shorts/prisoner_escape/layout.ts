// prisoner_escape · LAYOUT: single connected prison compound map, narration clock, story beats, secrets, and continuous camera.
import { WORDS, SENT, TOTAL } from "./timing";
import { shot, follow, tidy, filmCamera, clock } from "../../kit/film/direct";
import { STEP_F, ramp } from "../../kit/character/motion";
import { storyBeats, type Beat, type Secret, type Withheld } from "../../kit/film/story";
import type { CamKey } from "../../kit/camera_path";
export { WORDS, SENT };

export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.6;
export type V3 = [number, number, number];

export const LAND = 1.6;
export const MAINLAND = { x: [-120, 160] as [number, number], z: [-260, 40] as [number, number] };

/** All 4 locations on ONE connected map, open on +z so the camera glides cleanly without cuts or wall collisions */
export const PLACES = {
  cell: [0, LAND, 0],
  corridor: [9.2, LAND, 0.2],
  control: [18.5, LAND, -0.8],
  escape: [24.8, LAND, -3.2],
} as const;
export type Place = keyof typeof PLACES;

export const CELL = { w: 5.4, d: 4.4, h: 3.6 };
export const CTRL = { w: 5.8, d: 4.4, h: 3.6 };
export const { wordOf, wordF } = clock(WORDS);

export const P = (p: Place, x: number, y: number, z: number): V3 =>
  [PLACES[p][0] + x, PLACES[p][1] + y, PLACES[p][2] + z];

// ---- Shared Animation Clocks (used by acting, sets, camera, and sfx) ----

/** Guard patrolling outside Cell 04 during hook (sentence 0) */
const GP0 = 8;
export const GUARD_PATROL = {
  f0: GP0,
  steps: Math.max(4, Math.round((SENT[1] - 12 - GP0) / STEP_F)),
  from: P("cell", 4.0, 0, 2.5),
  to: P("cell", 1.1, 0, 2.5),
  f1: 0,
};
GUARD_PATROL.f1 = GUARD_PATROL.f0 + GUARD_PATROL.steps * STEP_F;

/** Warden rushing from Control Room -> Cell 04 on sentence 9 ("rushed inside") */
const WR0 = wordOf(9, "warden") - 4;
const WR1_TARGET = wordOf(9, "sleeping") - 4;
export const WARDEN_RUSH = {
  f0: WR0,
  steps: Math.max(4, Math.round((WR1_TARGET - WR0) / STEP_F)),
  from: P("corridor", 4.2, 0, 1.8),
  to: P("cell", 1.1, 0, 1.4),
  f1: 0,
};
WARDEN_RUSH.f1 = WARDEN_RUSH.f0 + WARDEN_RUSH.steps * STEP_F;
export const wardenRushAt = (F: number): V3 => {
  const k = Math.min(1, Math.max(0, (F - WARDEN_RUSH.f0) / Math.max(1, WARDEN_RUSH.f1 - WARDEN_RUSH.f0)));
  const a = WARDEN_RUSH.from, b = WARDEN_RUSH.to;
  return [a[0] + (b[0] - a[0]) * k, LAND, a[2] + (b[2] - a[2]) * k];
};

/** Warden walking back to Control Room on sentence 10 ("checked") */
const WB0 = wordOf(10, "Confused");
const WB1_TARGET = wordOf(10, "recordings");
export const WARDEN_BACK = {
  f0: WB0,
  steps: Math.max(4, Math.round((WB1_TARGET - WB0) / STEP_F)),
  from: P("corridor", 3.5, 0, 1.8),
  to: P("control", -0.4, 0, 1.2),
  f1: 0,
};
WARDEN_BACK.f1 = WARDEN_BACK.f0 + WARDEN_BACK.steps * STEP_F;

/** Blanket pull-up progress at midnight (0 = folded down, 1 = pulled up over prisoner) */
export const blanketAt = (F: number) => {
  const s1 = SENT[1], s2 = SENT[2], s7 = wordOf(7, "blanket"), s13 = SENT[13];
  if (F >= s1 - 8 && F < s2) return 0.85; // sleeping in morning
  if (F >= s7 - 10 && F < s13 + 30) return ramp(F, s7 - 10, s7 + 14);
  return 0.0;
};

/** Monitor screen mode (0 = live empty-cell feed, 1 = repeating loop glitch, 2 = override/splice reveal) */
export const monitorModeAt = (F: number): 0 | 1 | 2 => {
  if (F >= wordOf(13, "manipulating") - 4) return 2;
  if (F >= wordOf(11, "same") - 6) return 1;
  return 0;
};

/** Day / Night lighting curve: 0 = crisp morning/day, 1 = blue moonlit night */
export const nightAt = (F: number) => {
  const s1 = SENT[1], s2 = SENT[2], s3 = SENT[3], s6 = SENT[6];
  // Hook: moody night (0.85) -> Morning (0.0) -> Night cameras (0.85) -> Day search (0.0) -> Midnight & Twist (0.9)
  const toMorning = 1 - ramp(F, s1 - 12, s1 + 10);
  const toNight2 = ramp(F, s2 - 10, s2 + 8);
  const toDaySearch = 1 - ramp(F, s3 - 10, s3 + 10);
  const toMidnight = ramp(F, s6 - 12, s6 + 12);
  if (F < s2 - 12) return 0.85 * toMorning;
  if (F < s3 - 12) return 0.85 * toNight2;
  if (F < s6 - 14) return 0.85 * toDaySearch;
  return 0.9 * toMidnight;
};

// ---- Key world targets ----
const prisonerFace = P("cell", -0.2, 1.35, 0.7);
const bedCenter = P("cell", -1.25, 0.95, -0.55);
const cellCenter = P("cell", 0, 1.35, 0);
const guardSearchMid = P("cell", 0.7, 1.4, 0.2);
const corridorWarden = P("corridor", 0, 1.35, 1.0);
const monitorCenter = P("control", 0, 1.55, -0.95);
const controlCenter = P("control", 0, 1.4, 0.2);
const techFace = P("escape", -0.4, 1.35, 0.6);
const escapeMid = P("escape", 0, 1.2, 0);

// ---- ONE Continuous Camera (0 cuts) ----
export const CAM_KEYS: CamKey[] = tidy([
  // 0 Hook: close-up on prisoner in Cell 04 at night, pull back to show cell & patrolling guard
  shot.closeUp(0, prisonerFace, { yaw: 0.22, dist: 2.35 }),
  shot.closeUp(wordOf(0, "escaped"), prisonerFace, { yaw: 0.26, dist: 2.65 }),
  shot.medium(wordOf(0, "cell"), cellCenter, { yaw: 0.28, dist: 4.5, h: 0.55 }),
  shot.wide(wordOf(0, "guards"), P("cell", 0.6, 1.2, 0.8), { yaw: 0.22, dist: 7.4, h: 1.5 }),

  // 1 Setup (morning): smooth push in on prisoner sleeping peacefully in bed
  shot.medium(wordOf(1, "morning"), bedCenter, { yaw: 0.35, dist: 3.8, h: 0.8 }),
  shot.closeUp(wordOf(1, "bed"), P("cell", -1.25, 1.05, -0.5), { yaw: 0.25, dist: 2.5, h: 0.45 }),

  // 2 Setup (night): glide smoothly across to Control Room monitor showing empty cell
  shot.crane(wordOf(2, "night"), P("corridor", 0, 1.6, 1.0), { yaw: 0.12, dist: 9.5, h: 4.5 }),
  shot.medium(wordOf(2, "cameras"), monitorCenter, { yaw: 0.08, dist: 3.6, h: 0.2 }),
  shot.closeUp(wordOf(2, "empty"), monitorCenter, { yaw: 0.02, dist: 2.3, h: 0.05, lookUp: 0 }),

  // 3 Curiosity Hook: glide back to Cell 04 in daylight as guard searches walls, floor, ceiling
  shot.wide(wordOf(3, "guards"), cellCenter, { yaw: 0.25, dist: 7.2, h: 2.2 }),
  shot.medium(wordOf(3, "walls"), guardSearchMid, { yaw: -0.25, dist: 4.4, h: 0.7 }),
  shot.medium(wordOf(3, "ceiling"), P("cell", 0.3, 2.0, -0.2), { yaw: 0.22, dist: 4.8, h: -0.1 }),

  // 4 No hidden tunnels, broken locks, or secret passages
  shot.medium(wordOf(4, "tunnels"), P("cell", 0.4, 0.9, 0.3), { yaw: 0.3, dist: 4.4, h: 1.1 }),
  shot.medium(wordOf(4, "locks"), P("cell", 1.7, 1.35, 1.4), { yaw: 0.15, dist: 3.6, h: 0.35 }),

  // 5 Even stranger, the prisoner never asked to be released
  shot.closeUp(wordOf(5, "prisoner"), P("cell", -0.4, 1.32, 0.5), { yaw: 0.2, dist: 2.45 }),
  shot.medium(wordOf(5, "released"), P("cell", -0.2, 1.32, 0.5), { yaw: 0.32, dist: 3.4, h: 0.3 }),

  // 6 Escalation: One night, the prison warden decided to watch him personally
  shot.medium(wordOf(6, "warden"), corridorWarden, { yaw: 0.18, dist: 4.0, h: 0.45 }),
  shot.wide(wordOf(6, "personally"), P("corridor", -2.5, 1.3, 0.5), { yaw: 0.15, dist: 7.2, h: 1.6 }),

  // 7 At midnight, the prisoner climbed into bed and pulled his blanket over himself
  shot.medium(wordOf(7, "midnight"), bedCenter, { yaw: 0.3, dist: 4.0, h: 0.85 }),
  shot.closeUp(wordOf(7, "blanket"), P("cell", -1.25, 1.05, -0.5), { yaw: 0.22, dist: 2.65, h: 0.5 }),

  // 8 Seconds later, his cell appeared empty on the security monitor
  shot.medium(wordOf(8, "empty"), monitorCenter, { yaw: 0.08, dist: 3.5, h: 0.25 }),
  shot.closeUp(wordOf(8, "monitor"), monitorCenter, { yaw: 0.0, dist: 2.25, h: 0.05, lookUp: 0 }),

  // 9 Secondary Hook: Warden rushes inside Cell 04 — prisoner is still sleeping!
  ...follow(WARDEN_RUSH.f0, WARDEN_RUSH.f1, (f) => { const p = wardenRushAt(f); return [p[0], p[1] + 1.15, p[2]]; }, [0.8, 1.4, 5.2], 54, 24),
  shot.medium(wordOf(9, "sleeping"), P("cell", -0.2, 1.15, 0.2), { yaw: 0.22, dist: 4.6, h: 0.75 }),

  // 10 Confused, he checked the security recordings from previous nights and noticed something strange
  shot.medium(wordOf(10, "Confused"), P("cell", 0.9, 1.35, 1.2), { yaw: 0.15, dist: 3.1, h: 0.3 }),
  shot.medium(wordOf(10, "recordings"), controlCenter, { yaw: 0.18, dist: 4.5, h: 0.65 }),
  shot.overShoulder(wordOf(10, "strange"), P("control", -0.5, 1.45, 1.1), monitorCenter, { side: 0.65, back: 1.85, h: 0.45 }),

  // 11 The same empty-cell footage kept repeating
  shot.closeUp(wordOf(11, "same"), monitorCenter, { yaw: 0.02, dist: 2.2, h: 0.05, lookUp: 0 }),
  shot.closeUp(wordOf(11, "repeating"), monitorCenter, { yaw: -0.06, dist: 2.05, h: 0.02, lookUp: 0 }),

  // 12 The prisoner wasn't escaping (warden's realization)
  shot.closeUp(wordOf(12, "prisoner"), P("control", -0.3, 1.38, 1.05), { yaw: 0.22, dist: 2.6 }),

  // 13 Plot Twist: Someone was manipulating the security footage...
  shot.medium(wordOf(13, "manipulating"), P("control", -0.1, 1.38, 0.25), { yaw: 0.16, dist: 4.2, h: 0.55 }),
  shot.wide(wordOf(13, "unreliable"), P("control", 0.2, 1.35, 0.3), { yaw: 0.22, dist: 5.8, h: 1.1 }),

  // 14 REVEAL: That someone was the prison's security technician, preparing his own escape!
  shot.medium(wordOf(14, "technician"), techFace, { yaw: 0.22, dist: 3.6, h: 0.45 }),
  shot.wide(wordOf(14, "escape"), escapeMid, { yaw: 0.28, dist: 6.0, h: 1.4 }),

  // 15 Payoff: The prisoner everyone suspected was innocent
  shot.medium(wordOf(15, "prisoner"), P("cell", -0.2, 1.32, 0.5), { yaw: 0.22, dist: 3.8, h: 0.45 }),
  shot.closeUp(wordOf(15, "innocent"), P("cell", -0.2, 1.35, 0.6), { yaw: 0.18, dist: 2.6 }),

  // 16 Final Payoff: The man responsible for watching the prisoners was the real criminal -> aerial pull-back
  shot.closeUp(wordOf(16, "man"), techFace, { yaw: 0.2, dist: 2.8 }),
  shot.medium(wordOf(16, "criminal"), techFace, { yaw: 0.28, dist: 4.6, h: 0.8 }),
  shot.aerial(FRAMES - 1, P("corridor", 3, 2, -1), { yaw: 0.35, dist: 58, h: 28 }),
]);

/** Fast cross-map glides declared as sweeps so filmChecks approves them cleanly */
export const SWEEPS: { f0: number; f1: number }[] = [
  { f0: wordOf(1, "bed"), f1: wordOf(2, "cameras") },
  { f0: wordOf(2, "empty"), f1: wordOf(3, "guards") },
  { f0: wordOf(7, "blanket"), f1: wordOf(8, "empty") },
  { f0: wordOf(8, "monitor"), f1: WARDEN_RUSH.f0 + 20 },
  { f0: wordOf(10, "Confused"), f1: wordOf(10, "recordings") },
  { f0: wordOf(14, "escape"), f1: wordOf(15, "prisoner") },
  { f0: wordOf(15, "innocent"), f1: wordOf(16, "man") },
  { f0: wordOf(16, "man"), f1: FRAMES - 1 },
];

export const camAt = filmCamera(CAM_KEYS, FPS);

// ---- Story Engine Metadata (checked by checkers/story_checks.ts) ----
export const STORY: Beat[] = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "escaped", note: "Impossible nightly escape without being caught" },
  { kind: "stakes", s: 2, word: "night", note: "Security cameras show an empty cell every night" },
  { kind: "attempt", s: 3, word: "searched", note: "Guards search walls, floor, and ceiling" },
  { kind: "mock", s: 5, word: "released", note: "Even stranger, prisoner never asked to be released" },
  { kind: "rehook", s: 6, word: "warden", note: "Warden watches him personally at midnight" },
  { kind: "headfake", s: 9, word: "sleeping", note: "Monitor says empty, but prisoner is still sleeping inside" },
  { kind: "rehook", s: 11, word: "repeating", note: "Same empty-cell footage keeps repeating" },
  { kind: "mechanism", s: 13, word: "manipulating", note: "Someone was looping the security footage" },
  { kind: "reveal", s: 14, word: "technician", note: "The security technician preparing his own escape" },
  { kind: "payoff", s: 16, word: "criminal", note: "The man watching the prisoners was the real criminal" },
]);

/** The hidden escape corner + technician are NEVER framed before sentence 14 ("technician") */
export const SECRETS: Secret[] = [
  { name: "technician_escape", at: escapeMid, radius: 1.8, from: wordOf(14, "technician") - 15, visibleFrom: wordOf(14, "someone") - 10 },
];

/** The override screen is never shown before "manipulating" */
export const WITHHELD: Withheld[] = [
  { name: "override_screen", shown: (F) => monitorModeAt(F) === 2, from: wordOf(13, "manipulating") - 10 },
];
