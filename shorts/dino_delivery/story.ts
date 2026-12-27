// dino_delivery · THE STORY IN KEYS: seg(place, line, word, [[line, word, what changes, frames after the word], ...]). Metres; yaw 0 = +z, PI/2 = +x (he always travels toward +x).
import { POV } from "./pov"; import { WORDS, SENT, TOTAL } from "./timing"; import { clock } from "../../kit/film/direct"; import { ACTS, isRide, story, type Act, type Cam, type DinoAt, type Person } from "./stage"; import { cabinAt } from "./sets_geo"; import type { DinoName, DinoPose } from "./dinos";
import { B_ANGRY as ANG, B_DETERMINED as DET, B_LAUGH as LAU, B_LOOK_UP as UP, B_NEUTRAL as NEU, B_SAD as SAD, B_SMILE as SMI, B_SQUINT as SQU, B_SURPRISED as SUR } from "../../kit/character/bean/style"; import type { Face } from "../../kit/character/skeleton";
export const { wordOf } = clock(WORDS); const S = story(wordOf, SENT, TOTAL), { seg } = S, E = Math.PI / 2, D = 0.56, PI = Math.PI;
const B = (x: number, z = 0, more = {}) => ({ b: { at: [x, z] as [number, number], yaw: E, y: 0.03, pitch: 0, roll: 0, ...more } }), R = (act: Act, face: Face, more = {}) => ({ h: { act, face, at: [0, 0] as [number, number], yaw: E, bag: true, look: undefined, nod: 0, turn: 0, hold: "none" as const, ...more } }), H = (act: Act, face: Face, x: number, z: number, yaw: number, more = {}) => ({ h: { act, face, at: [x, z] as [number, number], yaw, y: 0, nod: 0, turn: 0, hold: "none" as const, look: undefined, bag: true, ...more } });
const d = (k: DinoName, x: number, z: number, yaw: number, pose: DinoPose = {}, more: Partial<DinoAt> = {}): DinoAt => ({ k, at: [x, z], yaw, pose, ...more }), p = (who: string, x: number, z: number, yaw: number, act: Act = "stand", face: Face = NEU, more: Partial<Person> = {}): Person => ({ who, at: [x, z], yaw, act, face, ...more });
/** over his eyes onto the phone in his right hand */
const pov = (act: Act, x: number, z: number, yaw: number, far = 0.62, y0 = 0, side = 0.1): Cam => { const a = ACTS[act], r = a.hr[0] * D, u = (a.y + a.hr[1] + 0.26) * D + y0, f = (a.z + a.hr[2] + 0.12) * D, c = Math.cos(yaw), s = Math.sin(yaw), W = (q: number, h: number, e: number) => [x - q * c + e * s, h, z + q * s + e * c]; void isRide; const cam = [...W(r + side, u + far * 0.74, f - far * 0.72), ...W(r, u, f), 46] as Cam; POV.add(cam.join()); return cam; };
const gone = null;

// 1 ── HOOK ---------------------------------------------------------------------------------------------------------------------------
seg("gate", 1, "", [
  [1, "thirty", { cam: [5.6, 1.25, 1.7, 3.1, 1.32, 0, 40], ...B(3), ...R("rideFind", SMI, { hold: "pizza", look: [0.2, 0] }), v: { flash: 0.1 }, d: { rex: d("trex", 23, -9, 0.9, { jaw: 0.3, anger: 0.4, glow: 0.8 }) } }, 0],
  [1, "dinosaur", { cam: [-3.4, 1.25, 3.0, 7.4, 3.0, -0.8, 50], v: { flash: 1 }, h: { act: "ride", hold: "none", face: NEU }, d: { rex: d("trex", 16.5, 0.4, -E - 0.35, { jaw: 0.7, anger: 1, glow: 1, neck: 0.1 }) } }],
]);
seg("gate", 2, "", [
  [2, "Eleven", { cam: [-11.5, 1.1, -1.2, -4, 0.6, -3.7, 46], d: {}, v: { flash: 0.1 } }, 6],
  [2, "back", { cam: [-1.5, 0.62, -2.2, -4.6, 0.55, -3.8, 40], v: { flash: 0.6 } }],
]);
seg("fog", 3, "", [
  [3, "dinosaurs", { cam: [-2, 5.6, 14, 0, 2.2, -6, 54], d: { a: d("trex", -9, -10, 1.0, { jaw: 0.3, anger: 1, glow: 0.7 }), b: d("para", 4, -11, -0.8), c: d("para", 9.5, -8, -1.1, { neck: 0.4 }), e: d("anky", 6, -2, -0.5, { anger: 0.6, glow: 0.4 }), f: d("compy", -0.9, 0.6, 0.5), g: d("compy", 0.3, 1.2, -0.3, { jaw: 0.4 }), h: d("spino", 0, -17, 0.4, { jaw: 0.4, glow: 0.6 }) }, v: { flash: 0.5 } }],
  [3, "empty", { cam: [1.4, 1.1, 3.0, -0.6, 1.5, -4, 56], v: { flash: 0 }, d: { a: d("trex", -4.6, -7.6, 0.62, { neck: 0.35, head: 0.1, jaw: 0.6, anger: 1, glow: 1 }), f: d("compy", 0.5, 0.6, 0.4, { jaw: 0.4 }, { go: 0.6 }) } }, 4],
]);
seg("office", 4, "", [
  [4, "ordered", { cam: [0.7, 0.85, 2.9, 0.05, 0.1, 1.42, 40], v: { phone: 1, again: 3, dark: 1 } }],
  [4, "pizza", { cam: [0.32, 0.62, 2.15, 0.05, 0.06, 1.44, 38], v: { phone: 1, claw: 1 }, d: { mom: d("raptor", -0.4, -0.95, 0.12, { neck: 0.9, head: 0.3, anger: 1, glow: 1 }) } }],
]);
// 2 ── THE GATE ------------------------------------------------------------------------------------------------------------------------
seg("gate", 5, "", [
  [5, "", { cam: [2.4, 1.5, 2.9, -1.2, 1.15, 0, 42], ...B(-1), ...R("rideWave", SMI, { specs: "ok" }), v: { flash: 0 } }],
  [5, "twelve", { cam: [1.35, 1.5, 1.5, -1.05, 1.3, 0, 36], ...B(-0.9), h: { act: "ride", face: LAU } }],
  [6, "eleven", { cam: [2.6, 1.7, 3.4, -2.4, 0.95, -2.2, 46], h: { act: "rideShrug", face: SMI, turn: 1.0 } }],
  [6, "party", { cam: [1.9, 1.6, 1.2, -1.0, 1.3, -0.3, 40], h: { act: "rideWave", face: LAU, turn: 0.2 } }],
]);
seg("manager", 7, "", [
  [7, "calls", { cam: [0.5, 1.55, 3.9, 0, 1.25, 0.2, 42], p: { boss: p("business", 0, 0.1, 0.05, "call", NEU) } }],
  [8, "second", { cam: [0.35, 1.6, 3.0, 0.02, 1.36, 0.1, 40], p: { boss: p("business", 0, 0.1, 0.1, "shout", ANG) } }],
  [8, "pay", { cam: [-0.3, 1.6, 2.4, 0.02, 1.5, 0.1, 36], p: { boss: p("business", 0, 0.1, -0.05, "shout", ANG) } }],
]);
seg("gate", 9, "", [
  [9, "where", { cam: [1.5, 1.45, 2.4, -0.9, 1.25, 0, 40], ...B(-0.9), ...R("rideCall", NEU, { hold: "phone", specs: "ok" }), screen: "placed" }],
  [9, "eleven", { cam: [2.6, 1.6, 2.7, -1.6, 1.0, -1.2, 42], h: { act: "rideCall", face: SUR, turn: 0.7, look: [-0.7, 0] } }],
]);
seg("manager", 10, "", [[10, "quit", { cam: [0.9, 1.5, 3.0, 0, 1.35, 0.1, 38], p: { boss: p("business", 0, 0.1, 0.3, "call", SMI, { look: [0.8, 0] }) } }], [10, "late", { cam: [0.2, 1.6, 2.2, 0, 1.52, 0.1, 34], p: { boss: p("business", 0, 0.1, 0.06, "point", ANG) } }]]);
seg("gate", 11, "", [
  [11, "bump", { cam: [4.4, 1.0, 3.4, 1.9, 1.15, 0, 42], ...B(1.8, 0, { y: 0.28, pitch: -0.24 }), ...R("rideFly", SUR, { specs: "ok" }) }],
  [11, "fall", { cam: [4.0, 0.9, 2.7, 2.3, 1.0, 0.1, 40], ...B(2.2, 0, { y: 0.1, pitch: 0.12 }), h: { act: "ride", face: SQU, specs: "no" }, v: { specs: 1, sx: 2.75, sy: 0.75, sz: 0.36 } }],
  [11, "drives", { cam: [4.1, 0.32, 1.1, 3.15, 0.18, 0.2, 44], ...B(2.55, 0.0), h: { act: "ride", face: SQU }, v: { specs: 1, sx: 3.3, sy: 0, sz: 0.1 } }],
  [11, "over", { cam: [4.1, 0.26, 0.95, 3.3, 0.14, 0.1, 40], ...B(2.72, 0.0), v: { specs: 1, sx: 3.3, sz: 0.1 } }, 14],
]);
seg("gate", 12, "", [
  [12, "", { cam: [3.55, 0.42, 0.85, 3.3, 0.05, 0.28, 38], ...B(4.8), ...H("bend", SAD, 3.1, 0.95, PI + 0.2), v: { specs: 1, sx: 3.3, sz: 0.28 } }],
  [12, "survives", { cam: [2.5, 1.35, -1.35, 3.2, 1.25, 0.6, 38], ...H("raise", SQU, 3.2, 0.7, PI + 0.25, { hold: "lens" }), v: { specs: 0 } }],
  [12, "pocket", { cam: [2.2, 1.3, -1.7, 3.2, 1.05, 0.6, 40], h: { act: "pocket", face: SMI, hold: "none" } }],
]);
seg("gate", 13, "", [
  [13, "from", { cam: [4.9, 1.4, 0, 20, 2.2, -0.5, 52], blur: 3, v: { specs: 0 }, d: { rex: d("trex", 20, -2.6, -E, { jaw: 0.5, anger: 0.4 }) } }, 2], [13, "world", { cam: [5.2, 1.4, 0, 20, 2.4, -0.5, 52], blur: 17 }],
]);
seg("gate", 14, "", [
  [14, "new", { cam: [8.1, 1.05, 2.9, 5.6, 0.75, 0, 40], ...B(5.6), ...R("ride", SMI), blur: 0 }],
  [14, "key", { cam: [7.0, 1.55, 1.5, 5.75, 1.25, 0.1, 34], h: { act: "rideFind", hold: "key", face: SMI } }],
  [14, "payments", { cam: [7.9, 1.4, 1.7, 5.6, 1.2, 0, 38], h: { act: "rideShrug", hold: "none", face: SAD } }],
  [14, "horn", { cam: [7.05, 0.95, 0.75, 6.0, 0.76, 0.12, 34], h: { act: "ride", face: SMI } }],
  [15, "horn", { cam: [6.62, 0.86, 0.5, 6.0, 0.76, 0.13, 32], v: { honk: 1 } }],
]);
seg("gate", 16, "", [
  [16, "message", { cam: pov("ridePhone", 6.2, 0, E, 0.66), ...B(6.2), ...R("ridePhone", SMI, { hold: "phone" }), screen: "inside" }],
  [16, "inside", { cam: [2.2, 1.9, 2.4, 10, 2.6, -0.5, 48], ...B(7.6), h: { act: "ride", face: SMI, hold: "none" }, v: { flash: 0.8 } }],
]);
// 3 ── FORTY CHICKENS -----------------------------------------------------------------------------------------------------------------
seg("carousel", 17, "", [
  [17, "wings", { cam: [-2.9, 1.7, 1.75, -0.95, 1.0, 0, 38], ...B(-0.4), ...R("ride", SMI), v: { wings: 1, eyes: 0 } }],
  [18, "bushes", { cam: [0.6, 1.0, 1.4, 0, 0.85, -4, 46], v: { eyes: 1, wings: 0 }, ...B(4.5) }],
  [18, "once", { cam: [0.3, 0.95, -0.4, 0, 0.9, -4, 44], v: { eyes: 0, show: 1 } }],
  [19, "", { cam: [0.9, 0.5, -1.0, 0.2, 0.42, -2.8, 40], d: { c1: d("compy", 0.25, -2.75, 0.35, { neck: -0.2, jaw: 0.2 }) } }, 8],
  [19, "teeth", { cam: [0.62, 0.45, -1.75, 0.27, 0.42, -2.6, 34], d: { c1: d("compy", 0.25, -2.75, 0.4, { jaw: 1, anger: 1, neck: 0.1 }) } }],
]);
seg("carousel", 20, "", [
  [20, "thinks", { cam: [4.4, 1.5, 2.7, 1.8, 1.0, -0.6, 42], ...B(1.8), ...R("rideShrug", SMI, { turn: 0.8 }), v: { show: 1, eyes: 0, mode: 0 } }],
  [20, "chickens", { cam: [4.2, 1.3, 2.3, 1.8, 0.95, -0.4, 40], h: { act: "rideWave", face: LAU, turn: 0.4 }, v: { mode: 0.96, hx: 1.2 } }],
  [21, "seat", { cam: [0.6, 1.5, 2.6, 2.3, 1.1, 0, 38], ...B(2.6), h: { act: "ride", face: SMI, turn: 0 }, v: { mode: 1, hx: 2.6, close: 1 }, d: { s1: d("compy", 1.95, 0.02, E, { jaw: 0.4, neck: 0.1 }, { y: 0.98 }) } }],
  [21, "hair", { cam: [4.3, 1.75, 1.7, 2.6, 1.5, 0, 34], ...B(2.9), h: { face: SQU }, d: { s1: d("compy", 2.3, 0.02, E, { jaw: 0.4 }, { y: 0.98 }), s2: d("compy", 2.72, 0.02, E + 0.6, { jaw: 0.6, neck: 0.4, tail: [0.6, 0.2] }, { y: 1.6 }) } }],
  [21, "zipper", { cam: [0.9, 1.25, 1.4, 2.35, 0.95, 0, 38], ...B(3.2), d: { s1: d("compy", 2.55, 0.02, E, { jaw: 0.3 }, { y: 0.98 }), s2: d("compy", 3.02, 0.02, E, { tail: [0.6, 0] }, { y: 1.6 }), s3: d("compy", 1.95, 0.1, E, { neck: 0.3, jaw: 0.8, head: 0.2 }, { y: 0.5 }) } }],
]);
seg("carousel", 22, "", [
  [22, "shortcut", { cam: [4.4, 2.3, 7.6, 10.4, 1.4, 0, 48], ...B(8), ...R("rideFast", LAU), v: { mode: 1, hx: 7.6, close: 0 } }],
  [22, "merry-go-round", { cam: [9.5, 2.6, 9.6, 17.5, 1.9, -0.5, 50], ...B(12.4), v: { mode: 1, hx: 12 } }],
  [23, "wheel", { cam: [11.7, 0.75, 3.1, 13.65, 0.55, 0.1, 40], ...B(13.0, 0.1), h: { act: "rideFast", face: SQU }, v: { hx: 11.6 } }],
  [23, "turn", { cam: [10.4, 1.9, 8.2, 17, 1.8, -0.4, 48], h: { face: DET }, v: { hx: 12.4, spin: 0.35, mode: 1.25 } }],
  [24, "Slowly", { cam: [12.5, 1.9, 9.6, 19.5, 1.8, 0, 48], v: { spin: 0.9, mode: 1.6 } }],
  [24, "much", { cam: [15.8, 1.7, 9.6, 20, 1.9, 0, 50], v: { spin: 4.2, mode: 2.1 } }],
  [25, "horses", { cam: [20.2, 1.75, 7.6, 20, 1.55, 0, 44], v: { spin: 7.5, mode: 2.1 } }],
  [25, "seat", { cam: [22.0, 1.85, 7.1, 20.7, 1.65, 4.46, 44], v: { spin: 12.69, mode: 2.1 } }, 0],
]);
seg("carousel", 26, "", [
  [26, "pops", { cam: [31, 1.2, 5.0, 28.4, 0.95, 0.6, 42], ...B(28.2, 0.5, { pitch: -0.3, y: 0.2 }), ...R("rideFly", SUR), v: { mode: 2.1, spin: 13 } }],
  [27, "ticket", { cam: [34.6, 1.7, 2.9, 31, 1.35, 0, 44], ...B(31.6, 0.1), h: { act: "rideBack", face: LAU }, v: { mode: 2.1, spin: 15 } }],
  [28, "further", { cam: pov("ridePhone", 33.4, 0, E, 0.66), ...B(33.4), h: { act: "ridePhone", face: SMI, hold: "phone" }, screen: "further" }],
]);
// 4 ── THE SPEED BUMP -----------------------------------------------------------------------------------------------------------------
const lie: DinoPose = { lift: -0.42, blink: 1, neck: 0.55, head: -0.1, lL: [-0.95, 1.1, -0.5], lR: [-0.95, 1.1, -0.5], aL: [-0.7, 0.9, 0], aR: [-0.7, 0.9, 0], tail: [-0.25, 0.1] }, anky = (x: number, z: number, yaw: number, pose: DinoPose, more = {}) => ({ d: { ank: d("anky", x, z, yaw, pose, more) } });
seg("bump", 29, "", [
  [29, "bump", { cam: [-6.4, 1.9, 2.8, 0, 0.7, -0.3, 46], ...B(-4.6), ...R("ride", SMI), ...anky(0, 0.6, PI, lie) }],
  [29, "warm", { cam: [-0.9, 1.35, 5.0, -1.5, 0.95, 0, 44], ...B(-2.9), h: { act: "rideShrug", face: SMI } }],
  [30, "drives", { cam: [2.6, 1.5, 5.2, 0, 1.4, 0, 44], ...B(-1.0, 0, { y: 0.72, pitch: -0.42 }), h: { act: "rideFast", face: DET } }],
  [30, "eye", { cam: [0.62, 0.95, -4.1, 0.1, 0.72, -1.6, 32], ...B(0.1, 0, { y: 1.12, pitch: 0 }), h: { act: "ride", face: SMI }, ...anky(0, 0.6, PI, { ...lie, blink: 0, anger: 0.9, glow: 0.5 }) }],
]);
const up: DinoPose = { anger: 1, tail: [0.5, -0.9], neck: 0.1 };
seg("bump", 31, "", [
  [31, "tank", { cam: [4.6, 1.5, 6.2, -0.8, 1.1, 0, 44], ...B(3.4), ...R("ride", SMI), ...anky(-2.2, 0.2, E, up) }],
  [31, "hammer", { cam: [-7.8, 1.6, 3.0, -5.2, 1.2, 0, 40], ...anky(-2.2, 0.2, E, { ...up, tail: [0.6, 0.5] }) }],
  [32, "swings", { cam: [7.6, 1.7, 3.5, 1.4, 1.1, 0.2, 46], ...B(4.4), ...anky(0.7, 1.5, -E + 0.45, { anger: 1, tail: [0.7, 1.3], jaw: 0.3 }) }],
  [33, "drops", { cam: [6.0, 1.15, 1.9, 4.5, 0.9, 0.2, 40], h: { act: "rideShrug", face: SUR, hold: "none", look: [0.6, 0.8] }, v: { oreg: 1, ox: 4.75, oy: 0.62, oz: 0.62 } }],
]);
seg("bump", 34, "", [
  [34, "bends", { cam: [7.7, 1.35, 2.5, 4.7, 1.0, 0, 46], ...B(4.4), ...R("ridePick", SMI), ...anky(0.9, 1.3, -E + 0.2, { anger: 1, tail: [0.6, 0.55] }), v: { oreg: 1, ox: 4.7, oy: 0.06, oz: 0.75 } }],
  [34, "hair", { cam: [7.1, 1.45, 2.0, 4.6, 1.15, 0, 38], ...anky(1.5, 1.0, -E, { anger: 1, tail: [0.55, -0.1] }) }],
  [34, "snaps", { cam: [2.2, 1.9, 6.2, 6.6, 2.2, -1.6, 50], ...anky(1.7, 0.2, -E - 0.4, { anger: 1, tail: [0.3, -1.1] }), v: { pole: 0.3 } }],
  [35, "falls", { cam: [5.6, 2.2, 7.4, 10.4, 1.5, -0.4, 50], v: { pole: 0.72 } }],
  [35, "bridge", { cam: [6.2, 2.3, 5.8, 11.4, 0.1, 0, 48], v: { pole: 1 }, h: { act: "ride", face: SMI } }],
  [36, "oregano", { cam: [7.6, 1.3, 2.3, 4.9, 1.1, 0.1, 40], h: { act: "rideFind", face: SMI, hold: "oregano" }, v: { oreg: 0 } }],
  [36, "across", { cam: [15.6, 1.3, 5.2, 11.4, 0.75, 0, 46], ...B(11.2, 0, { y: 0.4 }), h: { act: "ride", hold: "none" } }],
  [37, "angry", { cam: [18.6, 1.5, 2.6, 13.8, 1.1, 0, 44], ...B(16, 0), h: { act: "ride", face: SMI }, ...anky(6.2, 0.2, E, { anger: 1, tail: [0.4, 0.3] }, { go: 0.4 }) }],
  [37, "Slowly", { cam: [12.8, 0.9, 2.6, 8.4, 1.0, 0, 38], ...B(24, 0), ...anky(7.0, 0.2, E, { anger: 1, neck: 0.1, tail: [0.4, -0.3] }, { go: 0.4 }) }],
]);
// 5 ── TWELVE FLASHLIGHTS -------------------------------------------------------------------------------------------------------------
const RID = ["boy", "casual2", "rider3", "rider4", "rider5", "rider6", "rider7", "rider8", "rider9", "rider10", "rider11"], crew = (act: Act, face: Face, day = false, lit = 12, rot = 0) => { const o: Record<string, Person> = {}; let n = 0; const add = (who: string, cab: number, dx: number) => { const c = cabinAt(cab, rot); o[who] = p(who, c[0] + dx, c[2] + 0.18, dx * 0.12, act, face, { y: c[1] + 0.02, torch: !day && n < lit, cab: [cab, dx] }); n++; }; RID.forEach((r, i) => add(r, [0, 15, 1, 0, 15, 1, 0, 15, 1, 14, 2][i], [-0.7, -0.7, -0.7, 0.05, 0.05, 0.05, 0.72, 0.72, 0.72, 0, 0][i])); add("guard", 14, 0.65); return o; };
seg("wheel", 38, "", [
  [38, "wheel", { cam: [-6.5, 1.2, 9.5, 2.4, 12.5, -8, 62], ...B(-1.8), ...R("ride", UP), p: crew("torch", SUR, false, 0) }],
  [39, "flashlights", { cam: [-3.5, 1.0, 4.0, 1.8, 12, -9, 60], ...B(-0.4), h: { act: "rideFind", face: UP }, p: crew("torch", SUR) }],
]);
seg("wheel", 40, "", [
  [40, "One", { cam: [4, 28.8, -0.6, 3.9, 27.5, -11, 44], p: crew("torch", SUR, false, 1) }, 3], [40, "Two", { cam: [4, 28.8, 0.4, 3.9, 27.3, -11, 47], p: crew("torch", SUR, false, 2) }, 3], [40, "Five", { cam: [4, 28.8, 1.6, 3.9, 26.9, -11, 51], p: crew("torch", SUR, false, 5) }, 3], [40, "Twelve", { cam: [4, 28.6, 2.6, 3.9, 26.3, -11, 56], p: crew("torch", SUR) }, 8],
  [41, "screaming", { cam: [4.9, 28.7, -6.2, 4, 28.2, -11, 42], p: crew("shout", SUR) }],
  [42, "inside", { cam: [3.2, 28.5, -7.2, 3.9, 28.2, -11, 40], p: crew("waves", SUR) }],
]);
seg("wheel", 43, "", [
  [43, "nice", { cam: [2.4, 1.5, 2.2, -0.2, 1.25, 0, 40], ...B(-0.2), ...R("rideWave", LAU, { look: [0, -0.7] }) }],
  [43, "goes", { cam: [-4.4, 1.9, 2.6, 4, 1.8, -0.6, 48], ...B(3.6), h: { act: "rideFast", face: SMI } }],
]);
seg("wheel", 44, "", [
  [44, "back", { cam: [-2.4, 27.5, -5.8, -0.9, 27.1, -11, 42], p: crew("shout", SAD) }], [44, "inside", { cam: [4, 28.9, -5.8, 4, 28.2, -11, 46], p: crew("fear", SUR) }],
  [45, "scooters", { cam: [4, 27.6, 4.2, 3.9, 26.0, -11, 56], p: crew("torch", SAD) }],
  [46, "twelve", { cam: [-3.8, 24.9, -7.4, -4.65, 24.45, -11, 36], p: crew("torch", SUR) }],
]);
// 6 ── FOG ----------------------------------------------------------------------------------------------------------------------------
seg("fog", 47, "", [
  [47, "red", { cam: pov("ridePhone", -6, 0, E, 0.6), ...B(-6), ...R("ridePhone", SMI, { hold: "phone" }), screen: "dot" }],
  [48, "still", { cam: [-3.4, 1.4, 2.3, -6, 1.15, 0, 40], h: { face: SMI, act: "ridePhone" } }],
  [49, "", { cam: pov("ridePhone", -6, 0, E, 0.52), screen: "dotmove" }],
  [49, "Toward", { cam: [-1.4, 1.3, 2.0, -5.7, 1.3, 0, 42], ...B(-5.7), h: { act: "ride", hold: "none", face: SQU }, d: { shade: d("raptor", -14, -3.5, E - 0.1, { anger: 1, glow: 1 }) } }],
]);
const para = (n: number, near: number, face = 1) => Object.fromEntries(([[3.6, -3.4], [-3.6, -3.6], [6.6, 2.9], [-5.6, 2.7], [0.4, -6.6], [8.6, -5.2], [-7.6, -6.4], [11, -0.6]] as const).slice(0, n).map(([x, z], i) => { const X = 0.4 + x * near, Z = z * near, yaw = Math.atan2(0.4 - X, -Z); return ["h" + i, d("para", X, Z, yaw + 0.12 * (i % 3 - 1), { neck: 0.5 * face + 0.1 * (i % 2), head: 0.2, anger: -0.6, turn: 0.2 * (i % 3 - 1) })]; }));
seg("fog", 50, "", [
  [50, "honks", { cam: [3.4, 1.15, 1.9, 0.6, 1.1, 0, 40], ...B(0.2), ...R("ride", DET), v: { honk: 1 } }],
  [50, "back", { cam: [-3.2, 1.7, 1.6, 6, 2.6, -2.2, 48], h: { act: "ride", face: SUR }, v: { honk: 0 }, d: { h0: d("para", 9.5, -5.2, -1.2, { neck: 0.1 }) } }],
  [51, "another", { cam: [3.4, 1.3, -2.4, 7.3, 2.5, 3.4, 46], cut: true, d: { h0: d("para", 8.4, -4.4, -1.2, { neck: 0.2 }, { go: 0.5 }), h1: d("para", 7.4, 3.6, -1.9, { neck: 0.1 }) } }, 3],
  [51, "eight", { cam: [-5.4, 2.6, 6.2, 2.4, 2.4, -2, 58], d: para(8, 1.55, 0.3) }],
  [52, "crest", { cam: [2.0, 3.3, 3.2, 4.0, 3.3, -2.6, 40], d: para(8, 1.35, 0.1) }],
  [52, "trombone", { cam: [1.6, 3.2, 1.2, 3.7, 3.25, -2.8, 34] }],
  [53, "language", { cam: [3.2, 1.3, 1.9, 0.5, 1.3, 0, 42], h: { act: "rideFind", face: SMI, turn: 0.4 }, v: { honk: 1 }, d: para(8, 1.2, 0.8) }],
  [54, "truck", { cam: [-1.4, 0.7, 6.6, 0.8, 2.0, -0.6, 58], v: { honk: 0 }, d: para(8, 1.0, 1), h: { act: "ride", face: UP } }],
  [54, "sniff", { cam: [2.5, 1.7, 2.8, 0.4, 1.4, -0.2, 42], h: { act: "rideWave", face: LAU }, d: para(8, 0.86, 1.3) }],
]);
const march = (x: number) => Object.fromEntries(([[-3.6, -2.4], [-3.2, 2.5], [-7.4, -2.8], [-7.6, 2.7], [-11.5, -2.4], [-11.8, 2.9], [1.8, -4.8], [-15.5, 0.2]] as const).map(([dx, z], i) => ["h" + i, d("para", x + dx, z, E, { neck: 0.3, anger: -0.6, turn: 0.15 * (i % 2 ? 1 : -1) }, { go: 0.55 })]));
seg("fog", 54, "walk", [
  [54, "walk", { cam: [7.4, 1.7, 5.6, 0.6, 1.9, 0, 50], ...B(0.6), ...R("ride", SMI), d: march(0.6) }, 4],
  [55, "baby", { cam: [6.4, 1.5, 3.4, 2.2, 1.5, 0, 46], ...B(3), d: march(3), h: { act: "rideWave", face: SMI } }],
  [55, "theirs", { cam: [6.9, 1.4, 1.7, 3.6, 1.4, 0, 40], ...B(4), d: march(4), h: { act: "ride", face: LAU } }],
]);
seg("fog", 56, "", [
  [56, "horn", { cam: [1.3, 0.95, 0.75, 0.4, 0.78, 0.14, 34], ...B(0.02), ...R("ride", SMI), v: { honk: 1 } }],
  [57, "dark", { cam: [-1, 1.5, 7.5, 2, 3.6, -11, 48], b: gone, h: gone, v: { honk: 0 }, d: { rex: d("trex", -2.8, -12.5, E, { neck: 0.8, head: 0.2, glow: 0 }) } }],
  [57, "eats", { cam: [2.2, 2.6, 1.2, 2.0, 4.4, -10.4, 40], d: { rex: d("trex", -1.6, -12.5, 0.75, { neck: -0.1, jaw: 0.5, anger: 1, glow: 1 }) } }],
]);
// 7 ── THE LAKE -----------------------------------------------------------------------------------------------------------------------
const shore = (k = 0) => Object.fromEntries(([[-18.4, -2.2], [-18.2, 2.9], [-22, -4.6], [-22.6, 4.4], [-19.4, -7.4], [-25, -1.0], [-26.4, 6.8], [-23.6, -8.6]] as const).map(([x, z], i) => ["h" + i, d("para", x, z, E + 0.15 * (i % 3 - 1), { neck: -0.1 - 0.12 * k, head: 0.1, anger: -0.9, turn: 0.2 * (i % 3 - 1) })]));
seg("lake", 58, "", [
  [58, "eight", { cam: [-7.2, 2.4, 5.2, -14.5, 1.9, 0, 52], ...B(-11.4), ...R("ride", SMI), d: shore() }],
  [58, "stop", { cam: [-8.6, 1.5, 3.4, -13.4, 1.8, 0, 50], ...B(-9.8), d: shore(1), h: { act: "rideBack", face: NEU } }],
  [59, "stopped", { cut: true, cam: [-9.4, 1.0, -4.2, -15.8, 2.4, -1.4, 48] }],
  [59, "frogs", { cam: [-12.6, 2.0, 7.0, 2, 0.2, -14, 52], ...B(-7) , h: { act: "ride", face: SQU } }],
  [60, "lives", { cut: false, cam: [-8.4, 1.6, 3.6, 2, 0.4, -9, 52], d: { sp: d("spino", 14, -15, -E, { lift: -0.62, neck: 0.9 }, { y: -2.6 }) }, v: { ripple: 1 } }],
  [60, "afraid", { cam: [-9.6, 1.4, 3.4, 0, 0.6, -8, 50], d: { sp: d("spino", 7, -12.5, -E, { lift: -0.3, neck: 0.9 }, { y: -2.0 }) } }],
  [61, "", { cam: [-2.4, 1.0, 1.9, 0.2, 2.4, -7.6, 52], ...B(-4), d: { sp: d("spino", 1.4, -8.2, -0.3, { neck: 0.05, jaw: 0.7, anger: 1, glow: 0.9 }, { y: -1.3 }) } }, 14],
]);
seg("manager", 62, "", [[62, "minutes", { cam: [0.3, 1.6, 2.6, 0.02, 1.42, 0.1, 38], p: { boss: p("business", 0, 0.1, 0.06, "shout", ANG) } }]]);
const chase = (x: number, y: number, pose: DinoPose, z = -1.6) => ({ d: { ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => ["h" + i, null])), sp: d("spino", x, z, E, { anger: 1, glow: 0.8, ...pose }, { y }) } });
seg("lake", 63, "", [
  [63, "manager", { cam: [-2.2, 1.45, 2.3, -4.8, 1.25, 0, 42], ...B(-4.8), ...R("rideCall", SUR, { hold: "phone" }), screen: "placed", ...chase(-13, -3.2, { neck: 0.6 }, -4.5) }],
  [64, "gas", { cam: [1.6, 1.4, 3.6, -2.6, 1.3, 0, 46], ...B(-2.4), h: { act: "rideFast", face: DET, hold: "none" }, ...chase(-10, -1.9, { neck: 0.3, jaw: 0.6 }, -2.2), v: { planks: 3 } }],
  [64, "second", { cam: [3.4, 1.7, 4.4, -2.4, 1.5, -0.4, 50], ...B(0.4), ...chase(-7.8, -1.6, { neck: 0.35, jaw: 0.9 }, -1.4), v: { planks: 12 } }],
  [64, "ten", { cam: [6.2, 1.9, 5.0, -0.4, 1.7, -0.4, 52], ...B(2.6), ...chase(-5.6, -1.4, { neck: 0.3, jaw: 1 }, -0.9), v: { planks: 21, spray: 0.8, sprayx: -2.4, sprayz: -0.5 } }],
  [65, "mirror", { cam: [7.4, 1.5, 1.5, 4.4, 1.3, 0, 40], ...B(4.8), h: { act: "ride", face: SQU, turn: -0.35, look: [0.8, 0] }, ...chase(-3.0, -1.5, { neck: 0.3, jaw: 0.9 }, -0.6), v: { planks: 27, spray: 0.4 } }],
  [65, "best", { cam: [9.9, 1.55, 2.0, 6.5, 1.3, 0, 40], ...B(6.8), h: { act: "ride", face: SMI, turn: -0.1, look: [0, 0] }, ...chase(-0.8, -1.5, { neck: 0.3, jaw: 1 }, -0.6), v: { planks: 30, spray: 0.4 } }],
  [66, "ends", { cut: true, cam: [5.0, 2.6, 4.4, 14, 0.3, 0, 50], ...B(9.4), h: { act: "rideFast", face: SMI, look: undefined, turn: 0 }, v: { planks: 32, spray: 0 }, ...chase(-2, -4.5, { neck: 0.6 }) }],
  [66, "air", { cam: [16.4, 1.7, 5.4, 13.4, 0.9, 0, 48], ...B(12.2, 0), h: { face: DET } }],
]);
seg("lake", 67, "", [
  [67, "below", { cam: [18.0, 1.7, 6.4, 13.4, 0.9, 0, 52], ...B(13.0, 0, { y: 0.35, pitch: -0.1 }), ...R("rideFast", SUR), ...chase(11.2, -3.6, { neck: 0.1, jaw: 0.9 }, 0), v: { planks: 40, spray: 0.5, sprayx: 15.6, sprayz: 0 } }],
  [67, "jaw", { cam: [19.4, 1.3, 6.4, 14.6, 1.3, 0, 50], ...B(14.5, 0, { y: 1.75, pitch: -0.2 }), ...chase(10.6, -2.9, { neck: 0.05, jaw: 1 }, 0), v: { spray: 0.8 } }],
  [68, "nose", { cam: [18.6, 1.7, 5.8, 14.6, 1.6, 0, 48], ...B(14.6, 0, { y: 1.72, pitch: -0.15 }), h: { act: "rideFly" }, ...chase(10.8, -2.9, { neck: 0.05, jaw: 0.08 }, 0), v: { spray: 0.6 } }],
  [68, "flies", { cam: [21.6, 1.4, 7.4, 16.2, 2.9, 0, 56], ...B(17.4, 0, { y: 3.4, pitch: -0.45 }), h: { act: "rideFly", face: SUR }, ...chase(10.9, -2.6, { neck: -0.4, jaw: 0.4 }, 0), v: { spray: 0.4 } }],
]);
seg("lake", 69, "", [
  [69, "waves", { cam: [25.6, 1.5, 2.7, 22.6, 1.3, -0.1, 44], ...B(22.8), ...R("rideBack", LAU), ...chase(11.5, -3.0, { neck: 0.1, turn: 0.2 }, 0), v: { planks: 60 } }],
  [70, "water", { cam: [24.2, 0.95, 0.75, 23.25, 0.78, 0.14, 34], h: { act: "ride", face: SMI }, v: { drip: 1 } }],
  [70, "anymore", { cam: [26.2, 1.6, 2.2, 21.5, 1.3, 0, 44], h: { act: "rideShrug", face: SAD }, ...{ d: { ...shore(), sp: null } }, v: { drip: 0 } }],
]);
// 8 ── THE CHILI MISTAKE --------------------------------------------------------------------------------------------------------------
seg("nine", 71, "", [
  [71, "nine", { cam: pov("ridePhone", -1.4, 0, E, 0.6), ...B(-1.4), ...R("ridePhone", SMI, { hold: "phone" }), screen: "nine" }],
  [71, "table", { cam: [1.6, 2.2, 7.0, 10.6, 2.0, -4.6, 48], ...B(1.4), h: { act: "ride", face: SMI, hold: "none" } }],
]);
const REX = { neck: 0, jaw: 0.1, anger: 0.4 }, rexd = (pose: DinoPose, x = 2.6, z = 0, yaw = E) => ({ d: { rex: d("trex", x, z, yaw, pose) } });
seg("nine", 72, "", [
  [72, "address", { cam: [7.0, 1.2, 3.6, 2.9, 1.15, 0, 42], ...B(2.75), ...R("ridePhone", SMI, { hold: "phone" }), screen: "nine", ...rexd({ lL: [0.02, 0, 0], lR: [0.02, 0, 0] }) }],
  [73, "bends", { cam: [5.4, 0.8, 3.2, 2.6, 1.0, 0.2, 44], ...rexd({ lL: [-0.42, 0.62, -0.25], lR: [0.02, 0, 0] }) }],
  [74, "", { cam: [12.6, 0.9, 5.6, 4.2, 3.0, 0, 56], ...rexd({ neck: 0.1, jaw: 0.25, anger: 1, glow: 1 }), h: { act: "ridePhone", face: SMI } }, 10],
  [74, "pizza", { cam: [10.4, 1.8, 3.4, 5.4, 2.9, 0, 50], ...rexd({ neck: 0.75, head: 0.35, jaw: 0.3, anger: 0.9, glow: 0.8 }) }],
  [75, "stand", { cam: [8.0, 1.5, 3.2, 4.0, 2.2, 0, 52], ...rexd({ neck: 1.15, head: 0.4, jaw: 0.2, anger: 0.9, glow: 0.8 }) }],
  [76, "eyes", { cam: [9.0, 4.4, 2.9, 6.6, 4.5, 0.2, 34], ...rexd({ neck: 0.15, head: 0.1, jaw: 0.1, anger: 1, glow: 1, turn: 0.35 }) }],
  [76, "nose", { cam: [10.4, 3.7, 1.7, 7.0, 4.2, 0.0, 34], ...rexd({ neck: 0.35, head: 0.1, jaw: 0.15, anger: 0.8, glow: 0.7 }) }],
  [77, "breath", { cam: [5.8, 1.6, 2.5, 3.0, 1.7, 0, 46], ...rexd({ neck: 1.35, head: 0.85, jaw: 0.35, anger: 0.8, glow: 0.8 }, 0.4), h: { act: "ride", face: SMI, hold: "none", look: undefined } }],
  [77, "weather", { cam: [5.2, 1.5, 1.6, 2.9, 1.5, 0, 42], h: { act: "rideFind", face: SMI, look: [0, -0.7] } }],
]);
seg("nine", 78, "", [
  [78, "chili", { cam: [4.8, 1.45, 1.9, 2.75, 1.25, 0, 38], ...B(2.75), ...R("rideFind", LAU, { hold: "chili" }), ...rexd({ neck: 0.9, head: 0.5, jaw: 0.3, anger: 0.8, glow: 0.8 }, -1.4), v: { chili: 0 } }],
  [78, "blows", { cam: [6.4, 1.8, 4.8, 3.4, 2.1, 0, 48], h: { act: "rideFind", face: SQU }, ...rexd({ neck: 0.7, head: 0.35, jaw: 0.3, anger: 0.8, glow: 0.8 }, -1.6), v: { chili: 0.45, ax: 3.1, ay: 1.5, az: 0.4, ex: 3.2, ey: 3.2, ez: 0 } }],
  [78, "nose", { cam: [6.6, 2.4, 4.2, 3.0, 3.1, 0, 46], ...rexd({ neck: 0.5, head: 0.2, jaw: 0.2, anger: 0.4, glow: 0.6 }, -1.6), v: { chili: 0.85 } }],
  [79, "Two", { cam: [5.6, 3.6, 2.6, 2.8, 3.8, 0, 40], h: { hold: "none", face: SMI, act: "ride" }, ...rexd({ neck: 0.3, head: -0.3, jaw: 0.5, anger: -0.5, blink: 1 }, -1.6), v: { chili: 1 } }],
  [80, "saved", { cam: [7.0, 1.7, 4.2, 2.9, 2.5, 0, 52], ...rexd({ neck: 0.3, head: 0, jaw: 0.1, anger: 0, blink: 0.5 }, -1.6), h: { face: LAU } }],
  [81, "birds", { cam: [6.2, 3.9, 2.4, 3.2, 3.9, 0, 38], ...rexd({ neck: 0.3, head: 0.05, jaw: 0.1, anger: 0.2, glow: 0.3, tilt: 0.45 }, -1.6) }],
  [82, "licks", { cam: [6.8, 3.6, 1.6, 3.4, 3.8, 0, 34], ...rexd({ neck: 0.35, head: 0.1, jaw: 0.65, anger: 1, glow: 1 }, -1.6) }],
  [82, "seasoned", { cam: [7.4, 1.4, 3.2, 3.2, 2.1, 0, 48], ...rexd({ neck: 0.8, head: 0.35, jaw: 0.8, anger: 1, glow: 1 }, -1.2), h: { face: SMI, act: "ride" } }],
]);
seg("nine", 83, "", [
  [83, "strikes", { cam: [14.4, 1.5, 1.8, 11.6, 1.7, -3.2, 50], ...B(9.3, -0.4), ...H("offer", LAU, 11.8, -3.6, PI, { hold: "pizza", turn: 0.4 }), ...rexd({ neck: 0.9, head: 0.4, jaw: 1, anger: 1, glow: 1 }, 7.6, 1.4, 2.35), v: { door: 1 } }],
  [83, "inside", { cam: [14.0, 1.5, 0.6, 12, 1.5, -4.2, 48], ...H("offer", SMI, 12, -5.3, PI, { hold: "pizza" }), ...rexd({ neck: 1.0, head: 0.35, jaw: 0.2, anger: 1, glow: 1 }, 8.6, 0.6, 2.5), v: { door: 0.8 } }],
  [84, "small", { cam: [18.4, 1.6, 5.4, 11.0, 2.4, -2.4, 54], h: gone, ...rexd({ neck: 0.7, head: 0.3, jaw: 0.2, anger: 0.7, glow: 0.8 }, 9.2, 1.0, 2.5), v: { door: 0 } }],
  [85, "didn't", { cam: [17.2, 2.8, 2.4, 11.6, 3.3, -0.8, 46], ...rexd({ neck: 0.2, head: 0, jaw: 0, anger: 0.3, glow: 0.7, tilt: 0.2 }, 8.8, 1.6, 2.5) }],
  [86, "knows", { cam: [13.9, 4.0, -2.2, 10.7, 4.3, -0.6, 38], ...rexd({ neck: 0.25, head: 0, jaw: 0, anger: -0.3, glow: 0.8 }, 8.4, 2.0, 2.4) }],
  [86, "there", { cam: [12.1, 1.5, 0.6, 12, 1.3, -5, 42], d: { rex: null }, v: { door: 0.12 } }],
]);
// 9 ── THE CUSTOMER -------------------------------------------------------------------------------------------------------------------
seg("inside", 87, "", [
  [87, "silent", { cam: [-6.6, 1.5, 0.35, -14, 1.2, 0, 52], ...H("sneak", SMI, -13.4, 0.1, E, { hold: "pizza" }) }],
  [88, "helmets", { cam: [-13.6, 1.0, 0.5, -7, 0.15, -0.55, 50], ...H("sneak", SQU, -13.1, 1.2, E, { hold: "pizza" }) }],
  [88, "phones", { cam: [2.6, 1.05, 2.9, 4.4, 0.05, 1.35, 42], h: gone }],
  [88, "boxes", { cut: true, cam: [-10.6, 1.0, -0.1, -7.6, 0.08, 1.05, 46] }],
]);
seg("inside", 89, "", [
  [89, "dot", { cam: pov("phone", -8, 0.55, E, 0.6), ...H("phone", SMI, -8, 0.55, E, { hold: "phone" }), screen: "m20" }],
  [89, "Ten", { cam: [-2.6, 1.55, 0.6, -6.6, 1.3, 0.4, 44], ...H("walk", SMI, -5.6, 0.5, E, { hold: "phone" }) }],
  [89, "Five", { cam: pov("phone", -3.6, 0.5, E, 0.55), ...H("phone", SMI, -3.6, 0.5, E, { hold: "phone" }), screen: "m5" }],
]);
const MOM = (x: number, z: number, yaw: number, pose: DinoPose, more = {}) => ({ d: { mom: d("raptor", x, z, yaw, { aL: [-0.5, -0.35, 0], aR: [-0.2, 0.2, 0], ...pose }, more) } });
seg("inside", 90, "", [
  [90, "arrived", { cam: pov("phone", 2.2, 1.6, E, 0.6), ...H("phone", SMI, 2.2, 1.6, E, { hold: "phone" }), screen: "arrived", v: { heap: 1 } }],
  [91, "nobody", { cam: [6.6, 2.6, 7.2, 3.4, 1.2, 0.4, 56], ...H("stand", SMI, 2.4, 1.6, E, { hold: "phone", turn: 0.6 }) }],
  [92, "where", { cam: pov("press", 2.4, 1.6, E, 0.6), ...H("press", SMI, 2.4, 1.6, E, { hold: "phone" }), screen: "where" }],
  [93, "", { cam: [3.8, 1.52, 1.75, 2.4, 1.5, 1.6, 34], ...H("press", SUR, 2.4, 1.6, E, { hold: "phone", look: [0, 0] }), ...MOM(0.5, -3.0, 0.5, { neck: 0, glow: 0.5, anger: 0.4 }), v: { rphone: 1 } }, 6],
  [94, "behind", { cam: [5.2, 1.75, 2.5, 1.6, 1.6, 1.3, 44], ...H("press", SUR, 2.4, 1.6, E, { hold: "phone", look: [-0.9, 0] }), ...MOM(0.5, -0.55, 0.95, { neck: 0, glow: 0.5, anger: 0.4 }, { go: 0.5 }), cut: false, v: { rphone: 1 }, blur: 6 }],
]);
seg("inside", 95, "", [
  [95, "tall", { cam: [3.1, 1.7, 1.75, 0.2, 1.4, 1.1, 54], h: gone, ...MOM(-0.2, 1.1, E + 0.1, { glow: 0.2, jaw: 0 }), v: { heap: 1, rphone: 1 }, screen: "code", blur: 9 }],
  [96, "evening", { cam: [0.7, 1.55, 3.7, 2.4, 1.35, 1.6, 38], ...H("offer", LAU, 2.6, 1.6, -E - 0.1, { hold: "pizza" }), blur: 0 }],
  [96, "code", { cam: [1.3, 1.6, 6.2, 1.4, 1.35, 1.4, 42], h: { act: "offer", face: SMI }, blur: 0 }],
  [97, "phone", { cam: [2.7, 1.65, 2.0, 0.5, 1.4, 1.3, 50], ...MOM(-0.4, 1.2, E, { aL: [-0.9, -0.35, 0], neck: 0.1 }), h: gone, blur: 7 }],
  [97, "small", { cam: [2.0, 1.5, 1.7, 0.75, 1.25, 1.35, 34], blur: 15 }],
  [98, "pocket", { cam: [0.6, 1.4, 3.1, 2.55, 1.2, 1.6, 38], ...H("pocket", SMI, 2.6, 1.6, -E - 0.1), blur: 0 }],
  [98, "broken", { cam: [0.7, 1.6, 2.5, 2.55, 1.45, 1.6, 34], ...H("raise", SMI, 2.6, 1.6, -E - 0.1, { hold: "lens" }) }],
]);
seg("inside", 99, "", [
  [99, "Claws", { cam: [1.9, 0.6, 2.1, 0.0, 0.25, 1.3, 40], ...MOM(-0.4, 1.2, E, { aL: [-0.9, -0.35, 0], jaw: 0.1, anger: 0.7 }), v: { heap: 1, rphone: 1 }, screen: "code", blur: 13, ring: [50, 56, 40] }, 5],
  [99, "Teeth", { cam: [2.5, 1.95, 1.75, 0.65, 1.95, 1.2, 34], ...MOM(-0.4, 1.2, E, { aL: [-0.9, -0.35, 0], jaw: 0.75, anger: 1, glow: 0.5 }), ring: [50, 48, 34] }, 5],
  [99, "eye", { cam: [1.55, 2.12, 2.05, 0.6, 2.08, 1.22, 26], ...MOM(-0.4, 1.2, E, { aL: [-0.9, -0.35, 0], jaw: 0.4, anger: 1, glow: 0.9 }), ring: [66, 50, 42] }, 5],
  [100, "", { cam: [2.9, 1.5, 2.6, 0.5, 1.55, 1.2, 44], ...MOM(-0.4, 1.2, E, { jaw: 1, anger: 1, glow: 1, neck: 0.1, open: 0.4 }), blur: 0, ring: null }, 1],
]);
seg("inside", 100, "", [[100, "", { cam: [0.9, 1.6, 2.7, 2.6, 1.5, 1.6, 34], ...H("wear", SUR, 2.6, 1.6, -E - 0.1, { specs: "broken" }), v: { heap: 1 } }, 12]], 14);
// 10 ── THE TRUTH ---------------------------------------------------------------------------------------------------------------------
seg("office", 101, "", [
  [101, "power", { cam: [0.9, 1.6, 4.1, 0, 1.15, 0.2, 44], p: { guard: p("guard", 0, 0.2, 0.05, "stand", SUR) }, v: { sepia: 1 } }],
  [101, "hungry", { cam: [0.5, 1.5, 3.2, 0, 1.1, 0.2, 40], p: { guard: p("guard", 0, 0.2, 0.05, "laugh", SAD) } }],
  [101, "order", { cam: [-1.2, 1.7, 2.5, 0, 1.3, 0.3, 42], p: { guard: p("guard", 0, 0.2, -0.15, "phone", SMI) }, v: { gphone: 1 } }],
  [102, "pizza", { cam: [0.9, 1.5, 3.8, 0.1, 1.1, 0.2, 44], p: { guard: p("guard", 0.1, 0.2, 0.05, "offer", LAU) }, v: { gphone: 0, gpizza: 1 } }],
  [102, "raptor", { cam: [2.5, 1.05, 2.7, -0.8, 1.4, -0.4, 48], ...MOM(-1.6, -0.9, 0.75, { anger: 1, glow: 0.9, jaw: 0.4 }), p: { guard: p("guard", 0.4, 0.3, 0.1, "offer", SUR, { look: [-0.8, 0] }) } }],
  [102, "ran", { cam: [0.6, 1.4, 5.2, 0.4, 1.0, 0.6, 50], ...MOM(-1.0, -0.4, 0.8, { anger: 1, glow: 0.9, jaw: 0.9 }, { go: 0.5 }), p: { guard: p("guard", 1.9, 1.7, 0.9, "run", SUR) }, v: { gpizza: 0, phone: 1, py: 0.25, box: 1, again: 1 } }],
]);
seg("wheel", 103, "", [[103, "twelve", { cam: [-3.4, 24.9, -7.7, -4.6, 24.45, -11, 34], p: crew("torch", SAD) }]]);
seg("office", 104, "", [
  [104, "again", { cam: [0.2, 0.72, 1.98, 0.05, 0.03, 1.44, 36], v: { phone: 1, again: 1, box: 1 } }],
  [105, "claw", { cam: [1.7, 0.85, 3.3, 0.0, 0.75, 1.0, 46], ...MOM(-0.2, 0.95, 0.05, { neck: 1.0, head: 0.5, anger: 0.4, glow: 0.8, lL: [-0.75, 0.55, 0.1], aL: [-0.6, 0.2, 0], aR: [-0.3, 0, 0] }) }],
  [105, "food", { cam: [-2.5, 1.5, 3.9, 0.4, 1.15, 0.5, 46], ...MOM(-0.9, 0.1, 0.35, { neck: 0, jaw: 0.4, anger: 0.7, glow: 0.8 }), p: { rider: p("boy", 1.5, 1.0, -1.7, "offer", SMI) }, v: { rpizza: 1 } }],
  [106, "Even", { cam: [0.9, 1.7, 3.2, -0.1, 1.55, 0.6, 38], ...MOM(-0.4, -0.2, 0.25, { neck: 0.1, tilt: 0.5, anger: -0.2, glow: 0.4 }), p: { rider: null }, v: { rpizza: 0 } }],
  [107, "wrote", { cam: [1.7, 1.75, 3.6, -0.3, 1.95, 0.7, 40], ...MOM(-0.4, -0.2, 0.2, { neck: 0.05, tilt: -0.5, anger: -0.2, glow: 0.4 }) }],
  [107, "replies", { cam: [0.2, 0.72, 1.98, 0.05, 0.03, 1.44, 36], v: { again: 2 }, d: { mom: null } }],
  [108, "closer", { cam: [-0.9, 0.5, 2.9, 0.0, 0.7, 1.0, 50], ...MOM(-0.1, 0.9, 0.05, { neck: 1.05, head: 0.5, anger: 0.8, glow: 1, lL: [-0.75, 0.55, 0.1], aL: [-0.5, 0.2, 0] }) }],
]);
seg("carousel", 109, "chickens", [[109, "chickens", { cam: [22.4, 1.9, 7.4, 20.6, 1.6, 4.2, 48], v: { mode: 2.1, spin: 12.69 } }, 4]]);
seg("bump", 109, "speed", [[109, "speed", { cam: [1.1, 0.9, -4.3, 0.1, 0.75, -1.4, 38], ...anky(0, 0.6, PI, { ...lie, blink: 0, anger: 1, glow: 0.6, jaw: 0.5 }) }, 4]]);
seg("lake", 109, "lift", [[109, "lift", { cam: [19.4, 1.5, 5.6, 14.2, 1.5, 0, 48], ...chase(10.8, -2.4, { neck: 0.0, jaw: 0.95 }, 0), v: { planks: 60, spray: 0.4, sprayx: 15, sprayz: 0 } }, 4]]);
const HER = (act: Act, face: Face, more = {}) => H(act, face, 2.6, 1.6, -E - 0.1, { specs: "broken", ...more });
seg("inside", 110, "", [[110, "screams", { cam: [1.0, 1.6, 2.5, 2.55, 1.5, 1.6, 38], ...HER("scream", SUR), v: { heap: 1 } }]]);
// 11 ── DING --------------------------------------------------------------------------------------------------------------------------
const trio = (a: DinoPose, m = 0) => ({ d: { mom: d("raptor", -0.4 + m, 1.4, E, { anger: 1, glow: 0.8, ...a }), one: d("raptor", 0.4 + m, 5.0, 2.2, { anger: 1, glow: 0.8, ...a }, { tone: "one" }), two: d("raptor", 0.9 + m, -2.4, 0.5, { anger: 1, glow: 0.8, ...a }, { tone: "two" }) } });
seg("inside", 111, "", [
  [111, "family", { cam: [7.0, 2.3, 2.7, 1.2, 1.35, 1.5, 58], ...HER("back", SUR), ...trio({ jaw: 0.4 }), v: { heap: 1 } }],
  [112, "outside", { cam: [6.4, 1.9, 5.8, 1.6, 1.5, 1.2, 56], ...trio({ jaw: 0.7 }, 0.2), h: { act: "fear", face: SAD } }],
  [112, "luck", { cam: [5.6, 1.75, 5.0, 2.0, 1.45, 1.4, 48], ...trio({ jaw: 0.3, turn: 0.3 }, 0.35), h: { act: "back", face: SUR } }],
  [113, "nose", { cam: [4.8, 1.6, 3.4, 2.5, 1.3, 1.6, 42], h: { act: "fear", face: SAD, look: [0.5, -0.3] } }],
  [114, "glasses", { cut: true, cam: [0.9, 1.55, 1.5, 2.55, 1.4, 1.6, 36], h: { act: "offer", face: SAD, hold: "pizza" } }],
]);
seg("inside", 115, "", [
  [115, "helmet", { cam: [4.7, 0.6, 2.9, 3.0, 0.4, 1.4, 44], ...H("back", SUR, 3.1, 1.5, -E - 0.1, { specs: "broken" }), v: { heap: 1, helx: 6.9, helz: 2.6 }, ...trio({}) }],
  [115, "cage", { cam: [5.7, 1.5, 1.2, 7.2, 0.1, -2.4, 46], h: gone, d: { mom: null, one: null, two: null }, v: { slide1: 1, helx: 6.9 } }, 12],
  [116, "", { cam: [6.7, 0.7, -1.0, 7.3, 0.04, -2.5, 38], v: { lit: 1 } }, 8],
  [117, "heads", { cam: [5.6, 1.7, -0.6, 1.2, 1.7, 1.4, 48], ...trio({ jaw: 0, anger: 0.1, turn: 0.4 }), v: { lit: 0 } }],
  [118, "food", { cam: [1.4, 1.6, 0.0, 3.05, 1.45, 1.5, 38], ...H("press", SUR, 3.1, 1.5, -E - 0.9, { specs: "broken", hold: "phone", look: [0, 0] }), screen: "note", d: { mom: null, one: null, two: null } }],
]);
seg("inside", 119, "", [
  [119, "kick", { cam: [7.0, 1.0, -1.3, 4.3, 0.5, 1.1, 52], ...H("kick", DET, 3.3, 1.9, 2.55, { specs: "broken" }), v: { heap: 1, slide1: 1, slide: 0.3 } }],
  [119, "cage", { cam: [5.4, 1.9, 0.5, 8.4, 0.1, -3.2, 52], v: { slide: 1 } }],
  [120, "message", { cam: [2.6, 1.6, 0.0, 3.4, 1.35, 1.7, 38], ...H("press", DET, 3.4, 1.9, PI + 0.2, { specs: "broken", hold: "phone" }), screen: "group" }],
  [121, "", { cam: pov("press", 3.4, 1.9, PI + 0.2, 0.56), }, 10],
  [122, "", { cam: [6.3, 1.05, -1.0, 8.5, 0.05, -3.3, 50], v: { lit: 1, hi: 1 }, h: gone }, 26],
]);
const caged = (jaw = 0.2, more: DinoPose = {}) => ({ mom: d("raptor", 7.6, -3.0, 0.25, { jaw, anger: 1, glow: 0.8, ...more }), one: d("raptor", 9.7, -3.4, -0.3, { jaw, anger: 0.8, glow: 0.8, neck: 0.1 }, { tone: "one" }), two: d("raptor", 11.2, -3.2, -0.6, { jaw, anger: 0.8, glow: 0.8 }, { tone: "two" }) });
seg("inside", 123, "", [
  [123, "jump", { cam: [2.6, 1.7, 3.0, 6.8, 1.2, -2.0, 54], d: { mom: d("raptor", 5.8, -0.9, 2.2, { jaw: 0.6, anger: 1, neck: 0.3, lL: [-0.9, 0.7, -0.2], lR: [0.7, 0.2, -0.3] }, { y: 0.6 }), one: d("raptor", 8.2, -3.6, 2.0, { neck: 0.9, head: 0.2 }, { tone: "one" }), two: d("raptor", 10.2, -2.9, -1.9, { neck: 0.9, head: 0.2 }, { tone: "two" }) }, v: { heap: 1, slide: 1, slide1: 1, lit: 1, hi: 1 } }],
  [123, "slams", { cam: [7.7, 1.5, 2.0, 5.7, 1.2, -0.8, 46], ...H("slam", DET, 5.35, -0.45, E, { specs: "broken" }), d: caged(0.4, { neck: 0.6 }), v: { shut: 1 } }],
  [124, "dinner", { cam: [9.0, 1.7, 1.3, 8.4, 1.65, -3, 48], h: gone, d: caged(0.9) }],
  [124, "locked", { cam: [9.4, 1.7, 3.6, 8.4, 1.5, -2.6, 50], d: caged(0.6, { turn: 0.3 }) }],
]);
// 12 ── THE LAST HORN -----------------------------------------------------------------------------------------------------------------
const over = (pose: DinoPose, z = -7.4, x = 3.4) => ({ d: { ...caged(0.1), rex: d("trex", x, z, 0.02, { anger: 1, glow: 1, ...pose }) } }), IN = { heap: 1, slide: 1, slide1: 1, shut: 1 };
seg("inside", 125, "", [
  [125, "breathes", { cam: [2.3, 1.4, 4.2, 3.9, 1.05, 2.0, 40], ...H("knees", SAD, 3.9, 2.0, -0.5, { specs: "broken" }), d: caged(0.1), v: IN }],
  [126, "roof", { cut: false, cam: [1.9, 0.7, 6.3, 3.6, 2.7, 0.0, 62], ...H("fear", UP, 3.9, 2.4, PI, { specs: "broken" }), ...over({ neck: 0.1, jaw: 0.3 }), v: { ...IN, roof: 1, flash: 0.5 } }],
  [127, "needed", { cam: [6.2, 0.9, 5.6, 3.7, 3.6, -1.5, 60], ...over({ neck: 0.35, head: 0.1, jaw: 0.6 }), v: { flash: 0 } }],
  [128, "jaws", { cam: [0.7, 1.0, 4.4, 3.8, 2.4, 0.6, 58], ...over({ neck: 0.85, head: 0.35, jaw: 1 }, -5.4) }],
  [128, "key", { cam: [2.7, 1.3, 0.6, 3.9, 1.15, 2.4, 38], ...H("key", DET, 3.9, 2.4, PI, { specs: "broken", hold: "key" }), ...over({ neck: 0.85, head: 0.35, jaw: 1 }, -5.6) }],
  [129, "Nothing", { cam: [4.3, 1.42, 1.15, 4.05, 1.3, 2.03, 34], ...over({ neck: 0.85, head: 0.4, jaw: 1 }, -5.6) }],
  [130, "Nothing", { cam: [6.6, 1.5, 4.6, 3.8, 1.9, 0.9, 50], h: { act: "key", face: SAD, hold: "key" }, ...over({ neck: 1.05, head: 0.5, jaw: 1 }, -2.6) }],
  [131, "teeth", { cam: [6.7, 1.5, 3.3, 3.9, 1.7, 1.6, 42], h: { act: "key", face: SQU, hold: "key" }, ...over({ neck: 1.15, head: 0.62, jaw: 1 }, -1.05) }],
  [132, "", { cam: [4.25, 1.4, 1.35, 4.06, 1.3, 2.03, 30], v: { glow: 1 } }, 5],
]);
seg("nine", 133, "", [[133, "", { cam: [11.9, 0.95, 1.9, 9.95, 0.78, -0.3, 40], ...B(9.3, -0.4), v: { honk: 1 } }, 12]]);
seg("inside", 134, "", [
  [134, "stops", { cam: [6.8, 1.6, 4.8, 3.8, 2.2, 0.8, 52], ...H("key", SQU, 3.9, 2.4, PI, { specs: "broken", hold: "key" }), ...over({ neck: 1.0, head: 0.35, jaw: 0.5, anger: 0.2 }, -2.4), v: { ...IN, roof: 1 } }],
  [134, "real", { cam: [6.0, 0.8, 5.4, 3.8, 3.8, -1.6, 58], ...over({ neck: -0.1, head: 0, jaw: 0.2, anger: 0.9, turn: 0.7 }, -6.6), h: { act: "fear", face: UP } }],
]);
seg("nine", 135, "", [
  [135, "scooter", { cam: [8.6, 1.0, 3.6, 11.6, 0.6, -0.2, 44], ...B(11.2, -0.2, { roll: 0.06, pitch: 0.06 }), v: { honk: 1 } }],
  [135, "downhill", { cam: [21.6, 1.3, 2.8, 17.4, 0.75, 0, 46], ...B(17.6, 0, { pitch: 0.1 }), d: { rex: d("trex", 9.0, 0.5, E, { jaw: 0.6, anger: 1, glow: 1, neck: 0.2 }, { go: 0.8 }) } }],
]);
seg("pen", 135, "pen", [
  [135, "pen", { cam: [-1.6, 2.2, 5.0, 5.6, 2.6, -1, 58], ...B(8.4, -0.8), v: { honk: 1, iron: 0 }, d: { rex: d("trex", -7, 0, E, { jaw: 0.6, anger: 1 }, { go: 0.8 }) } }, 8],
  [136, "runs", { cut: false, cam: [-3.0, 1.5, 7.6, 3.4, 3.4, -0.6, 60], d: { rex: d("trex", 0.4, 0, E, { jaw: 0.8, anger: 1, glow: 1, neck: 0.3 }, { go: 0.8 }) } }, 14],
  [137, "reached", { cam: [2.6, 1.3, 6.6, -3.6, 1.2, 1.6, 48], d: { rex: d("trex", 12, -4, 2.2, { neck: 0.7, jaw: 0.4, anger: 1 }), ank: d("anky", -4.6, 1.6, E, { anger: 1, tail: [0.4, 0.4] }, { go: 0.35 }) } }],
  [138, "", { cam: [0.2, 0.95, 3.8, -2.4, 1.0, 1.7, 40], d: { ank: d("anky", -3.9, 1.6, E, { anger: 1, neck: 0.1, tail: [0.4, -0.3] }, { go: 0.35 }) } }, 10],
  [139, "swings", { cam: [-3.4, 1.8, 8.4, 2.6, 2.0, 2.0, 52], d: { ank: d("anky", -0.6, 2.6, -E + 0.2, { anger: 1, tail: [0.6, 1.0] }) } }],
  [139, "breaks", { cam: [-2.8, 1.7, 7.8, 3.0, 2.2, 1.6, 52], d: { ank: d("anky", -0.4, 2.0, -E - 0.2, { anger: 1, tail: [0.4, -0.9] }) }, v: { post: 0.7, iron: 0.4 } }],
  [139, "down", { cam: [-5.4, 1.8, 5.6, 4.6, 3.4, -0.4, 56], d: { rex: d("trex", 11.6, -2.4, -E, { neck: 0.2, jaw: 1, anger: 1, glow: 1 }), ank: d("anky", -1.6, 3.0, -E, { anger: -0.2 }) }, v: { post: 1, iron: 1, dust: 1 } }],
  [140, "plays", { cut: true, cam: [10.4, 1.7, 3.6, 8.8, 1.35, -1.6, 52], b: { at: [7.6, -1.2], roll: 1.35, y: 0.2 }, v: { honk: 1, dust: 0 }, d: { rex: d("trex", 12.2, -5.6, -1.0, { neck: 0.5, head: 0.2, jaw: 0.6, anger: 0.6, glow: 0.8 }), ank: null } }],
  [140, "stops", { cut: false, cam: [9.6, 1.5, 2.6, 7.4, 0.5, -1.2, 44], b: { at: [7.6, -1.2], roll: 1.35, y: 0.2 }, v: { honk: 0, dust: 0 }, d: { rex: d("trex", 12.6, -6.6, -1.0, { neck: 0.9, head: 0.4, jaw: 0.1, anger: 0.2 }), ank: null } }],
  [141, "years", { cam: [9.0, 0.9, 0.8, 7.5, 0.35, -1.2, 40] }],
]);
// 13 ── DELIVERED ---------------------------------------------------------------------------------------------------------------------
seg("inside", 142, "", [
  [142, "run", { cam: [2.4, 1.5, 4.8, 3.9, 1.2, 2.2, 42], ...H("offer", NEU, 3.9, 2.4, -0.5, { specs: "broken", hold: "pizza", turn: 0.7, look: [0.8, 0] }), d: caged(0.1), v: { ...IN, roof: 1 } }],
  [142, "pay", { cam: [2.5, 1.55, 4.2, 3.9, 1.35, 2.3, 36], h: { act: "offer", face: SAD, turn: 0, look: undefined } }],
  [143, "cage", { cam: [4.4, 1.9, 4.9, 7.8, 1.2, -1.4, 52], ...H("walk", SAD, 7.5, 0.9, PI, { specs: "broken", hold: "pizza" }), d: { ...caged(0.1), mom: d("raptor", 8.4, -2.9, -0.1, { anger: 0.8, glow: 0.8 }) } }],
  [143, "slides", { cam: [5.6, 1.0, 1.9, 8.1, 0.7, -1.0, 46], ...H("kneel", SAD, 8.0, -0.35, PI, { specs: "broken" }), d: { mom: d("raptor", 8.4, -2.9, -0.1, { anger: 0.7, glow: 0.8, neck: 0.55 }) }, v: { floorbox: 1, fx: 8.0, fz: -1.15 } }],
  [144, "code", { cam: [7.1, 1.0, -2.5, 8.0, 0.85, -0.4, 48], h: { act: "kneel", face: SMI } }],
  [145, "stares", { cam: [7.6, 1.5, 0.4, 8.35, 1.75, -1.9, 36], ...H("stand", SAD, 7.0, 0.3, PI - 0.4, { specs: "broken" }), d: { mom: d("raptor", 8.4, -2.9, -0.1, { anger: 1, glow: 1, neck: 0.15 }) } }],
  [145, "Two", { cam: [8.05, 1.7, -0.25, 8.35, 1.95, -1.8, 28] }],
  [146, "bars", { cam: [7.7, 1.6, 0.9, 8.4, 1.55, -2.2, 48], h: { act: "phone", face: SUR, at: [7.0, 0.3] }, d: { mom: d("raptor", 8.2, -2.55, 0, { anger: 0.2, glow: 0.7, aL: [-0.95, -0.4, 0], aR: [-0.2, 0.2, 0], tilt: 0.25 }) }, v: { rphone: 1 }, screen: "code" }],
]);
seg("inside", 147, "", [
  [147, "", { cam: pov("phone", 7.0, 0.6, PI - 0.4, 0.52), ...H("phone", SMI, 7.0, 0.6, PI - 0.4, { specs: "broken", hold: "phone" }), screen: "done", d: caged(0.1), v: { ...IN, roof: 1, floorbox: 1, fx: 8.2, fz: -2.0 } }, 10],
  [147, "fiftynine", { cam: [5.0, 1.6, -0.6, 6.95, 1.35, 0.55, 40], ...H("waves", LAU, 7.0, 0.6, -E - 0.4, { specs: "broken" }) }],
]);
// 14 ── MORNING -----------------------------------------------------------------------------------------------------------------------
seg("wheel", 148, "", [
  [148, "power", { cam: [-11, 2.4, 13, 3.4, 13.5, -10, 62], v: { day: 1, power: 1, rot: 0.5 }, p: crew("waves", LAU, true, 0, 0.5) }],
  [148, "turns", { cut: false, cam: [-4, 2.2, 11, 5.6, 14.5, -11, 56], v: { power: 1, rot: 1.5 }, p: crew("waves", LAU, true, 0, 1.5) }],
  [148, "eleven", { cut: true, cam: [9.0, 2.2, 1.5, 13.2, 9.0, -11, 46], v: { power: 1, rot: 1.9 }, p: crew("waves", LAU, true, 0, 1.9) }],
  [148, "down", { cut: false, cam: [6.4, 1.9, -0.6, 4.6, 2.3, -11, 48], v: { power: 1, rot: 3.1 }, p: crew("waves", LAU, true, 0, 3.1) }],
  [149, "alive", { cut: true, cam: [6.0, 1.6, 4.2, 3.4, 1.15, -2.4, 46], p: Object.fromEntries([...RID, "guard"].map((w, i) => [w, p(w, -1.6 + (i % 6) * 2.1, -3.4 + Math.floor(i / 6) * 1.9, 0.3, i % 4 === 1 ? "laugh" : i % 3 ? "stand" : "waves", LAU, { y: 0, torch: false, cab: undefined })])) }, 4],
  [149, "hungry", { cam: [5.2, 1.4, 3.2, 3.6, 1.15, -1.6, 44], p: Object.fromEntries([...RID, "guard"].map((w, i) => [w, p(w, -1.6 + (i % 6) * 2.1, -3.4 + Math.floor(i / 6) * 1.9, 0.3, "laugh", SAD)])) }],
]);
seg("manager", 150, "", [[150, "Good", { cam: [0.4, 1.6, 3.0, 0, 1.35, 0.1, 40], p: { boss: p("business", 0, 0.1, 0.08, "rideShrug" as Act, SMI) }, v: { day: 1 } }], [150, "star", { cam: [0.2, 1.6, 2.3, 0, 1.5, 0.1, 36], p: { boss: p("business", 0, 0.1, 0.06, "point", ANG) } }]]);
seg("inside", 151, "", [
  [151, "come", { cam: pov("phone", 6.2, 2.0, -0.6, 0.56), ...H("phone", SQU, 6.2, 2.0, -0.6, { hold: "phone", bag: false }), screen: "star", v: { ...IN, roof: 1, day: 1 } }],
  [152, "laughs", { cam: [4.7, 1.55, 4.2, 6.2, 1.3, 2.0, 38], ...H("laugh", LAU, 6.2, 2.0, -0.6, { bag: false }) }],
  [153, "looks", { cut: true, cam: [8.4, 1.6, 0.3, 6.3, 1.35, 1.9, 40], ...H("stand", SQU, 6.2, 2.0, 2.5, { bag: false }) }],
  [154, "lock", { cam: [5.6, 1.6, 1.8, 7.9, 1.25, -1.2, 44], h: gone, v: { floorbox: 2, fx: 8.8, fz: -3.0 } }],
  [154, "box", { cam: [8.0, 1.3, 0.2, 8.8, 0.15, -2.9, 42] }],
  [155, "raptors", { cam: [9.0, 2.2, 5.4, 8.6, 1.4, -3, 54], ...H("stand", SUR, 6.6, 1.7, PI - 0.5, { bag: false }) }],
]);
seg("inside", 156, "", [
  [156, "", { cam: [5.0, 1.45, 0.2, 6.55, 1.4, 1.6, 36], ...H("phone", SUR, 6.6, 1.7, PI + 0.5, { hold: "phone", bag: false }), screen: "big", v: { ...IN, roof: 1, day: 1, floorbox: 2, fx: 8.8, fz: -3.0 } }, 8],
  [157, "Twelve", { cam: pov("phone", 6.6, 1.7, PI + 0.5, 0.54) }],
  [158, "park", { cam: [5.2, 1.5, 0.35, 6.55, 1.45, 1.6, 32], h: { act: "phone", face: SUR, look: [0, 0], nod: -0.15 } }],
]);
seg("street", 159, "", [
  [159, "street", { cam: [5.6, 1.5, 9.4, 0.6, 1.55, 6.4, 50], d: { mom: d("raptor", 0.4, 6.4, E - 0.2, { anger: 1, glow: 1, jaw: 0.2 }, { go: 0.5 }), one: d("raptor", -2.2, 7.6, E, { anger: 1, glow: 1 }, { go: 0.5, tone: "one" }), two: d("raptor", -1.4, 4.8, E + 0.1, { anger: 1, glow: 1 }, { go: 0.5, tone: "two" }) }, v: { rphone: 1 }, screen: "street" }],
  [160, "accept", { cam: [6.3, 1.7, 8.9, 3.8, 1.6, 5.8, 46], d: { mom: d("raptor", 3.2, 5.3, 0.62, { anger: 1, glow: 1, jaw: 0.25, aL: [-0.9, -0.35, 0], aR: [-0.2, 0.2, 0] }), one: d("raptor", 0.6, 4.7, 0.8, { anger: 1, glow: 1 }, { tone: "one" }), two: d("raptor", 5.2, 3.6, 0.3, { anger: 1, glow: 1 }, { tone: "two" }) }, v: { rphone: 1 }, screen: "accept" }],
  [160, "order", { cam: [5.4, 1.6, 7.9, 3.9, 1.65, 5.9, 44] }, 12],
]);
export const SEGMENTS = S.segs;
export const segAt = (F: number) => { let i = SEGMENTS.length - 1; while (i > 0 && SEGMENTS[i].f0 > F) i--; return SEGMENTS[i]; };
/** the app's countdown: [line, seconds left] */
const TIMER: [number, number][] = [[1, 1800], [5, 1320], [16, 1260], [17, 1140], [28, 960], [29, 900], [37, 780], [38, 720], [46, 640], [47, 600], [57, 440], [58, 420], [70, 260], [71, 240], [86, 130], [87, 120], [100, 82], [111, 70], [124, 40], [126, 35], [141, 10], [142, 9], [147, 1]];
export const timerAt = (F: number) => { if (F >= SENT[147] - 6 || F >= SENT[100] - 6 && F < SENT[110] - 6) return null; let i = 0; while (i < TIMER.length - 1 && SENT[TIMER[i + 1][0] - 1] <= F) i++; const [a, x] = TIMER[i], [b, y] = TIMER[Math.min(i + 1, TIMER.length - 1)], f0 = SENT[a - 1], f1 = SENT[b - 1], t = Math.max(1, Math.round(b > a ? x + (y - x) * Math.min(1, (F - f0) / (f1 - f0)) : x)); return { m: Math.floor(t / 60), s: t % 60, hot: t < 60 }; };
