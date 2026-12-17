// helicopter · LAYOUT: the clock (timing.ts), the places on one world map, the story clock (every moving part of the machine as a
// pure function of the frame) and the camera keys (one key per thing the narration names, on that word).
import { WORDS, SENT, TOTAL } from "./timing";
import { shot, follow, tidy, filmCamera, clock } from "../../kit/film/direct";
import type { CamKey } from "../../kit/camera_path";
import { storyBeats, type Beat, type Secret, type Withheld } from "../../kit/film/story";
export { WORDS, SENT };

/** D_SCALE 0.6: the toon characters (≈ 2.4 heads) stand ≈ 1.45 m tall; the film holds 1.2 s after the last word */
export const FPS = 30, FRAMES = TOTAL + 36, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.6;
export type V3 = [number, number, number];
export const LAND = 1.6;
export const MAINLAND = { x: [-140, 200] as [number, number], z: [-260, 60] as [number, number] };
/** the mesa peak the pilot is stuck on (top radius, height above the land) */
export const MESA = { r: 6.5, rBase: 10, h: 12 };
/** the places: the peak top, the boulder field, the meadow helipad */
export const PLACES = { peak: [0, LAND + MESA.h, 0], rocks: [34, LAND, -6], pad: [62, LAND, -16] } as const;
export type Place = keyof typeof PLACES;
export const { wordOf, wordF } = clock(WORDS);

// ---------------- the machine (metres, its own frame: origin on the ground under the seat, nose toward +z) ----------------
export const RIG = { seatY: 0.55, legY: 0.0, mastY: 2.15, blade: 2.3, tail: 3.4, tailY: 0.95, skidLift: 0.32 };

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
export const rampF = (F: number, a: number, b: number) => sm((F - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

/** when each part arrives (on the word that names it) */
export const T = {
  plank: wordOf(0, "spinning") - 2,
  spin0: wordOf(0, "spinning"),
  carve: wordOf(2, "carve"), tilted: wordOf(2, "tilted"),
  down: wordOf(3, "down"), up: wordOf(3, "up"),
  rotor: wordOf(4, "rotor"),
  rise: wordOf(5, "rise"), spins: wordOf(5, "spins"),
  tail: wordOf(6, "tail"), fan: wordOf(6, "fan"), back: wordOf(6, "back"),
  tailRotor: wordOf(7, "tail"), upDown: wordOf(7, "up"), dn: wordOf(7, "down"),
  stick: wordOf(8, "stick"), tilts: wordOf(8, "tilts"),
  lean: wordOf(9, "lean"), forward: wordOf(9, "fly"),
  cyclic: wordOf(10, "cyclic"),
  rocks: wordOf(11, "rocks"), tip: wordOf(11, "tip"),
  tubes: wordOf(12, "tubes"), skids: wordOf(13, "skids"),
  without: wordOf(14, "without"), mistake: wordOf(14, "mistake"),
  stops: wordOf(15, "stops"), rushing: wordOf(15, "rushing"), maple: wordOf(15, "maple"),
  land: wordOf(16, "land"), safely: wordOf(16, "safely"),
  ladder: wordOf(17, "ladder"), light: wordOf(17, "searchlight"), goat: wordOf(17, "goat"), wont: wordOf(17, "won't"),
  rescue: wordOf(18, "rescue"),
  done: wordOf(19, "done"), built: wordOf(19, "built"),
};
/** the parts' growth 0..1 (sets.ts draws them, checks.ts withholds them) */
export const parts = (F: number) => ({
  plank: rampF(F, T.plank - 6, T.plank + 6),
  carve: rampF(F, T.carve, T.tilted + 6),
  tail: rampF(F, T.tail - 4, T.tail + 14), fan: rampF(F, T.fan - 4, T.fan + 6),
  stick: rampF(F, T.stick - 5, T.stick + 4),
  skids: rampF(F, T.tubes - 4, T.tubes + 10),
  ladder: rampF(F, T.ladder - 4, T.ladder + 18), light: rampF(F, T.light - 3, T.light + 3),
});
/** the engine runs from the start until "stops" (a cough, then nothing) */
export const engineOn = (F: number) => 1 - rampF(F, T.stops - 2, T.stops + 10);

/** rotor speed (rad/f) and its angle: integrated once per frame at load (a pure function of F) */
const omega = (F: number) => 0.52 * rampF(F, T.spin0 - 2, T.spin0 + 24) * (1 - 0.35 * rampF(F, T.safely, T.safely + 70));
const ROT: number[] = []; { let a = 0; for (let f = 0; f <= FRAMES + 2; f++) { ROT.push(a); a += omega(f); } }
export const rotorAngle = (F: number) => ROT[Math.max(0, Math.min(ROT.length - 1, Math.round(F)))];
export const rotorSpeed = omega;
export const fanAngle = (F: number) => 1.4 * F * rampF(F, T.fan, T.fan + 10);

/** the flight: ground points of the machine through the film (world metres, the origin under the seat) */
const PEAK = PLACES.peak as unknown as V3, ROCKS = PLACES.rocks as unknown as V3, PAD = PLACES.pad as unknown as V3;
const ON_ROCKS: V3 = [ROCKS[0], ROCKS[1], ROCKS[2]];
/** where the machine stands at frame F, its heading (character turn convention: 0 = nose to +z) and tilt */
export function craftAt(F: number): { p: V3; yaw: number; pitch: number; roll: number; disc: number } {
  const yaw0 = Math.PI / 2 - 0.1;                                       // nose toward the boulder field (+x)
  // 1 · the hop up on "up" and the rise
  let y = PEAK[1] + 2.4 * rampF(F, T.up - 4, T.up + 26) + 1.6 * rampF(F, T.rise - 6, T.spins + 10);
  // 2 · "only go up and down": up on "up", down on "down"
  y += 1.4 * rampF(F, T.upDown - 6, T.upDown + 8) - 1.4 * rampF(F, T.dn - 6, T.dn + 10);
  let p: V3 = [PEAK[0], y, PEAK[2]];
  // 3 · the chair spins the other way (two turns, then the tail stops it)
  const spin = -4 * Math.PI * Math.pow(rampF(F, T.spins - 8, T.back + 4), 1.3), toRocks = Math.atan2(ROCKS[0] - PEAK[0], ROCKS[2] - PEAK[2]);
  // 4 · lean the blades forward → fly to the boulder field, land on "rocks"
  const k1 = rampF(F, T.forward - 8, T.rocks - 6), hop = Math.sin(Math.PI * k1);
  p = lerp3(p, ON_ROCKS, k1); p[1] += 3.2 * hop;
  let yaw = yaw0 + spin + (toRocks - yaw0) * k1;
  // 5 · up again for the long glide, the engine stops over the meadow, the blades keep turning, down on "land"
  const up2 = rampF(F, T.without - 10, T.mistake + 24), glide = rampF(F, T.mistake - 10, T.land + 2), dn2 = rampF(F, T.stops + 4, T.land + 2);
  const hi: V3 = [lerp(ON_ROCKS[0], PAD[0], glide), lerp(ON_ROCKS[1], PAD[1], glide) + 16 * up2 * (1 - dn2), lerp(ON_ROCKS[2], PAD[2], glide)];
  if (F >= T.without - 10) { p = hi; yaw = lerp(toRocks, Math.atan2(PAD[0] - ROCKS[0], PAD[2] - ROCKS[2]) - 0.5, rampF(F, T.without, T.stops)); }
  // the skids lift the chair legs off the ground
  p[1] += RIG.skidLift * parts(F).skids;
  // tilt: the disc forward when flying, a nod forward on "lean"; the tip-over on the rocks, righted by the skids
  const disc = 0.1 * Math.sin(Math.PI * rampF(F, T.tilts - 6, T.lean - 6)) + 0.22 * rampF(F, T.lean - 4, T.lean + 8) * (1 - rampF(F, T.rocks - 16, T.rocks))
    + 0.16 * Math.sin(Math.PI * glide) * (1 - dn2);
  const pitch = 0.45 * disc;
  const roll = 0.42 * Math.pow(rampF(F, T.tip - 4, T.tip + 8), 2) * (1 - rampF(F, T.tubes, T.tubes + 12));
  p[1] += 0.36 * Math.sin(roll);                                       // tips on the edge of its legs, not into the ground
  return { p, yaw, pitch, roll, disc };
}
/** the craft frame: a local point (metres, nose +z) → world */
export const craftPoint = (F: number, l: V3): V3 => {
  const c = craftAt(F), cr = Math.cos(c.roll), sr = Math.sin(c.roll), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch), cy = Math.cos(c.yaw), sy = Math.sin(c.yaw);
  // roll about the nose axis (z), then pitch nose-down about x, then yaw about y  (same order as sets.ts: rotation "YXZ")
  let [x, y, z] = l; [x, y] = [x * cr - y * sr, x * sr + y * cr]; [y, z] = [y * cp - z * sp, y * sp + z * cp];
  return [c.p[0] + x * cy + z * sy, c.p[1] + y, c.p[2] - x * sy + z * cy];
};
/** the goat: grazes by the pad, walks to the ladder on "goat", plants its feet and turns away on "won't" */
export const GOAT = { home: [PAD[0] + 4.2, LAND, PAD[2] + 3.4] as V3 };
export const goatAt = (F: number): { p: V3; yaw: number; refuse: number; walk: number } => {
  const lad = craftPoint(F, [1.25, 0, 0.1]), aim: V3 = [lad[0] + 1.3, LAND, lad[2] + 0.9];
  const k = rampF(F, T.goat - 30, T.wont - 4), p = lerp3(GOAT.home, aim, k);
  const toward = Math.atan2(aim[0] - GOAT.home[0], aim[2] - GOAT.home[2]), refuse = rampF(F, T.wont, T.wont + 10), c = camAt(F).pos;
  let toCam = Math.atan2(c[0] - p[0], c[2] - p[2]); while (toCam - toward > Math.PI) toCam -= 2 * Math.PI; while (toCam - toward < -Math.PI) toCam += 2 * Math.PI;
  return { p, yaw: toward + (toCam - toward) * refuse + 0.4 * (1 - k), refuse, walk: (F > T.goat - 30 && F < T.wont - 4) ? 1 : 0 };
};
/** maple seeds falling past the craft on "maple" (world metres) */
export const SEEDS = [0, 1, 2, 3].map((i) => ({ from: [PAD[0] - 6 + i * 2.2, LAND + 14 + i * 0.9, PAD[2] + 4 - i] as V3, f0: T.maple - 60 + i * 7 }));
export const seedAt = (i: number, F: number) => { const s = SEEDS[i], t = Math.max(0, F - s.f0); return { p: [s.from[0] + 0.9 * Math.sin(t * 0.05 + i), Math.max(LAND + 0.05, s.from[1] - 0.075 * t), s.from[2] + 0.6 * Math.cos(t * 0.04 + i)] as V3, spin: t * 0.55, on: F > s.f0 }; };

// ---------------- the camera: one key per named thing, on its word ----------------
const P = (p: Place, x: number, y: number, z: number): V3 => [PLACES[p][0] + x, PLACES[p][1] + y, PLACES[p][2] + z];
const C = (F: number, l: V3) => craftPoint(F, l);
const face = (F: number) => C(F, [0, 1.42, 0.05]), mid = (F: number) => C(F, [0, 1.15, -0.4]);
/** a key at angle `yaw` round the machine (world yaw), `dist` away, `h` above the aim point */
const around = (f: number, aim: V3, yaw: number, dist: number, h: number, fov = 52): CamKey => shot.at(f, [aim[0] + Math.sin(yaw) * dist, aim[1] + h, aim[2] + Math.cos(yaw) * dist], aim, fov);
const Y = 0.75; // the camera's usual side: the pilot's front-left, so the face reads

export const CAM_KEYS: CamKey[] = tidy([
  // 0 · hook: the pilot's face on frame 0; pull back to the peak on "mountain", the sign on "runway", the parts on their words
  shot.closeUp(0, face(0), { yaw: Y, dist: 2.7, lookUp: -0.12 }),
  around(wordOf(0, "stuck"), face(wordOf(0, "stuck")), Y + 0.1, 3.4, 0.4, 50),
  around(wordOf(0, "mountain"), P("peak", 0, -2, 0), Y + 0.25, 26, 5, 56),
  around(wordOf(0, "runway"), P("peak", -2.4, 1.1, 3.2), -0.45, 9, 1.3, 54),
  around(wordOf(0, "plank"), C(wordOf(0, "plank"), [0, 1.8, 0]), Y + 0.2, 5.2, 1.6, 54),
  around(wordOf(0, "chair"), C(wordOf(0, "chair"), [0, 0.7, 0]), Y + 0.05, 3.6, 0.6, 52),
  around(wordOf(0, "engine"), C(wordOf(0, "engine"), [0, 0.5, -0.6]), Y - 0.5, 3.4, 0.5, 52),
  around(wordOf(0, "helicopter"), mid(wordOf(0, "helicopter")), Y + 0.1, 7.2, 1.8, 54),
  // 1 · the plank slices the air: nowhere (a face to camera)
  around(wordOf(1, "slices"), C(wordOf(1, "slices"), [0, 2.0, 0]), Y + 0.3, 4.8, 1.2, 54),
  around(wordOf(1, "nowhere"), face(wordOf(1, "nowhere")), Y, 2.8, 0.3, 48),
  // 2 · carve it into tilted blades (close on the blade root)
  around(wordOf(2, "carve"), C(wordOf(2, "carve"), [0.9, RIG.mastY, 0]), Y + 0.4, 3.6, 0.8, 50),
  around(wordOf(2, "blades"), C(wordOf(2, "blades"), [0, RIG.mastY, 0]), Y + 0.6, 4.6, 0.6, 52),
  // 3 · air down (low, the grass flattening), you go up
  around(wordOf(3, "down"), C(wordOf(3, "down"), [0, 0.6, 0]), Y + 0.2, 6.4, 0.2, 54),
  around(wordOf(3, "up"), mid(wordOf(3, "up") + 12), Y + 0.15, 7.5, -0.6, 54),
  // 4 · "This is a main rotor": the whole machine in frame
  around(wordOf(4, "rotor"), C(wordOf(4, "rotor"), [0, 1.4, 0]), Y + 0.3, 8.5, 0.8, 54),
  // 5 · it spins the other way (from above-front, the turn reads)
  around(wordOf(5, "rise"), mid(wordOf(5, "rise")), Y + 0.35, 8, 0.4, 54),
  around(wordOf(5, "spins"), mid(wordOf(5, "spins") + 10), Y + 0.4, 7, 2.6, 56),
  around(wordOf(5, "way"), mid(wordOf(5, "way")), Y + 0.45, 7, 2.6, 56),
  // 6 · the long tail and the fan (from the side the tail grows)
  around(wordOf(6, "tail"), C(wordOf(6, "tail"), [0, 1.0, -1.6]), Y - 0.9, 7, 1.4, 54),
  around(wordOf(6, "fan"), C(wordOf(6, "fan"), [0, RIG.tailY, -RIG.tail]), Y - 1.2, 4.2, 0.6, 52),
  around(wordOf(6, "back"), mid(wordOf(6, "back")), Y - 0.6, 7.5, 1.0, 54),
  // 7 · "This is a tail rotor"; only up and down
  around(wordOf(7, "rotor"), C(wordOf(7, "rotor"), [0, 1.1, -1.4]), Y - 0.3, 8.2, 0.8, 54),
  around(wordOf(7, "only"), mid(wordOf(7, "only")), Y + 0.05, 8.6, 0.6, 54),
  around(wordOf(7, "up"), mid(wordOf(7, "up") + 6), Y + 0.1, 9, 0.4, 54),
  around(wordOf(7, "down"), mid(wordOf(7, "down") + 8), Y + 0.15, 9, 0.6, 54),
  // 8 · the stick (on the hand), it tilts the blades
  around(wordOf(8, "stick"), C(wordOf(8, "stick"), [-0.05, 0.85, 0.4]), Y + 0.15, 2.4, 0.5, 48),
  around(wordOf(8, "blades"), C(wordOf(8, "blades"), [0, 1.7, 0]), Y + 0.3, 6.5, 1.0, 54),
  // 9 · lean them forward and fly forward: follow from the same function that moves it
  around(wordOf(9, "lean"), mid(wordOf(9, "lean")), Y + 0.4, 6.5, 0.6, 54),
  ...follow(T.forward + 6, T.cyclic - 6, (f) => mid(f), [-3, 2.2, 9.5], 54, 22),
  // 10 · "This is the cyclic": the tilted disc whole, mid-flight
  around(wordOf(10, "cyclic"), mid(wordOf(10, "cyclic")), 0.35, 10, 1.5, 54),
  // 11 · on the rocks; the chair legs tip over
  around(wordOf(11, "rocks"), C(wordOf(11, "rocks"), [0, 0.6, 0]), 0.45, 8, 2.2, 54),
  around(wordOf(11, "tip"), C(wordOf(11, "tip") + 10, [0, 0.6, 0]), 0.1, 5, 0.6, 52),
  // 12-13 · two long tubes: skids (low, on the tubes)
  around(wordOf(12, "tubes"), C(wordOf(12, "tubes"), [0, 0.3, 0]), 0.3, 4.6, 0.5, 52),
  around(wordOf(13, "skids"), C(wordOf(13, "skids"), [0, 0.25, 0]), 0.75, 4.2, -0.05, 52),
  // 14 · up again; blades that spin without the engine (the engine on frame)
  around(wordOf(14, "blades"), mid(wordOf(14, "blades")), 0.4, 7, 1.0, 54),
  around(wordOf(14, "engine"), C(wordOf(14, "engine"), [0, 0.5, -0.5]), 0.6, 5.5, 0.4, 52),
  around(wordOf(14, "mistake"), mid(wordOf(14, "mistake")), 0.45, 9, 1.0, 54),
  // 15 · the engine stops (close), the rushing air, the maple seed
  around(wordOf(15, "stops"), C(wordOf(15, "stops"), [0, 0.5, -0.5]), 0.7, 4.4, 0.6, 50),
  around(wordOf(15, "turning"), mid(wordOf(15, "turning")), 0.4, 8.5, 2.6, 54),
  around(wordOf(15, "maple"), mid(wordOf(15, "maple")), 0.15, 10, 1.4, 54),
  // 16 · and you land safely
  around(wordOf(16, "safely"), C(wordOf(16, "safely"), [0, 0.9, 0]), 0.35, 8.5, 1.6, 54),
  // 17 · the rope ladder, the searchlight, the goat
  around(wordOf(17, "ladder"), C(wordOf(17, "ladder"), [1.0, 0.6, 0.1]), 1.25, 5, 0.9, 52),
  around(wordOf(17, "searchlight"), C(wordOf(17, "searchlight"), [0, 0.3, 0.9]), 0.75, 4.6, 0.3, 52),
  around(wordOf(17, "goat"), C(wordOf(17, "goat"), [1.6, 0.5, 0.4]), 1.1, 6.2, 0.9, 52),
  around(wordOf(17, "in"), C(wordOf(17, "in"), [1.3, 0.6, 0.4]), 1.0, 5.2, 0.5, 50),
  // 18 · every rescue helicopter: the whole machine, hero low angle
  around(wordOf(18, "rescue"), C(wordOf(18, "rescue"), [0.4, 1.3, 0]), 0.8, 9, -0.3, 54),
  // 19 · well done, pilot (the face); the aerial pull-back over the whole world, the last word on the widest view
  around(wordOf(19, "pilot"), face(wordOf(19, "pilot")), 0.75, 2.6, 0.3, 48),
  around(wordOf(19, "built"), C(wordOf(19, "built"), [0, 1.2, 0]), 0.7, 9, 3, 54),
  shot.aerial(wordOf(19, "helicopter"), P("pad", -6, 1, 2), { yaw: 0.6, dist: 34, h: 16 }),
  shot.aerial(FRAMES - 1, P("pad", -9, 2, 3), { yaw: 0.55, dist: 62, h: 28 }),
]);
/** fast flights the checker allows */
export const SWEEPS: { f0: number; f1: number }[] = [];
export const camAt = filmCamera(CAM_KEYS, FPS);
export const nightAt = (_F: number) => 0;

/** THE STORY (references/storytelling.md): a build-it fable, shape B: each fix makes a new problem; the payoff is the whole machine */
export const STORY: Beat[] = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "helicopter", note: "a plank on a chair with an engine is a helicopter?" },
  { kind: "stakes", s: 0, word: "mountain", note: "stuck on a peak with no way down" },
  { kind: "question", s: 0, word: "engine", note: "how does a spinning stick lift a chair?" },
  { kind: "attempt", s: 1, word: "nowhere", note: "a flat spinning plank does nothing" },
  { kind: "rehook", s: 5, word: "spins", note: "the chair spins the other way" },
  { kind: "rehook", s: 7, word: "only", note: "you can only go up and down" },
  { kind: "headfake", s: 11, word: "tip", note: "it flies, it lands... and the chair legs tip over on the rocks" },
  { kind: "mechanism", s: 15, word: "turning", note: "the engine stops; rushing air keeps the blades turning" },
  { kind: "reveal", s: 15, word: "maple", note: "like a falling maple seed: it lands safely" },
  { kind: "payoff", s: 19, word: "helicopter", note: "the whole rescue helicopter, seen whole from the air" },
]);
export const SECRETS: Secret[] = [];
/** every part appears on its own word, never before */
export const WITHHELD: Withheld[] = [
  { name: "blades", shown: (F) => parts(F).carve > 0.01, from: T.carve - 2 },
  { name: "tail", shown: (F) => parts(F).tail > 0.01, from: T.tail - 6 },
  { name: "stick", shown: (F) => parts(F).stick > 0.01, from: T.stick - 6 },
  { name: "skids", shown: (F) => parts(F).skids > 0.01, from: T.tubes - 6 },
  { name: "engine stop", shown: (F) => engineOn(F) < 0.99, from: T.stops - 4 },
  { name: "rescue kit", shown: (F) => parts(F).ladder > 0.01, from: T.ladder - 6 },
];
