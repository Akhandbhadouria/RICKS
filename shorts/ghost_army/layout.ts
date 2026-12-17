// ghost_army · LAYOUT: the clock (timing.ts), the places on one world map, and the camera keys (one key per thing the narration
// names, on that word). Everything else in the short reads these numbers.
//
// THE MAP (metres, y up): our bank is z ≤ 0 (its shore faces +z), the river runs along x from z = 0 to z = 26, the enemy bank
// is z ≥ 26. The fake tank park sits just behind our shore; the sound truck and the radio tent to its west (−x), the town with
// the café further west; the road with the general, the jeep, the farmers and the lifted tank behind the park (−z); the
// bulldozer's tank to the east. Across the river: the observer behind sandbags, the guns (east at first, then rolled in front of
// the fake park), and far east the pontoon bridge where the real army crosses at the end.
import { WORDS, SENT, TOTAL } from "./timing";
import { shot, follow, tidy, filmCamera, clock } from "../../kit/film/direct";
import { ramp } from "../../kit/character/motion";
import type { CamKey } from "../../kit/camera_path";
import { storyBeats, type Beat, type Secret, type Withheld } from "../../kit/film/story";
export { WORDS, SENT };

/** D_SCALE 0.6: the toon characters (≈ 2.4 heads) stand ≈ 1.45 m tall */
export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.6;
export type V3 = [number, number, number];
export const LAND = 1.6;
export const RIVER = { z0: 0, z1: 26 };
export const MAINLAND = { x: [-220, 260] as [number, number], z: [-220, RIVER.z0] as [number, number] };
export const FARBANK = { x: [-220, 260] as [number, number], z: [RIVER.z1, 170] as [number, number] };
export const { wordOf, wordF } = clock(WORDS);
const L = LAND;

/** the places (world metres; y = the ground) */
export const PLACES = {
  camp: [0, L, -7], truck: [-20, L, -4], tent: [-34, L, -12], cafe: [-62, L, -27], road: [20, L, -24], enemy: [-2, L, 32], bridge: [110, L, 13], dozer: [26, L, -9],
} as const;
export type Place = keyof typeof PLACES;
/** an inflatable tank: length (z), width (x), hull height, turret */
export const TANK = { l: 6, w: 3.2, h: 1.5, turret: 0.9 };
/** the fake park: [x, z] of each balloon; index 0 is the hero's (inflated on the hook) */
export const PARK: [number, number][] = [[0, -7], [-9, -7], [9, -7], [-4.5, -16], [4.5, -16], [13.5, -16]];
export const HERO_AT: V3 = [2.75, L, -3.2];           // the hero at the pump, beside the front-right of tank 0
export const PUMP_AT: V3 = [2.6, L, -2.62];   // the pump stands in front of him (toward the camera side, +z)
export const DOZER_TANK: V3 = [26, L, -9];
export const LIFT_TANK: V3 = [30, L, -27];
export const GENERAL_AT: V3 = [11, L, -27.5], JEEP_AT: V3 = [16, L, -28.5], FARMERS_AT: V3 = [23, L, -23.2];
export const OBSERVER_AT: V3 = [-2, L, 31.2];
export const TRUCK_AT: V3 = [-20, L, -4];
/** the hero at the record player on the river side of the truck, and the player's stand */
export const TRUCK_HERO: V3 = [TRUCK_AT[0] + 1.3, L, TRUCK_AT[2] + 2.1], PLAYER_AT: V3 = [TRUCK_AT[0] + 0.45, L, TRUCK_AT[2] + 1.95];
export const TENT_AT: V3 = [-34, L, -12];
export const CAFE_AT: V3 = [-62, L, -27];
/** the bragging actor with the patch (acting.ts stands him here) */
export const ACTOR_A: V3 = [CAFE_AT[0] - 1.1, L, CAFE_AT[2] + 1.5];

// ---------------- the story clock: everything that moves is a function of F ----------------
/** the hero's balloon swells from "blow" to "tank"; the rest of the park pops up on "army" */
export const inflateAt = (i: number, F: number) => i === 0 ? ramp(F, wordOf(0, "blow"), wordOf(0, "tank") + 4) : ramp(F, wordOf(0, "army") - 4, wordOf(0, "army") + 8);
/** the bulldozer: 3/4 of a loop round its tank, from just before "bulldozer" to "nowhere"; the tracks are drawn behind it */
export const DOZER = { r: 5.6, a0: -Math.PI / 2, sweep: Math.PI * 1.5, f0: SENT[3] - 10, f1: wordOf(3, "nowhere") + 6 };
export const dozerK = (F: number) => ramp(F, DOZER.f0, DOZER.f1);
export const dozerAt = (F: number): { p: V3; heading: number } => {
  const a = DOZER.a0 + DOZER.sweep * dozerK(F), c = DOZER_TANK;
  return { p: [c[0] + Math.cos(a) * DOZER.r, L, c[2] + Math.sin(a) * DOZER.r], heading: -a };   // tangent heading for a counter-clockwise loop (seen from above)
};
/** the sound rings from the truck's speakers: 0 before "play" */
export const soundOn = (F: number) => ramp(F, wordOf(5, "play") - 2, wordOf(5, "play") + 6) * (1 - ramp(F, SENT[7] + 20, SENT[7] + 40));
/** the spy plane: pass 1 over the park ("sky"), pass 2 ("seen" → "find", the photo flash on "find") */
export const PLANE = [
  { f0: SENT[2] - 10, f1: SENT[3] - 5, a: [-34, 30, -12] as V3, b: [52, 30, -8] as V3 },
  { f0: SENT[12] - 10, f1: SENT[14] - 5, a: [46, 26, -9] as V3, b: [-44, 26, -12] as V3 },
];
export const planeAt = (F: number): { p: V3; on: boolean; heading: number } => {
  for (const P of PLANE) if (F >= P.f0 - 30 && F <= P.f1 + 30) { const k = (F - P.f0) / (P.f1 - P.f0);
    return { p: [P.a[0] + (P.b[0] - P.a[0]) * k, P.a[1] + (P.b[1] - P.a[1]) * k, P.a[2] + (P.b[2] - P.a[2]) * k], on: true, heading: Math.atan2(P.b[0] - P.a[0], P.b[2] - P.a[2]) }; }
  return { p: [0, -50, 0], on: false, heading: 0 };
};
export const flashAt = (F: number) => { const f = wordOf(13, "find"); return Math.max(0, 1 - Math.abs(F - f) / 4); };
/** the enemy guns: three, parked east; they roll west in front of the fake park on "move" → "river" */
export const GUNS_FROM = [40, 48, 56], GUNS_TO = [-8, 0, 8], GUN_Z = 37;
export const gunsK = (F: number) => ramp(F, wordOf(14, "move") - 10, wordOf(14, "river") + 4);
export const gunAt = (i: number, F: number): V3 => { const k = gunsK(F), e = k * k * (3 - 2 * k); return [GUNS_FROM[i] + (GUNS_TO[i] - GUNS_FROM[i]) * e, L, GUN_Z]; };
/** the lifted tank goes up over the four men's heads on "lift" */
export const liftK = (F: number) => ramp(F, wordOf(15, "lift") - 8, wordOf(15, "lift") + 10);
/** the real army: three real tanks cross the pontoon bridge (+z → −z? no: from our bank, −z → +z) during the last sentence */
export const realAt = (i: number, F: number): V3 => { const k = ramp(F, SENT[19] - 20, FRAMES), z = -14 + k * 40 - i * 9; return [PLACES.bridge[0], L, z]; };

// ---------------- camera ----------------
const face = (p: V3, up = 1.25): V3 => [p[0], p[1] + up, p[2]];
const mid = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
const PI = Math.PI;
const T0: V3 = [PARK[0][0], L + 1.2, PARK[0][1]], TD: V3 = [DOZER_TANK[0], L + 1, DOZER_TANK[2]];
/** the four lifters round the lifted tank (its length runs along x); [0] is the hero, at the front left (+z) */
export const LIFTERS: V3[] = [[LIFT_TANK[0] - 1.9, L, LIFT_TANK[2] + 2.0], [LIFT_TANK[0] + 1.9, L, LIFT_TANK[2] + 2.0], [LIFT_TANK[0] - 1.9, L, LIFT_TANK[2] - 2.0], [LIFT_TANK[0] + 1.9, L, LIFT_TANK[2] - 2.0]];
export const LIFT_H = 1.35;

export const CAM_KEYS: CamKey[] = tidy([
  // 0 hook: the hero's face on frame 0 → the balloon swelling beside him → the tank → the whole park on "army"
  shot.closeUp(0, face(HERO_AT), { yaw: 0.25 }),
  shot.medium(wordOf(0, "balloon"), mid(face(HERO_AT, 1.0), T0), { yaw: 0.5, dist: 5.5, h: 0.6 }),
  shot.wide(wordOf(0, "tank"), T0, { yaw: 0.42, dist: 10, h: 2.2 }),
  shot.crane(wordOf(0, "army"), [2, L, -11], { yaw: 0.35, dist: 16, h: 13 }),
  // 1 across the river: the observer's binoculars on "enemy", then the river with both banks, back to the park on "here"
  shot.closeUp(wordOf(1, "enemy"), face(OBSERVER_AT, 1.3), { yaw: PI + 0.3, dist: 2.8 }),
  shot.at(wordOf(1, "river"), [5, 20, -12], [0, L, 18], 54),
  shot.wide(wordOf(1, "here"), [1.5, L + 1, -6], { yaw: 0.3, dist: 11, h: 3 }),
  // 2 the spy plane in the sky; the clean grass round the dozer's tank seen from above
  shot.at(wordOf(2, "sky"), [4, L + 1.4, -1.5], planeAt(wordOf(2, "sky")).p, 58),
  shot.at(wordOf(2, "clean"), [31, 22, 3], [26, L, -9], 54),
  shot.at(wordOf(2, "tracks"), [30, 18, 1], [26, L, -9], 54),
  // 3 the bulldozer: follow it round the tank (keys from dozerAt), crane up on "nowhere" to see the tracks stop dead
  ...follow(wordOf(3, "bulldozer"), wordOf(3, "tracks"), (f) => { const d = dozerAt(f).p; return [d[0], d[1] + 1.2, d[2]]; }, [5, 3.2, 8], 54, 22),
  shot.crane(wordOf(3, "nowhere") + 8, TD, { yaw: 0.4, dist: 9, h: 16 }),
  // 4 night: the observer listens on "enemy"; the silent balloon on "rubber"
  shot.closeUp(wordOf(4, "enemy"), face(OBSERVER_AT, 1.3), { yaw: PI + 0.35, dist: 2.8 }),
  shot.medium(wordOf(4, "rubber"), T0, { yaw: 0.35, dist: 8, h: 1.4 }),
  shot.medium(wordOf(4, "sound"), T0, { yaw: 0.3, dist: 7.2, h: 1.2 }),
  // 5 the sound truck, its speakers, the hero at the record player
  shot.wide(wordOf(5, "truck"), [TRUCK_AT[0], L + 1.6, TRUCK_AT[2]], { yaw: 0.42, dist: 11, h: 3 }),
  shot.lowAngle(wordOf(5, "speakers"), [TRUCK_AT[0] - 1.3, L + 3.0, TRUCK_AT[2]], { yaw: -0.35, dist: 7.5, h: -0.6 }),
  shot.medium(wordOf(5, "soldiers"), mid(face(TRUCK_HERO), [PLAYER_AT[0], L + 1.0, PLAYER_AT[2]]), { yaw: 0.45, dist: 4.4 }),
  // 6 "sonic deception": pull back to the whole truck; the rings carry over the river on "miles"
  shot.wide(wordOf(6, "deception"), [TRUCK_AT[0], L + 2, TRUCK_AT[2]], { yaw: 0.3, dist: 14, h: 5 }),
  shot.at(wordOf(6, "miles"), [-18, 28, -14], [-8, L, 26], 56),
  // 7 the enemy spies listening (headphones at a radio box), then over to our radio tent
  shot.closeUp(wordOf(7, "spies"), face(OBSERVER_AT, 1.3), { yaw: PI - 0.35, dist: 2.8 }),
  shot.wide(wordOf(7, "radios"), [TENT_AT[0], L + 1.5, TENT_AT[2]], { yaw: 0.35, dist: 11, h: 3.5 }),
  // 8 inside the open tent: the operators, then the tapping hand on "orders"
  shot.medium(wordOf(8, "operators"), [TENT_AT[0], L + 1.1, TENT_AT[2] + 0.4], { yaw: 0.35, dist: 5 }),
  shot.medium(wordOf(8, "division"), [TENT_AT[0] - 0.5, L + 1.1, TENT_AT[2] + 0.5], { yaw: 0.2, dist: 4.2 }),
  shot.closeUp(wordOf(8, "orders"), [TENT_AT[0] + 0.4, L + 0.9, TENT_AT[2] + 0.15], { yaw: 0.35, dist: 1.9, lookUp: 0 }),
  // 9 day again: the town café on "café", the bragging actors, the listening spy on "exist"
  shot.crane(wordOf(9, "then") + 4, [TENT_AT[0] - 8, L, TENT_AT[2] - 6], { yaw: 0.3, dist: 14, h: 12 }),
  shot.wide(wordOf(9, "café"), [CAFE_AT[0], L + 2.4, CAFE_AT[2]], { yaw: 0.22, dist: 16, h: 4 }),
  shot.medium(wordOf(9, "soldiers"), [CAFE_AT[0] - 0.6, L + 1.1, CAFE_AT[2] + 1.4], { yaw: 0.3, dist: 5.6 }),
  shot.medium(wordOf(9, "exist"), [CAFE_AT[0] + 1.4, L + 1.15, CAFE_AT[2] + 1.0], { yaw: 0.55, dist: 4 }),
  // 10 the actors and their patches
  shot.closeUp(wordOf(10, "actors"), face(ACTOR_A), { yaw: 0.35, dist: 3.0 }),
  shot.closeUp(wordOf(10, "patches"), [ACTOR_A[0] + 0.15, L + 1.0, ACTOR_A[2]], { yaw: 0.75, dist: 2.3, lookUp: 0 }),
  shot.medium(wordOf(10, "there"), [CAFE_AT[0] - 0.6, L + 1.1, CAFE_AT[2] + 1.2], { yaw: 0.3, dist: 5 }),
  // 11 the question: back to the balloon park from high up
  shot.wide(wordOf(11, "balloon"), T0, { yaw: 0.5, dist: 13, h: 5 }),
  shot.crane(wordOf(11, "army"), [2, L, -11], { yaw: 0.4, dist: 15, h: 11 }),
  // 12 "being seen": low among the tanks, looking up at the plane coming in
  shot.at(wordOf(12, "seen"), [5.5, L + 1.2, -2.5], planeAt(wordOf(12, "seen")).p, 58),
  shot.at(wordOf(12, "mistake"), [6, L + 1.3, -2], planeAt(wordOf(12, "mistake")).p, 58),
  // 13 the plane's view of the park: follow the plane; the hero waves at it on "magician's"
  ...follow(wordOf(13, "hide"), wordOf(13, "find"), (f) => planeAt(f).p, [6, 5, 14], 56, 24),
  shot.closeUp(wordOf(13, "magician's"), face(HERO_AT), { yaw: 0.4, dist: 2.8, lookUp: 0 }),
  shot.medium(wordOf(13, "hand"), face(HERO_AT, 1.0), { yaw: 0.45, dist: 4 }),
  // 14 the enemy guns roll to the wrong side: follow the middle gun, then the whole far bank on "river"
  ...follow(wordOf(14, "move"), wordOf(14, "side"), (f) => { const g = gunAt(1, f); return [g[0], g[1] + 1, g[2]]; }, [6, 6, -16], 54, 22),
  shot.at(wordOf(14, "river"), [2, 26, -16], [0, L, 30], 54),
  // 15 the general, the jeep, the farmers, the lift
  shot.medium(wordOf(15, "general"), face(GENERAL_AT, 0.9), { yaw: 0.3, dist: 4.4 }),
  shot.wide(wordOf(15, "jeep"), [JEEP_AT[0], L + 1, JEEP_AT[2]], { yaw: 0.3, dist: 8, h: 2 }),
  shot.medium(wordOf(15, "farmers"), face(FARMERS_AT, 0.9), { yaw: 0.35, dist: 5 }),
  shot.wide(wordOf(15, "lift"), mid([LIFT_TANK[0], L + 2, LIFT_TANK[2]], [FARMERS_AT[0], L + 1, FARMERS_AT[2]]), { yaw: 0.2, dist: 14, h: 2.5 }),
  // 16 the hero under the tank, to camera: "We're very strong"
  shot.closeUp(wordOf(16, "we're"), face(LIFTERS[0]), { yaw: 0.3, dist: 3.2, lookUp: 0.2 }),
  shot.closeUp(wordOf(16, "strong"), face(LIFTERS[0]), { yaw: 0.25, dist: 2.7, lookUp: 0.2 }),
  // 17 "ghost army": crane up over the whole park
  shot.crane(wordOf(17, "ghost"), [4, L, -13], { yaw: 0.3, dist: 22, h: 20 }),
  // 18-19 the river from the air; the real army on the bridge far east on "real"; the widest view on the last word
  shot.aerial(wordOf(18, "happened"), [10, L, -6], { yaw: 0.2, dist: 46, h: 34 }),
  shot.aerial(wordOf(19, "thousand"), [70, L, -4], { yaw: 0.1, dist: 52, h: 30 }),
  shot.wide(wordOf(19, "real"), [PLACES.bridge[0], L + 1, 8], { yaw: 0.45, dist: 24, h: 8 }),
  shot.aerial(FRAMES - 1, [70, L, -6], { yaw: 0.35, dist: 85, h: 55 }),
]);
/** fast flights the checker allows (the café → park return and the long flight east to the bridge) */
export const SWEEPS: { f0: number; f1: number }[] = [
  { f0: wordOf(0, "army"), f1: wordOf(1, "river") + 4 },          // whip across the river to the enemy and back up over it
  { f0: wordOf(3, "nowhere"), f1: wordOf(4, "rubber") + 4 },      // night: to the listening enemy and back to the balloon
  { f0: wordOf(6, "miles"), f1: wordOf(7, "spies") + 4 },         // the sound carries across to the spies
  { f0: wordOf(10, "there"), f1: wordOf(11, "balloon") + 4 },     // from the café back to the park
  { f0: wordOf(13, "hand"), f1: wordOf(14, "move") + 4 },         // to the enemy guns
  { f0: wordOf(14, "river"), f1: wordOf(15, "general") + 4 },     // back across to the general
];
export const camAt = filmCamera(CAM_KEYS, FPS);
/** night from "night" (s4) through the radio tent (s8); day again for the café */
export const nightAt = (F: number) => ramp(F, wordOf(4, "night") - 8, wordOf(4, "night") + 16) * (1 - ramp(F, SENT[9] - 4, SENT[9] + 24));

/** THE STORY (references/storytelling.md) */
export const STORY: Beat[] = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "balloon", note: "a rubber balloon becomes a tank" },
  { kind: "stakes", s: 1, word: "enemy", note: "the enemy across the river must be fooled" },
  { kind: "attempt", s: 3, word: "bulldozer", note: "fix 1: fake tracks" },
  { kind: "rehook", s: 4, word: "enemy", note: "but at night the enemy listens; rubber makes no sound" },
  { kind: "attempt", s: 5, word: "truck", note: "fix 2: the sound truck" },
  { kind: "rehook", s: 7, word: "spies", note: "but they listen to the radio" },
  { kind: "attempt", s: 8, word: "operators", note: "fix 3: fake radio" },
  { kind: "rehook", s: 9, word: "café", note: "the actors in the café" },
  { kind: "question", s: 11, word: "balloon", note: "how can a balloon fool an army?" },
  { kind: "headfake", s: 12, word: "seen", note: "every fix looked like hiding: being seen is the point" },
  { kind: "reveal", s: 13, word: "planes", note: "you WANT their spy planes to find you" },
  { kind: "mechanism", s: 14, word: "guns", note: "the guns roll to the wrong side" },
  { kind: "rehook", s: 15, word: "lift", note: "four men lift a tank" },
  { kind: "rehook", s: 18, word: "happened", note: "this really happened" },
  { kind: "payoff", s: 19, word: "real", note: "the real army crossed the river somewhere else" },
]);
export const SECRETS: Secret[] = [];
/** the answer the animation could give away: the guns may not move before "move" */
export const WITHHELD: Withheld[] = [{ name: "guns roll to the wrong side", shown: (F) => gunsK(F) > 0.001, from: wordOf(14, "move") - 12 }];
