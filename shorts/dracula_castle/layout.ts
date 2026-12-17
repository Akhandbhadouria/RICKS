// dracula_castle · LAYOUT: one map. The Count's castle stands on a 30 m cliff spur above a rushing mountain river (flowing +x),
// huge Carpathian peaks all round, pine forest on the slopes, a road up to the gate. Inside the walls: the courtyard, the gallery
// of locked doors, the keep with the guest room high on the cliff side, the ruined chapel. The story clock (night/day, the
// hero's rope, his fall and the river) and the camera keys are here; everything else reads these numbers.
import { WORDS, SENT, TOTAL } from "./timing";
import { shot, tidy, filmCamera, clock } from "../../kit/film/direct";
import type { CamKey } from "../../kit/camera_path";
import { storyBeats, type Beat, type Secret, type Withheld } from "../../kit/film/story";
export { WORDS, SENT };

export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.6;
export type V3 = [number, number, number];
export const { wordOf, wordF } = clock(WORDS);
const sm = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const curve = (keys: [number, number][]) => (F: number) => { if (F <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) { const [f0, v0] = keys[i - 1], [f1, v1] = keys[i]; if (F <= f1) return v0 + (v1 - v0) * sm((F - f0) / Math.max(1, f1 - f0)); } return keys[keys.length - 1][1]; };
const W = wordOf;

// ---------------------------------------------------------------- THE MAP
/** the castle floor (the cliff-top plateau) */
export const CY = 30;
/** the river: along x, between these z (centre 42), water at y 0 (the kit's water, set flowing downstream +x) */
export const RIVER = { z0: 34, z1: 50 };
/** the castle's parts (world metres) */
export const COURT = { x: [-16, 16] as [number, number], z: [-14, 10] as [number, number] };
export const GATE: V3 = [0, CY, -15];
export const KEEP = { x: [-10, 6] as [number, number], z: [6, 14] as [number, number], h: 24 };
/** the guest room: top floor of the keep, its window in the cliff-side wall (z = 14) */
export const ROOM = { x: [-4, 2] as [number, number], z: [7.2, 13.4] as [number, number], y: CY + 14, h: 4 };
export const WINDOW: V3 = [-1, ROOM.y + 1.2, 14];
/** the room's door is in its west wall; its south side is an open loggia of arches onto the courtyard */
export const ROOM_DOOR: V3 = [-4, ROOM.y, 10];
export const BED: V3 = [1.0, ROOM.y, 10.4];
export const TOWER = { c: [12, CY, 10] as V3, r: 4, h: 30 };
export const CHAPEL = { x: [-15, -7] as [number, number], z: [-10, 0] as [number, number], h: 7 };
export const COFFIN: V3 = [-11, CY, -5];
export const GALLERY = { x: 14.6, z: [-10, 4] as [number, number], doors: [-8, -4, 0, 4] };
/** the river bank at the foot of the cliff (a ledge of rock) */
export const BANK: V3 = [-1, 0.6, 31.5];

const n2 = (x: number, z: number) => Math.sin(x * 0.031 + Math.sin(z * 0.017) * 2) * Math.cos(z * 0.027 - x * 0.011) + 0.4 * Math.sin(x * 0.09 + z * 0.07);
/** the ground: plateau, sheer cliff to the river, the gorge, forested slopes, huge peaks (snow above ~140 m) */
export const groundH = (x: number, z: number) => {
  // the far mountains: big peaks all round
  const peaks: [number, number, number, number][] = [[-260, 260, 230, 120], [120, 330, 260, 140], [420, 120, 210, 110], [-420, -60, 240, 130], [80, -380, 220, 120], [-200, -320, 200, 110], [380, -300, 250, 130], [-80, 520, 280, 150]];
  let h = 36 + 14 * n2(x, z);
  for (const [px, pz, ph, pr] of peaks) h = Math.max(h, ph * Math.exp(-((x - px) ** 2 + (z - pz) ** 2) / (2 * pr * pr)) + 8 * n2(x * 2, z * 2));
  // the north side of the gorge rises steeply to the mountains
  if (z > RIVER.z1) h = Math.max(h, 2 + (z - RIVER.z1) * 1.4 + 10 * n2(x, z));
  // the gorge: the river bed and its banks, along x
  const dz = z < RIVER.z0 ? RIVER.z0 - z : z > RIVER.z1 ? z - RIVER.z1 : 0;
  if (dz === 0) return -4;
  // the castle spur: a flat plateau, the sheer cliff to the bank at z 30
  const spur = Math.abs(x) < 34 && z < RIVER.z0 && z > -60;
  if (spur) { const top = CY + (z < -40 ? (z + 40) * 0.5 : 0) + (Math.abs(x) > 26 ? -(Math.abs(x) - 26) * 2 : 0);
    if (z <= 15) return top; if (z < 18) return top - (top - 1.2) * sm((z - 15) / 3); return Math.max(0.5, 1.2 - (z - 18) * 0.06); }   // the cliff foot runs down to the water
  if (z < RIVER.z0) return Math.min(h, 0.6 + Math.pow(dz, 1.25) * 1.6);
  return Math.min(h, 0.6 + Math.pow(dz, 1.3) * 1.8);
};

// ---------------------------------------------------------------- THE STORY CLOCK
/** day 0 … night 1: dusk arrival, the first night, the morning, the second night (the wall), noon, the last night, sunrise */
export const nightAt = curve([
  [0, 0.55], [W(1, "his"), 0.7], [W(2, "morning") - 12, 0.95], [W(2, "morning"), 0.08], [W(3, "freeze") - 6, 0.25], [W(4, "Count") - 4, 0.95],
  [W(8, "daylight") - 10, 0.95], [W(8, "daylight"), 0.05], [W(10, "open"), 0.05], [W(12, "night"), 1], [W(18, "sunrise") - 6, 0.95], [W(18, "sunrise") + 10, 0.25], [TOTAL, 0.15],
]);
/** the river flows downstream (+x) at ~3 m/s; the hero falls from the window rope into it and is carried away */
export const DROP = W(15, "drop"), SPLASH = DROP + 30;
export const heroInRiver = (F: number): V3 => { const t = Math.max(0, F - SPLASH) / 30; return [-1 + 3.1 * t + 0.5 * Math.sin(t * 0.8), 0, 39 + 1.2 * Math.sin(t * 0.6)]; };
/** the fall: from the rope's end above the bank, out over the water */
/** on the rope: from the window down the wall and the cliff to 8 m above the bank (sentence 15) */
export const heroOnRope = (F: number): V3 => { const k = sm((F - W(15, "lower")) / Math.max(1, DROP - W(15, "lower"))); return [WINDOW[0] - 0.05, WINDOW[1] - 1.2 - (WINDOW[1] - 1.2 - 8) * k, 14.75]; };
export const heroFall = (F: number): V3 => { const k = sm((F - DROP) / 30); return [-1 + 0.4 * k, 8 + (0 - 8) * k * k, 30 + 9 * k]; };

// ---------------------------------------------------------------- THE HERO'S MARKS and face points
export const AT_GATE: V3 = [0, CY, -17.5];
export const IN_ROOM: V3 = [-0.6, ROOM.y, 9.6];
export const AT_WINDOW: V3 = [-1, ROOM.y, 13.1];
export const IN_GALLERY: V3 = [13.4, CY, -4];
export const IN_CHAPEL: V3 = [-11, CY, -3.6];
const FACE = 1.22, face = (p: V3, dx = 0, dz = 0): V3 => [p[0] + dx, p[1] + FACE, p[2] + dz];
/** the Count's marks */
export const COUNT_DOOR: V3 = [0, CY, -12.5];          // greeting at the gate's inner door
export const COUNT_ROOMDOOR: V3 = [-4.15, ROOM.y, 10];   // stopped in the guest-room doorway
/** the Count on the keep's cliff-side wall: head down (sentence 4), climbing up toward the window (sentence 12) */
export const countOnWall = (F: number): V3 => {
  const s4 = W(4, "Count"), s12 = W(12, "Count");
  if (F < SENT[5] + 10) { const k = sm((F - s4 + 10) / 90); return [-1.5, ROOM.y - 1 - 11 * k, 14.45]; }
  const k = sm((F - s12 + 20) / 50); return [-1.2, CY + 5 + (ROOM.y - 2.2 - CY - 5) * k, 14.45];
};

// ---------------------------------------------------------------- THE CAMERA
const A = (f: number, pos: V3, target: V3, fov = 52) => shot.at(f, pos, target, fov);
export const CAM_KEYS: CamKey[] = tidy([
  // 0 hook: his face at the gate at dusk; pull back to the castle on its cliff on "castle"; wolves' eyes in the forest
  shot.closeUp(0, face(AT_GATE), { yaw: Math.PI - 1.0, dist: 2.4 }),
  shot.closeUp(W(0, "spend"), face(AT_GATE), { yaw: Math.PI - 0.9, dist: 2.7 }),
  A(W(0, "castle"), [-12, CY + 2.5, -40], [0, CY + 13, -6], 54),   // looking up at the walls: the gorge behind stays hidden
  A(W(0, "wolves"), [8, CY + 2.2, -30], [-2, CY + 0.6, -24], 50),
  // 1 the Count at the inner door, beckoning
  shot.medium(W(1, "vampire"), face(COUNT_DOOR), { yaw: Math.PI - 0.35, dist: 4.4, h: 0.3 }),
  shot.closeUp(W(1, "his"), face(COUNT_DOOR), { yaw: Math.PI - 0.3, dist: 2.6 }),
  // 2 the guest room: he locks the door; morning: the gallery of locked doors
  A(W(2, "lock"), [1.4, ROOM.y + 2.4, 8.2], [ROOM_DOOR[0], ROOM.y + 1.0, ROOM_DOOR[2]], 54),
  A(W(2, "morning"), [13.6, CY + 2.3, 5.0], [13.8, CY + 1.1, -4], 52),   // (clear of the north-east tower)
  A(W(2, "locked"), [13.7, CY + 2.1, 5.5], [13.6, CY + 1.1, -5], 54),   // down the arcade
  // 3 out of the window: over his shoulder, the sheer drop
  A(W(3, "window"), [-1.6, ROOM.y + 2.8, 11.6], [-1, ROOM.y + 0.6, 15.5], 54),
  A(W(3, "freeze"), [-3.5, ROOM.y + 3.5, 17.5], [-1, ROOM.y + 1.2, 13.5], 54),
  // 4 the Count crawling head first down the wall: low, looking up the wall
  // from the side, close to the wall: his profile head down, the cape spread like wings
  ((f: number) => { const c = countOnWall(f); return A(f, [c[0] - 6.5, c[1] - 2.5, 17.2], [c[0], c[1] - 0.6, 14.4], 54); })(W(4, "crawling")),
  ((f: number) => { const c = countOnWall(f); return A(f, [c[0] - 3.8, c[1] - 1.6, 16.4], [c[0], c[1] - 0.6, 14.4], 50); })(W(4, "lizard")),
  // 5 garlic and cross; he stops at the doorway; 6-7 his smile, his line
  // back into the room through the open window (never through the wall)
  A(SENT[5] - 4, [WINDOW[0], WINDOW[1] + 0.4, 16.2], [0.5, ROOM.y + 1.0, 10.5], 52),
  A(SENT[5] + 10, [WINDOW[0], WINDOW[1] + 0.4, 13.0], [0.8, ROOM.y + 1.1, 10.4], 52),
  A(W(5, "garlic"), [2.4, ROOM.y + 2.2, 12.6], [BED[0], ROOM.y + 1.4, BED[2] + 0.5], 52),
  A(W(5, "doorway"), [1.2, ROOM.y + 1.9, 11.6], [COUNT_ROOMDOOR[0], ROOM.y + 1.3, COUNT_ROOMDOOR[2]], 50),
  shot.closeUp(W(6, "smiles"), face(COUNT_ROOMDOOR), { yaw: Math.PI / 2 + 0.2, dist: 2.3 }),
  shot.closeUp(W(7, "wish"), face(COUNT_ROOMDOOR), { yaw: Math.PI / 2 + 0.1, dist: 1.9 }),
  // 8 the rope of sheets; daylight
  A(W(8, "rope"), [1.6, ROOM.y + 2.2, 8.0], [IN_ROOM[0], ROOM.y + 0.7, IN_ROOM[2]], 52),
  // 9 noon, the ruined chapel: the box of earth (crane in over the broken roof)
  A(W(9, "chapel"), [-6, CY + 14, 4], [COFFIN[0], CY + 0.5, COFFIN[2]], 54),
  A(W(9, "earth"), [-9.6, CY + 2.6, -2.6], [COFFIN[0], CY + 0.6, COFFIN[2]], 52),
  // 10 the key; his eyes open
  A(W(10, "key"), [-10.2, CY + 1.6, -3.9], [COFFIN[0] + 0.25, CY + 0.6, COFFIN[2] + 0.4], 48),
  A(W(10, "open"), [-10.1, CY + 1.55, -4.3], [-10.65, CY + 0.8, COFFIN[2]], 44),   // his face at the head of the box
  // 11 his face, the question
  shot.closeUp(W(11, "out"), face(IN_CHAPEL), { yaw: Math.PI * 0.15, dist: 2.6 }),
  // 12 night: wolves at the gate; the Count climbing toward the window
  // up out of the roofless chapel and over the south wall, down to the wolves at the gate
  A(SENT[12] - 2, [-11, CY + 11, -3.4], [-6, CY + 3, -14], 54),
  A(SENT[12] + 16, [-2, CY + 24, -10], [0, CY + 2, -26], 54),   // above the gate towers' cones
  A(W(12, "wolves"), [10, CY + 3, -34], [0, CY + 1, -22], 54),
  // the hero's view: out of the window, straight down at the Count climbing toward him
  ((f: number) => { const c = countOnWall(f); return A(f, [WINDOW[0] + 0.9, WINDOW[1] + 1.0, 15.6], [c[0], c[1] + 0.4, 14.5], 56); })(W(12, "climbs")),
  // 13-14 the answer: crane down the cliff to the rushing river
  A(W(13, "Well"), [-22, ROOM.y + 6, 40], [-1, ROOM.y - 8, 14], 56),
  A(W(13, "running"), [-26, 18, 62], [0, 0, 40], 54),
  A(W(14, "running"), [-14, 8, 58], [6, 0, 42], 54),
  // 15 the rope down the cliff, the drop; 16 the Count stops at the water's edge
  ((f: number) => { const h = heroOnRope(f); return A(f, [h[0] - 4.5, h[1] + 1.5, 21], [h[0], h[1] + 0.4, 14.7], 54); })(W(15, "rope")),
  ((f: number) => { const h = heroOnRope(f); return A(f, [h[0] - 4.2, h[1] + 1.2, 20.5], [h[0], h[1] + 0.4, 14.7], 54); })(DROP - 6),
  A(DROP + 12, [-7, 7, 33], [-0.6, 3, 36], 54),
  A(W(16, "edge"), [2.5, 1.5, 37.5], [BANK[0], 1.7, BANK[2] - 0.2], 50),
  // 17 the current carries him away; 18 sunrise over the gorge, end on an aerial
  ((f: number) => { const p = heroInRiver(f); return A(f, [p[0] - 5, 3, p[2] + 7], [p[0], 0.3, p[2]], 52); })(W(17, "away")),
  ((f: number) => { const p = heroInRiver(f); return A(f, [p[0] - 30, 60, p[2] + 70], [p[0] - 10, 6, p[2] - 30], 54); })(Math.min(FRAMES - 1, W(18, "home") + 4)),
]);
export const SWEEPS: { f0: number; f1: number }[] = [
  { f0: W(4, "lizard"), f1: W(5, "garlic") + 2 },     // the whip from the wall, in through the window to the bed
  { f0: SENT[12] - 4, f1: W(12, "wolves") + 2 },   // up out of the chapel, over the wall to the gate
];
export const camAt = filmCamera(CAM_KEYS, FPS);

// ---------------------------------------------------------------- THE STORY
export const STORY: Beat[] = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "spend", note: "a night in Dracula's castle" },
  { kind: "stakes", s: 1, word: "his", note: "the invitation rule does not protect you in his home" },
  { kind: "attempt", s: 2, word: "lock", note: "lock the door" },
  { kind: "rehook", s: 3, word: "freeze", note: "something on the wall" },
  { kind: "rehook", s: 4, word: "lizard", note: "he crawls down the wall head first" },
  { kind: "attempt", s: 5, word: "garlic", note: "garlic and a cross" },
  { kind: "mock", s: 7, word: "wish", note: "you will stay as long as I wish" },
  { kind: "attempt", s: 9, word: "earth", note: "he sleeps in a box of earth" },
  { kind: "headfake", s: 10, word: "open", note: "his eyes open" },
  { kind: "question", s: 11, word: "out", note: "how do you ever get out?" },
  { kind: "rehook", s: 12, word: "climbs", note: "the last night: he climbs to the window" },
  { kind: "reveal", s: 13, word: "Well", note: "a vampire can't cross running water" },
  { kind: "mechanism", s: 14, word: "running", note: "the river never stops running" },
  { kind: "payoff", s: 18, word: "home", note: "his power fades at sunrise; the river carries you home" },
]);
/** the answer: the river is not framed readably before "Well," */
export const SECRETS: Secret[] = [{ name: "the river", at: [0, 0, 42], radius: 10, from: wordOf(13, "vampire") - 4 }];   // the river comes into view as the rule is said
export const WITHHELD: Withheld[] = [];
