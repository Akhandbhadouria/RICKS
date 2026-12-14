// tent_hideout · LAYOUT: the clock (timing.ts), the places on ONE map, the story clock (every moving part of the world as a
// function of the frame, anchored on the words) and the camera keys. Sets, acting, sound and checks all read these numbers.
//   map (metres): the CAMP at the origin (tent, rock, the pit that becomes the cabin), the HOLLOW TREE beside it, and 45 m
//   away the CLIFF with the WATERFALL, the secret room in its face behind the water, a pool and a stream to the sea.
import { WORDS, SENT, TOTAL } from "./timing";
import { clock } from "../../kit/film/direct";
import { ramp } from "../../kit/character/motion";
import type { Beat, Secret, Withheld } from "../../kit/film/story";
export { WORDS, SENT };

export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.6;
export type V3 = [number, number, number];
export const LAND = 4.2;   // high above the sea: the 2.8 m pit must stay dry
export const MAINLAND = { x: [-120, 160] as [number, number], z: [-260, 40] as [number, number] };
export const PLACES = { camp: [0, LAND, 0], tree: [8, LAND, -7], cliff: [40, LAND, -34] } as const;
export type Place = keyof typeof PLACES;
export const { wordOf, wordF } = clock(WORDS);
const W = (s: number, w: string) => wordOf(s, w);
export const P = (p: Place, x: number, y: number, z: number): V3 => [PLACES[p][0] + x, PLACES[p][1] + y, PLACES[p][2] + z];

// ---------------- the camp ----------------
/** the pit (camp-local metres): dug behind the rock, it becomes the cabin; floor at −depth */
export const PIT = { x: [-2.6, 2.6] as [number, number], z: [-2.4, 2.4] as [number, number], depth: 2.8 };
export const ROCK = { at: [-4.3, 0, 1.0] as V3, r: 1.5 };
export const TENT = { w: 2.7, l: 2.9, h: 1.95, from: [3.8, 0, 3.6] as V3, inPit: [-0.8, -PIT.depth, -0.7] as V3 };
export const FRIEND_TENT: V3 = [-11, 0, 4.5];
/** the roof: logs across the pit, then a mound of dirt and moss; the trap door is in it, over a ladder */
export const ROOF = { y: 0.22, logR: 0.2, n: 11 };
export const HATCH = { x: 1.3, z: 1.2, s: 2.2 };
export const PIPE = { x: 1.8, z: -1.55, r: 0.09, out: 0.95 };
export const LANTERN: V3 = [0.5, -1.05, -0.4];
/** the trees he cuts down (camp-local; they fall away from the pit) */
export const CUT_TREES: { at: V3; h: number; fall: number }[] = [{ at: [-6.2, 0, -4.6], h: 5.2, fall: -2.3 }, { at: [-3.4, 0, -6.4], h: 4.6, fall: -2.9 }];

// ---------------- the hollow tree ----------------
/** trunk radius, height, the door's side (heading from the trunk toward the camp), the platform near the top */
export const TREE = { r: 1.25, h: 10.2, door: Math.atan2(-8, 7), platY: 9.2 };
// ---------------- the cliff, the waterfall, the room ----------------
/** cliff front face at the cliff place's z; x range and height above the land; the room's mouth is cut into the face */
export const CLIFF = { x: [18, 64] as [number, number], back: -40, h: 15 };
export const MOUTH = { w: 5.0, y0: 5.0, y1: 8.4, depth: 5.2 };
export const FALL = { x: [-2.3, 2.3] as [number, number], out: 1.3 };
export const POOL = { at: [0, 0, 5.4] as V3, r: 5.6 };

// ---------------- the story clock (frames from the words) ----------------
export const T = {
  dig: [W(0, "dig") - 2, W(0, "rock,") + 6], tentUp: W(0, "drop") - 2, tentDown: W(0, "inside,") + 4,
  branches: [W(0, "cover") - 2, W(0, "branches,") + 12], fall: W(1, "falls"),
  chop: W(2, "cut"), treesDown: W(2, "trees,") + 6, logs: [W(2, "lay") - 2, W(2, "hole,") + 10], dirt: [W(2, "pack"), W(2, "top,") + 6], moss: W(2, "moss"),
  hatchShow: [W(2, "trap") - 6, W(3, "Now,") - 4],
  hatchCam: [W(4, "But") + 4, W(6, "she")], pipeUp: [W(5, "push") - 2, W(5, "moss") + 2], lantern: W(5, "lantern"),
  trip: W(6, "trips"), yell: W(6, "yells,"),
  hatchGone: [W(7, "entrance") - 4, W(7, "entrance") + 14], treeDoor: W(7, "hollow"), pipeDown: [W(7, "pipe") - 8, W(7, "trunk,")], doorShut: [W(7, "secret") - 2, W(7, "door.") + 6],
  sneak: [W(8, "spots") - 10, W(8, "tree.") + 10],
  climb: [W(9, "climb"), W(9, "top") - 4], line: [W(9, "string") - 2, W(9, "cliff,") + 4], zip: [W(9, "zip") - 2, W(9, "waterfall.") - 4],
  reel: [W(10, "reel"), W(10, "follow.") + 4],
  sit: W(11, "sit"), drone: [W(11, "drone") - 30, W(11, "crashes")], drop: [W(11, "crashes"), W(11, "waterfall.") + 4],
  dawn: [W(9, "zip") + 10, W(11, "sunrise,")],
};
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** how far the pit is dug (0..1: the land's cutaway opens from the front edge back) */
export const digK = (F: number) => ramp(F, T.dig[0], T.dig[1]);
/** the tent (camp-local): beside the pit, lifted and dropped into it; squashed when she lands on it */
export const tentAt = (F: number): { p: V3; squash: number; tilt: number } => {
  const k = ramp(F, T.tentUp, T.tentDown), up = Math.sin(Math.PI * Math.min(1, k * 1.25)) * 1.6;
  const p = lerp3(TENT.from, TENT.inPit, k); p[1] = TENT.from[1] + (TENT.inPit[1] - TENT.from[1]) * (k * k) + up;
  return { p, squash: 1 - 0.55 * (ramp(F, T.fall + 18, T.fall + 24) - ramp(F, T.logs[0], T.logs[0] + 12)), tilt: 0.25 * Math.sin(Math.PI * k) };
};
/** branches over the pit: each piece lands in turn; they break and drop when she walks on them */
export const branchK = (F: number, i: number, n: number) => ramp(F, T.branches[0] + (i / n) * (T.branches[1] - T.branches[0] - 8), T.branches[0] + (i / n) * (T.branches[1] - T.branches[0] - 8) + 8);
export const branchDrop = (F: number) => ramp(F, T.fall - 2, T.fall + 16);
/** the trees he cuts down: 0 standing → 1 lying */
export const treeFall = (F: number, i: number) => { const f0 = T.chop + 4 + i * 8; const k = ramp(F, f0, f0 + 16); return k * k; };
/** logs across the hole, one after another (0 = beside the pit, 1 = in place) */
export const logK = (F: number, i: number) => { const f0 = T.logs[0] + (i / ROOF.n) * (T.logs[1] - T.logs[0] - 10); return ramp(F, f0, f0 + 10); };
export const dirtK = (F: number) => ramp(F, T.dirt[0], T.dirt[1]);
export const mossK = (F: number) => ramp(F, T.moss - 6, T.moss + 14);
/** the trap door: 0 shut, 1 open (he pops out to show it; open for the camera's way in and out) */
export const hatchOpen = (F: number) => Math.max(Math.min(ramp(F, T.hatchShow[0], T.hatchShow[0] + 8), 1 - ramp(F, T.hatchShow[1] - 10, T.hatchShow[1])),
  Math.min(ramp(F, T.hatchCam[0], T.hatchCam[0] + 10), 1 - ramp(F, T.hatchCam[1] - 4, T.hatchCam[1] + 8)));
/** the hatch is mossed over when the entrance moves to the tree */
export const hatchGone = (F: number) => ramp(F, T.hatchGone[0], T.hatchGone[1]);
/** the pipe: how far it sticks out of the moss (m) */
export const pipeOut = (F: number) => PIPE.out * (ramp(F, T.pipeUp[0], T.pipeUp[1]) - ramp(F, T.pipeDown[0], T.pipeDown[1]));
export const lanternOn = (F: number) => ramp(F, T.lantern - 4, T.lantern + 6);
/** the tree's door: 0 = bark (hidden), 1 = open */
export const treeDoor = (F: number) => Math.max(Math.min(ramp(F, T.treeDoor - 4, T.treeDoor + 8), 1 - ramp(F, T.doorShut[0], T.doorShut[1])),
  Math.min(ramp(F, T.sneak[0], T.sneak[0] + 8), 1 - ramp(F, T.sneak[1] + 6, T.sneak[1] + 16)));

// zip line: from above the tree's platform (on the cliff side) to a post inside the room's mouth (world metres)
const toCliff = Math.atan2(PLACES.cliff[0] - PLACES.tree[0], PLACES.cliff[2] - PLACES.tree[2]);
export const ZIP_A: V3 = P("tree", Math.sin(toCliff) * 1.5, TREE.platY + 2.1, Math.cos(toCliff) * 1.5);
export const ZIP_B: V3 = P("cliff", 1.95, MOUTH.y0 + 2.9, -1.1);
/** the line's tree end: strung out from the tree (k 0→1), then reeled in toward the cliff */
export const zipEnds = (F: number): [V3, V3] | null => {
  const s = ramp(F, T.line[0], T.line[1]), r = ramp(F, T.reel[0], T.reel[1]); if (s <= 0) return null;
  return [lerp3(ZIP_A, ZIP_B, 0.97 * r), lerp3(ZIP_A, ZIP_B, s)];
};
/** a rider's hand point on the line (k 0 → 1 along it; the second rider 0.08 behind) */
export const zipK = (F: number, lag = 0) => { const k = ramp(F, T.zip[0] + lag, T.zip[1] + lag); return k * k * (3 - 2 * k) * 0.94 + 0.03; };
export const onLine = (k: number): V3 => { const p = lerp3(ZIP_A, ZIP_B, k), sag = 0.9 * 4 * k * (1 - k); return [p[0], p[1] - sag, p[2]]; };
/** the drone: in from the camp side, into the falling water, then down into the pool */
/** her spot at the pool's edge (cliff-local): too late for the line, then flying the drone from there */
export const FRIEND_POOL: V3 = [6.4, 0, 4.4];
export const DRONE_A: V3 = P("cliff", 6.0, 2.2, 4.2), DRONE_HIT: V3 = P("cliff", -0.6, MOUTH.y0 + 2.2, FALL.out + 0.1), DRONE_POOL: V3 = P("cliff", -1.4, 0.08, 3.6);
export const droneAt = (F: number): { p: V3; spin: number; tilt: number } | null => {
  if (F < T.drone[0]) return null;
  const k = ramp(F, T.drone[0], T.drone[1]), d = ramp(F, T.drop[0], T.drop[1]);
  if (d <= 0) { const p = lerp3(DRONE_A, DRONE_HIT, k); p[1] += 1.2 * Math.sin(Math.PI * k) + 0.06 * Math.sin(F * 0.5); return { p, spin: F * 0.9, tilt: 0.25 }; }
  const p = lerp3(DRONE_HIT, DRONE_POOL, d); p[1] = DRONE_HIT[1] + (DRONE_POOL[1] - DRONE_HIT[1]) * d * d; return { p, spin: F * 0.9 * (1 - d), tilt: 0.25 + 2.4 * d };
};
/** afternoon → sunrise (the dawn preset) while they zip across and reel the rope in */
export const nightAt = (F: number) => ramp(F, T.dawn[0], T.dawn[1]);

export const STORY: Beat[] = [];
export const SECRETS: Secret[] = [];
export const WITHHELD: Withheld[] = [];

// ---------------- the marks: where the people stand (place-local metres), shared by the acting AND the camera ----------------
const TS = Math.sin(TREE.door), TC = Math.cos(TREE.door);
export const MARK = {
  // the hook: she leans into their tent's door; they sit inside
  friendHook: [3.15, 0, 5.75] as V3, inTentHero: [4.18, 0, 3.66] as V3, inTentGf: [3.42, 0, 3.45] as V3,
  dig: [0.7, 0, 2.95] as V3, gfWatch: [3.0, 0, 0.6] as V3,
  heroPit: [1.0, -PIT.depth, 0.5] as V3, gfPit: [0.3, -PIT.depth, 1.3] as V3,
  friendWalk: [[-5.4, 0, 3.4], [-0.6, 0, 0.6]] as [V3, V3],
  chop: [-5.5, 0, -3.7] as V3, logs: [4.0, 0, -0.2] as V3, shovel: [3.4, 0, -2.2] as V3,
  overMound: [[-2.9, 0, -0.7], [0.2, 0, -1.1]] as [V3, V3],
  heroIn: [0.95, -PIT.depth, -0.15] as V3, gfIn: [0.35, -PIT.depth, 1.25] as V3, push: [1.25, -PIT.depth, -1.0] as V3,
  toPipe: [[-5.6, 0, -3.9], [-1.6, 0, -0.75]] as [V3, V3],
  // by the tree's door (camp-local; the door faces the camp)
  doorOut: [8 + TS * 2.4, 0, -7 + TC * 2.4] as V3, heroDoor: [8 + TS * 2.4 + 0.55, 0, -7 + TC * 2.4 + 0.5] as V3, gfDoor: [8 + TS * 2.4 - 0.5, 0, -7 + TC * 2.4 - 0.45] as V3,
  spy: [-2.85, 0, 2.15] as V3, sneak: [[3.6, 0, -1.6], [8 + TS * 0.4, 0, -7 + TC * 0.4]] as [V3, V3],
};
/** the mound's height (camp-local metres) under a point: people walk over the cabin's roof */
export const moundTop = ROOF.y + ROOF.logR + 0.36;
export const moundAt = (x: number, z: number) => { const e = (v: number, a: number, b: number) => Math.min(ramp(v, a - 0.35, a + 0.1), 1 - ramp(v, b - 0.1, b + 0.35));
  return moundTop * Math.min(e(x, PIT.x[0] - 0.6, PIT.x[1] + 0.6), e(z, PIT.z[0] - 0.6, PIT.z[1] + 0.6)); };
/** her walks (shared by the acting and the camera's follow keys): over the branches (7 steps) and over the cabin (7 steps) */
export const WALK1 = { f0: wordOf(1, "But") - 2, steps: 7 }, WALK3 = { f0: wordOf(3, "Now,") - 2, steps: 7 };
export const walkK = (f: number, W: { f0: number; steps: number }) => Math.min(1, Math.max(0, (f - W.f0) / (W.steps * 10.6)));
