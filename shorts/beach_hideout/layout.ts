// beach_hideout · LAYOUT: the clock (timing.ts), the beach on one world map, the story's own clock (castle, moat, cave, raft,
// flamingo, tide, seagull) and the camera keys (one key per thing the narration names, on that word).
// Map (metres, y up, sea at 0): grass and beach houses at z ≤ −10; the sand slopes from y 1.0 (z −10) to the waterline (z ≈ 20);
// the couple's spot (and the sandcastle round it) at (2, 6); the dune with the sand cave at (−16, −5); the sandbar with the
// old lifeguard tower at (30, 50), 0.3 m above the sea at low tide; the sun sets over the sea (+z).
import { WORDS, SENT, TOTAL } from "./timing";
import { shot, follow, tidy, filmCamera, clock } from "../../kit/film/direct";
import { ramp } from "../../kit/character/motion";
import type { CamKey } from "../../kit/camera_path";
import { storyBeats, type Beat, type Secret, type Withheld } from "../../kit/film/story";
export { WORDS, SENT };

export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.6;
export type V3 = [number, number, number];
export const LAND = 1.0;
export const MAINLAND = { x: [-160, 200] as [number, number], z: [-260, -10] as [number, number] };
export const BEACH = { x: [-120, 160] as [number, number], z: [-14, 70] as [number, number] };
export const PLACES = { spot: [2, 0, 6], dune: [-16, 0, -5], tower: [30, 0, 50] } as const;
export const { wordOf, wordF } = clock(WORDS);

/** the dunes along the back of the beach: [x, z, radius, height]; the first one holds the sand cave */
export const DUNES: [number, number, number, number][] = [[-16, -6.5, 5.5, 1.6], [-29, -9, 7, 2.2], [-6, -11, 5, 1.2], [15, -10, 6, 1.7], [33, -9, 8, 2.3], [52, -11, 7, 1.9], [-46, -10, 8, 2.4]];
const sstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** the beach's sand height (no sandbar) */
export const sandH = (x: number, z: number) => {
  let y = LAND + (0.35 - LAND) * sstep(-10, 14, z) + (-0.45 - 0.35) * sstep(14, 24, z) + (-2.6 + 0.45) * sstep(24, 44, z);
  for (const [dx, dz, r, h] of DUNES) y += h * Math.exp(-((x - dx) ** 2 + (z - dz) ** 2) / (r * r));
  return y;
};
/** the sandbar: an oval mound round the tower; its top sinks under the rising tide (s16) */
export const BAR = { x: 30, z: 50, rx: 13, rz: 6.5, top: 0.3 };
export const tideAt = (F: number) => ramp(F, wordOf(16, "tide") - 6, wordOf(16, "water") + 12);
export const barTop = (F: number) => BAR.top - 1.0 * tideAt(F);
/** the tower: stilts on the bar, a platform 3 m up, a hut at the back (−z), the deck at the front (+z, the sunset side), the ladder at −x */
export const TOWER = { x: 30, z: 50, deck: BAR.top + 3.0, w: 3.2 };
export const LADDER_UP = (F: number) => ramp(F, wordOf(15, "ladder") - 4, wordOf(15, "up") + 14);

// ---------- the beach spot: the couple, the castle, the moat ----------
export const SPOT = { x: 2, z: 6 };
export const groundAt = (x: number, z: number) => sandH(x, z);
export const HERO_AT: V3 = [2.6, sandH(2.6, 6), 6], GF_AT: V3 = [1.4, sandH(1.4, 6), 6];
export const CASTLE = { r: 2.4, h: 1.75, t: 0.5 };
export const castleK = (F: number) => ramp(F, wordOf(3, "build") - 6, wordOf(3, "heads") - 2);
/** the wall segment she walks through (the −x side), broken on "through" */
export const breach = (F: number) => ramp(F, wordOf(4, "through") - 2, wordOf(4, "through") + 6);
export const moatK = (F: number) => ramp(F, wordOf(5, "dig") - 4, wordOf(5, "seawater") + 12);
export const MOAT = { r0: 2.95, r1: 3.75 };
/** the pole vault (s6): from outside the moat (−x) over the wall into the castle */
export const VAULT = { a: [-2.6, 0, 7.4] as V3, b: [1.9, 0, 6.9] as V3, f0: wordOf(6, "over") - 12, f1: wordOf(6, "selfie") + 10 };

// ---------- the dune cave (s7-s10) ----------
export const CAVE = { x: -16, z: -4.6, r: 2.3 };
export const caveOpen = (F: number) => ramp(F, wordOf(7, "tunnel") - 4, wordOf(7, "carve") + 6);
export const caveIn = (F: number) => ramp(F, wordOf(8, "caves") - 3, wordOf(8, "caves") + 5);
export const HERO_CAVE: V3 = [-15.4, 0, -4.4], GF_CAVE: V3 = [-16.6, 0, -4.4];

// ---------- the raft and the flamingo (s11-s17) ----------
const lerpPath = (K: [number, [number, number]][], F: number): [number, number] => {
  if (F <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (F <= K[i][0]) { const [f0, a] = K[i - 1], [f1, b] = K[i], k = sstep(f0, f1, F); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
  return K[K.length - 1][1];
};
let RK: [number, [number, number]][] | null = null, FK: [number, [number, number]][] | null = null;
const raftK = () => (RK ??= [[SENT[11] - 30, [5, 19]], [wordOf(11, "paddle"), [6, 21.5]], [wordOf(11, "waves") + 10, [11, 28]], [SENT[12] + 60, [16, 33]],
  [SENT[13] + 30, [20, 37]], [SENT[15], [24, 40.5]], [wordOf(15, "sandbar"), [27.6, 43.6]]]);
const flamK = () => (FK ??= [[wordOf(12, "follows") - 40, [6, 21]], [wordOf(12, "flamingo"), [10, 26.5]], [SENT[13] + 30, [15.5, 33.5]], [SENT[15], [20, 37.5]],
  [wordOf(15, "pull"), [23, 40]], [wordOf(16, "rolls"), [23.5, 40.5]], [wordOf(16, "water") + 10, [16, 31]], [SENT[17] - 10, [9.5, 20.5]]]);
/** a gentle sea bob (the water itself is the kit's sea at y 0) */
export const bob = (F: number, k = 0) => 0.05 * Math.sin(F * 0.09 + k) + 0.025 * Math.sin(F * 0.21 + 2 * k);
export const raftAt = (F: number): V3 => { const [x, z] = lerpPath(raftK(), F); return [x, 0.06 + bob(F), z]; };
export const raftTurn = (F: number) => { const a = raftAt(F - 6), b = raftAt(F + 6); return Math.hypot(b[0] - a[0], b[2] - a[2]) > 0.02 ? Math.atan2(b[0] - a[0], b[2] - a[2]) : 0.6; };
export const flamAt = (F: number): V3 => { const [x, z] = lerpPath(flamK(), F); return [x, 0.05 + bob(F, 1.3), z]; };
export const flamTurn = (F: number) => { const a = flamAt(F - 6), b = flamAt(F + 6); return Math.hypot(b[0] - a[0], b[2] - a[2]) > 0.02 ? Math.atan2(b[0] - a[0], b[2] - a[2]) : 0.7; };
/** the raft is built on "lash" (the driftwood logs roll together), launched from the waterline */
export const raftBuilt = (F: number) => ramp(F, wordOf(11, "lash") - 6, wordOf(11, "raft") + 4);
/** where she stands on shore after the tide (s17), and the seagull's path: in from the sea, the phone off her stick on "steals", away */
export const SHORE_F: V3 = [9.2, sandH(9.2, 18.6), 18.6];
export const GULL = { f0: wordOf(17, "seagull") - 26, hit: wordOf(17, "steals") + 2, f1: SENT[18] + 40 };

/** the sun (its disc over the sea) and the light: golden afternoon → sunset */
export const nightAt = (F: number) => 0.2 + 0.8 * ramp(F, SENT[2] - 20, FRAMES - 80);
/** the sun's elevation over the sea (degrees): low gold → sinking into the water on "sink" */
export const sunAt = (F: number) => 8 - 7.6 * ramp(F, 0, FRAMES - 30);

// ---------- camera ----------
const C = (f: number, pos: V3, target: V3, fov = 50): CamKey => shot.at(f, pos, target, fov);
const hd = (p: V3, dy = 0.95): V3 => [p[0], p[1] + dy, p[2]];
const mid: V3 = [2, sandH(2, 6), 6];
const rf = (F: number, dx: number, dy: number, dz: number): V3 => { const r = raftAt(F); return [r[0] + dx, r[1] + dy, r[2] + dz]; };
const ff = (F: number, dx: number, dy: number, dz: number): V3 => { const r = flamAt(F); return [r[0] + dx, r[1] + dy, r[2] + dz]; };
const cave: V3 = [CAVE.x, sandH(CAVE.x, CAVE.z), CAVE.z];
const TW: V3 = [TOWER.x, TOWER.deck, TOWER.z];

export const CAM_KEYS: CamKey[] = tidy([
  // 0 hook: a close-up of the couple on the towel, the selfie stick poking in between; pull back to the beach on "beach"
  C(0, [2.2, mid[1] + 1.25, 8.4], [2, mid[1] + 0.85, 6], 46),
  C(wordOf(0, "girlfriend"), [2.4, mid[1] + 1.3, 8.9], [2, mid[1] + 0.85, 6], 46),
  C(wordOf(0, "beach"), [6, mid[1] + 3.2, 14.5], [2, mid[1] + 0.8, 5.5], 52),
  C(wordOf(0, "friend"), [1.0, mid[1] + 2.3, 13.4], [0.9, mid[1] + 0.9, 7.0], 50),
  // 1 the friend with her selfie stick (medium), the drone joke on "drone"
  C(wordOf(1, "lost"), [-1.5, mid[1] + 1.7, 11.2], [0.6, mid[1] + 1.2, 7.4], 46),
  C(wordOf(1, "drone"), [-1.8, mid[1] + 1.6, 10.6], [0.6, mid[1] + 1.3, 7.4], 44),
  C(wordOf(1, "selfie"), [-0.6, mid[1] + 1.8, 9.9], [1.0, mid[1] + 1.4, 7.0], 44),
  // 2 the stakes: behind the couple, the low sun over the sea, the waterline creeping
  C(wordOf(2, "quiet"), [2, mid[1] + 3.0, 1.6], [2, mid[1] + 0.4, 9], 52),
  C(wordOf(2, "sunset"), [2.4, mid[1] + 3.4, 0.4], [6, 2.5, 60], 56),
  C(wordOf(2, "tide"), [4, mid[1] + 2.0, 4], [8, 0.0, 22], 54),
  // 3 the sandcastle rises round them: crane up the walls on "heads"
  C(wordOf(3, "build"), [7.5, mid[1] + 1.8, 11.5], [2, mid[1] + 0.9, 6], 52),
  C(wordOf(3, "sandcastle"), [8.5, mid[1] + 3.6, 12.5], [2, mid[1] + 1.0, 6], 54),
  C(wordOf(3, "heads"), [6.5, mid[1] + 5.4, 11], [2, mid[1] + 0.8, 6], 54),
  // 4 she walks through the wall (−x side) and sits between them
  C(wordOf(4, "walks"), [-3.6, mid[1] + 2.6, 12.2], [0, mid[1] + 0.9, 6.2], 52),
  C(wordOf(4, "through"), [-2.8, mid[1] + 2.3, 10.8], [-0.4, mid[1] + 1.0, 6.2], 50),
  C(wordOf(4, "between"), [2.2, mid[1] + 6.4, 8.6], [2, mid[1] + 0.5, 6], 50),
  // 5 the moat: low across the water
  C(wordOf(5, "moat"), [6.5, mid[1] + 1.1, 11.8], [2, mid[1] + 0.3, 6.5], 52),
  C(wordOf(5, "seawater"), [5.2, mid[1] + 2.2, 12.6], [2, mid[1] + 0.4, 6.3], 54),
  // 6 the pole vault: follow her arc from the side
  C(VAULT.f0 - 6, [-0.6, mid[1] + 1.6, 14.0], [-1.6, mid[1] + 1.2, 7.4], 52),
  C(wordOf(6, "selfie"), [0.6, mid[1] + 2.4, 14.4], [0.6, mid[1] + 2.2, 7.1], 54),
  C(VAULT.f1 + 8, [1.6, mid[1] + 2.6, 12.6], [1.8, mid[1] + 0.9, 6.6], 50),
  // 7 the dune: push into the tunnel, the cave lit by a lantern
  C(wordOf(7, "tunnel"), [-11.5, cave[1] + 2.6, 4.5], [CAVE.x, cave[1] + 1.0, CAVE.z], 52),
  C(wordOf(7, "dune"), [-13.5, cave[1] + 1.7, 1.6], [CAVE.x, cave[1] + 0.9, CAVE.z], 50),
  C(wordOf(7, "cave"), [-15.6, cave[1] + 1.2, -0.6], [CAVE.x, cave[1] + 0.7, CAVE.z - 0.4], 50),
  // 8 she sits on top; the roof caves in
  C(wordOf(8, "sits"), [-12.4, cave[1] + 2.6, 2.4], [CAVE.x, cave[1] + 2.0, CAVE.z], 52),
  C(wordOf(8, "caves"), [-13.2, cave[1] + 2.2, 2.6], [CAVE.x, cave[1] + 1.0, CAVE.z], 52),
  // 9 she laughs, filming them buried; 10 his face, sand to the chin
  C(wordOf(9, "date"), [-18.8, cave[1] + 1.8, 0.4], [CAVE.x, cave[1] + 1.6, CAVE.z], 48),
  C(wordOf(9, "laughs"), [-18.4, cave[1] + 1.6, 0.2], [CAVE.x - 0.2, cave[1] + 1.5, CAVE.z], 46),
  C(wordOf(10, "lose"), [-14.6, cave[1] + 0.9, -2.6], [HERO_CAVE[0], cave[1] + 0.45, HERO_CAVE[2]], 44),
  C(wordOf(10, "good"), [-14.9, cave[1] + 1.0, -2.3], [HERO_CAVE[0], cave[1] + 0.45, HERO_CAVE[2]], 44),
  // 11 the raft (driftwood lashed at the waterline), paddled out past the waves
  C(wordOf(11, "lash"), [1, 1.8, 17], [5, 0.4, 19.5], 50),
  C(wordOf(11, "raft"), [1.4, 2.0, 17.6], [5.5, 0.3, 20.3], 50),
  ...follow(wordOf(11, "paddle"), SENT[12] + 10, (f) => rf(f, 0, 0.7, 0), [-5, 2.6, -4.2], 52, 18),
  // 12 the flamingo behind the raft: reveal it on "flamingo", then both
  C(wordOf(12, "giant"), rf(wordOf(12, "giant"), -5.8, 2.4, -5.2), ff(wordOf(12, "giant"), 0, 0.9, 0), 50),
  ...follow(wordOf(12, "flamingo"), SENT[13] - 6, (f) => ff(f, 0, 1.0, 0), [-3.4, 1.6, -2.6], 46, 14),
  // 13 his grin at the water ("the tide is not your enemy")
  C(wordOf(13, "tide"), rf(wordOf(13, "tide"), 1.3, 1.6, 2.3), rf(wordOf(13, "tide"), 0.3, 1.0, 0), 46),
  C(wordOf(13, "enemy"), rf(wordOf(13, "enemy"), 1.1, 1.5, 2.0), rf(wordOf(13, "enemy"), 0.3, 1.0, 0), 44),
  // 14 aerial over the beach, the sandbar and the tower; the sea "swallows the beach"
  C(wordOf(14, "twice"), [-4, 16, 14], [22, 0, 40], 56),
  C(wordOf(14, "beach"), [0, 18, 6], [16, 0, 30], 58),
  C(wordOf(14, "spot"), [16, 12, 30], [30, 2, 50], 54),
  // 15 the raft lands on the sandbar; the tower; they pull the ladder up
  C(wordOf(15, "tower"), [20, 2.6, 38], [30, 2.4, 50], 52),
  C(wordOf(15, "sandbar"), [21.5, 1.8, 40], [28, 1.3, 46], 50),
  C(wordOf(15, "pull"), [24, 2.6, 43.5], [TW[0] - 1.3, TW[1] + 0.5, TW[2]], 50),
  C(wordOf(15, "up"), [23.5, 4.4, 44.5], [TW[0] - 1.0, TW[1] + 0.4, TW[2]], 52),
  // 16 the tide rolls in: the bar goes under, the flamingo is pushed back to shore
  C(wordOf(16, "tide"), [16, 8, 34], [27, 0.5, 47], 54),
  C(wordOf(16, "sandbar"), [18, 6.5, 37], [29, 0.4, 49], 54),
  C(wordOf(16, "water"), [14, 7.5, 32], [24, 0.6, 43], 56),
  // 17 she is stuck on shore; the seagull steals the phone
  C(wordOf(17, "stuck"), [12.6, SHORE_F[1] + 1.8, 23.6], [SHORE_F[0], SHORE_F[1] + 1.1, SHORE_F[2]], 48),
  C(wordOf(17, "seagull"), [13, SHORE_F[1] + 2.0, 23.8], [SHORE_F[0] + 0.4, SHORE_F[1] + 1.9, SHORE_F[2]], 48),
  C(wordOf(17, "steals"), [12.8, SHORE_F[1] + 2.0, 23.4], [SHORE_F[0] + 0.5, SHORE_F[1] + 2.0, SHORE_F[2]], 46),
  C(wordOf(17, "stick"), [12.4, SHORE_F[1] + 2.4, 23.2], [SHORE_F[0] + 1.6, SHORE_F[1] + 2.6, SHORE_F[2] + 1], 50),
  // 18 the couple on the tower, the sun sinking into the sea; end on an aerial pull-back over the sunset sea
  C(wordOf(18, "finally"), [TW[0] - 1.2, TW[1] + 1.7, TW[2] - 4.2], [TW[0], TW[1] + 0.9, TW[2] + 2], 50),
  C(wordOf(18, "sun"), [TW[0] - 0.6, TW[1] + 2.4, TW[2] - 6.5], [TW[0] + 4, 3, TW[2] + 60], 54),
  C(FRAMES - 1, [TW[0] - 4, TW[1] + 10, TW[2] - 24], [TW[0] + 3, 6, TW[2] + 60], 56),
]);
/** fast flights the checker allows */
export const SWEEPS: { f0: number; f1: number }[] = [
  { f0: SENT[7] - 30, f1: wordOf(7, "tunnel") + 2 },
  { f0: wordOf(10, "good"), f1: wordOf(11, "lash") + 2 },
  { f0: SENT[13] - 14, f1: wordOf(13, "tide") + 2 },
  { f0: wordOf(13, "enemy"), f1: wordOf(14, "twice") + 4 },
  { f0: SENT[17] - 12, f1: wordOf(17, "stuck") + 2 },
  { f0: wordOf(17, "stick"), f1: wordOf(18, "finally") + 2 },
];
export const camAt = filmCamera(CAM_KEYS, FPS);

/** THE STORY (references/storytelling.md): one beat per turn on its word */
export const STORY: Beat[] = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "girlfriend", note: "a couple on a towel; a selfie stick pokes in between them" },
  { kind: "rehook", s: 1, word: "drone", note: "she lost her drone in the waterfall (the first film)" },
  { kind: "stakes", s: 2, word: "sunset", note: "one quiet sunset before the tide" },
  { kind: "attempt", s: 3, word: "sandcastle", note: "a castle with walls over their heads" },
  { kind: "rehook", s: 4, word: "through", note: "she walks through the wall" },
  { kind: "attempt", s: 5, word: "moat", note: "a moat full of seawater" },
  { kind: "rehook", s: 6, word: "selfie", note: "she pole-vaults over it" },
  { kind: "attempt", s: 7, word: "tunnel", note: "a secret sand cave in the dune" },
  { kind: "rehook", s: 8, word: "caves", note: "the roof caves in" },
  { kind: "mock", s: 9, word: "date", note: "a date or a dig site?" },
  { kind: "rehook", s: 10, word: "lose", note: "how do you lose her?" },
  { kind: "attempt", s: 11, word: "raft", note: "a driftwood raft past the waves" },
  { kind: "headfake", s: 12, word: "flamingo", note: "she follows on a flamingo float" },
  { kind: "mechanism", s: 14, word: "twice", note: "the sea swallows the beach twice a day" },
  { kind: "reveal", s: 15, word: "tower", note: "the lifeguard tower on the sandbar" },
  { kind: "payoff", s: 16, word: "water", note: "the sandbar turns into deep water" },
  { kind: "rehook", s: 17, word: "steals", note: "a seagull steals her phone" },
  { kind: "payoff", s: 18, word: "sun", note: "the sunset, alone" },
]);
export const SECRETS: Secret[] = [];
export const WITHHELD: Withheld[] = [
  { name: "the tide covers the sandbar", shown: (F) => tideAt(F) > 0.02, from: wordOf(16, "tide") - 6 },
  { name: "the seagull takes the phone", shown: (F) => F > GULL.hit, from: wordOf(17, "steals") },
];
