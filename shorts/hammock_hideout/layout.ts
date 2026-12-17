// hammock_hideout · LAYOUT: the clock (timing.ts), the backyard on one map, and the camera keys (one per thing the narration names,
// on that word). The acting, the sets, the sound and the checks all read these numbers.
//   the house (porch on its yard side, +z) · the floodlight pole beside the porch · the bench by the garage · the garage (flat roof)
//   · the hammock behind the garage (hidden from the porch) · the old oak with its platform · the rope bridge oak → garage roof
import { WORDS, SENT, TOTAL } from "./timing";
import { shot, follow, tidy, filmCamera, clock } from "../../kit/film/direct";
import type { CamKey } from "../../kit/camera_path";
import { storyBeats, type Beat, type Secret, type Withheld } from "../../kit/film/story";
import { ramp } from "../../kit/character/motion";
export { WORDS, SENT };

export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.6;
export type V3 = [number, number, number];
export const LAND = 1.0;
export const MAINLAND = { x: [-140, 170] as [number, number], z: [-200, 160] as [number, number] };
export const { wordOf, wordF } = clock(WORDS);
const w = wordOf, L = LAND;

/** the places (world metres; y = the ground) */
export const PLACES = { yard: [0, LAND, 0] } as const;
export const HOUSE = { x: 0, z: -9, w: 9, d: 6 };
export const PORCH = { x0: -3.6, x1: 3.6, z0: -6, z1: -3.9, h: 0.45 };
export const CHAIR: V3 = [-1.3, PORCH.h, -5.0];
export const SWITCH: V3 = [1.3, 1.45, -5.95];
export const FLOOD = { x: 4.4, z: -3.4, h: 7.6 };
export const BENCH = { x: 14.2, z: -0.6, h: 0.45 };
export const GARAGE = { x0: 7.5, x1: 12.5, z0: 2, z1: 8, h: 2.9 };
export const ROOF = GARAGE.h;
export const HAMMOCK = { x: 16, z0: 4.6, z1: 8.4, hook: 1.6, low: 0.78 };
export const OAK = { x: 1.5, z: 9.5, r: 0.5 };
export const PLAT = { x0: 0.1, x1: 2.9, z0: 8.1, z1: 10.9, h: 2.9 };
export const BRIDGE = { a: [2.9, 9.0] as [number, number], b: [GARAGE.x0, 7.0] as [number, number], h: 2.9, sag: 0.16 };
export const LADDER = { x: 1.2, z: 7.25, top: 8.1 };

// ---------------- the story clock ----------------
/** the floodlight: on at "floodlight", off once dad is asleep (nobody left on the porch) */
export const floodAt = (F: number) => ramp(F, w(3, "floodlight") - 1, w(3, "floodlight") + 2) * (1 - ramp(F, SENT[17] - 40, SENT[17] - 10));
/** the platform boards go in one by one; the bridge planks run out from the tree to the roof */
export const platAt = (F: number) => ramp(F, SENT[4] + 4, w(4, "oak"));
export const bridgeAt = (F: number) => ramp(F, w(6, "string") - 4, w(6, "roof") - 10);
/** the ladder: lying on the grass until he "drags" it, up against the platform from "ladder" */
export const ladderAt = (F: number) => ramp(F, w(5, "drags") - 2, w(5, "ladder") + 4);
/** the hammock's swing (roll about its hook line, rad): a slow 0.25 Hz rock (once every four seconds); pushed bigger on each "push" */
const PUSH = [w(15, "push"), w(15, "another"), w(15, "another", 1)];
export const swingAt = (F: number) => {
  let a = 0.07 * ramp(F, SENT[11] - 30, SENT[11]) + 0.06 * ramp(F, SENT[12], SENT[12] + 40) - 0.08 * ramp(F, SENT[13] - 10, SENT[13] + 20);
  for (const p of PUSH) a += 0.055 * ramp(F, p, p + 18);
  a *= 1 - 0.4 * ramp(F, SENT[17], FRAMES);
  return a * Math.sin((2 * Math.PI * (F - SENT[11])) / 120);
};
/** a point hanging from the hammock's hook line, swung: [x, y] for a rest offset dx (m) and height y (m above the ground) */
export const swung = (F: number, dx: number, y: number): [number, number] => {
  const a = swingAt(F), r = HAMMOCK.hook - y;
  return [HAMMOCK.x + dx * Math.cos(a) + r * Math.sin(a), HAMMOCK.hook - r * Math.cos(a) + dx * Math.sin(a)];
};
/** the bridge deck height at a point t (0 tree → 1 roof), with the sag and a bounce under dad's steps */
export const DAD_CROSS = { f0: w(7, "crosses") + 4, f1: w(7, "other") - 4 };
export const deckAt = (F: number, t: number) => {
  const d = ramp(F, DAD_CROSS.f0, DAD_CROSS.f1), on = F > DAD_CROSS.f0 - 2 && F < DAD_CROSS.f1 + 8 ? 1 : 0;
  return BRIDGE.h - BRIDGE.sag * Math.sin(Math.PI * t) - on * 0.12 * Math.exp(-((t - d) ** 2) / 0.03) * (1 + 0.3 * Math.sin(F * 0.6));
};
export const bridgePt = (t: number): [number, number] => [BRIDGE.a[0] + (BRIDGE.b[0] - BRIDGE.a[0]) * t, BRIDGE.a[1] + (BRIDGE.b[1] - BRIDGE.a[1]) * t];
/** dad on the bridge, for the follow keys (world metres) */
export const dadBridgeAt = (F: number): V3 => { const t = ramp(F, DAD_CROSS.f0, DAD_CROSS.f1), p = bridgePt(t); return [p[0], L + deckAt(F, t) + 1.1, p[1]]; };
/** the couple's walk from the bench round the garage's corner to the hammock */
export const WALK1 = { f0: SENT[2] + 6, f1: w(2, "garage") + 8, a: [BENCH.x, BENCH.z + 0.5] as [number, number], m: [13.9, 0.9] as [number, number], b: [15.1, 5.4] as [number, number] };
export const walk1At = (F: number): [number, number] => { const k = ramp(F, WALK1.f0, WALK1.f1), d1 = Math.hypot(WALK1.m[0] - WALK1.a[0], WALK1.m[1] - WALK1.a[1]), d2 = Math.hypot(WALK1.b[0] - WALK1.m[0], WALK1.b[1] - WALK1.m[1]), s = k * (d1 + d2);
  if (s < d1) return [WALK1.a[0] + (WALK1.m[0] - WALK1.a[0]) * (s / d1), WALK1.a[1] + (WALK1.m[1] - WALK1.a[1]) * (s / d1)];
  const u = (s - d1) / d2; return [WALK1.m[0] + (WALK1.b[0] - WALK1.m[0]) * u, WALK1.m[1] + (WALK1.b[1] - WALK1.m[1]) * u]; };
/** when the couple leave the hammock for the tree (the camera is up at the floodlight) */
export const TO_TREE = w(3, "noon") + 20;
/** the hops off the roof edge on "climb down": the boy, then her, then dad */
export const HOPS = { hero: w(13, "climb"), gf: w(13, "climb") + 10, dad: w(13, "offer") - 4 };
/** when they are back up on the roof for the stars (the camera is on dad's sleeping face) */
export const TO_ROOF = SENT[17] - 20;

// ---------------- the camera: one key per thing the narration names ----------------
const C = (x: number, y: number, z: number): V3 => [x, L + y, z];
const hm = (y = 0.95): V3 => C(HAMMOCK.x, y, (HAMMOCK.z0 + HAMMOCK.z1) / 2);
export const CAM_KEYS: CamKey[] = tidy([
  // 0 hook: close on the couple on the bench; turn to dad on the porch, his flashlight beam on them; pull back on "porch"
  shot.at(0, C(14.3, 1.5, 1.8), C(14.2, 1.3, -0.6), 46),
  shot.at(w(0, "dad"), C(14.25, 1.6, 2.0), C(14.15, 1.3, -0.6), 47),
  shot.at(w(0, "watches"), C(14.1, 1.7, 2.2), C(14.1, 1.3, -0.6), 48),
  shot.at(w(0, "move"), C(3.0, 1.9, -0.6), C(-1.3, 1.4, -5.0), 46),
  shot.at(w(0, "porch"), C(5.6, 2.8, 2.6), C(0, 1.2, -5.2), 52),
  // 1 dad, the flashlight, the lemonade
  shot.at(w(1, "watched"), C(2.2, 2.15, -3.9), C(-1.3, 1.6, -4.7), 46),
  shot.at(w(1, "flashlight"), C(1.8, 1.95, -4.0), C(-1.1, 1.5, -4.7), 44),
  shot.at(w(1, "lemonade"), C(1.3, 1.85, -4.1), C(-1.3, 1.55, -4.75), 42),
  // 2 the couple sneak round the garage to the hammock behind it
  shot.at(w(2, "all"), C(9.0, 3.0, -4.6), C(15.0, 1.2, 0.0), 50),
  shot.at(w(2, "quiet"), C(16.0, 3.2, -4.6), C(16.6, 0.9, 1.8), 50),
  shot.at(w(2, "hammock"), C(18.6, 2.0, 0.6), C(15.2, 1.0, 4.6), 50),
  shot.at(w(2, "garage"), C(19.6, 2.4, 2.2), C(15.6, 0.9, 6.0), 52),
  // 3 dad flips the switch → the floodlight → the backyard bright as noon, the couple squint in the hammock
  shot.at(w(3, "flips"), C(4.0, 2.1, -4.95), C(0.75, 1.75, -5.4), 40),
  shot.at(w(3, "floodlight") + 6, C(3.6, 2.05, -5.05), C(0.75, 1.8, -5.4), 38),
  shot.at(w(3, "bright"), C(20.5, 4.6, -1.5), C(15.5, 1.2, 5.6), 54),
  shot.at(w(3, "noon"), C(19.6, 2.4, 3.2), C(16.4, 1.1, 6.4), 48),
  // 4 the platform up in the old oak
  shot.at(SENT[4], C(13.5, 5.5, 1.0), C(3.0, 3.5, 9.0), 54),
  shot.at(w(4, "platform"), C(5.2, 3.9, 5.0), C(1.6, 3.4, 9.3), 52),
  shot.at(w(4, "oak"), C(6.2, 5.6, 4.0), C(1.5, 4.4, 9.5), 56),
  // 5 dad drags the ladder and climbs: low at the foot of the ladder, then his head over the platform's edge
  shot.at(w(5, "ladder"), C(3.2, 0.8, 3.6), C(1.2, 1.6, 7.2), 52),
  shot.at(w(5, "climbs"), C(3.4, 2.2, 4.4), C(1.2, 2.6, 7.8), 50),
  shot.at(w(5, "after"), C(3.6, 4.1, 5.4), C(1.4, 3.6, 8.4), 48),
  // 6 the rope bridge from the tree to the garage roof
  shot.at(w(6, "rope"), C(5.0, 4.6, 3.8), C(3.8, 3.4, 8.4), 54),
  shot.at(w(6, "roof"), C(5.6, 5.4, 1.6), C(6.4, 3.2, 7.4), 56),
  // 7 dad crosses: side-on, followed from the same function that moves him; the flashlight, the lemonade
  ...follow(DAD_CROSS.f0, DAD_CROSS.f1, dadBridgeAt, [0.4, 0.5, -4.6], 48, 10),
  // 8 "Nice knots, son": dad on the roof, grinning
  shot.at(w(8, "knots"), C(9.8, 4.4, 4.0), C(8.4, 4.0, 6.6), 44),
  shot.at(w(8, "grins"), C(9.6, 4.3, 4.4), C(8.5, 4.05, 6.6), 40),
  // 9 the question: the couple slumped on the roof edge, dad sipping behind them
  shot.at(w(9, "tire"), C(15.0, 3.8, 4.0), C(12.0, 3.4, 6.0), 46),
  // 10 the boy looks down at the hammock, and smiles
  shot.at(w(10, "stop"), C(14.0, 3.9, 5.2), C(12.2, 3.55, 5.5), 42),
  shot.at(w(10, "him"), C(13.4, 5.3, 3.0), hm(0.9), 50),
  // 11-12 the science: the empty hammock rocking, seen along its length; slow drift
  shot.at(w(11, "rocking"), C(19.4, 1.9, 2.8), hm(0.9), 46),
  shot.at(w(11, "deeper"), C(19.8, 2.2, 3.4), hm(0.9), 48),
  shot.at(w(12, "swing"), C(19.0, 1.6, 2.6), hm(0.9), 46),
  shot.at(w(12, "four"), C(18.8, 1.5, 2.4), hm(0.9), 45),
  shot.at(w(12, "cradle"), C(18.6, 1.8, 2.2), hm(0.9), 46),
  // 13 down off the roof, one after another; he offers dad the hammock
  shot.at(w(13, "climb"), C(16.2, 2.2, 1.6), C(12.8, 2.0, 5.8), 54),
  shot.at(w(13, "offer"), C(13.0, 1.8, 2.4), C(15.2, 1.1, 6.0), 52),
  shot.at(w(13, "hammock"), C(12.9, 1.9, 3.0), C(15.4, 1.0, 6.2), 50),
  // 14 not tired… lies down anyway, tugging the knots
  shot.at(w(14, "tired"), C(13.9, 1.7, 4.4), C(15.05, 1.45, 6.5), 44),
  shot.at(w(14, "lies"), C(13.0, 2.2, 4.0), hm(0.9), 50),
  shot.at(w(14, "knots"), C(13.4, 1.9, 5.0), hm(0.9), 46),
  // 15 one slow push, then another, then another
  shot.at(w(15, "push"), C(13.2, 1.7, 3.6), C(15.4, 1.0, 5.8), 50),
  shot.at(w(15, "another", 1), C(12.9, 2.1, 3.0), hm(), 52),
  // 16 snoring, the lemonade still upright in his hand
  shot.at(w(16, "snoring"), C(13.9, 1.9, 4.6), C(16.0, 1.05, 6.1), 44),
  shot.at(w(16, "lemonade"), C(14.7, 1.5, 7.3), C(16.0, 1.0, 6.6), 42),
  // 17 the couple on the warm garage roof → crane up to the stars → the aerial pull-back
  shot.at(w(17, "roof"), C(10.6, 5.2, 7.8), C(10.0, 3.1, 4.9), 50),
  shot.at(w(17, "stars"), C(12.4, 7.5, 0.0), C(9.0, 9.5, 12.0), 58),
  shot.at(FRAMES - 1, C(26, 20, -12), C(11, 3, 5), 56),
]);
/** fast flights the checker allows: dad → the floodlight; the floodlight → the hammock; the roof → the hammock; the hammock → the roof */
export const SWEEPS: { f0: number; f1: number }[] = [
  { f0: w(0, "watches"), f1: w(0, "move") + 2 },
  { f0: w(1, "lemonade"), f1: w(2, "quiet") + 2 },
  { f0: w(3, "floodlight") + 6, f1: w(3, "bright") + 2 },
  { f0: w(3, "noon"), f1: w(4, "platform") + 2 },
  { f0: w(10, "stop"), f1: w(11, "rocking") + 2 },
  { f0: w(16, "lemonade"), f1: w(17, "roof") + 2 },
  { f0: w(17, "stars"), f1: FRAMES },
];
export const camAt = filmCamera(CAM_KEYS, FPS);
/** dusk at the porch → full night from the floodlight on */
export const nightAt = (F: number) => 0.62 + 0.38 * ramp(F, SENT[2], SENT[3] + 20);

/** THE STORY (references/storytelling.md): one beat per turn on its word */
export const STORY: Beat[] = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "dad", note: "a couple on a bench; her dad watching from the porch" },
  { kind: "rehook", s: 1, word: "lemonade", note: "the flashlight and the lemonade" },
  { kind: "stakes", s: 2, word: "hammock", note: "one quiet night in the hammock" },
  { kind: "rehook", s: 3, word: "floodlight", note: "he flips on the floodlight" },
  { kind: "attempt", s: 4, word: "platform", note: "a platform up in the oak" },
  { kind: "rehook", s: 5, word: "ladder", note: "he climbs right up after them" },
  { kind: "attempt", s: 6, word: "bridge", note: "a rope bridge to the garage roof" },
  { kind: "headfake", s: 7, word: "lemonade", note: "he crosses it without spilling" },
  { kind: "mock", s: 8, word: "knots", note: "Nice knots, son" },
  { kind: "question", s: 9, word: "tire", note: "how do you tire out this dad?" },
  { kind: "rehook", s: 10, word: "running", note: "stop running from him" },
  { kind: "mechanism", s: 11, word: "rocking", note: "slow rocking puts people to sleep" },
  { kind: "mechanism", s: 12, word: "four", note: "once every four seconds, like a cradle" },
  { kind: "reveal", s: 13, word: "hammock", note: "he offers dad the hammock" },
  { kind: "payoff", s: 16, word: "snoring", note: "dad snoring, lemonade upright" },
  { kind: "payoff", s: 17, word: "stars", note: "the stars, alone at last" },
]);
export const SECRETS: Secret[] = [];
export const WITHHELD: Withheld[] = [
  { name: "dad lies in the hammock", shown: (F) => F > w(14, "lies") - 4 && F < FRAMES, from: w(14, "lies") - 6 },
];
