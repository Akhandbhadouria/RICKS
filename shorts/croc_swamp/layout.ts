// croc_swamp · LAYOUT: the clock (timing.ts), ONE swamp map (the hero's big mangrove, the channel maze, the mouth to the sea),
// the story clock (the tide, the night, the raft, the crocodile: pure functions of F anchored on words), the story beats,
// and the camera keys (one per thing the narration names, on that word). Everything else in the short reads these numbers.
import { WORDS, SENT, TOTAL } from "./timing";
import { shot, follow, tidy, filmCamera, clock } from "../../kit/film/direct";
import { hookedCamera, type CamHook } from "../../kit/film/threat";
import type { CamKey } from "../../kit/camera_path";
import { storyBeats, type Beat, type Secret, type Withheld } from "../../kit/film/story";
export { WORDS, SENT };

export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.6;
export type V3 = [number, number, number];
type XZ = [number, number];
export const { wordOf, wordF } = clock(WORDS);

const sm = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
/** a smooth curve through [frame, value] keys (eased between keys, flat outside) */
const curve = (keys: [number, number][]) => (F: number) => {
  if (F <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) { const [f0, v0] = keys[i - 1], [f1, v1] = keys[i]; if (F <= f1) return v0 + (v1 - v0) * sm((F - f0) / Math.max(1, f1 - f0)); }
  return keys[keys.length - 1][1];
};

// ---------------------------------------------------------------- THE MAP (metres; y up; the sea mouth is at +z)
/** the hero's big mangrove stands at the origin; its prop roots reach the mud at ROOT_R */
export const HOME: V3 = [0, 0, 0];
export const TREE = { trunkR: 0.5, trunkH: 10.5, rootR: 4.3, rootTop: 3.0, canopyY: 9, canopyR: 7 };
/** platform 1 in the roots (sentence 2), platform 2 in the branches (sentence 3) */
export const P1 = { c: [2.5, 2.6, 2.0] as V3, w: 2.2, d: 1.7 };
export const P2 = { c: [0.9, 5.2, 1.0] as V3, w: 2.6, d: 2.2 };
/** the clay slab with the fire on platform 2 */
export const SLAB: V3 = [0.2, P2.c[1], 1.75];
/** the main channel from the back of the swamp, past the tree, to the sea (centre line, half width) */
export const MAIN: XZ[] = [[-14, -110], [-4, -60], [6, -22], [8.5, 0], [8, 14], [2, 34], [-11, 52], [-8, 70], [3, 86], [5, 104], [4, 140]];
export const MAIN_W = 3.4;
/** the maze: side channels that all join the main one (every channel looks the same from above) */
export const SIDE: XZ[][] = [
  [[6, -22], [28, -30], [52, -16], [74, 6]], [[28, -30], [34, -64], [54, -90]], [[2, 34], [26, 40], [44, 62], [66, 70]], [[26, 40], [50, 28], [72, 36]],
  [[-11, 52], [-36, 46], [-60, 62], [-82, 58]], [[-4, -60], [-30, -68], [-52, -46], [-76, -50]], [[-30, -68], [-40, -100]], [[-36, 46], [-44, 20], [-66, 8]],
  [[44, 62], [40, 84], [22, 96]], [[-60, 62], [-56, 88], [-30, 96]], [[52, -16], [80, -40]], [[-44, 20], [-30, -10], [-50, -20]],
];
export const SIDE_W = 2.4;
/** the swamp's mud ends at the mouth: past MOUTH_Z the bed falls away into the open sea */
export const MOUTH_Z = 96;
export const SWAMP = { x: [-150, 150] as XZ, z: [-170, MOUTH_Z + 8] as XZ };

const dSeg = (x: number, z: number, a: XZ, b: XZ) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); };
const dLine = (x: number, z: number, L: XZ[]) => { let d = 1e9; for (let i = 0; i < L.length - 1; i++) d = Math.min(d, dSeg(x, z, L[i], L[i + 1])); return d; };
/** how far (x, z) is inside a channel: > 0 in the water course, ≤ 0 on the mud (metres from the bank) */
export const inChannel = (x: number, z: number) => Math.max(MAIN_W - dLine(x, z, MAIN), SIDE_W - Math.min(...SIDE.map((L) => dLine(x, z, L))));
const n2 = (x: number, z: number) => Math.sin(x * 0.21 + Math.sin(z * 0.13) * 2) * Math.cos(z * 0.17 - x * 0.05) * 0.5 + Math.sin(x * 0.7 + z * 0.9) * 0.12;
/** the ground: mud banks ≈ +0.5, channel beds −2.6 (sloping banks), open sea floor past the mouth */
export const groundH = (x: number, z: number) => {
  const c = inChannel(x, z), bank = 0.5 + 0.22 * n2(x, z), bed = -2.6, k = sm((c + 1.6) / 2.6);
  let h = bank + (bed - bank) * k;
  const sea = sm((z - MOUTH_Z) / 14); h = h + (-7 - h) * sea;
  return h;
};

// ---------------------------------------------------------------- THE STORY CLOCK
/** day 0 → night 1 */
export const nightAt = curve([
  [0, 0.06], [wordOf(2, "but"), 0.1], [wordOf(2, "midnight"), 1], [wordOf(3, "higher") - 10, 1], [wordOf(3, "mosquitoes"), 0.12],
  [wordOf(11, "out") + 8, 0.12], [wordOf(12, "night"), 1], [wordOf(15, "turns"), 0.9], [wordOf(15, "carry"), 0.55], [wordOf(16, "dawn") + 6, 0.45], [wordOf(19, "sunrise"), 0.18], [TOTAL, 0.12],
]);
/** the still-water level (m): low tide −1.5 shows the channels only; the high tides drown the mud and climb the tree */
export const tideAt = curve([
  [0, -0.9], [wordOf(1, "tide"), -0.8], [wordOf(1, "meters") + 14, 1.2], [wordOf(2, "platform"), 1.4], [wordOf(2, "feet"), 2.55], [wordOf(3, "higher") + 8, 2.4],
  [wordOf(4, "light"), 0.6], [wordOf(6, "lash"), 0.05], [wordOf(11, "out"), 0.0], [wordOf(12, "night"), 4.2], [wordOf(12, "lunges") - 4, 4.65],
  [wordOf(15, "turns"), 4.75], [wordOf(15, "carry"), 1.6], [wordOf(16, "stop"), 0.6], [wordOf(18, "mud"), -1.35], [TOTAL, -1.6],
]);
/** the ebb current (m/s toward the sea) once the tide turns: it drives the water's drift and the raft */
export const ebbAt = curve([[0, 0], [wordOf(15, "turns") - 4, 0], [wordOf(15, "bathtub"), 1], [TOTAL, 1]]);

/** the raft: built at the roots (sentence 6), pushed off and bumped back (6-7), caged (9), carried out on the ebb (16-19) */
export const MOOR: V3 = [5.6, 0, 3.0];
export const raftBuilt = (F: number) => sm((F - wordOf(6, "lash")) / 34);
export const cageBuilt = (F: number) => sm((F - wordOf(9, "cage") + 4) / 40);
/** the ride's route: from the moorings down the main channel (it starts at the tree and runs to the sea) */
const ROUTE: XZ[] = [[MOOR[0], MOOR[2]], [8, 14], [2, 34], [-11, 52], [-8, 70], [3, 86], [5, 104], [4, 128], [2, 160]];
const ROUTE_L: number[] = [0];
for (let i = 1; i < ROUTE.length; i++) ROUTE_L.push(ROUTE_L[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]));
const routeAt = (s: number): [number, number, number] => { // x, z, heading (yaw of +z travel)
  let i = 1; while (i < ROUTE.length - 1 && ROUTE_L[i] < s) i++;
  const a = ROUTE[i - 1], b = ROUTE[i], k = Math.min(1, Math.max(0, (s - ROUTE_L[i - 1]) / (ROUTE_L[i] - ROUTE_L[i - 1])));
  // heading eased between segments (no snap at the corners)
  const h0 = Math.atan2(b[0] - a[0], b[1] - a[1]), nb = ROUTE[Math.min(ROUTE.length - 1, i + 1)], h1 = i + 1 < ROUTE.length ? Math.atan2(nb[0] - b[0], nb[1] - b[1]) : h0;
  let dh = h1 - h0; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI;
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, h0 + dh * sm((k - 0.6) / 0.4) * 0.5];
};
const RIDE0 = wordOf(16, "stop"), RIDE1 = TOTAL;
/** distance travelled down the route (m): the ebb starts it slowly and speeds it up ("faster and faster") */
export const rideS = (F: number) => { const t = Math.max(0, F - RIDE0) / 30, T = (RIDE1 - RIDE0) / 30, L = ROUTE_L[ROUTE_L.length - 2] + 6; return L * Math.pow(Math.min(1, t / T), 1.7); };
/** the raft's pose: x, y (floating on the tide), z, yaw, tilt (the bump) */
export const raftAt = (F: number) => {
  const lvl = tideAt(F), bob = 0.04 * Math.sin(F * 0.11), push = wordOf(6, "push"), bump = wordOf(7, "bumps"), back = wordOf(7, "back");
  let x = MOOR[0], z = MOOR[2], yaw = 0.2, tilt = 0;
  if (F < RIDE0) { // out a few metres on the push, then back to the roots after the bump
    const out = sm((F - push) / 40) * (1 - sm((F - bump - 10) / Math.max(12, back - bump + 10)));
    x += 2.2 * out; z += 5.5 * out; yaw += 0.25 * out;
    tilt = 0.32 * Math.exp(-Math.pow((F - bump - 3) / 6, 2)) * Math.sin((F - bump) * 0.5 + 1.2);
  } else { const [rx, rz, h] = routeAt(rideS(F)); x = rx; z = rz; yaw = h; }
  return { p: [x, lvl + 0.12 + bob, z] as V3, yaw, tilt };
};
/** the crocodile: where its snout tip is and how much of it is out of the water; rear 0..1 = the lunge */
export type CrocPose = { p: V3; yaw: number; rear: number; jaw: number; sink: number; onMud: boolean };
export const crocAt = (F: number): CrocPose => {
  const lvl = tideAt(F), sw = 0.08 * Math.sin(F * 0.05);
  // the hook: two eyes in the channel behind the hero
  if (F < SENT[2]) return { p: [9.2, lvl, 6.4 + sw], yaw: -2.3, rear: 0, jaw: 0, sink: 0.62, onMud: false };
  // gone under through the night; waiting under the tree from sentence 5 on (sinks a little, eyes out)
  if (F < wordOf(6, "push")) { const up = sm((F - wordOf(5, "crocodile") + 20) / 24); return { p: [7.2, lvl, 1.2 + sw], yaw: -1.4, rear: 0, jaw: 0, sink: 1.4 - 0.58 * up, onMud: false }; }
  // under the raft: it rises and bumps, then slides off
  if (F < wordOf(9, "cage")) { const r = raftAt(F).p, b = wordOf(7, "bumps"), up = sm((F - b + 14) / 14) * (1 - sm((F - b - 18) / 24));
    return { p: [r[0] + 1.6, lvl, r[2] + 0.6], yaw: -2.0, rear: 0, jaw: 0.3 * up, sink: 1.6 - 0.9 * up, onMud: false }; }
  // the night: it comes up under platform 2 and lunges; the slab hits its snout and it sinks away
  if (F < wordOf(15, "drains")) { const L = wordOf(12, "lunges"), S = wordOf(13, "sinks"), up = sm((F - L + 26) / 22), rear = sm((F - L + 4) / 8) * (1 - sm((F - S + 4) / 16)), gone = sm((F - S) / 26);
    return { p: [2.0, lvl, 2.7], yaw: -2.0, rear, jaw: rear * (0.6 + 0.4 * Math.sin(F * 0.3)), sink: 1.5 - 0.68 * up + 1.4 * gone, onMud: false }; }
  // the ebb: left lying on the mud bank as the water drains (sentence 18)
  return { p: [MUD_CROC[0], groundH(MUD_CROC[0], MUD_CROC[2]), MUD_CROC[2]], yaw: MUD_CROC[1], rear: 0, jaw: 0.15 + 0.15 * Math.sin(F * 0.04), sink: 0, onMud: true };
};
/** where the croc lies on the mud (x, yaw, z): on the bank beside the route where the raft passes on "crocodile" (sentence 18) */
const MUD_CROC: V3 = (() => { const f = wordOf(18, "crocodile") - 12, [x, z, h] = routeAt(rideS(f)), px = Math.cos(h), pz = -Math.sin(h);
  for (let d = 4; d < 14; d += 0.5) for (const sg of [1, -1]) { const cx = x + px * d * sg, cz = z + pz * d * sg; if (inChannel(cx, cz) < -0.8) return [cx, h + Math.PI * 0.6, cz] as V3; }
  return [x + 6, h, z] as V3; })();
/** the fire on the slab (0..1), the smoke, the mosquito cloud (0 gone .. 1 thick), the bird's laugh */
export const fireAt = (F: number) => sm((F - wordOf(4, "fire") + 4) / 14) * (1 - sm((F - wordOf(13, "burning") - 10) / 10));
export const mosqAt = (F: number) => sm((F - wordOf(3, "mosquitoes") + 30) / 30) * (1 - sm((F - wordOf(4, "smoke")) / 30));
export const LAUGH = () => [wordOf(8, "laughs") - 2, wordOf(8, "laughs") + 40] as [number, number];
/** the kookaburra sits on a dead snag in the open, clear of the big tree's branches */
export const BIRD: V3 = [-4.4, 5.4, 4.4];
/** the slab's path when it is shoved: from the platform onto the snout, then into the water */
export const slabAt = (F: number): V3 => { const s = wordOf(13, "shove"), k = sm((F - s) / 10), fall = sm((F - s - 10) / 20);
  const c = crocAt(F).p; return [SLAB[0] + (c[0] - 0.4 - SLAB[0]) * k, SLAB[1] + 0.2 * Math.sin(k * Math.PI) - 4 * fall, SLAB[2] + (c[2] - 0.4 - SLAB[2]) * k]; };

// ---------------------------------------------------------------- THE HERO'S MARKS (feet) and face points
export const BANK: V3 = [3.8, groundH(3.8, 3.6), 3.6];
export const ON_P1: V3 = [P1.c[0] + 0.3, P1.c[1], P1.c[2] + 0.3];
export const ON_P2: V3 = [P2.c[0] + 0.55, P2.c[1], P2.c[2] + 0.55];
const FACE = 1.22;
const face = (p: V3, dx = 0, dz = 0): V3 => [p[0] + dx, p[1] + FACE, p[2] + dz];
export const heroOnRaft = (F: number): V3 => { const r = raftAt(F).p; return [r[0], r[1] + 0.32, r[2]]; };

// ---------------------------------------------------------------- THE CAMERA (one continuous take)
const A = (f: number, pos: V3, target: V3, fov = 52) => shot.at(f, pos, target, fov);
const W = wordOf;
const lvlAt = (F: number) => tideAt(F);
export const CAM_KEYS: CamKey[] = tidy([
  // 0 hook: the hero's face on the bank, then the whole tree in its swamp on "swamp", the croc's eyes behind on "crocodiles"
  // (the camera stands on the far side of the hero from the croc, so its eyes sit in the water behind him: stakes in frame)
  A(0, [1.66, 1.72, 2.52], face(BANK), 46),
  A(W(0, "stranded"), [1.5, 1.8, 2.4], face(BANK), 47),
  A(W(0, "swamp"), [0.4, 2.4, 2.0], face(BANK), 52),
  A(W(0, "crocodiles"), [-2.2, 4.0, 3.6], [7.2, 0.6, 5.4], 54),
  A(W(0, "worst"), [0.8, 2.3, 5.0], face(BANK), 50),
  // 1 the tide comes in and climbs the trunk (tide marks) on "seven meters"
  A(W(1, "tide"), [9, 0.6, 7.5], [3.5, -0.2, 2.5], 54),
  A(W(1, "seven"), [7.5, 1.5, 6.5], [0.3, 3.4, 0.2], 54),
  A(W(1, "meters"), [6.8, 3.0, 6.2], [0.2, 5.5, 0.1], 54),
  // 2 the platform in the roots; by midnight the water at his feet
  shot.medium(W(2, "platform"), ON_P1, { yaw: 0.7, dist: 4.6, h: 1.4 }),
  A(W(2, "midnight"), [6.4, 2.8, 6.2], [P1.c[0], P1.c[1] + 0.4, P1.c[2]], 50),
  A(W(2, "feet"), [5.8, 3.5, 5.6], [ON_P1[0], ON_P1[1] + 0.6, ON_P1[2]], 52),
  // 3 higher: crane up into the branches; the mosquito cloud round his face
  A(W(3, "higher"), [6.5, 6.6, 7.0], [P2.c[0], P2.c[1] + 0.6, P2.c[2]], 54),
  shot.closeUp(W(3, "mosquitoes"), face(ON_P2), { yaw: 0.7, dist: 2.8 }),
  // 4 the fire on the wet clay; the smoke clears them
  A(W(4, "fire"), [0.9, 6.7, 5.2], [0.85, 5.65, 1.6], 52),   // two-shot: the hero kneeling and the slab
  A(W(4, "smoke"), [3.6, 6.4, 5.2], [SLAB[0] + 0.3, SLAB[1] + 1.4, SLAB[2]], 54),
  // 5 the crocodile below: tilt down from the platform to the water
  A(W(5, "crocodile"), [3.4, 7.2, 3.6], [7.2, lvlAt(W(5, "crocodile")), 1.2], 52),
  A(W(5, "waits"), [11.5, 1.2, 6.5], [4, 2.4, 0.8], 54),
  // 6 the raft is lashed and pushed off; 7 the bump and the scramble back
  shot.medium(W(6, "lash"), [MOOR[0], 0.4, MOOR[2]], { yaw: 1.0, dist: 4.8, h: 1.2 }),
  ...follow(W(6, "push"), W(7, "bumps") - 6, (f) => { const r = raftAt(f).p; return [r[0], r[1] + 0.8, r[2]]; }, [4.6, 1.6, 3.8], 52, 18),
  A(W(7, "bumps"), [12.5, 0.7, 11], [7.2, 0.4, 7.8], 50),
  A(W(7, "back"), [9.5, 2.2, 7.8], [3.6, 1.8, 2.4], 52),
  // 8 the kookaburra laughs, high on a branch
  A(W(8, "kookaburra"), [-2.6, 5.9, 8.6], [BIRD[0], BIRD[1] + 0.2, BIRD[2]], 46),
  A(W(8, "laughs"), [-3.0, 5.85, 7.6], [BIRD[0], BIRD[1] + 0.25, BIRD[2]], 44),
  // 9 the cage of sharp poles on the raft; too heavy to paddle
  A(W(9, "cage"), [10.4, 2.4, 7.6], [MOOR[0], 0.9, MOOR[2]], 52),
  A(W(9, "heavy"), [8.4, 1.6, 6.0], [MOOR[0], 1.1, MOOR[2]], 48),
  // 10 the maze from above: looking inland (the sea stays behind the camera); 11 his face, lost
  A(W(10, "maze"), [16, 46, 40], [0, 0, -40], 54),
  shot.medium(W(11, "How"), face(ON_P2), { yaw: 0.55, dist: 4.2, h: 0.3 }),
  shot.closeUp(W(11, "out"), face(ON_P2), { yaw: 0.55, dist: 2.7 }),
  // 12 the night, the highest tide; the croc lunges at the platform
  A(W(12, "rises"), [12, 5.5, 13], [1, 5, 0.5], 56),
  A(W(12, "crocodile"), [7.5, 5.2, 7.5], [3.1, 4.7, 2.6], 52),
  A(W(12, "lunges"), [-0.6, 6.0, 7.6], [1.6, 5.2, 2.2], 50),   // from the croc's side: its whole body rearing up the platform edge
  // 13 the burning slab on its snout; it sinks away
  A(W(13, "shove"), [-0.6, 6.4, 6.9], [1.6, 5.4, 2.3], 48),   // the croc's side again: its snout, the slab, the hero
  A(W(13, "sinks"), [6.2, 7.0, 6.8], [3.0, 4.6, 2.6], 52),
  // 14 Well: pull back over the drowned swamp at night
  A(W(14, "Well"), [20, 12, 22], [0, 4, 0], 56),
  // 15 the reveal: high over the swamp, looking down the channels to the sea, the water running out
  A(W(15, "drains"), [-10, 34, -22], [3, 0, 105], 54),
  A(W(15, "bathtub"), [-4, 40, 12], [4, 0, 118], 54),
  A(W(15, "raft"), [16, 14, 18], [MOOR[0], 0, MOOR[2]], 54),
  // 16 dawn: he climbs into the cage and stops paddling
  shot.medium(W(16, "dawn"), heroOnRaft(W(16, "dawn")), { yaw: 0.9, dist: 5, h: 1.4 }),
  ((f: number) => { const r = heroOnRaft(f); return A(f, [r[0] + 1.8, r[1] + 3.2, r[2] + 2.4], [r[0], r[1] + 1.0, r[2]], 50); })(W(16, "stop")),   // over the cage rails
  // 17 the ride: follow the raft down the channel, faster and faster
  ...follow(W(17, "tide"), W(18, "Behind") - 4, (f) => { const r = raftAt(f).p; return [r[0], r[1] + 0.9, r[2]]; }, [-3.5, 2.4, -6], 54, 15),
  // 18 behind him, the crocodile on the mud
  ((f: number) => { const c = crocAt(f).p, r = raftAt(f).p, dx = r[0] - c[0], dz = r[2] - c[2], l = Math.hypot(dx, dz) || 1;
    return A(f, [c[0] + (dx / l) * 5.5, c[1] + 2.6, c[2] + (dz / l) * 5.5], [c[0], c[1] + 0.3, c[2]], 48); })(W(18, "crocodile")),
  // 19 out to sea at sunrise; the last word on the widest view
  ((f: number) => { const r = raftAt(f).p; return A(f, [r[0] - 10, 9, r[2] + 16], [r[0], 0, r[2]], 54); })(W(19, "sea")),
  // the last key lands with the last word on the widest view; the frames after it hold that view
  ((f: number) => { const r = raftAt(f).p; return A(f, [r[0] - 30, 48, r[2] + 70], [r[0] - 6, 0, r[2] - 25], 52); })(Math.min(FRAMES - 1, W(19, "side") + 6)),
]);
/** fast flights the checker allows (filled in after the checks) */
export const SWEEPS: { f0: number; f1: number }[] = [
  { f0: W(12, "crocodile") - 2, f1: W(12, "lunges") + 2 },   // the whip to the croc's side as it lunges
  { f0: W(16, "stop") - 2, f1: W(17, "tide") + 6 },           // swinging round behind the raft as the ride starts
  { f0: W(18, "Behind") - 8, f1: W(18, "crocodile") + 2 },     // "Behind you": the look back at the croc on the mud
];
const camBase = filmCamera(CAM_KEYS, FPS);
/** the night attack (attack.ts) registers its own camera for its window (hard cuts + shake); everything else is the one take.
 *  (attack.ts imports this file, so it plugs itself in here instead of being imported: no import cycle) */
export const CAM_HOOK: CamHook = { cam: null, win: () => false };
export const camAt = hookedCamera(camBase, CAM_HOOK);

// ---------------------------------------------------------------- THE STORY (references/storytelling.md)
export const STORY: Beat[] = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "stranded", note: "stranded in a mangrove swamp: the worst part is not the crocodiles" },
  { kind: "stakes", s: 1, word: "seven", note: "the tide rises seven meters, twice a day" },
  { kind: "attempt", s: 2, word: "platform", note: "a platform in the roots" },
  { kind: "rehook", s: 3, word: "mosquitoes", note: "higher up: the mosquito clouds" },
  { kind: "rehook", s: 5, word: "crocodile", note: "the crocodile has found you" },
  { kind: "attempt", s: 6, word: "push", note: "the raft pushes off" },
  { kind: "headfake", s: 7, word: "bumps", note: "the escape fails: bumped from below" },
  { kind: "mock", s: 8, word: "laughs", note: "the kookaburra laughs" },
  { kind: "rehook", s: 9, word: "heavy", note: "the cage makes the raft too heavy" },
  { kind: "rehook", s: 10, word: "maze", note: "every channel looks the same" },
  { kind: "question", s: 11, word: "out", note: "how do you ever get out?" },
  { kind: "rehook", s: 12, word: "lunges", note: "the highest tide; the croc lunges" },
  { kind: "reveal", s: 14, word: "Well", note: "all that water has to go somewhere" },
  { kind: "mechanism", s: 15, word: "drains", note: "every channel drains to the sea on the ebb" },
  { kind: "payoff", s: 19, word: "side", note: "carried out to sea: the tide is on your side" },
]);
/** the answer: the way to the sea (the mouth) is not framed before "drains" */
export const SECRETS: Secret[] = [{ name: "the sea mouth", at: [4, 0, MOUTH_Z + 6], radius: 14, from: wordOf(15, "Every") }];
/** the water does not run toward the sea before the tide turns */
export const WITHHELD: Withheld[] = [{ name: "ebb current", shown: (F) => ebbAt(F) > 0.02, from: wordOf(15, "turns") - 6 }];
