// azure_outage · LAYOUT: the clock (timing.ts), the places on one world map, the story clock (every moving part of the world
// as a function of the frame, anchored on the voice's words) and the camera keys. Everything else in the short reads these numbers.
// The map (x along the shore, every set opens toward the sea on +z): the cloud team's office (west), YOUR workbench with the
// first computer, the server hall (racks in rows, a robot "host agent" on every rack), and the town the hall serves (a website
// billboard, the database warehouse, the airport check-in) on the east. No real company's logos or colours anywhere.
import { WORDS, SENT, TOTAL } from "./timing";
import { shot, tidy, filmCamera, clock } from "../../kit/film/direct";
import { STEP_F } from "../../kit/character/motion";
import type { CamKey } from "../../kit/camera_path";
import { storyBeats, type Beat, type Secret, type Withheld } from "../../kit/film/story";
export { WORDS, SENT };

/** D_SCALE 0.6: the toon characters stand ≈ 1.45 m tall */
export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.6;
export type V3 = [number, number, number];
export const LAND = 1.6;
export const MAINLAND = { x: [-120, 160] as [number, number], z: [-240, 44] as [number, number] };
export const { wordOf, wordF } = clock(WORDS);

// ---------------- the places (metres, world) ----------------
/** the office: floor x0..x1, z0 (back wall)..z1 (open front); FLOOR its height above the grass; a roof over the back half */
export const OFFICE = { x0: -23, x1: -13, z0: -7.6, z1: -0.6, h: 3.4, floor: 0.05 };
/** the wall map on the office's back wall (centre, size) */
export const MAP = { x: -18, y: LAND + OFFICE.floor + 1.95, z: OFFICE.z0 + 0.12, w: 6.2, h: 2.3 };
/** the socket and the router on the back wall, where the coworker checks the power and the cable */
export const SOCKET = { x: -21.6, y: LAND + OFFICE.floor + 0.45, z: OFFICE.z0 + 0.1 };
export const ROUTER = { x: -20.2, y: LAND + OFFICE.floor + 1.05, z: OFFICE.z0 + 0.12 };
/** YOUR workbench outside: the first computer, the tiny cloud over it */
export const BENCH = { x: -10.5, z: 0.4, h: 0.8 };
export const TINY_CLOUD: V3 = [BENCH.x - 0.55, LAND + 2.15, BENCH.z + 0.15];
/** the server hall: racks in ROWS (z of each row's centre), GROUPS of RACKS_PER racks along x */
export const RACK = { w: 0.86, d: 1.1, h: 1.2 };
/** the hall pad's top above the grass (the racks stand on it; people walk on it, their feet a hair inside) */
export const PAD = 0.03;
export const ROWS = [-5, -8.8, -12.6, -16.4];
export const GROUP_X = [-5.4, 0.6, 6.6, 12.6], RACKS_PER = 5;
export const HALL = { x0: -8.2, x1: 16.2, z0: -18.6, z1: -2.6 };
export const rackX = (g: number, i: number) => GROUP_X[g] + (i - (RACKS_PER - 1) / 2) * (RACK.w + 0.04);
export type RackId = { row: number; g: number; i: number; x: number; z: number; k: number };
export const RACKS: RackId[] = [];
ROWS.forEach((z, row) => GROUP_X.forEach((_, g) => { for (let i = 0; i < RACKS_PER; i++) RACKS.push({ row, g, i, x: rackX(g, i), z, k: RACKS.length }); }));
/** THE rack you work on (front row, the first rack of the first group): your robot sits on it */
export const MY_RACK = RACKS[0];
/** the robot on a rack: its body centre (world) */
export const robotAt = (r: RackId): V3 => [r.x, LAND + PAD + RACK.h + 0.14, r.z + RACK.d / 2 - 0.16];
/** the deployment conveyor: crates of new software ride +x into the hall along the aisle between rows 0 and 1 */
export const BELT = { x0: -15.5, x1: -8.4, z: -6.9, h: 0.72 };
/** the lever that pauses deployments (pivot on a post by the belt), and where you stand to pull it */
export const LEVER = { x: -10.2, y: LAND + 0.55, z: -5.85, len: 0.75 };
export const LEVER_SPOT: V3 = [-10.2, LAND, -5.15];
/** the gantry robot arm runs along x over the whole hall on two rails */
export const GANTRY = { y: 3.5, z0: HALL.z0 + 0.3, z1: HALL.z1 - 0.2, x0: HALL.x0 - 0.2, x1: HALL.x1 + 1.2 };
/** the town the hall serves (east): the website billboard, the database warehouse, the airport with its check-in desk and plane */
export const BILLBOARD = { x: 25, z: -6.5, w: 6, h: 3.2, y: 2.6 };
export const WAREHOUSE = { x: 34, z: -10, w: 7, d: 6, h: 4.6 };
export const TERMINAL = { x: 45, z: -11, w: 10, d: 6, h: 4.4 };
export const DESK = { x: 45, z: -5.6 };
export const PLANE = { x: 55, z: -12 };
/** the clock on a post between the hall and the town */
export const CLOCK = { x: 18.0, y: LAND + 4.6, z: -0.6, r: 0.75 };
/** the cable from the hall to the town on poles; its broken span (line 16) between CABLE_GAP x's */
export const CABLE = { y: 4.2, z: -3.4, x0: HALL.x1 + 0.6, x1: BILLBOARD.x - 1.6 };
export const CABLE_GAP = [19.2, 21.0];
export const PLACES = {
  office: [(OFFICE.x0 + OFFICE.x1) / 2, LAND, (OFFICE.z0 + OFFICE.z1) / 2], bench: [BENCH.x, LAND, BENCH.z],
  hall: [(HALL.x0 + HALL.x1) / 2, LAND, (HALL.z0 + HALL.z1) / 2], town: [38, LAND, -7],
} as const;
export type Place = keyof typeof PLACES;

// ---------------- THE STORY CLOCK: pure functions of the frame ----------------
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
export const rampF = (F: number, a: number, b: number) => sm((F - a) / (b - a));
/** the wall map's server dots go dark from "suddenly" to "responding" (0 → 1 = fraction dark); they light again with the recovery */
export const mapDarkAt = (F: number) => rampF(F, wordOf(0, "suddenly") - 4, wordOf(0, "responding") + 10) * (1 - recoverAllAt(F));
/** the tiny cloud puffs up over the computer on "tiny" */
export const tinyCloudAt = (F: number) => rampF(F, wordOf(3, "tiny") - 10, wordOf(3, "cloud") + 4);
/** the paper files fly into the computer from "let" to "it" (0 → 1) */
export const filesAt = (F: number) => rampF(F, wordOf(3, "let") - 4, wordOf(3, "it") + 6);
/** the one computer smokes under the crowd ("millions of customers") */
export const smokeAt = (F: number) => rampF(F, wordOf(4, "millions") - 4, wordOf(4, "customers")) * (1 - rampF(F, wordOf(4, "servers") + 20, wordOf(4, "servers") + 50));
/** the racks pop up row by row, near to far, from "add" to just after "servers" (rack k's own 0 → 1) */
export const RACKS_F0 = wordOf(4, "add") - 6, RACKS_F1 = wordOf(4, "servers") + 8;
export const rackUpAt = (F: number, r: RackId) => { const order = (r.row * GROUP_X.length + r.g) / (ROWS.length * GROUP_X.length);
  return rampF(F, RACKS_F0 + order * (RACKS_F1 - RACKS_F0 - 10), RACKS_F0 + order * (RACKS_F1 - RACKS_F0 - 10) + 10); };
/** robots: yours drops onto MY_RACK on "software" (line 5); every other rack's robot pops up along the rows on "host agent" */
export const MY_ROBOT_F = wordOf(5, "software") + 4;
export const ROBOTS_F0 = wordOf(6, "host") - 8, ROBOTS_F1 = wordOf(6, "agent") + 14;
export const robotInAt = (F: number, r: RackId) => {
  if (r.k === MY_RACK.k) return rampF(F, MY_ROBOT_F - 6, MY_ROBOT_F + 4);
  const d = Math.hypot(r.x - MY_RACK.x, r.z - MY_RACK.z) / 26;
  return rampF(F, ROBOTS_F0 + d * (ROBOTS_F1 - ROBOTS_F0 - 8), ROBOTS_F0 + d * (ROBOTS_F1 - ROBOTS_F0 - 8) + 8);
};
/** THE FAILURE: your robot sputters on "failing" (line 7), then the failure spreads out from it rack by rack ("some storage
 *  servers": the racks with fails = true) until "too"; 0 = fine, 1 = slumped and dark */
export const SPUTTER_F = wordOf(7, "failing") - 6;
export const FAIL_F0 = wordOf(8, "some") - 4, FAIL_F1 = wordOf(8, "too") + 4;
const hash = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const fails = (r: RackId) => r.k === MY_RACK.k || hash(r.k) < 0.72;
export const failAt = (F: number, r: RackId) => {
  if (!fails(r)) return 0;
  if (r.k === MY_RACK.k) return rampF(F, SPUTTER_F + 10, SPUTTER_F + 24) * (1 - fixMineAt(F));
  const d = Math.hypot(r.x - MY_RACK.x, r.z - MY_RACK.z) / 26, f = FAIL_F0 + d * (FAIL_F1 - FAIL_F0 - 12) + hash(r.k + 9) * 10;
  return rampF(F, f, f + 10) * (1 - groupFixAt(F, r.g));
};
/** the town goes down after the racks: the billboard stalls on "websites", the warehouse shutters on "databases", the check-in on "airline" */
export const siteDownAt = (F: number) => rampF(F, wordOf(9, "websites") - 6, wordOf(9, "websites") + 4) * (1 - recoverAllAt(F));
export const dbDownAt = (F: number) => rampF(F, wordOf(9, "databases") - 6, wordOf(9, "databases") + 10) * (1 - recoverAllAt(F));
export const checkinDownAt = (F: number) => rampF(F, wordOf(9, "airline") - 6, wordOf(9, "check-in") + 6) * (1 - recoverAllAt(F));
/** the deployment belt: crates move until you pull the lever on "pause" (beltPos in metres travelled, it slows to a stop) */
export const PAUSE_F = wordOf(10, "pause");
const BELT_V = 0.035;
export const beltPos = (F: number) => { const t = Math.min(F, PAUSE_F - 6), slow = Math.min(Math.max(0, F - (PAUSE_F - 6)), 14); return BELT_V * (t + slow * (1 - slow / 28)); };
/** the lever: up and back (−) until you pull it toward you on "pause" (+); returns the handle's angle about x */
export const leverAngle = (F: number) => -0.55 + 1.15 * rampF(F, PAUSE_F - 8, PAUSE_F + 2);
export const leverHandle = (F: number): V3 => { const a = leverAngle(F); return [LEVER.x, LEVER.y + Math.cos(a) * LEVER.len, LEVER.z + Math.sin(a) * LEVER.len]; };
/** you open your robot's hatch on "clear", shake out the junk on "state", press restart on "restart": it wakes */
export const HATCH_F = wordOf(11, "clear") - 4, JUNK_F = wordOf(11, "state") - 6, RESTART_F = wordOf(11, "restart") + 2;
export const hatchAt = (F: number) => rampF(F, HATCH_F - 6, HATCH_F + 6) * (1 - rampF(F, RESTART_F - 10, RESTART_F - 2));
export const fixMineAt = (F: number) => rampF(F, RESTART_F, RESTART_F + 10);
/** THE AUTOMATION: the gantry arm runs along the hall from "automate" to after "servers" and resets every group it passes */
export const GANTRY_F0 = wordOf(13, "automate") - 6, GANTRY_F1 = wordOf(13, "servers") + 18;
/** it starts parked at the east end (x1) and runs west to GANTRY_END, past your rack */
export const GANTRY_END = GANTRY.x0;
export const gantryX = (F: number) => GANTRY.x1 + (GANTRY_END - GANTRY.x1) * (F <= GANTRY_F0 ? 0 : F >= GANTRY_F1 ? 1 : (F - GANTRY_F0) / (GANTRY_F1 - GANTRY_F0));
export const groupFixAt = (F: number, g: number) => { const x = GROUP_X[g] - 2.2;
  const fF = GANTRY_F0 + (GANTRY_F1 - GANTRY_F0) * (x - GANTRY.x1) / (GANTRY_END - GANTRY.x1); return rampF(F, fF, fF + 10); };
export const recoverAllAt = (F: number) => rampF(F, GANTRY_F1 - 6, GANTRY_F1 + 14);
/** the clock between the hall and the town: 17:20 (in hours) until "lasting", then eleven hours and ten minutes go round by "hours" */
export const clockHours = (F: number) => 17 + 20 / 60 + (11 + 10 / 60) * rampF(F, wordOf(15, "lasting"), wordOf(15, "hours") + 6);
/** the cable to the town: broken (line 16 "unreachable") then rejoined */
export const cableBreakAt = (F: number) => rampF(F, wordOf(16, "unreachable") - 6, wordOf(16, "unreachable") + 2) * (1 - rampF(F, SENT[17] - 2, SENT[17] + 10));
/** the night falls while the cloud is down and lifts with the recovery */
export const nightAt = (F: number) => 0.78 * rampF(F, FAIL_F0, wordOf(9, "websites")) * (1 - rampF(F, GANTRY_F1 - 10, SENT[15] - 10));

// ---------------- WHERE YOU ARE (the acting AND the camera's keys read this) ----------------
/** your marks: at the office (lines 0-2), at the workbench (3-4), at your rack (5-9), at the lever (10), your rack (11-14), the workbench (17) */
export const MARK = {
  office: [-17.4, LAND + OFFICE.floor, -2.3] as V3, bench: [BENCH.x - 0.7, LAND, BENCH.z + 0.68] as V3,
  rack: [MY_RACK.x - 0.45, LAND, MY_RACK.z + RACK.d / 2 + 0.42] as V3, corner: [HALL.x0 - 0.9, LAND, -3.6] as V3, lever: LEVER_SPOT,
};
/** your walks: [from, to, start frame, steps]; one step per STEP_F frames; anything that follows you uses these */
type Walk = { a: V3; b: V3; f0: number; steps: number; run?: boolean };
const walk = (a: V3, b: V3, f0: number, f1: number, run = false): Walk => ({ a, b, f0, steps: Math.max(2, Math.round((f1 - f0) / STEP_F)), run });
export const WALKS: Walk[] = [
  walk(MARK.office, MARK.bench, wordOf(1, "wrong") + 2, wordOf(2, "cloud") + 12),
  walk(MARK.bench, MARK.rack, wordOf(4, "so") - 4, wordOf(5, "managing") + 6),
  walk(MARK.rack, MARK.corner, wordOf(9, "websites"), wordOf(9, "systems")),
  walk(MARK.corner, MARK.lever, wordOf(9, "systems"), PAUSE_F - 14),
  walk(MARK.lever, MARK.rack, wordOf(10, "spreading") + 2, HATCH_F - 10),
  walk(MARK.rack, MARK.bench, wordOf(14, "imaginary"), wordOf(16, "unreachable")),
];
export const walkEnd = (w: Walk) => w.f0 + w.steps * STEP_F;
/** where you are on frame F (feet, world metres) */
export const heroAt = (F: number): V3 => {
  let p = MARK.office;
  for (const w of WALKS) { if (F < w.f0) return p; const e = walkEnd(w);
    if (F < e) { const k = (F - w.f0) / (e - w.f0); return [w.a[0] + (w.b[0] - w.a[0]) * k, w.a[1] + (w.b[1] - w.a[1]) * k, w.a[2] + (w.b[2] - w.a[2]) * k]; }
    p = w.b; }
  return p;
};
const up = (p: V3, h: number): V3 => [p[0], p[1] + h, p[2]];
const mid = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];

// ---------------- CAMERA: one key per thing the narration names, on its word ----------------
const myRobot = robotAt(MY_RACK), two: V3 = [MY_RACK.x - 0.2, LAND + 1.3 + 0.12, MY_RACK.z + RACK.d / 2 + 0.05], face0 = up(MARK.office, 1.36), hallMid: V3 = [4, LAND + 1, -10.5];
export const CAM_KEYS: CamKey[] = tidy([
  // 0 hook: your face, the wall map behind you going dark on "world"
  shot.closeUp(0, face0, { yaw: 0.25, dist: 2.3 }),
  shot.medium(wordOf(0, "microsoft"), face0, { yaw: 0.15, dist: 3.4, h: 0.3 }),
  shot.wide(wordOf(0, "world"), [MAP.x, MAP.y - 0.4, MAP.z + 2], { yaw: 0.08, dist: 7.4, h: 0.4 }),
  // 1 the coworker checks the power plug, then the internet cable; "so what went wrong?"
  shot.medium(wordOf(1, "power"), [SOCKET.x + 0.3, SOCKET.y + 0.5, SOCKET.z + 1.0], { yaw: 0.45, dist: 3.6, h: 0.4 }),
  shot.medium(wordOf(1, "connected"), [ROUTER.x - 0.6, ROUTER.y - 0.2, ROUTER.z + 0.6], { yaw: 0.1, dist: 3.8, h: 0.2 }),
  shot.wide(wordOf(1, "wrong"), [-18.6, LAND + 1.3, -3.6], { yaw: 0.3, dist: 7, h: 1.2 }),
  // 2 up over the office roof and down to the empty workbench outside
  shot.crane(wordOf(2, "understand"), [-14.5, LAND + 1.2, -1.6], { yaw: 0.2, dist: 8, h: 6.5 }),
  shot.wide(wordOf(2, "cloud"), [BENCH.x - 0.4, LAND + 1.1, BENCH.z], { yaw: 0.45, dist: 6.2, h: 1.6 }),
  // 3 the computer, the files, the tiny cloud
  shot.medium(wordOf(3, "computer"), [BENCH.x - 0.35, LAND + BENCH.h + 0.45, BENCH.z + 0.35], { yaw: 0.1, dist: 3.4, h: 0.3 }),
  shot.medium(wordOf(3, "files"), [BENCH.x + 1.0, LAND + 1.2, BENCH.z + 0.5], { yaw: 0.25, dist: 5.2, h: 0.6 }),
  shot.closeUp(wordOf(3, "tiny"), TINY_CLOUD, { yaw: 0.35, dist: 3.4, h: -0.7, lookUp: 0 }),
  // 4 the crowd at the one computer; pull back on "thousands" to the whole hall
  shot.wide(wordOf(4, "customers"), [BENCH.x + 1.2, LAND + 1, BENCH.z + 0.6], { yaw: 0.3, dist: 8.5, h: 2.2 }),
  shot.wide(wordOf(4, "thousands"), [-1, LAND + 1, -8], { yaw: 0.35, dist: 22, h: 11 }),
  shot.wide(wordOf(4, "servers") + 14, hallMid, { yaw: 0.3, dist: 26, h: 13 }),
  // 5 you hurry to your rack; the robot on "software"
  shot.medium(wordOf(5, "individually"), up(heroAt(wordOf(5, "individually")), 1.0), { yaw: 0.4, dist: 5, h: 0.8 }),
  shot.medium(wordOf(5, "forever"), up(MARK.rack, 1.1), { yaw: 0.3, dist: 4.2, h: 0.5 }),
  shot.closeUp(wordOf(5, "software") + 6, two, { yaw: 0.3, dist: 2.9, h: 0.1 }),
  // 6 along the rows of robots on "host agent"
  shot.at(wordOf(6, "host"), [MY_RACK.x - 1.5, LAND + 2.4, -0.4], [MY_RACK.x + 1.0, LAND + 1.6, -5.3], 52),
  shot.at(wordOf(6, "agent") + 12, [MY_RACK.x - 2.6, LAND + 2.3, -1.4], [MY_RACK.x + 3, LAND + 1.5, -5.8], 54),
  // 7 your robot sputters
  shot.closeUp(wordOf(7, "failing"), two, { yaw: 0.35, dist: 2.7, h: 0.0 }),
  // 8 up and back over the hall as the robots fall one after another
  shot.wide(wordOf(8, "unavailable"), [-4, LAND + 1, -6], { yaw: 0.0, dist: 13, h: 8 }),
  shot.aerial(wordOf(8, "start"), [2, LAND, -7], { yaw: 0.4, dist: 28, h: 18 }),
  // 9 the town: the billboard, the warehouse, the check-in desk
  shot.wide(wordOf(9, "websites"), [BILLBOARD.x, LAND + BILLBOARD.y + 1, BILLBOARD.z], { yaw: 0.15, dist: 10, h: 1 }),
  shot.wide(wordOf(9, "databases"), [WAREHOUSE.x, LAND + 2.2, WAREHOUSE.z + WAREHOUSE.d / 2], { yaw: 0.25, dist: 10, h: 1.5 }),
  shot.medium(wordOf(9, "airline"), [DESK.x, LAND + 1.2, DESK.z + 1.4], { yaw: 0.55, dist: 7, h: 1.0 }),
  shot.wide(wordOf(9, "disruptions"), [DESK.x + 2, LAND + 1.6, DESK.z - 1], { yaw: 0.35, dist: 12, h: 3 }),
  // 10 back across to the lever: the belt stops on "pause"
  shot.medium(PAUSE_F, up(MARK.lever, 1.0), { yaw: -0.35, dist: 4.4, h: 0.6 }),
  shot.wide(wordOf(10, "deployments") + 6, [BELT.x0 + 3.5, LAND + 0.9, BELT.z], { yaw: 0.15, dist: 6.5, h: 1.8 }),
  shot.medium(wordOf(10, "spreading"), up(MARK.lever, 1.0), { yaw: -0.2, dist: 5, h: 1.0 }),
  // 11 your robot: the hatch, the junk, the restart; the rack stays lit
  shot.closeUp(wordOf(11, "clear"), two, { yaw: 0.45, dist: 2.8, h: 0.15 }),
  shot.closeUp(wordOf(11, "restart"), two, { yaw: 0.6, dist: 2.7, h: 0.1 }),
  shot.medium(wordOf(11, "server"), [MY_RACK.x - 0.2, LAND + 1.1, MY_RACK.z + 0.8], { yaw: 0.2, dist: 4.6, h: 0.4 }),
  // 12 the endless dark rows behind you
  shot.overShoulder(wordOf(12, "forever"), up(MARK.rack, 1.45), [MY_RACK.x + 12, LAND + 1.0, -6.5], { side: 0.6, back: 2.2, h: 0.5, fov: 54 }),
  // 13 the gantry arm runs along the hall, resetting group after group
  shot.overShoulder(wordOf(13, "automate"), up(MARK.rack, 1.45), [GROUP_X[3], LAND + 2.2, -11], { side: 0.6, back: 2.2, h: 0.9, fov: 56 }),
  shot.overShoulder(wordOf(13, "groups"), up(MARK.rack, 1.45), [GROUP_X[2], LAND + 2.2, -11], { side: 0.6, back: 2.4, h: 1.0, fov: 56 }),
  shot.overShoulder(wordOf(13, "servers") + 10, up(MARK.rack, 1.45), [GROUP_X[1], LAND + 2.2, -11], { side: 0.6, back: 2.6, h: 1.1, fov: 56 }),
  // 14 rise over the hall; 15 the clock goes round eleven hours, then the whole map from the air
  shot.crane(wordOf(14, "imaginary"), hallMid, { yaw: 0.35, dist: 20, h: 15 }),
  shot.medium(wordOf(15, "december"), [CLOCK.x, CLOCK.y, CLOCK.z], { yaw: 0.1, dist: 5.5, h: 0.2, lookUp: 0 }),
  shot.medium(wordOf(15, "hours"), [CLOCK.x, CLOCK.y - 0.2, CLOCK.z], { yaw: 0.2, dist: 7, h: 0.4, lookUp: 0 }),
  // 16 the servers are there; the cable to the town is broken on "unreachable"
  shot.lowAngle(wordOf(16, "disappear"), [GROUP_X[3], LAND + 1, ROWS[0]], { yaw: 0.35, dist: 9, h: -0.4 }),
  shot.wide(wordOf(16, "unreachable"), [(CABLE_GAP[0] + CABLE_GAP[1]) / 2, CABLE.y - 0.4, CABLE.z], { yaw: 0.3, dist: 8, h: 0.6 }),
  // 17 back at the workbench: you tighten a bolt in the tiny cloud; end on your grin (it loops to frame 0)
  shot.medium(wordOf(17, "cloud"), mid(up(MARK.bench, 1.3), TINY_CLOUD), { yaw: 0.35, dist: 4.4, h: 0.2 }),
  shot.closeUp(wordOf(17, "fix"), up(MARK.bench, 1.36), { yaw: 0.25, dist: 2.4 }),
  shot.medium(FRAMES - 1, up(MARK.bench, 1.4), { yaw: 0.3, dist: 3.4, h: 0.4 }),
]);
/** fast flights the checker allows (filled in when the camera is tuned) */
/** the flight from the airport back across the map to the lever (line 9 → 10) */
export const SWEEPS: { f0: number; f1: number }[] = [{ f0: wordOf(9, "disruptions"), f1: PAUSE_F }];
export const camAt = filmCamera(CAM_KEYS, FPS);

/** THE STORY: one beat per turn on the word where it lands; SECRETS / WITHHELD keep the answer out of frame until its word */
export const STORY: Beat[] = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "imagine", note: "servers around the world stop responding" },
  { kind: "stakes", s: 0, word: "world", note: "the wall map goes dark" },
  { kind: "mock", s: 1, word: "power", note: "the coworker blames the power plug" },
  { kind: "question", s: 1, word: "wrong", note: "so what went wrong?" },
  { kind: "attempt", s: 3, word: "computer", note: "your own tiny cloud" },
  { kind: "rehook", s: 4, word: "thousands", note: "one computer can't serve millions: a whole hall" },
  { kind: "attempt", s: 6, word: "host", note: "a robot host agent on every rack" },
  { kind: "headfake", s: 7, word: "failing", note: "not the power: the helper software itself fails" },
  { kind: "rehook", s: 9, word: "airline", note: "the failure reaches the airport" },
  { kind: "mechanism", s: 10, word: "pause", note: "the fix: pause deployments, reset the agent, automate" },
  { kind: "rehook", s: 12, word: "forever", note: "thousands of servers to fix by hand" },
  { kind: "reveal", s: 13, word: "automate", note: "the gantry resets whole groups" },
  { kind: "rehook", s: 14, word: "imaginary", note: "it really happened" },
  { kind: "payoff", s: 16, word: "unreachable", note: "the answer: there, but unreachable" },
]);
/** the robots (the host agents) sit on the racks: not framed before your robot's word "software" */
export const SECRETS: Secret[] = [{ name: "host agent robot", at: myRobot, radius: 0.5, from: MY_ROBOT_F - 6,
  /* the rack top is framed early, but no robot is there yet (WITHHELD "robots in") */ disguised: [[0, MY_ROBOT_F - 7]] }];
/** nothing fails before "failing"; no recovery before "restart"; the gantry does not move before "automate" */
export const WITHHELD: Withheld[] = [
  { name: "robots in", shown: (F) => robotInAt(F, MY_RACK) > 0.01, from: MY_ROBOT_F - 6 },
  { name: "failure", shown: (F) => failAt(F, MY_RACK) > 0.01, from: SPUTTER_F },
  { name: "gantry moving", shown: (F) => gantryX(F) < GANTRY.x1 - 0.01, from: GANTRY_F0 },
];
