// rickenbacker · LAYOUT: the clock (timing.ts), the places on one world map, and the camera keys (one key per thing the narration
// names, on that word). Everything else in the short reads these numbers. 16:9 long-form (SET.md).
import { WORDS, SENT, TOTAL } from "./timing";
import { shot, tidy, filmCamera, clock, follow } from "../../kit/film/direct";
import type { CamKey } from "../../kit/camera_path";
import { WAVES } from "../../kit/sea";
import type { Beat, Secret, Withheld } from "../../kit/film/story";
export { WORDS, SENT };

/** D_SCALE 0.6: the toon characters (≈ 2.4 heads) stand ≈ 1.45 m tall */
export const FPS = 30, FRAMES = TOTAL, WIDTH = 1920, HEIGHT = 1080, D_SCALE = 0.6;
export type V3 = [number, number, number];
/** the places (metres, world; y = 0 is the calm sea). Set A, the rafts, is far out in open water: no land within view */
export const PLACES = { rafts: [0, 0, 0], field: [40, 2, -900] } as const;
/** SET B, Hickam Field (SET.md): a land block north of the rafts (its shore faces the open sea at z = -700). The runway runs
 *  north → south (toward the sea), so the bomber takes off over the water the camera then flies across */
export const FIELD_H = 2;
export const FIELD_LAND = { x: [-260, 320] as [number, number], z: [-1320, -700] as [number, number] };
export const RUNWAY = { x: 40, z0: -1180, z1: -740, w: 46 };
/** the apron east of the runway: two hangars, a control tower; the second bomber is parked here, nose to the runway */
export const APRON = { x0: 75, x1: 200, z0: -1060, z1: -900 };
export const HANGARS: { x: number; z: number; w: number; d: number; h: number; label?: string }[] = [
  { x: 150, z: -1085, w: 56, d: 44, h: 15, label: "HICKAM FIELD" }, { x: 215, z: -1085, w: 50, d: 40, h: 14 } ];
export const TOWER_AT = { x: 100, z: -1090, h: 16 };
/** the two bombers at rest: the first at the north end of the runway (it breaks down on its take-off run), the spare on the apron */
export const B17A = { x: 40, z: -1150, yaw: 0 };
/** the spare: on a pad just west of the runway head, nose east (+x) toward the runway */
export const B17B = { x: -30, z: -1040, yaw: Math.PI / 2 };
export type Place = keyof typeof PLACES;
export const { wordOf, wordF } = clock(WORDS);

/** the three rafts (SET.md A): centre (x, z) relative to PLACES.rafts, half length / half width of the tube's centre line,
 *  tube radius, heading (rad). Two five-man rafts and one two-man raft, tied in a loose line */
export type RaftSpec = { id: string; x: number; z: number; a: number; b: number; r: number; yaw: number };
export const RAFTS: RaftSpec[] = [
  { id: "eddie", x: 0, z: 0, a: 1.18, b: 0.62, r: 0.2, yaw: 0.12 },
  { id: "cherry", x: -3.3, z: 0.9, a: 1.18, b: 0.62, r: 0.2, yaw: -0.25 },
  { id: "small", x: 2.9, z: -0.7, a: 0.86, b: 0.48, r: 0.17, yaw: 0.4 },
];
/** the wave height the kit's sea paints (kit/sea.ts VERT, no drift): rafts and characters ride the SAME surface */
export const seaH = (x: number, z: number, t: number) => {
  let h = 0; for (const o of WAVES) { const k = (2 * Math.PI) / o.len; h += o.amp * Math.sin(k * (Math.cos(o.ang) * x + Math.sin(o.ang) * z) - Math.sqrt(9.8 * k) * t + (o.phase ?? 0)); }
  return h;
};
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ramp = (F: number, a: number, b: number) => clamp01((F - a) / (b - a));
const ease = (k: number) => k * k * (3 - 2 * k);

// ===== THE STORY CLOCK: every event of set A on its word (production sheet PRODUCTION.md) =====
export const EV = {
  aboard: SENT[24], seated: wordOf(24, "rafts") + 40,
  sink: wordOf(28, "slides"), tie: wordOf(36, "rope"),
  night1: [SENT[41], SENT[45] - 10] as [number, number],
  shark: [SENT[42] - 20, SENT[45]] as [number, number], bump1: wordOf(43, "Again"), bump2: wordOf(44, "again"),
  plane: [SENT[45], SENT[53]] as [number, number], flare1: wordOf(48, "flare"), flare2: wordOf(49, "another"), flares: [wordOf(50, "Eighteen"), SENT[51] - 6] as [number, number],
  mean: wordOf(54, "mean"), yell: wordOf(57, "yells"), red: wordOf(57, "red"), works: wordOf(60, "works"),
  orangeGone: wordOf(63, "gone"), bible: wordOf(64, "Bible"), pray: wordOf(64, "pray"),
  gullIn: SENT[65] - 40, gullLand: wordOf(65, "lands"), grab: wordOf(70, "grabs"), eat: SENT[71],
  hook: wordOf(73, "hook"), fish1: wordOf(77, "fish"), fish2: wordOf(78, "Two"),
  storm: [SENT[79], SENT[85]] as [number, number], rain: wordOf(79, "opens"), drink: wordOf(80, "mouths"),
  flip: wordOf(83, "flips"), claw: wordOf(84, "claw"), kit: wordOf(84, "kit"), righted: SENT[85] - 4,
  weak: SENT[86], dies: wordOf(87, "dies"), lower: wordOf(88, "lower"),
  days: [SENT[90], SENT[92]] as [number, number], swap: SENT[93] + 40,
  loose: wordOf(100, "loose"), drift2: SENT[105] + 20, weakR: SENT[106],
};
/** set B events (lines 12-23) */
export const EVB = {
  msg: wordOf(13, "message"), climbs: wordOf(14, "climbs"), octantUp: SENT[15] + 10, octant: wordOf(16, "octant"),
  rollA: wordOf(16, "octant") + 30, breaks: wordOf(17, "breaks"), stopA: SENT[18] + 10, switch: wordOf(18, "switch"),
  jolt: wordOf(19, "jolt"), boardB: SENT[20] - 30, taxiB: SENT[20] - 10, rollB: SENT[20] + 30,
  blue: wordOf(21, "blue"), fuel: wordOf(22, "needles"), going: wordOf(22, "going"), slams: wordOf(23, "slams"), sinkFrom: wordOf(23, "sink"),
};
/** where people stand on the field (metres, world): the nose hatch of each bomber, the hand-over spot by the first bomber's nose */
export const HATCH_A: V3 = [40.2, FIELD_H, B17A.z + 19.2], HATCH_B: V3 = [B17B.x + 19.2, FIELD_H, B17B.z];
export const FIELD_SPOTS: Record<string, V3> = {
  officer: [46.5, FIELD_H, -1121.5], eddie: [49.2, FIELD_H, -1122.6], deangelis: [42.6, FIELD_H, -1127.8],
  adamson: [53.0, FIELD_H, -1126.0], cherry: [54.6, FIELD_H, -1124.2], whittaker: [56.2, FIELD_H, -1126.4], reynolds: [57.8, FIELD_H, -1124.6], bartek: [59.4, FIELD_H, -1126.8], kacz: [61.0, FIELD_H, -1125.0] };
// ===== SET D, the memories (lines 1-11): a second island west of Hickam: a brick race oval, a WWI grass strip, a pine forest
//       with the 1941 airliner wreck, a hospital room. Times on the words; all paths are pure functions of F.
export const MEM_H = 2;
export const MEM_LAND = { x: [-1000, -300] as [number, number], z: [-1320, -760] as [number, number] };
export const TRACK = { x: -720, z: -1160, rx: 110, rz: 55, w: 14 };
export const STRIP = { x0: -560, x1: -400, z: -1205, w: 30 };
export const FIGHT = { x: -640, z: -1060, y: 115, r: 75 };
export const CRASH = { x: -760, z: -880, yaw: 0.7 };
export const HOSP = { x: -420, z: -860, w: 6.4, d: 5.2, h: 3.2 };   // the room (open on its +z side)
export const EVD = {
  intro: wordOf(1, "Eddie"), driver: wordOf(2, "driver"), fast: wordOf(3, "Fast"), indy: wordOf(3, "Indianapolis"), swapped: wordOf(4, "swapped"), planes: wordOf(4, "planes"),
  down: wordOf(5, "down"), enemy: wordOf(5, "aircraft"), american: wordOf(5, "American"), medal: wordOf(5, "Medal"), aces: wordOf(6, "Aces"), dying: wordOf(7, "dying"),
  airliner: wordOf(8, "airliner"), crashed: wordOf(8, "crashed"), forest: wordOf(8, "forest"), atlanta: wordOf(8, "Atlanta"),
  radio: wordOf(9, "radio"), dying2: wordOf(9, "dying"), threw: wordOf(10, "threw"), hit: wordOf(10, "radio"), well: wordOf(11, "well"),
};
/** the race cars on the oval (0 = Eddie's red number 8, leading): angle grows with time, a car every 0.5 rad behind */
export const carAt = (i: number, F: number) => { const a = -0.9 + (F - 250) * 0.0105 - i * 0.42, x = TRACK.x + Math.cos(a) * (TRACK.rx + (i - 1) * 3), z = TRACK.z + Math.sin(a) * (TRACK.rz + (i - 1) * 3);
  const a2 = a + 0.01, nx = TRACK.x + Math.cos(a2) * (TRACK.rx + (i - 1) * 3), nz = TRACK.z + Math.sin(a2) * (TRACK.rz + (i - 1) * 3);
  return { pos: [x, MEM_H + 0.02, z] as V3, yaw: Math.atan2(nx - x, nz - z) }; };
/** Eddie's biplane: take-off run east along the strip, climb into the fight circle, the loop on "Aces", a low pass on "dying" */
export const spadAt = (F: number): { pos: V3; yaw: number; pitch: number; roll: number } => {
  const t0 = EVD.swapped - 20, lift = t0 + 40;
  if (F < lift) { const k = Math.max(0, F - t0), x = STRIP.x0 + 0.03 * k * k; return { pos: [x, MEM_H, STRIP.z], yaw: Math.PI / 2, pitch: 0, roll: 0 }; }
  // climb toward the fight circle and orbit it (counter-clockwise seen from above)
  const k = ramp(F, lift, EVD.down + 60), ang = (F - lift) * 0.028, cx = FIGHT.x + Math.cos(ang) * FIGHT.r, cz = FIGHT.z + Math.sin(ang) * FIGHT.r;
  const sx = STRIP.x0 + 0.03 * 1600 + (F - lift) * 2.4;
  let x = sx + (cx - sx) * ease(k), z = STRIP.z + (cz - STRIP.z) * ease(k), y = MEM_H + (FIGHT.y - MEM_H) * ease(ramp(F, lift, EVD.down + 70));
  const dir = Math.atan2(-Math.sin(ang), Math.cos(ang)) ; let yaw = mix(Math.PI / 2, dir, ease(k)), pitch = 0.2 * (1 - ramp(F, lift + 30, lift + 80)) * ramp(F, lift, lift + 10), roll = -0.45 * ease(k);
  // the loop on "Aces": a full turn about its own wing axis
  const lp = ramp(F, EVD.aces - 25, EVD.aces + 20); if (lp > 0 && lp < 1) { pitch += Math.PI * 2 * ease(lp); y += 14 * Math.sin(Math.PI * lp); }
  // the low pass on "dying": dive to 25 m over the field between the fight and the camera
  const dv = ramp(F, EVD.dying - 45, EVD.dying); y -= (FIGHT.y - 30) * ease(dv) * (1 - ramp(F, EVD.dying + 20, EVD.dying + 60));
  return { pos: [x, y, z], yaw, pitch, roll };
};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** the three enemy biplanes: they circle the other way; one by one they are hit, smoke, and spin down into the far trees */
export const ENEMY_HIT = [EVD.down + 8, EVD.enemy + 6, EVD.american + 4];
export const enemyAt = (i: number, F: number): { pos: V3; yaw: number; pitch: number; roll: number; smoke: number } => {
  const ang = 2.4 + i * 2.1 - (F - 470) * 0.022, r = FIGHT.r * (0.75 + 0.15 * i), x = FIGHT.x + Math.cos(ang) * r, z = FIGHT.z + Math.sin(ang) * r;
  const hit = ENEMY_HIT[i], fall = ramp(F, hit, hit + 110);
  return { pos: [x + 40 * fall, FIGHT.y + 8 * i - (FIGHT.y + 6) * fall * fall, z + 30 * fall], yaw: Math.atan2(Math.sin(ang), -Math.cos(ang)), pitch: -1.1 * fall, roll: 0.4 + 9 * fall * fall, smoke: F >= hit ? 1 : 0 };
};
/** the hospital: bed along the west wall, the radio on a table by the east wall, the jug on the bedside table */
export const BED: V3 = [HOSP.x - 1.6, MEM_H, HOSP.z - 0.6], RADIO: V3 = [HOSP.x + 2.4, MEM_H + 0.95, HOSP.z - 1.5], JUG0: V3 = [HOSP.x - 0.55, MEM_H + 0.82, HOSP.z - 1.7];
// ===== SETS E-H (lines 93-96, 107-133): home, the island, the rescue, the hospital in Samoa, MacArthur =====
/** set E: Adelaide's front room, in a little house on Hickam's shore road (open on its +z side) */
export const HOME = { x: -120, z: -752, w: 6, d: 5, h: 3.1 };
/** set F: the atoll the second raft reaches: a sand island west of the rafts, a hut, palms */
export const ISLE = { x: -170, z: 70, r: 26 };
export const BEACH: V3 = [ISLE.x + 22, 0, ISLE.z - 10];
/** set G: the patrol boat waiting in the night east of the rafts; set H MacArthur in front of Hickam's first hangar */
export const PT: V3 = [255, 0, -22];
export const MAC_SPOT: V3 = [118, FIELD_H, -1072];
export const EVE = {
  paper: wordOf(93, "Rickenbacker"), weeks: wordOf(94, "weeks"), time: wordOf(94, "time"), adelaide: wordOf(95, "Adelaide"), up: wordOf(95, "up"), convinces: wordOf(96, "convinces"), week: wordOf(96, "week"),
  smudge: wordOf(107, "smudge"), island: wordOf(108, "island"), paddle: wordOf(109, "paddle"), sand: wordOf(110, "sand"), life: wordOf(110, "life"), villagers: wordOf(111, "Villagers"), missionary: wordOf(111, "missionary"),
  patrol: wordOf(112, "patrol"), spots: wordOf(112, "spots"), cherry: wordOf(113, "Cherry"), others: wordOf(114, "others"), lands: wordOf(115, "lands"), inside: wordOf(116, "inside"),
  strap: wordOf(117, "strap"), wings: wordOf(117, "wings"), drives: wordOf(117, "drives"), cling: wordOf(118, "cling"), boat: wordOf(118, "boat"),
  samoa: wordOf(119, "Samoa"), pounds: wordOf(120, "pounds"), alive: wordOf(121, "alive"), saved: wordOf(122, "saved"), army: wordOf(123, "Army"), luck: wordOf(124, "luck"),
  seagull: wordOf(125, "seagull"), stubborn: wordOf(125, "stubborn"), wife: wordOf(126, "wife"), searching: wordOf(126, "searching"), cranky: wordOf(127, "cranky"), die: wordOf(127, "die"),
  seven: wordOf(128, "seven"), home: wordOf(128, "home"), message: wordOf(129, "message"), plane: wordOf(130, "plane"), mac: wordOf(130, "MacArthur"), hand: wordOf(130, "hand"),
  never: wordOf(131, "never"), book: wordOf(132, "book"), seven2: wordOf(132, "Seven"), subscribe: wordOf(133, "Subscribe"),
};
/** the rescue floatplane (kit kingfisher, origin = tail on the waterline, nose +z after its yaw): glides in from the west,
 *  lands on "lands", stops beside Eddie's raft; after the wing straps it taxis east to the patrol boat */
export const KF_STOP: V3 = [-9, 0, -7];
export const rescueAt = (F: number) => {
  const t = F / 30, yaw = Math.PI / 2, land = EVE.lands, stop = land + 30, go = EVE.drives, arrive = EVE.boat + 4;
  let x: number, y: number;
  if (F < land) { const k = ramp(F, land - 120, land); x = KF_STOP[0] - 70 * (1 - k) - 18; y = 40 * (1 - k) * (1 - k) + 0.05; }
  else if (F < go) { const k = ease(ramp(F, land, stop)); x = KF_STOP[0] - 18 * (1 - k); y = 0; }
  else { const k = ease(ramp(F, go, arrive)); x = KF_STOP[0] + (PT[0] - 24 - KF_STOP[0]) * k; y = 0; }
  const z = KF_STOP[2] + (F >= go ? (PT[2] + 6 - KF_STOP[2]) * ease(ramp(F, go, arrive)) : 0);
  if (y < 0.2) y = seaH(x + 5, z, t) - 0.05;
  return { pos: [x, y, z] as V3, yaw, pitch: F < land ? 0.06 : 0.02 * Math.sin(t * 1.3), roll: 0.02 * Math.sin(t * 0.9), on: F >= land - 130 && F < EVE.samoa + 30 };
};
/** the patrol plane over Cherry's raft (112-114): a slow circle 30 m up */
export const patrolAt = (F: number) => { const c = raftAt(raftById("small"), F), a = (F - EVE.patrol) * 0.03, r = 38;
  return { pos: [c.pos[0] + Math.cos(a) * r, 30, c.pos[2] + Math.sin(a) * r] as V3, yaw: Math.atan2(-Math.sin(a), Math.cos(a)) + Math.PI, pitch: 0, roll: 0.35, on: F > EVE.patrol - 60 && F < EVE.lands - 140 }; };
export const FLARES = [EV.flare1, EV.flare2, ...Array.from({ length: 16 }, (_, i) => Math.round(EV.flares[0] + (i * (EV.flares[1] - EV.flares[0])) / 16))];
/** where the bomber went down (foam swirl + bubbles; the B-17 tail comes with set B's model) */
export const SINK: V3 = [12, 0, -14];

/** a raft's pose at frame F: slow drift and bump around its mark, height + pitch + roll from the sea under it, and the story's
 *  events (the shark bumps, the capsize, the two rafts that paddle off) */
export const raftAt = (r: RaftSpec, Fr: number) => {
  const t = Fr / 30, i = RAFTS.indexOf(r);
  let x = PLACES.rafts[0] + r.x + 0.12 * Math.sin(t * 0.21 + i * 2.1), z = PLACES.rafts[2] + r.z + 0.1 * Math.sin(t * 0.17 + i * 1.3);
  // the small raft (Cherry alone after the swap) paddles off south-east; the second big raft drifts off west
  if (r.id === "small") { const k = Math.max(0, Fr - EV.loose); x += 0.004 * k + 0.000012 * k * k; z += 0.006 * k + 0.00002 * k * k; }
  if (r.id === "cherry") { const k = Math.max(0, Fr - EV.drift2); x -= 0.005 * k + 0.00002 * k * k; z += 0.002 * k;
    // 107-110: Whittaker and De Angelis paddle it to the island's beach, it grounds on "sand"
    const s0 = SENT[107] - 10, s1 = wordOf(110, "sand"); if (Fr > s0) { const kk = ease(Math.max(0, Math.min(1, (Fr - s0) / (s1 - s0)))), bx = ISLE.x + 22, bz = ISLE.z - 10; x += (bx - x) * kk; z += (bz - z) * kk; } }
  const yaw = r.yaw + 0.05 * Math.sin(t * 0.13 + i), c = Math.cos(yaw), s = Math.sin(yaw);
  const hF = seaH(x + c * r.a, z - s * r.a, t), hB = seaH(x - c * r.a, z + s * r.a, t), hL = seaH(x - s * r.b, z - c * r.b, t), hR = seaH(x + s * r.b, z + c * r.b, t);
  // night: the waves throw the rafts harder; a shark bump jolts the middle raft
  const rough = 1 + 1.6 * (ramp(Fr, EV.night1[0], EV.night1[0] + 60) - ramp(Fr, EV.night1[1] - 60, EV.night1[1])) + 1.2 * (ramp(Fr, EV.storm[0], EV.storm[0] + 60) - ramp(Fr, EV.storm[1] - 60, EV.storm[1]));
  const bump = r.id === "eddie" ? [EV.bump1, EV.bump2].reduce((a, b) => a + (Fr >= b ? Math.exp(-(Fr - b) / 6) * Math.sin((Fr - b) * 0.9) : 0), 0) : 0;
  // the capsize: the pilot's raft rolls over on "flips", floats upside down, and is pulled right way up before line 85
  const flip = r.id === "cherry" ? Math.PI * (ease(ramp(Fr, EV.flip - 4, EV.flip + 10)) - ease(ramp(Fr, EV.claw + 20, EV.righted))) : 0;
  const grounded = r.id === "cherry" && Fr >= wordOf(110, "sand") ? 0.35 : -9;
  return { pos: [x, Math.max(grounded, (hF + hB + hL + hR) / 4 + 0.1 + 0.05 * bump), z] as V3, yaw, pitch: Math.atan2(hF - hB, 2 * r.a) * 0.8 * rough + 0.06 * bump, roll: Math.atan2(hL - hR, 2 * r.b) * 0.8 * rough + flip };
};
export const raftById = (id: string) => RAFTS.find((r) => r.id === id)!;

/** seats in a raft's own frame (x along it, z across, metres): backs against the tube, facing in. After the swap (lines 93-96,
 *  the camera is away) Cherry takes the small raft alone and De Angelis joins Whittaker and Reynolds */
export const SEATS: Record<string, [number, number][]> = {
  eddie: [[-0.62, 0.3], [0.45, -0.32], [0.82, 0.28]],
  cherry: [[-0.6, -0.3], [0.04, 0.32], [0.62, -0.28]],
  small: [[-0.34, 0.2], [0.36, -0.2]],
};
/** a seat → world point (metres) on the raft floor at frame F, and the turn that faces across the raft */
export const seatAt = (raft: string, s: [number, number], Fr: number) => {
  const r = raftById(raft), q = raftAt(r, Fr), c = Math.cos(q.yaw), sn = Math.sin(q.yaw), [x, z] = s;
  const wx = q.pos[0] + c * x + sn * z, wz = q.pos[2] - sn * x + c * z, wy = q.pos[1] + 0.09 + Math.sin(q.pitch) * x - Math.sin(q.roll) * z;
  const dir = -Math.sign(z) || 1;
  return { p: [wx, wy, wz] as V3, turn: Math.atan2(sn * dir, c * dir) };
};
/** where each man sits at frame F (raft id + seat index) */
export const seatOf = (id: string, Fr: number): [string, number] => {
  const sw = Fr >= EV.swap;
  switch (id) {
    case "eddie": return ["eddie", 0]; case "adamson": return ["eddie", 1]; case "bartek": return ["eddie", 2];
    case "cherry": return sw ? ["small", 0] : ["cherry", 0]; case "whittaker": return ["cherry", 1]; case "reynolds": return ["cherry", 2];
    case "deangelis": return sw ? ["cherry", 0] : ["small", 0]; default: return ["small", 1];
  }
};
/** a man's face (metres, world) and the turn he faces, at frame F */
export const FACE_H = 0.95;
export const faceOf = (id: string, Fr: number) => { const [r, i] = seatOf(id, Fr), s = seatAt(r, SEATS[r][i], Fr); return { p: [s.p[0], s.p[1] + FACE_H, s.p[2]] as V3, turn: s.turn }; };
export const raftMid = (id: string, Fr: number, y = 0.5): V3 => { const q = raftAt(raftById(id), Fr); return [q.pos[0], q.pos[1] + y, q.pos[2]]; };
/** a point in a raft's frame → world (props on the floor) */
export const inRaft = (id: string, x: number, y: number, z: number, Fr: number): V3 => {
  const q = raftAt(raftById(id), Fr), c = Math.cos(q.yaw), s = Math.sin(q.yaw); return [q.pos[0] + c * x + s * z, q.pos[1] + y, q.pos[2] - s * x + c * z];
};
/** the shark fin: circles the rafts, closes in for the bumps */
export const finAt = (Fr: number): V3 => { const k = (Fr - EV.shark[0]) / 30, rr = 6 - 2.5 * ramp(Fr, EV.bump1 - 40, EV.bump1); return [Math.cos(k * 0.5) * rr, 0, Math.sin(k * 0.5) * rr - 0.5]; };
/** the distant search plane: crosses the sky far to the north-west and never turns */
export const planeAt = (Fr: number): V3 => { const k = (Fr - EV.plane[0]) / (EV.plane[1] - EV.plane[0]); return [-700 + 1300 * k, 260, -650 + 120 * k]; };
/** a flare fired at frame f0: up for 2 s from Eddie's hand, then a slow burning fall */
export const flareAt = (f0: number, Fr: number): V3 | null => { const t = (Fr - f0) / 30; if (t < 0 || t > 7) return null; const up = Math.min(t, 2), h = 2 + 55 * up - 9 * up * up + (t > 2 ? -3 * (t - 2) : 0);
  return [0.4 * t, h, -6 * t]; };
/** the seagull: glides in from the sky in a spiral and lands on Eddie's head; grabbed on "grabs" */
export const gullAt = (Fr: number): V3 => { const h = faceOf("eddie", Fr).p, k = ramp(Fr, EV.gullIn - 200, EV.gullLand), a = (1 - k) * 9, rr = 30 * (1 - k);
  return [h[0] + Math.cos(a) * rr, h[1] + 0.42 + 40 * (1 - k) * (1 - k), h[2] + Math.sin(a) * rr]; };

/** a bomber's pose: origin = the tail end of the model on the ground (kit b17: nose 22.6 m ahead along its heading) */
export type PlanePose = { pos: V3; yaw: number; pitch: number; roll: number; gear: boolean; props: number; on: boolean };
/** the first bomber: rolls down the runway, a brake locks on "breaks", it ground-loops off the east edge and stops */
export const planeAAt = (F: number): PlanePose => {
  const t = Math.max(0, F - EVB.rollA), tb = EVB.breaks - EVB.rollA, roll = Math.min(t, tb), a = 60 / (tb * tb);
  let z = B17A.z + 0.5 * a * roll * roll, x = B17A.x, yaw = B17A.yaw;
  if (t > tb) { const k = ease(ramp(F, EVB.breaks, EVB.stopA)), v = a * tb; z += v * (EVB.stopA - EVB.breaks) * 0.45 * k; x -= 16 * k; yaw -= 1.35 * k; }
  const shake = F > EVB.breaks && F < EVB.stopA ? 0.02 * Math.sin(F * 2.1) : 0;
  return { pos: [x, FIELD_H, z], yaw, pitch: shake, roll: 0.05 * Math.sin(ramp(F, EVB.breaks, EVB.stopA) * Math.PI), gear: true, props: F > EVB.rollA - 40 && F < EVB.stopA + 20 ? 1 : 0, on: true };
};
/** the second bomber: a short taxi onto the runway, the take-off roll, the long flight south over the sea, the dead-stick
 *  descent after "needles", the ditching on "slams", a slide, then it floats and goes down nose first (the tail last, line 28) */
const B_PATH = (() => {
  const s0 = EVB.rollB, sEnd = EVB.slams + 30, n = sEnd - s0 + 1, v = new Float64Array(n);
  // speed profile (m/f) with cruise c: accelerate over 70 f, cruise, slow from "needles" to 2.2 at the impact, then slide to 0
  const prof = (f: number, c: number) => f < s0 + 70 ? c * ((f - s0) / 70) : f < EVB.fuel ? c : f < EVB.slams ? c + (2.2 - c) * ((f - EVB.fuel) / (EVB.slams - EVB.fuel)) : 2.2 * (1 - (f - EVB.slams) / 30);
  const dist = (c: number) => { let d = 0; for (let f = s0; f <= sEnd; f++) d += prof(f, c); return d; };
  const total = SINK[2] - 11 - B17B.z; let lo = 1, hi = 20; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (dist(m) < total) lo = m; else hi = m; }
  let d = 0; for (let f = s0; f <= sEnd; f++) { d += prof(f, lo); v[f - s0] = d; } return { s0, sEnd, z: (f: number) => v[Math.max(0, Math.min(n - 1, Math.round(f - s0)))], cruise: lo };
})();
export const PLANE_B_CRUISE = B_PATH.cruise;
const LIFT = EVB.rollB + 64, HIGH = 70;
export const planeBAt = (F: number): PlanePose => {
  const t = F / 30;
  // parked → taxi east onto the runway and turn south
  if (F < EVB.rollB) { const k = ease(ramp(F, EVB.taxiB, EVB.rollB - 4)), rx = RUNWAY.x, sx = B17B.x;
    return { pos: [sx + (rx - sx) * k, FIELD_H, B17B.z], yaw: B17B.yaw * (1 - k), pitch: 0, roll: 0, gear: true, props: F > EVB.boardB ? 1 : 0, on: true }; }
  const z = B17B.z + B_PATH.z(F), fly = ramp(F, LIFT, LIFT + 50), x = RUNWAY.x + (SINK[0] - RUNWAY.x) * ease(ramp(F, LIFT + 40, EVB.slams));
  let y = FIELD_H + HIGH * ease(fly) * (1 - ease(ramp(F, EVB.fuel, EVB.slams)));
  if (F >= EVB.slams) y = seaH(x, z, t) - 0.9 + 0.6 * Math.exp(-(F - EVB.slams) / 8) * Math.cos((F - EVB.slams) * 0.5);
  // sinking: nose first from "sink", the tail goes under on line 28's "slides", gone by "alone"
  const sk = ramp(F, EVB.sinkFrom, wordOf(28, "under")), gone = ramp(F, wordOf(28, "under"), wordOf(29, "alone"));
  y -= 2.5 * sk + 14 * gone;
  let pitch = 0.16 * (ramp(F, LIFT - 10, LIFT + 10) - ramp(F, LIFT + 40, LIFT + 70)) - 0.06 * (ramp(F, EVB.fuel, EVB.fuel + 20)) + 0.14 * ramp(F, EVB.slams - 30, EVB.slams - 4) * (1 - ramp(F, EVB.slams, EVB.slams + 6));
  pitch -= 0.55 * ease(sk) + 0.4 * gone;
  return { pos: [x, y, z], yaw: 0.06 * Math.sin(t * 0.2) * fly * (1 - ramp(F, EVB.fuel, EVB.slams)), pitch, roll: 0.05 * Math.sin(t * 0.3) * fly, gear: F < LIFT + 30, props: F < EVB.going ? 1 : 0, on: F < wordOf(29, "alone") + 10 };
};

const up = (p: readonly number[], dy: number, dx = 0, dz = 0): V3 => [p[0] + dx, p[1] + dy, p[2] + dz];
const add = (p: readonly number[], d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
const mid = (a: readonly number[], b: readonly number[], dy: number): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + dy, (a[2] + b[2]) / 2];
/** a bomber's nose hatch in the world (19.2 m from the tail along its heading) */
const hatchOf = (q: PlanePose): V3 => [q.pos[0] + Math.sin(q.yaw) * 19.2, q.pos[1], q.pos[2] + Math.cos(q.yaw) * 19.2];
/** a point in a flying plane's own frame (x right… y up, z forward from the tail origin), with its yaw only (level-ish shots) */
const inPlane = (q: { pos: number[]; yaw: number }, l: V3): V3 => { const c = Math.cos(q.yaw), s = Math.sin(q.yaw); return [q.pos[0] + c * l[0] + s * l[2], q.pos[1] + l[1], q.pos[2] - s * l[0] + c * l[2]]; };
/** a point on the rescue floatplane (its own frame) at frame f */
const onPlane = (f: number, l: V3): V3 => { const r = rescueAt(f), c = Math.cos(r.yaw), s = Math.sin(r.yaw); return [r.pos[0] + c * l[0] + s * l[2], r.pos[1] + l[1], r.pos[2] - s * l[0] + c * l[2]]; };
const R = (x: number, y: number, z: number): V3 => [PLACES.rafts[0] + x, PLACES.rafts[1] + y, PLACES.rafts[2] + z];
const E = (f: number) => faceOf("eddie", f), Fc = (id: string, f: number) => faceOf(id, f);
/** a close-up / medium aimed at a man's face from in front of him (his turn) */
const cu = (f: number, id: string, o: { yaw?: number; dist?: number; h?: number; fov?: number } = {}) => { const q = Fc(id, f); return shot.closeUp(f, q.p, { yaw: q.turn + (o.yaw ?? (id === "eddie" ? 0.55 : 0.3)), dist: o.dist ?? 2.2, h: o.h ?? 0.1, fov: o.fov }); };
const md = (f: number, id: string, o: { yaw?: number; dist?: number; h?: number } = {}) => { const q = Fc(id, f); return shot.medium(f, [q.p[0], q.p[1] - 0.35, q.p[2]], { yaw: q.turn + (o.yaw ?? 0.35), dist: o.dist ?? 3.4, h: o.h ?? 0.7 }); };
const wd = (f: number, o: { yaw?: number; dist?: number; h?: number; at?: V3 } = {}) => shot.wide(f, o.at ?? raftMid("eddie", f, 0.4), { yaw: o.yaw ?? 3.0, dist: o.dist ?? 9, h: o.h ?? 3 });
const air = (f: number, dist: number, h: number, yaw = 3.2, at?: V3) => shot.aerial(f, at ?? raftMid("eddie", f, 0), { yaw, dist, h });

/** ONE continuous camera. Set A (the rafts, lines 24-92 and 97-106) is directed; the other places' lines (1-23, 93-96, 107-)
 *  hold a slow high orbit until sets B-H exist (SET.md) */
export const CAM_KEYS: CamKey[] = tidy([
  // 0 hook: Eddie's face → pull back over the three rafts by "guess"
  cu(0, "eddie", { dist: 2.0 }), md(wordOf(0, "starve"), "eddie", { dist: 4 }), wd(wordOf(0, "eight"), { dist: 11, h: 4 }), air(wordOf(0, "guess"), 45, 22),
  // 1-23 (sets B-D, not built): a slow high orbit
  // 1 "This is Eddie Rickenbacker": his face on the raft (the flash-forward), then up and away to the memory island
  cu(EVD.intro, "eddie", { dist: 1.9 }), air(SENT[2] + 4, 60, 40, 3.0),
  // 2-3 the race: drop onto the brick oval, follow the red number 8, the grandstand on "Indianapolis"
  shot.aerial(EVD.driver, [TRACK.x, MEM_H, TRACK.z], { yaw: 0.6, dist: 190, h: 85 }),
  ...follow(EVD.driver + 18, EVD.indy - 8, (f) => up(carAt(0, f).pos, 0.9), [9, 2.6, 9], 52, 12),
  shot.wide(EVD.indy + 4, up(carAt(0, EVD.indy + 4).pos, 4, 0, -10), { yaw: 0.2, dist: 40, h: 7 }),
  // 4 he swaps cars for planes: rise over the oval to the strip as the biplane takes off
  shot.wide(EVD.swapped, up(spadAt(EVD.swapped + 10).pos, 2), { yaw: 2.6, dist: 26, h: 5 }),
  shot.wide(EVD.planes, up(spadAt(EVD.planes).pos, 2), { yaw: 2.2, dist: 30, h: 6 }),
  // 5-7 the dogfight: chase the biplane round the circle; the hits; his face with the medal; the loop; the low pass and the grin
  ...follow(EVD.planes + 20, EVD.down - 20, (f) => spadAt(f).pos as V3, [-26, 8, 22], 54, 16),
  // the hits: aim between his plane and the enemy he is shooting at, from outside the circle, so both are in frame
  ...[0, 1, 2].flatMap((i) => { const h = ENEMY_HIT[i]; return follow(h - 14, h + 26, (f) => { const a = spadAt(f).pos, e = enemyAt(i, f).pos; return [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2, (a[2] + e[2]) / 2] as V3; }, [0, 0, 0], 56, 20)
    .map((k) => { const a = spadAt(k.f).pos, e = enemyAt(i, k.f).pos, mx = (a[0] + e[0]) / 2, mz = (a[2] + e[2]) / 2, dx = mx - FIGHT.x, dz = mz - FIGHT.z, L = Math.hypot(dx, dz) || 1, span = Math.hypot(a[0] - e[0], a[2] - e[2]);
      return { ...k, pos: [mx + (dx / L) * (span * 0.55 + 12), k.target[1] + 1.5, mz + (dz / L) * (span * 0.55 + 12)] as V3 }; }); }),
  ...[0, 7, 14, 21, 28].map((d) => { const f = EVD.medal - 6 + d, q = spadAt(f); return shot.at(f, inPlane(q, [3.4, 2.1, 1.1]), inPlane(q, [0, 1.8, 3.1]), 46); }),
  shot.at(EVD.aces, add(spadAt(EVD.aces).pos, [-40, 10, 30]), spadAt(EVD.aces).pos as V3, 52),
  shot.at(EVD.dying, add(spadAt(EVD.dying).pos, [14, 3, 14]), add(spadAt(EVD.dying).pos, [0, 1.6, 3]), 50),
  // 8 the 1941 crash at night in the forest: dive down onto the burning wreck
  shot.aerial(EVD.airliner, [CRASH.x, MEM_H, CRASH.z], { yaw: 0.8, dist: 90, h: 45 }), shot.wide(EVD.crashed, [CRASH.x, MEM_H + 2, CRASH.z + 6], { yaw: 0.9, dist: 30, h: 8 }),
  shot.wide(EVD.forest, [CRASH.x, MEM_H + 2, CRASH.z + 8], { yaw: 1.3, dist: 22, h: 4 }), shot.wide(EVD.atlanta, [CRASH.x, MEM_H + 2.5, CRASH.z + 8], { yaw: 1.6, dist: 19, h: 3 }),
  // 9-11 the hospital room: the radio; his face; the throw; the smash; "Then he got well."
  shot.at(EVD.radio, [HOSP.x + 0.6, MEM_H + 1.5, HOSP.z + 2.6], [RADIO[0], RADIO[1] + 0.2, RADIO[2]], 52),
  shot.at(EVD.dying2, [HOSP.x - 0.4, MEM_H + 1.45, HOSP.z + 1.9], [BED[0] - 0.4, MEM_H + 1.55, BED[2]], 48),
  shot.at(EVD.threw, [HOSP.x + 0.2, MEM_H + 1.6, HOSP.z + 2.9], [HOSP.x + 0.4, MEM_H + 1.3, HOSP.z - 1.0], 58),
  shot.at(EVD.hit + 4, [HOSP.x + 1.2, MEM_H + 1.4, HOSP.z + 1.6], [RADIO[0], RADIO[1] + 0.2, RADIO[2]], 50),
  shot.at(EVD.well, [HOSP.x - 0.2, MEM_H + 1.5, HOSP.z + 2.2], [BED[0] - 0.4, MEM_H + 1.6, BED[2]], 50), shot.at(EVD.well + 16, [HOSP.x - 0.3, MEM_H + 1.55, HOSP.z + 2.5], [BED[0] - 0.4, MEM_H + 1.6, BED[2]], 50),
  // 12-14 set B, Hickam Field: the island from the sea; the hand-over by the first bomber's nose; everyone climbs in
  shot.aerial(wordOf(12, "October"), [70, FIELD_H, -1050], { yaw: 0.35, dist: 300, h: 130 }),
  shot.wide(wordOf(13, "fiftytwo"), mid(FIELD_SPOTS.eddie, FIELD_SPOTS.officer, 1.3), { yaw: 0.25, dist: 7, h: 1.2 }),
  shot.closeUp(wordOf(13, "message"), mid(FIELD_SPOTS.eddie, FIELD_SPOTS.officer, 1.05), { yaw: 0.2, dist: 2.2, h: 0.2, lookUp: 0 }),
  shot.closeUp(wordOf(13, "MacArthur"), up(FIELD_SPOTS.eddie, 1.25), { yaw: -0.5, dist: 2.4, h: 0.1 }),
  shot.wide(wordOf(14, "climbs"), up(HATCH_A, 1.2, 6, 4), { yaw: 0.75, dist: 13, h: 2.5 }),
  shot.wide(wordOf(14, "B17"), [B17A.x, FIELD_H + 3, B17A.z + 8], { yaw: 0.7, dist: 38, h: 6 }),
  shot.aerial(wordOf(14, "Island"), [40, FIELD_H, -900], { yaw: 0.15, dist: 160, h: 90 }),
  // 15-16 out here: no roads, no signs (high, looking south over the empty sea); the octant raised to the sun
  shot.at(wordOf(15, "roads"), [40, 120, -760], [60, 0, 400], 56), shot.wide(wordOf(15, "signs"), up(FIELD_SPOTS.deangelis, 1.2), { yaw: 2.5, dist: 22, h: 7 }),
  shot.closeUp(wordOf(16, "sun"), up(FIELD_SPOTS.deangelis, 1.35), { yaw: 2.6, dist: 2.6, h: -0.2 }),
  shot.closeUp(wordOf(16, "stars"), up(FIELD_SPOTS.deangelis, 1.4), { yaw: 2.4, dist: 2.2, h: -0.1 }),
  shot.closeUp(EVB.octant, up(FIELD_SPOTS.deangelis, 1.55, 0.2, -0.1), { yaw: 2.2, dist: 1.3, h: 0, lookUp: 0 }),
  // 17 the first bomber rolls, a brake locks, it ground-loops off the runway; 18 they switch planes
  ...follow(EVB.rollA + 4, EVB.breaks - 4, (f) => up(planeAAt(f).pos, 2.5, 0, 12), [32, 7, 20], 50, 15),
  shot.wide(EVB.breaks + 18, up(planeAAt(EVB.breaks + 18).pos, 2, 0, 12), { yaw: 1.0, dist: 38, h: 7 }),
  shot.at(EVB.switch + 6, add(HATCH_B, [-3, 2.4, -9]), up(hatchOf(planeAAt(EVB.stopA)), 1.2, 0, 3), 50),
  // 19 by the spare: De Angelis frowns at the knocked octant
  shot.closeUp(EVB.jolt, up([HATCH_B[0] + 0.4, FIELD_H, HATCH_B[2] - 3.2], 1.25), { yaw: Math.PI + 0.3, dist: 2.4, h: 0.1 }),
  shot.closeUp(wordOf(19, "true"), up([HATCH_B[0] + 0.4, FIELD_H, HATCH_B[2] - 3.2], 1.2), { yaw: Math.PI + 0.1, dist: 1.8, h: 0.3, lookUp: 0 }),
  // 20-22 the take-off and the long flight south over the sea; 22 the fuel runs out; 23 the ditching
  shot.wide(EVB.rollB - 10, up(planeBAt(EVB.rollB - 10).pos, 2, 0, 11), { yaw: 2.4, dist: 45, h: 6 }),
  ...follow(EVB.rollB + 20, EVB.blue - 10, (f) => up(planeBAt(f).pos, 1.5, 0, 11), [-38, 10, 30], 50, 20),
  shot.at(EVB.blue, add(planeBAt(EVB.blue).pos, [-8, 22, -30]), add(planeBAt(EVB.blue).pos, [0, -25, 260]), 54),
  shot.at(EVB.fuel, add(planeBAt(EVB.fuel).pos, [9, 3.5, 30]), add(planeBAt(EVB.fuel).pos, [0, 2.6, 19]), 46),
  shot.at(wordOf(22, "Cherry"), add(planeBAt(wordOf(22, "Cherry")).pos, [-7, 3, 30]), add(planeBAt(wordOf(22, "Cherry")).pos, [0, 3, 18]), 46),
  ...follow(EVB.going, EVB.slams - 8, (f) => up(planeBAt(f).pos, 1, 0, 11), [40, 8, 34], 52, 20),
  shot.wide(EVB.slams + 8, up(planeBAt(EVB.slams + 30).pos, 2, 0, 11), { yaw: 0.9, dist: 46, h: 9 }),
  shot.wide(EVB.sinkFrom, up(planeBAt(EVB.sinkFrom).pos, 1, 0, 11), { yaw: 1.4, dist: 40, h: 8 }),
  // 24 they scramble in → 27 the three things they have
  wd(wordOf(24, "rafts"), { dist: 10, h: 3.5 }), md(wordOf(25, "nothing"), "eddie", { dist: 3.8 }), cu(wordOf(26, "water"), "eddie"),
  shot.closeUp(wordOf(27, "oranges"), inRaft("eddie", 0.03, 0.15, 0, wordOf(27, "oranges")), { yaw: 3.6, dist: 1.0, h: 1.0, lookUp: 0 }),
  shot.closeUp(wordOf(27, "line"), inRaft("eddie", -0.1, 0.12, -0.28, wordOf(27, "line")), { yaw: 3.4, dist: 0.9, h: 1.0, lookUp: 0 }),
  shot.closeUp(wordOf(27, "gun"), inRaft("eddie", -0.5, 0.15, 0.18, wordOf(27, "gun")), { yaw: 3.8, dist: 0.9, h: 1.0, lookUp: 0 }),
  // 28 the tail slides under (the foam where the bomber sank, rafts in the foreground) → 29 alone
  shot.at(wordOf(28, "under"), R(-4.5, 2.2, 4.5), [SINK[0], 0.3, SINK[2]], 50), air(wordOf(29, "alone"), 60, 28, 2.6),
  // 30-32 four oranges, eight men, the biggest ocean
  cu(wordOf(30, "oranges"), "eddie", { dist: 1.9 }), wd(wordOf(31, "men"), { dist: 8, h: 2.5 }), air(wordOf(32, "Earth"), 140, 60, 3.0),
  // 33-35 how do you split them: the knife, eight slices
  cu(wordOf(33, "split"), "eddie"), md(wordOf(34, "knife"), "eddie", { dist: 2.6, h: 0.5 }), cu(wordOf(35, "slices"), "eddie", { dist: 1.7, h: -0.15 }), md(wordOf(35, "day"), "eddie", { yaw: 0.6, dist: 3.8 }),
  // 36 the rope tightens between the rafts → 37 the wait
  shot.medium(wordOf(36, "rope"), raftMid("cherry", wordOf(36, "rope"), 0.2).map((v, i) => (v + raftMid("eddie", wordOf(36, "rope"), 0.2)[i]) / 2) as V3, { yaw: 2.9, dist: 4, h: 1.2 }),
  wd(wordOf(36, "night"), { dist: 10, h: 3, yaw: 3.4 }), wd(wordOf(37, "wait"), { dist: 13, h: 5, yaw: 3.7 }),
  // 38-40 the sun: low over the water looking up past them at the sun, then a burnt face
  shot.at(wordOf(38, "starve"), R(1.2, 0.95, 5.2), R(0, 2.2, -2), 56), shot.at(wordOf(39, "cooks"), R(0.6, 0.85, 3.8), R(0, 3.5, -4), 58),
  cu(wordOf(40, "raw"), "reynolds", { yaw: 0.2 }), cu(wordOf(40, "sore"), "whittaker", { yaw: 0.3, dist: 1.9 }),
  // 41 night, the rafts throw → 42-44 sharks bump the rubber
  wd(wordOf(41, "night"), { dist: 9, h: 2.4, yaw: 2.7 }), md(wordOf(41, "sea"), "reynolds", { yaw: 0.6, dist: 4 }),
  shot.at(wordOf(42, "sharks"), R(5.5, 1.0, -5.5), R(1.5, 0.1, -1), 52), shot.at(wordOf(42, "rubber"), R(2.6, 0.9, -3.2), R(0, 0.2, 0), 50),
  shot.at(EV.bump1 + 4, R(2.2, 1.3, -2.6), R(0, 0.5, 0), 50), shot.at(EV.bump2 + 4, R(1.9, 1.5, -2.3), R(0, 0.6, 0), 52),
  // 45-52 the plane and the 18 flares
  cu(wordOf(45, "sound"), "eddie", { yaw: 0.5 }), cu(wordOf(47, "plane"), "eddie", { yaw: -0.9, dist: 2.4, h: -0.3 }),
  shot.at(wordOf(47, "away") + 10, R(2, 1.4, 2.5), planeAt(wordOf(47, "away") + 10), 40),
  shot.at(EV.flare1 + 6, R(1.5, 1.2, 3.8), R(0, 22, -8), 54), shot.at(EV.flare2 + 10, R(1, 1.3, 5), R(0, 35, -12), 56),
  wd(wordOf(50, "flares"), { dist: 26, h: 4, yaw: 3.3 }), shot.at(wordOf(51, "going"), R(2, 1.3, 4.5), planeAt(wordOf(51, "going")), 42),
  cu(wordOf(52, "empty"), "eddie", { dist: 1.8, h: -0.2 }),
  // 53-61 the mean old man: Eddie yells at Reynolds until his own face is red; the men glare back
  md(wordOf(53, "alive"), "eddie", { dist: 3.6 }), cu(wordOf(54, "mean"), "eddie", { dist: 1.9 }), cu(SENT[55] + 4, "reynolds", { dist: 2.2 }),
  md(wordOf(57, "give"), "reynolds", { dist: 3.2 }), md(wordOf(57, "yells"), "eddie", { yaw: 0.9, dist: 3.4, h: 0.8 }),
  cu(wordOf(57, "red"), "eddie", { dist: 1.7 }), md(wordOf(58, "quitters"), "eddie", { dist: 3 }), cu(wordOf(59, "make"), "reynolds", { dist: 1.9 }),
  wd(wordOf(60, "works"), { dist: 7, h: 2.2, yaw: 3.0 }), md(wordOf(61, "pleasure"), "whittaker", { dist: 3.4 }), cu(wordOf(61, "sea"), "eddie", { dist: 2.2, yaw: 0.6 }),
  // 62-64 hunger, the last orange, the Bible
  cu(wordOf(62, "stomach"), "bartek", { yaw: -0.65, h: 0.3 }), cu(EV.orangeGone, "eddie", { dist: 1.8, h: -0.25 }), md(EV.bible, "bartek", { dist: 2.8 }), wd(EV.pray, { dist: 7, h: 3.5, yaw: 3.1 }),
  // 65-70 the seagull: lands on his head, a wide of the empty ocean, his eyes, the slow hand, the grab
  cu(EV.gullLand, "eddie", { dist: 2.6, h: 0.35 }), cu(wordOf(66, "seagull"), "eddie", { dist: 1.9, h: 0.55 }), air(wordOf(67, "land"), 90, 40, 3.0),
  cu(wordOf(68, "move"), "eddie", { dist: 1.9, h: 0.4 }), cu(wordOf(69, "breathes"), "eddie", { dist: 1.7, h: 0.4 }), cu(wordOf(70, "hand"), "eddie", { dist: 2.4, h: 0.4 }), cu(EV.grab + 6, "eddie", { dist: 2.2, h: 0.4 }),
  // 71-78 split it, the hook, the bait, two fish
  md(wordOf(71, "pieces"), "adamson", { dist: 3.4, yaw: 0.2 }), wd(wordOf(71, "raw"), { dist: 6, h: 2 }), cu(wordOf(72, "meat"), "bartek", { dist: 2 }),
  cu(EV.hook, "bartek", { dist: 1.5, h: -0.3 }), cu(wordOf(74, "metal"), "bartek", { dist: 1.4, h: -0.35, yaw: 0.6 }), md(wordOf(75, "dinner"), "bartek", { dist: 2.6 }),
  md(wordOf(76, "bait"), "eddie", { dist: 3.2 }), shot.at(EV.fish1, R(2.2, 1.2, -3.2), R(1.1, 0.4, -1.2), 50), shot.at(EV.fish2, R(2.6, 1.3, -2.8), R(0.9, 0.6, -0.8), 50),
  // 79-84 the night rain, they drink; the pilot's raft flips
  wd(EV.rain, { dist: 9, h: 3, yaw: 3.2 }), md(wordOf(80, "shirts"), "bartek", { dist: 3 }), cu(EV.drink, "bartek", { dist: 1.9, h: 0.2 }), wd(wordOf(81, "drink"), { dist: 7, h: 2.2 }),
  wd(wordOf(82, "done"), { dist: 10, h: 3.5, yaw: 2.8, at: raftMid("cherry", wordOf(82, "done")) }), wd(EV.flip + 8, { dist: 7, h: 2.2, yaw: 2.6, at: raftMid("cherry", EV.flip) }),
  wd(EV.claw, { dist: 6, h: 2.2, yaw: 2.6, at: raftMid("cherry", EV.claw, 0) }), shot.at(EV.kit, R(-1.2, 1.0, 4.6), R(-3.2, -0.3, 0.2), 50),
  // 85-89 Kaczmarczyk
  wd(wordOf(85, "else"), { dist: 8, h: 2.5, yaw: 3.0, at: raftMid("small", wordOf(85, "else")) }), cu(wordOf(86, "weaker"), "kacz", { dist: 2 }), cu(EV.dies, "kacz", { dist: 1.7, h: 0.2 }),
  md(EV.lower, "deangelis", { dist: 3.6, yaw: 0.9 }), wd(wordOf(88, "sea"), { dist: 6, h: 2.4, at: raftMid("small", wordOf(88, "sea")) }), wd(wordOf(89, "left"), { dist: 10, h: 4, yaw: 3.3 }),
  // 90-92 the days run together
  air(wordOf(90, "fifteen"), 40, 16, 2.8), air(wordOf(91, "sixteen"), 36, 14, 3.4), cu(wordOf(92, "anymore"), "eddie", { dist: 2.1 }),
  // 93-96 set E, Adelaide's front room: up and away north to the cottage on Hickam's shore road; the headline, the calendar,
  // the clock; she stands; on the phone; then back out over the sea to the rafts
  air(SENT[93] + 8, 140, 80, 3.4), shot.aerial(SENT[93] + 50, [HOME.x, FIELD_H, HOME.z], { yaw: 0.2, dist: 60, h: 30 }),
  shot.at(EVE.paper, [HOME.x + 0.05, FIELD_H + 1.75, HOME.z - 0.95], [HOME.x + 0.7, FIELD_H + 0.83, HOME.z - 1.55], 50),
  shot.at(EVE.weeks, [HOME.x + 1.5, FIELD_H + 1.75, HOME.z + 0.3], [HOME.x + 2.2, FIELD_H + 1.85, HOME.z - HOME.d / 2], 50),
  shot.at(EVE.time, [HOME.x + 0.3, FIELD_H + 1.95, HOME.z + 0.4], [HOME.x + 0.5, FIELD_H + 2.25, HOME.z - HOME.d / 2], 50),
  shot.at(EVE.adelaide, [HOME.x + 0.5, FIELD_H + 1.5, HOME.z + 2.4], [HOME.x + 1.0, FIELD_H + 1.15, HOME.z - 0.3], 52),
  shot.at(EVE.up, [HOME.x + 0.85, FIELD_H + 1.4, HOME.z + 1.35], [HOME.x + 1.0, FIELD_H + 1.3, HOME.z - 0.25], 46),
  shot.at(EVE.convinces, [HOME.x + 0.2, FIELD_H + 1.45, HOME.z + 1.6], [HOME.x + 1.1, FIELD_H + 1.35, HOME.z - 0.25], 48),
  shot.at(EVE.convinces + 30, [HOME.x + 0.5, FIELD_H + 1.6, HOME.z + 2.6], [HOME.x + 1.0, FIELD_H + 1.2, HOME.z - 0.3], 52),
  shot.aerial(SENT[97] - 30, [HOME.x * 0.4, 0, HOME.z * 0.4], { yaw: 3.2, dist: 160, h: 110 }),
  // 97-106 three weeks; Cherry paddles off alone; the second raft drifts its own way
  wd(wordOf(97, "now"), { dist: 9, h: 3 }), cu(wordOf(98, "bone"), "eddie", { dist: 1.9 }), cu(wordOf(99, "choice"), "cherry", { dist: 2.3, yaw: 0.9, h: 0.4 }),
  md(EV.loose, "cherry", { dist: 3.6, yaw: 0.7 }), wd(wordOf(100, "alone"), { dist: 12, h: 4, at: raftMid("small", wordOf(100, "alone")) }),
  air(wordOf(101, "dot"), 70, 34, 3.0), air(wordOf(102, "them"), 110, 50, 2.6), cu(wordOf(103, "Brave"), "eddie", { dist: 2 }), cu(wordOf(104, "crazy"), "adamson", { dist: 2.1 }),
  wd(wordOf(105, "drifts"), { dist: 12, h: 4, yaw: 0.3, at: raftMid("cherry", wordOf(105, "drifts")) }), cu(wordOf(106, "head"), "reynolds", { dist: 2 }),
  // 107-111 set F: Whittaker sees the island; they paddle; the beach; the villagers and the missionary
  cu(EVE.smudge, "whittaker", { dist: 2.1 }),
  (() => { const f = wordOf(107, "horizon"), r = raftMid("cherry", f, 0), dx = ISLE.x - r[0], dz = ISLE.z - r[2], L = Math.hypot(dx, dz); return shot.at(f, [r[0] - dx / L * 6, 2.6, r[2] - dz / L * 6], [ISLE.x, 3, ISLE.z], 46); })(),
  shot.wide(EVE.island, [ISLE.x, 2, ISLE.z], { yaw: 1.8, dist: 70, h: 12 }),
  ...follow(EVE.paddle, EVE.sand - 20, (f) => raftMid("cherry", f, 0.6), [7, 3, 9], 52, 22),
  shot.wide(EVE.sand, [BEACH[0], 1, BEACH[2]], { yaw: 1.9, dist: 16, h: 4 }), cu(EVE.life, "reynolds", { dist: 2.2 }),
  shot.wide(EVE.villagers, [ISLE.x + 6, 1.5, ISLE.z], { yaw: 1.7, dist: 32, h: 6 }), shot.medium(EVE.missionary, [ISLE.x - 8, 1.4, ISLE.z + 5.4], { yaw: 1.4, dist: 5, h: 0.6 }),
  // 112-114 set G: the patrol plane over Cherry's raft at dusk; he waves; he points
  cu(EVE.patrol, "cherry", { dist: 2.4, h: 0.3 }), shot.wide(EVE.spots, raftMid("small", EVE.spots, 0), { yaw: 0.5, dist: 26, h: 12 }),
  cu(EVE.cherry, "cherry", { dist: 2.0 }), md(EVE.others, "cherry", { dist: 3.4 }),
  // 115-118 the next evening: the floatplane lands by the last raft; Adamson inside; Eddie and Bartek on the wings; the dark run to the boat
  shot.at(wordOf(115, "floatplane"), R(9, 2.4, 6), [-60, 12, -7], 48), shot.wide(EVE.lands, [-22, 1, -7], { yaw: 0.35, dist: 30, h: 4 }),
  shot.wide(wordOf(115, "raft"), [-5, 1, -4], { yaw: 0.2, dist: 16, h: 4 }), md(EVE.inside, "adamson", { dist: 4, yaw: 0.6 }), shot.wide(wordOf(116, "man"), [-4, 1.5, -5], { yaw: 0.4, dist: 14, h: 4 }),
  shot.wide(EVE.strap, [-3, 1.6, -6], { yaw: 0.6, dist: 11, h: 3 }), shot.wide(EVE.wings + 10, add(rescueAt(EVE.wings + 10).pos, [0, 2, 6]), { yaw: 0.9, dist: 13, h: 3 }),
  ...follow(EVE.drives, wordOf(117, "speedboat") + 10, (f) => add(rescueAt(f).pos, [0, 2, 6]), [-12, 3.5, 12], 52, 20),
  shot.at(EVE.cling, onPlane(EVE.cling, [4.6, 3.0, 8.5]), onPlane(EVE.cling, [2.7, 2.55, 6.5]), 46),
  shot.wide(EVE.boat, [PT[0] - 14, 2.5, PT[2] + 4], { yaw: 2.6, dist: 40, h: 8 }),
  // 119-129 set H: the Navy hospital room; thinner; alive; the gull on the sill; Adelaide again; the cranky old pilot; the message
  shot.at(EVE.samoa, [HOSP.x - 0.2, MEM_H + 1.5, HOSP.z + 2.5], [BED[0] - 0.4, MEM_H + 1.3, BED[2]], 52),
  shot.at(EVE.pounds, [HOSP.x - 0.4, MEM_H + 1.45, HOSP.z + 1.9], [BED[0] - 0.4, MEM_H + 1.55, BED[2]], 46),
  shot.at(EVE.alive, [HOSP.x - 0.5, MEM_H + 1.45, HOSP.z + 1.6], [BED[0] - 0.4, MEM_H + 1.6, BED[2]], 44),
  shot.at(EVE.saved, [HOSP.x + 0.2, MEM_H + 1.6, HOSP.z + 2.8], [HOSP.x - 0.8, MEM_H + 1.2, HOSP.z - 0.8], 54),
  shot.at(EVE.luck, [HOSP.x + 0.3, MEM_H + 1.55, HOSP.z + 2.3], [HOSP.x - 0.8, MEM_H + 1.2, HOSP.z - 0.8], 52),
  shot.at(EVE.seagull, [HOSP.x + 0.4, MEM_H + 1.35, HOSP.z - 0.7], [HOSP.x + 0.6, MEM_H + 1.25, HOSP.z - HOSP.d / 2 + 0.2], 44),
  shot.at(EVE.stubborn, [HOSP.x - 0.3, MEM_H + 1.45, HOSP.z + 1.7], [BED[0] - 0.4, MEM_H + 1.6, BED[2]], 46),
  shot.aerial(EVE.wife - 6, [(HOSP.x + HOME.x) / 2, 0, (HOSP.z + HOME.z) / 2], { yaw: 0.4, dist: 90, h: 60 }),
  shot.at(EVE.searching, [HOME.x + 0.5, FIELD_H + 1.5, HOME.z + 2.4], [HOME.x + 1.0, FIELD_H + 1.2, HOME.z - 0.3], 50),
  shot.at(wordOf(127, "pilot"), [HOSP.x - 0.2, MEM_H + 1.5, HOSP.z + 2.3], [BED[0] - 0.4, MEM_H + 1.5, BED[2]], 50),
  shot.at(wordOf(127, "angry"), [HOSP.x - 0.45, MEM_H + 1.45, HOSP.z + 1.7], [BED[0] - 0.4, MEM_H + 1.6, BED[2]], 44),
  shot.aerial(EVE.seven, [HOSP.x, MEM_H, HOSP.z], { yaw: 0.6, dist: 70, h: 40 }), shot.aerial(EVE.home, [HOSP.x, MEM_H, HOSP.z], { yaw: 0.7, dist: 80, h: 46 }),
  shot.at(EVE.message + 16, [HOSP.x - 0.3, MEM_H + 1.5, HOSP.z + 1.6], [BED[0] + 0.1, MEM_H + 1.35, BED[2] + 0.2], 46),
  // 130-133 MacArthur on the apron: the hand-over; his smirk; the book; the last pull-back
  shot.aerial(EVE.plane, [(HOSP.x + MAC_SPOT[0]) / 2, 0, (HOSP.z + MAC_SPOT[2]) / 2], { yaw: 0.3, dist: 120, h: 80 }),
  shot.wide(EVE.mac, up(MAC_SPOT, 1.2, 1.5, 1), { yaw: 0.9, dist: 8, h: 1.5 }), shot.medium(EVE.hand, up(MAC_SPOT, 1.1, 0.7, 0.3), { yaw: 1.1, dist: 4, h: 0.4 }),
  shot.closeUp(EVE.never, up(MAC_SPOT, 1.3, 1.25, 0.5), { yaw: 0.6, dist: 2.2, h: 0.1 }), shot.closeUp(EVE.book, up(MAC_SPOT, 1.05, 1.25, 0.5), { yaw: 0.5, dist: 1.8, h: 0.2, lookUp: 0 }),
  shot.wide(EVE.subscribe, up(MAC_SPOT, 1, 1, 0), { yaw: 0.7, dist: 14, h: 4 }), shot.aerial(FRAMES - 1, up(MAC_SPOT, 0, 1, 0), { yaw: 0.8, dist: 80, h: 45 }),
]);
/** fast flights the checker allows: the big pull-backs and drops into the rafts */
export const SWEEPS: { f0: number; f1: number }[] = [
  [wordOf(0, "eight"), EVD.intro], [EVD.intro, EVD.driver + 18], [EVD.indy + 4, EVD.planes + 20], [EVD.planes + 20, EVD.medal], [EVD.medal, EVD.airliner], [EVD.driver + 18, EVD.indy + 4], [EVD.airliner, EVD.crashed], [EVD.atlanta, EVD.radio], [EVD.well + 16, wordOf(12, "October")], [wordOf(12, "October"), wordOf(13, "fiftytwo")], [wordOf(14, "B17"), wordOf(15, "roads")], [wordOf(15, "roads"), wordOf(16, "sun")], [EVB.rollB - 10, EVB.slams + 8], [wordOf(19, "true"), EVB.rollB - 10], [EVB.breaks + 18, EVB.switch + 6], [EVB.sinkFrom, wordOf(24, "rafts")], [SENT[23] - 40, wordOf(24, "rafts")], [wordOf(28, "under"), wordOf(30, "oranges")], [wordOf(31, "men"), wordOf(33, "split")],
  [wordOf(66, "seagull"), wordOf(68, "move")], [wordOf(89, "left"), wordOf(92, "anymore")], [wordOf(92, "anymore"), EVE.paper], [EVE.convinces + 30, wordOf(97, "now")], [wordOf(106, "head"), EVE.smudge], [wordOf(107, "horizon"), EVE.paddle], [EVE.missionary, EVE.spots], [EVE.others, EVE.lands], [EVE.wings + 10, EVE.boat], [EVE.boat, EVE.samoa], [EVE.stubborn, EVE.searching], [EVE.searching, wordOf(127, "pilot")], [wordOf(127, "angry"), EVE.message + 16], [EVE.message + 16, EVE.mac], [EVE.subscribe, FRAMES - 1],
  [wordOf(100, "alone"), wordOf(103, "Brave")],  [EV.flare2 + 10, wordOf(52, "empty")], [wordOf(54, "mean"), SENT[55] + 4], [wordOf(59, "make"), wordOf(60, "works")], [wordOf(71, "pieces"), wordOf(71, "raw")], [wordOf(103, "Brave"), wordOf(104, "crazy")],
].map(([f0, f1]) => ({ f0, f1 }));
export const camAt = filmCamera(CAM_KEYS, FPS);
/** light: day → night (line 41) → day (45); the storm night (79-84); the days running together (90-92) */
export const nightAt = (F: number) => Math.max(
  0.35 * (ramp(F, SENT[112] - 20, SENT[112] + 20) - ramp(F, SENT[115] - 20, SENT[115])), 0.85 * (ramp(F, SENT[115] - 20, SENT[115] + 30) - ramp(F, EVE.boat + 30, EVE.samoa - 5)),
  ramp(F, EVD.airliner - 50, EVD.airliner - 5) - ramp(F, SENT[11] - 10, SENT[12] - 10),
  ramp(F, EV.night1[0] - 10, EV.night1[0] + 50) - ramp(F, EV.night1[1] - 50, EV.night1[1] + 10),
  ramp(F, EV.storm[0] - 20, EV.storm[0] + 30) - ramp(F, EV.storm[1] - 40, EV.storm[1] + 10),
  0.75 * Math.max(0, Math.sin(Math.PI * clamp01((F - EV.days[0]) / ((EV.days[1] - EV.days[0]) / 2)))));

export const STORY: Beat[] = [];
export const SECRETS: Secret[] = [];
export const WITHHELD: Withheld[] = [];
