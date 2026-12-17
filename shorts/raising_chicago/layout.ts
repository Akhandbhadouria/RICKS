// raising_chicago · LAYOUT: the clock (timing.ts), the places on one world map, the story clock (every moving part of the world
// as a function of the frame, anchored on the voice's words) and the camera keys. Everything else in the short reads these numbers.
import { WORDS, SENT, TOTAL } from "./timing";
import { shot, tidy, filmCamera, clock } from "../../kit/film/direct";
import type { CamKey } from "../../kit/camera_path";
import { storyBeats, type Beat, type Secret, type Withheld } from "../../kit/film/story";
export { WORDS, SENT };

/** D_SCALE 0.6: the toon characters stand ≈ 1.45 m tall */
export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.6;
export type V3 = [number, number, number];
/** the land's height above the lake (m), and its extent; the lake (the kit's sea) is on the +z side */
export const LAND = 1.6;
export const MAINLAND = { x: [-140, 160] as [number, number], z: [-240, 46] as [number, number] };
export const { wordOf, wordF } = clock(WORDS);

// ---------------- the street (metres, world). Every building's front is on z = FRONT, facing the street (+z) ----------------
export const FRONT = -3;
/** the trench left in front of the buildings when the street is raised (z FRONT .. TRENCH_Z) */
export const TRENCH_Z = 0.2;
/** the street: mud from the fronts to STREET_Z1, x from STREET_X0 to STREET_X1 */
export const STREET_X0 = -46, STREET_X1 = 58, STREET_Z1 = 12;
/** how far the street (and later the hotel) is raised: one storey, "several feet" */
export const RAISE = 2.6;
/** YOUR hotel: four brick storeys, the door in the middle of its front */
export const HOTEL = { x: 0, w: 14, d: 10, h: 15, floors: 4 };
/** the Tremont House: the giant one along the street, five storeys */
export const TREMONT = { x: 25, w: 20, d: 12, h: 19, floors: 5 };
/** the rival's hotel, across the side street to the west */
export const RIVAL = { x: -19, w: 11, d: 9, h: 11, floors: 3 };
/** where the rival stands to laugh (on the raised street, in front of the barber's) */
export const RIVAL_SPOT = { x: -5.5, z: 2.2 };
/** the river (a strip of water on the land, running into the lake on +z) and the sewer outlet that drains into it */
export const RIVER = { x: 66, w: 9 };
export const SEWER = { r: 0.75, z: 6, x0: -40, x1: RIVER.x - RIVER.w / 2 + 0.4 };
export const PLACES = {
  street: [0, LAND, 4], hotel: [HOTEL.x, LAND, FRONT - HOTEL.d / 2], tremont: [TREMONT.x, LAND, FRONT - TREMONT.d / 2],
  rival: [RIVAL.x, LAND, FRONT - RIVAL.d / 2], river: [RIVER.x, LAND, 10],
} as const;
export type Place = keyof typeof PLACES;
const P = (p: Place, x: number, y: number, z: number): V3 => [PLACES[p][0] + x, PLACES[p][1] + y, PLACES[p][2] + z];

// ---------------- THE STORY CLOCK: pure functions of the frame ----------------
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const rampF = (F: number, a: number, b: number) => sm((F - a) / (b - a));
/** the planks: dropped onto the mud on "planks" (0 → 1), then they sink on line 1 (0 → 1) */
export const plankDropAt = (F: number) => rampF(F, wordOf(0, "planks") - 10, wordOf(0, "planks") + 8);
export const plankSinkAt = (F: number) => rampF(F, wordOf(1, "sink") - 4, wordOf(1, "squirt") + 6);
/** the sewer pipe is laid along the street (0 → 1 = how much of it is down) from "sewers" */
export const sewerLaidAt = (F: number) => rampF(F, wordOf(3, "sewers") - 8, wordOf(3, "street") + 6);
/** the street fill rises 0 → RAISE on "buries" … "dirt" */
export const fillAt = (F: number) => RAISE * rampF(F, wordOf(3, "buries") - 4, wordOf(4, "drains"));
/** the jackscrews are slid under the walls on "jackscrews" (0 → 1) — the secret: never visible before */
export const screwsInAt = (F: number) => rampF(F, wordOf(7, "jackscrews") - 6, wordOf(7, "lever") + 4);
/** THE LIFT: in whistle-timed steps (one per WHISTLE_F frames) from "whistle" to "foundation"; 0 → RAISE */
export const LIFT_F0 = wordOf(12, "whistle"), LIFT_F1 = wordOf(15, "foundation") - 6, WHISTLE_F = 24;
export const liftAt = (F: number) => {
  if (F <= LIFT_F0) return 0; if (F >= LIFT_F1) return RAISE;
  const n = Math.max(1, Math.floor((LIFT_F1 - LIFT_F0) / WHISTLE_F)), t = (F - LIFT_F0) / WHISTLE_F, k = Math.floor(t), u = sm((t - k) / 0.35);
  return RAISE * Math.min(1, (k + u) / n);
};
/** the lever swing of crew i (radians about the screw, 0 = pointing at the worker, +z): a quarter-turn push on each whistle,
 *  then the ratchet swings it back. Before the lift the levers rest; LATE_CREW (a manned, even screw) pushes a third of a step late on line 13. */
export const LATE_CREW = 12;
export const leverAt = (F: number, i: number) => {
  const late = i === LATE_CREW && F > wordOf(13, "late") - 10 && F < wordOf(13, "crack") + 10 ? 0.35 : 0;
  if (F <= LIFT_F0 || F >= LIFT_F1) return 0;
  const p = (((F - LIFT_F0) / WHISTLE_F) - late) % 1, push = sm(p / 0.35), back = sm((p - 0.55) / 0.35);
  return -Math.PI / 4 + (Math.PI / 2) * (push - back);
};
/** is the whistle blowing (the first 8 frames of each step) */
export const whistleAt = (F: number) => F > LIFT_F0 && F < LIFT_F1 && ((F - LIFT_F0) % WHISTLE_F) < 9;
/** the wagon: rolls east along z = WAGON_Z, across the plank walk (x = 0) on "squirt", then sticks in the mud */
export const WAGON_Z = 3.6, WAGON_V = 0.042;
export const wagonX = (F: number) => WAGON_V * (Math.min(F, wordOf(1, "squirt") + 60) - wordOf(1, "squirt"));
/** the late crew: the north-east corner rises early on "corner", the walls crack on "crack", then it is brought back */
export const tiltAt = (F: number) => 0.018 * rampF(F, wordOf(13, "late"), wordOf(13, "corner")) * (1 - rampF(F, wordOf(13, "crack") + 10, wordOf(13, "crack") + 34));
export const crackAt = (F: number) => rampF(F, wordOf(13, "crack") - 3, wordOf(13, "crack") + 2) * (1 - rampF(F, wordOf(15, "foundation"), wordOf(15, "underneath")));
/** the new stone foundation fills the gap under the hotel on "foundation" (0 → 1) */
export const foundationAt = (F: number) => rampF(F, wordOf(15, "foundation") - 4, wordOf(15, "underneath") + 6);
/** the river's flow: +1 = toward the lake, turning to −1 (away from the lake) on "backward" */
export const flowAt = (F: number) => 1 - 2 * rampF(F, wordOf(18, "river"), wordOf(18, "backward") + 10);
/** sewage pours from the outlet into the river from line 17 */
export const outfallAt = (F: number) => rampF(F, SENT[17] - 10, wordOf(17, "river"));

// ---------------- CAMERA: one key per thing the narration names, on its word ----------------
const door = P("hotel", 0, 1.2, HOTEL.d / 2), hero: V3 = [1.6, LAND + 1.3, 1.2];
const deck = (F: number): V3 => [0, LAND + fillAt(F) + 1.2, 2];
export const CAM_KEYS: CamKey[] = tidy([
  // 0 hook: your face, then the wagon sinking, then the planks across the street to your door
  shot.closeUp(0, hero, { yaw: 0.35 }),
  shot.medium(36, hero, { yaw: 0.25, dist: 4.6, h: 0.6 }),
  shot.medium(wordOf(0, "wagons"), [-3.5, LAND + 0.7, 5], { yaw: 0.6, dist: 6 }),
  shot.wide(wordOf(0, "planks"), [0, LAND + 1.5, 1], { yaw: 0.4, dist: 13, h: 3.5 }),
  // 1 the planks sink, sewage squirts through the cracks
  shot.lowAngle(wordOf(1, "squirt"), [-2, LAND + 0.3, 4], { yaw: 0.5, dist: 4, h: 0.4 }),
  // 2 the city by the lake, from the air
  shot.crane(wordOf(2, "city"), P("street", 0, 2, 0), { yaw: 0.3, dist: 22, h: 18 }),
  shot.aerial(wordOf(2, "lake"), P("street", 8, 0, 12), { yaw: 0.25, dist: 70, h: 42 }),
  // 3 the sewer laid on the street, then buried under dirt
  shot.wide(wordOf(3, "sewers"), [-6, LAND + 0.8, SEWER.z], { yaw: 1.1, dist: 14, h: 4 }),
  shot.wide(wordOf(3, "buries"), [0, LAND + 1.5, 5], { yaw: 0.7, dist: 16, h: 6 }),
  // 4 the street is a storey higher: the guest climbs down a ladder to your door
  shot.at(wordOf(4, "ladder"), [3.2, LAND + RAISE + 1.7, TRENCH_Z + 2.6], [0.9, LAND + 1.0, FRONT + 0.7], 54),
  // 5-6 the rival laughs; you face the camera
  shot.medium(wordOf(5, "laughs"), [RIVAL_SPOT.x, LAND + RAISE + 1.2, RIVAL_SPOT.z], { yaw: 0.1, dist: 4.4 }),
  shot.closeUp(wordOf(6, "lift"), [-1.0, LAND + RAISE + 1.25, 1.4], { yaw: 0.2 }),
  shot.wide(wordOf(6, "guests"), P("hotel", 0, 6, 0), { yaw: 0.35, dist: 30, h: 3 }),
  // 7 the reveal: the jackscrews under the front wall, in the trench
  shot.at(wordOf(7, "jackscrews"), [9.0, LAND + 2.0, -0.7], [2.0, LAND + 0.35, FRONT + 0.5], 52),
  shot.at(wordOf(7, "lever"), [-9.0, LAND + 2.0, -0.6], [-4.5, LAND + 0.45, FRONT + 0.5], 46),
  // 8-9 one man strains; "so how do you lift it?"
  shot.at(wordOf(8, "man"), [-1.6, LAND + 1.5, -0.45], [-0.5, LAND + 0.9, -1.5], 48),
  shot.wide(wordOf(9, "lift"), P("hotel", 0, 5, 0), { yaw: 0.5, dist: 26, h: 1 }),
  // 10-11 the mechanism: macro on one screw, its thread as a ramp; the lever's long circle vs the hair-thin rise
  shot.at(wordOf(10, "screw"), [-8.6, LAND + RAISE + 0.6, 0.6], [-6.5, LAND + 0.45, FRONT + 0.38], 46),
  shot.at(wordOf(10, "ramp"), [-8.7, LAND + 0.62, FRONT + 0.75], [-6.5, LAND + 0.56, FRONT + 0.75], 40),
  shot.at(wordOf(11, "around"), [-8.2, LAND + 1.8, -0.4], [-5.5, LAND + 0.5, FRONT + 0.5], 50),
  shot.at(wordOf(11, "hair"), [-7.6, LAND + 0.86, FRONT + 0.5], [-6.5, LAND + 0.84, FRONT + 0.38], 38),
  shot.at(wordOf(11, "advantage"), [-8.5, LAND + 2.3, -0.5], [-2.5, LAND + 0.5, FRONT + 0.5], 50),
  // 12 the crews along the trench, the whistle
  shot.at(wordOf(12, "whistle"), [7.5, LAND + RAISE + 2.2, TRENCH_Z + 2.2], [0, LAND + 0.6, FRONT + 0.4], 56),
  // 13 the late corner, the crack
  shot.wide(wordOf(13, "crack"), P("hotel", HOTEL.w / 2 - 2, 7, HOTEL.d / 2), { yaw: 0.7, dist: 14, h: 0 }),
  // 14 the hotel rises; the guests sip coffee at a window
  shot.lowAngle(wordOf(14, "rises"), P("hotel", 0, 5, HOTEL.d / 2), { yaw: 0.15, dist: 16, h: -3.5 }),
  shot.closeUp(wordOf(14, "coffee"), P("hotel", -3.5, RAISE + 5.2, HOTEL.d / 2 + 0.2), { yaw: 0.3, dist: 3 }),
  // 15 the new foundation, the door at street level
  shot.medium(wordOf(15, "foundation"), [0.5, LAND + RAISE + 1.2, FRONT + 1.4], { yaw: 0.35, dist: 5.5, h: 0.8 }),
  shot.medium(wordOf(15, "underneath"), [0, LAND + RAISE + 1.2, FRONT + 0.5], { yaw: 0.4, dist: 6, h: 0.6 }),
  // 16 the Tremont House rising
  shot.lowAngle(wordOf(16, "tremont"), P("tremont", 0, 8, TREMONT.d / 2), { yaw: -0.25, dist: 26, h: -1 }),
  // 17 the outlet, the river, the lake; 18 the river runs backward; end on the widest view
  shot.wide(wordOf(17, "river"), [SEWER.x1 + 1, LAND + 1, SEWER.z], { yaw: -0.6, dist: 16, h: 6 }),
  shot.aerial(wordOf(17, "drink"), P("river", 0, 0, 10), { yaw: -0.3, dist: 60, h: 34 }),
  shot.aerial(wordOf(18, "backward"), P("river", -20, 0, 0), { yaw: -0.25, dist: 110, h: 58 }),
  shot.aerial(FRAMES - 1, P("street", 22, 0, 0), { yaw: -0.2, dist: 130, h: 70 }),
]);
/** fast flights the checker allows (filled in when the camera is tuned) */
export const SWEEPS: { f0: number; f1: number }[] = [];
export const camAt = filmCamera(CAM_KEYS, FPS);
/** afternoon all the way */
export const nightAt = (_F: number) => 0;
export { deck, door };

/** THE STORY: one beat per turn on the word where it lands; SECRETS / WITHHELD keep the answer out of frame until its word */
export const STORY: Beat[] = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "if", note: "your hotel in a mud street" },
  { kind: "stakes", s: 1, word: "squirt", note: "sewage up through the planks" },
  { kind: "attempt", s: 3, word: "sewers", note: "the fix: sewers laid on the street" },
  { kind: "rehook", s: 4, word: "ladder", note: "the door is now below the street" },
  { kind: "mock", s: 5, word: "laughs", note: "tear it down" },
  { kind: "headfake", s: 6, word: "lift", note: "not torn down: you will lift the hotel" },
  { kind: "question", s: 9, word: "lift", note: "so how do you lift it?" },
  { kind: "mechanism", s: 11, word: "around", note: "the long push around vs the tiny rise: a screw is a ramp round a pole" },
  { kind: "rehook", s: 13, word: "crack", note: "the late crew cracks the walls" },
  { kind: "payoff", s: 18, word: "backward", note: "the river runs backward" },
{ kind: "attempt", s: 7, word: "jackscrews", note: "the jackscrews slide under the walls" },
  { kind: "reveal", s: 11, word: "advantage", note: "mechanical advantage: the long push for the tiny lift" },
  { kind: "rehook", s: 16, word: "tremont", note: "it really happened: the Tremont House" },
  { kind: "rehook", s: 17, word: "river", note: "the sewage now runs into the drinking water" },
]);
/** the jackscrews sit under the hotel's front wall: not framed before "jackscrews" */
export const SECRETS: Secret[] = [{ name: "jackscrews", at: [0, LAND + 0.3, FRONT + 0.3], radius: 1.0, from: wordOf(7, "jackscrews") - 6,
  /* the spot is framed early, but nothing is there yet: the screws are built only from their word (WITHHELD "screws in") */ disguised: [[0, wordOf(7, "jackscrews") - 7]] }];
/** the hotel may not move before the whistle, the river may not reverse before "backward" */
export const WITHHELD: Withheld[] = [
  { name: "hotel lifted", shown: (F) => liftAt(F) > 0.01, from: LIFT_F0 },
  { name: "screws in", shown: (F) => screwsInAt(F) > 0.01, from: wordOf(7, "jackscrews") - 6 },
  { name: "river reversed", shown: (F) => flowAt(F) < 0.98, from: wordOf(18, "river") },
];
