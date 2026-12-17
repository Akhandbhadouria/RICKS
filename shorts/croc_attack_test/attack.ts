// croc_attack_test · THE 20-SECOND ATTACK EXPERIMENT: one timeline (frames 0-599, 30 fps) for the crocodile, the hero, the
// platform, the effects and the camera. Built from the reference teardown (teardowns/croc_attack_ref/teardown.md):
// the animal fills the frame from outside within ~0.25 s, an impact on the contact frame, the hero's body reacts 2-3 f later,
// a second motion of the animal, the hero's escape move, false calm, a new attack from a new direction.
import { local, type Face, type Pose3 } from "../../kit/character/skeleton";
import type { ToonPose } from "../../kit/character/toon/build_toon";
import { actingKit } from "../../kit/film/acting";
import type { CamFrame } from "../../kit/film/Short";
import type { CrocPose } from "./croc_real";
import { P2, SLAB, D_SCALE } from "./layout";

export type V3 = [number, number, number];
export const FRAMES20 = 600, W = 4.6, DECK = P2.c[1];
const PI = Math.PI;
const sm = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const rp = (F: number, a: number, b: number) => sm((F - a) / Math.max(1, b - a));
const mixv = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const hsh = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** a smooth path through [frame, point] keys */
const path = (keys: [number, V3][]) => (F: number): V3 => { if (F <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (F <= keys[i][0]) return mixv(keys[i - 1][1], keys[i][1], sm((F - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]))); return keys[keys.length - 1][1]; };
const curve = (keys: [number, number][]) => (F: number) => { if (F <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (F <= keys[i][0]) return keys[i - 1][1] + (keys[i][1] - keys[i - 1][1]) * sm((F - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])); return keys[keys.length - 1][1]; };

// ---------------------------------------------------------------- THE BEATS (frames)
export const B = {
  notice: 62, stare: 96, hiss: 112, sink: 150, peer: 172, burst: 195, snap1: 203, fall: 205, onDeck: 225, snaps: [238, 258, 278], splinter: 278,
  grab: 300, yell: 314, shove: 322, slide: 328, splashBack: 343, calm: 350, stand: 388, burst2: 421, snap2: 433, dodge: 425, climb: 446,
  upSnaps: [472, 497, 518], fallBack: 540, splash3: 566, end: 599,
};
/** where the platform tips (the croc's weight on its edge) */
export const deckTilt = (F: number) => 0.075 * rp(F, B.onDeck - 6, B.onDeck + 4) * (1 - rp(F, B.slide, B.splashBack)) + 0.05 * rp(F, B.burst2 + 4, B.burst2 + 12) * (1 - rp(F, B.fallBack + 10, B.splash3));

// ---------------------------------------------------------------- THE CROCODILE
const HERO0: V3 = [1.3, DECK, 1.35];
const yawTo = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const swim = (F: number, amp = 0.05) => (i: number) => amp * (i / 36 + 0.3) * Math.sin(F * 0.22 - i * 0.42);
const neckPath = path([
  [0, [7.6, W - 0.13, 8.2]], [B.stare - 4, [3.9, W - 0.13, 3.7]], [B.sink, [3.75, W - 0.13, 3.55]], [B.peer, [3.0, W - 1.25, 2.9]], [B.burst - 2, [2.6, W - 1.15, 2.55]],
  [B.snap1, [2.15, DECK + 0.75, 2.1]], [B.onDeck, [2.05, DECK + 0.32, 2.05]], [B.snaps[0], [1.9, DECK + 0.3, 1.9]], [B.snaps[1], [1.75, DECK + 0.3, 1.78]], [B.snaps[2], [1.6, DECK + 0.3, 1.62]],
  [B.shove, [1.62, DECK + 0.3, 1.62]], [B.slide + 4, [2.0, DECK + 0.42, 2.05]], [B.splashBack, [2.9, W - 0.5, 3.0]], [B.calm + 10, [2.4, W - 1.4, 3.4]], [B.burst2 - 18, [-1.4, W - 1.4, 2.9]],
  [B.burst2 - 2, [-0.9, W - 0.6, 2.45]], [B.burst2 + 5, [-0.35, DECK + 0.45, 1.95]], [B.snap2, [0.75, DECK + 0.3, 1.45]], [B.climb, [0.55, DECK + 0.35, 1.5]],
  [B.upSnaps[0], [0.2, DECK + 1.05, 1.32]], [B.upSnaps[1], [0.15, DECK + 1.25, 1.28]], [B.upSnaps[2], [0.15, DECK + 1.3, 1.28]], [B.fallBack + 6, [0.3, DECK + 0.32, 1.7]],
  [B.splash3, [1.2, W - 0.12, 3.3]], [B.end, [2.2, W - 0.13, 4.2]],
]);
/** jaw: snaps are a fast open (6 f) then a slam shut on the snap frame */
const snapAt = (F: number, f: number, open = 1) => { const d = F - f; return d < -7 || d > 6 ? 0 : d < 0 ? open * sm((d + 7) / 5) : open * (1 - sm(d / 2)) * 0.15; };
export function crocPose(F0: number): CrocPose & { under: boolean } {
  const F = F0 >= 10000 ? 262 : F0;   // the model turnaround (CrocModel) freezes the croc on the deck
  const neck = neckPath(F), nx = neckPath(F + 3), moving = Math.hypot(nx[0] - neck[0], nx[2] - neck[2]) > 0.01;
  let yaw = moving && F < B.sink ? yawTo(neck, nx) : yawTo(neck, HERO0), pitch = 0, legs: CrocPose["legs"] = "tuck", jaw = 0, headYaw = 0, headPitch = 0, headRoll = 0, tense = 0;
  let bendPitch = (_i: number) => 0, bendYaw = swim(F, moving ? 0.06 : 0.025), reachL: V3 | undefined, reachR: V3 | undefined;
  // the stare: the head lifts a little; the hiss opens the jaw a crack
  if (F >= B.stare && F < B.sink) { headPitch = 0.08 * rp(F, B.stare, B.stare + 10); jaw = 0.22 * rp(F, B.hiss - 3, B.hiss + 3) * (1 - rp(F, B.hiss + 22, B.hiss + 30)); yaw = yawTo(neck, HERO0); }
  // the burst: nose straight up out of the water, the body hanging down behind it; jaws wide, slam on snap1
  if (F >= B.burst - 6 && F < B.onDeck) { const k = rp(F, B.burst - 6, B.burst + 2); pitch = 1.15 * k - 0.6 * rp(F, B.snap1 + 4, B.onDeck);
    jaw = Math.max(snapAt(F, B.snap1, 1), F > B.snap1 + 5 ? 0.7 * rp(F, B.snap1 + 6, B.snap1 + 14) : 0); tense = 1; bendPitch = (i) => (i > 3 && i < 12 ? -0.05 * k : 0); bendYaw = swim(F, 0.12); }
  // on the deck: front feet on the boards, the body over the edge into the water; thrashing, three snaps, creeping in
  if (F >= B.onDeck && F < B.slide) { pitch = 0.12; legs = "reach"; tense = 1;
    const fwd: V3 = [Math.sin(yaw), 0, Math.cos(yaw)], rgt: V3 = [Math.cos(yaw), 0, -Math.sin(yaw)];
    reachL = [neck[0] - fwd[0] * 0.35 - rgt[0] * 0.42, DECK + 0.02, neck[2] - fwd[2] * 0.35 - rgt[2] * 0.42]; reachR = [neck[0] - fwd[0] * 0.35 + rgt[0] * 0.42, DECK + 0.02, neck[2] - fwd[2] * 0.35 + rgt[2] * 0.42];
    bendPitch = (i) => (i >= 3 && i <= 9 ? -0.17 : 0); bendYaw = (i) => 0.06 * Math.sin(F * 0.5 - i * 0.5) * (i / 36 + 0.4);
    headYaw = 0.45 * Math.sin(F * 0.55) * (0.6 + 0.4 * Math.sin(F * 0.13)); headRoll = 0.25 * Math.sin(F * 0.55 + 1);
    jaw = Math.max(...B.snaps.map((s) => snapAt(F, s)), F > B.snaps[2] + 8 ? 0.85 : 0); }
  // the slab in its jaws: recoil (head up, jaw shut), slide back off the deck, into the water
  if (F >= B.slide && F < B.calm) { const k = rp(F, B.slide, B.splashBack); pitch = 0.1 - 0.5 * k; headPitch = 0.7 * (1 - rp(F, B.slide + 6, B.slide + 16)); headYaw = 0.3 * Math.sin(F * 0.9) * (1 - k);
    bendPitch = (i) => (i >= 3 && i <= 9 ? -0.17 * (1 - k) : 0); bendYaw = swim(F, 0.14); tense = 1 - k; }
  // gone under; then the second burst from the left-front corner, a lunge across the boards at where he stood
  if (F >= B.burst2 - 6 && F < B.climb) { pitch = 0.6 * rp(F, B.burst2 - 6, B.burst2) * (1 - rp(F, B.burst2 + 4, B.burst2 + 10)) + 0.08; legs = F > B.burst2 + 4 ? "walk" : "tuck"; tense = 1;
    bendPitch = (i) => (i >= 4 && i <= 10 ? -0.12 * (1 - rp(F, B.snap2, B.climb)) : 0); bendYaw = (i) => 0.14 * Math.sin(F * 0.6 - i * 0.5) * (i / 36 + 0.3);
    jaw = Math.max(snapAt(F, B.snap2, 1), F > B.snap2 + 6 ? 0.5 : 0); yaw = yawTo(neck, F < B.snap2 ? HERO0 : [0, DECK, 0.6]); }
  // the trunk: it rears up against the tree, front feet on the bark, snapping up at his feet
  if (F >= B.climb && F < B.fallBack + 8) { const k = rp(F, B.climb, B.upSnaps[0] - 6); pitch = 1.05 * k; legs = "reach"; tense = 1; yaw = PI;
    reachL = [-0.32, DECK + 0.75 + 0.3 * k, 0.72]; reachR = [0.42, DECK + 0.8 + 0.3 * k, 0.72];
    bendPitch = (i) => (i >= 2 && i <= 9 ? -0.13 * k : 0); bendYaw = (i) => 0.08 * Math.sin(F * 0.45 - i * 0.5) * (i / 36);
    headPitch = 0.25 * Math.max(...B.upSnaps.map((s) => Math.exp(-(((F - s) / 5) ** 2)))); headYaw = 0.15 * Math.sin(F * 0.7);
    jaw = Math.max(...B.upSnaps.map((s) => snapAt(F, s))); }
  if (F >= B.fallBack + 8) { pitch = 0.0; bendYaw = swim(F, 0.07); jaw = 0.1; yaw = F < B.splash3 ? yawTo(neck, [1.2, W, 3.3]) : yawTo(neck, nx); }
  const under = neck[1] < W - 0.6;
  return { neck, yaw, pitch, headYaw, headPitch, headRoll, jaw, bendYaw, bendPitch, legs, reachL, reachR, phase: F * 0.45, tense, shine: under ? 0 : 0.9, under };
}

// ---------------------------------------------------------------- THE HERO (same explorer; poses built from points so he can fall, crawl and climb)
const D = (m: number) => m / D_SCALE;
const DP = (p: V3): V3 => [D(p[0]), D(p[1]), D(p[2])];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const B_ = (ang: number, height = 0) => ({ ang, height });
export const F_NERV: Face = { eyes: "ref", lid: 0.05, pupil: 0.75, mouth: "wavy", mouthScale: 0.65, brows: B_(0.32, 0.03) };
export const F_TERROR: Face = { eyes: "O", lid: 0, pupil: 0.42, mouth: "dopen", mouthOpen: 1, mouthScale: 1.25, brows: B_(0.4, 0.06) };
export const F_FOCUS: Face = { eyes: "ref", lid: 0.35, pupil: 0.6, mouth: "teeth", mouthScale: 0.9, brows: B_(-0.35, -0.01), flush: 0.55 };
const fPant = (F: number): Face => ({ eyes: "ref", lid: 0.32, pupil: 0.6, mouth: "dopen", mouthOpen: 0.35 + 0.3 * Math.abs(Math.sin(F * 0.32)), brows: B_(0.28, 0.02) });

type HeroOut = { pose: ToonPose; ground: number };
/** a body from points (metres, world): hips, turn, feet, hands; trembling and gasping on top */
function body(o: { hips: V3; turn: number; feet: [V3, V3]; hands: [V3, V3]; face: Face; lean?: [number, number]; tilt?: number; headTurn?: number; tremble?: number; F: number; kneeOut?: number; grip?: "fist" | "open" }): ToonPose {
  const t = o.tremble ?? 0, j = (k: number) => t * 0.012 * Math.sin(o.F * 2.7 + k * 1.9);
  const hips = DP(add(o.hips, [j(1), j(2) * 0.5, j(3)])), g = o.turn, ko = o.kneeOut ?? 0.4;
  return { hips, turn: g, lean: o.lean, head: { tilt: (o.tilt ?? 0) + j(4) * 3, turn: o.headTurn ?? 0, dy: 0.01 * Math.sin(o.F * 0.33) },
    footR: { p: DP(o.feet[0]), heading: g - 0.3 }, footL: { p: DP(o.feet[1]), heading: g + 0.3 },
    kneePoleR: local([0, 0, 0], g, ko, 0.3, 1), kneePoleL: local([0, 0, 0], g, -ko, 0.3, 1),
    handR: DP(add(o.hands[0], [j(5), j(6), j(7)])), handL: DP(add(o.hands[1], [j(8), j(9), j(10)])),
    elbowPoleR: local([0, 0, 0], g, 1, -0.2, -0.3), elbowPoleL: local([0, 0, 0], g, -1, -0.2, -0.3), face: o.face, gripR: o.grip ?? "open", gripL: o.grip ?? "open" } as ToonPose;
}
/** a point at (right, up, front) metres from p facing `turn` */
const at = (p: V3, turn: number, r: number, u: number, f: number): V3 => local(p, turn, r, u, f) as V3;
const HSTAND = 0.73;   // hips above the floor when standing (1.21 D)

export function heroPose(F: number): HeroOut {
  const ground = D(DECK);
  const toCroc = yawTo(HERO0, crocPose(F).neck);
  // 0-195: standing by the fire, nervous; notices, freezes, backs off; then creeps to the edge and peers over
  if (F < B.burst + 4) {
    const back = rp(F, B.notice + 6, B.stare + 30) * 0.45 * (1 - rp(F, B.sink + 10, B.peer + 18)), peer = rp(F, B.peer, B.burst - 4);
    const dir = yawTo(HERO0, [3.7, 0, 3.5]), p: V3 = at(HERO0, dir, 0, 0, -back + 0.35 * peer);
    const look = F < B.notice ? dir - 0.9 + 0.8 * Math.sin(F * 0.05) : dir;
    const breath = 0.012 * Math.sin(F * 0.42), crouch = 0.08 * rp(F, B.notice, B.notice + 6) + 0.2 * peer;
    const hips = add(p, [0, HSTAND - crouch + breath, 0]);
    const up = rp(F, B.notice, B.notice + 5) * (1 - peer);   // hands up, defensive
    const face = F < B.notice ? F_NERV : peer > 0.3 ? { ...F_NERV, pupil: 0.5, lid: 0 } : F_TERROR;
    return { ground, pose: body({ F, hips, turn: look, feet: [at(p, look, 0.14, 0.03, -0.05 + 0.1 * peer), at(p, look, -0.14, 0.03, 0.08 - 0.1 * peer)],
      hands: [at(hips, look, 0.28, 0.2 + 0.45 * up, 0.25 + 0.15 * up), at(hips, look, -0.28, 0.2 + 0.45 * up, 0.25 + 0.15 * up)], face: { ...face, mouthOpen: face.mouthOpen ? Math.min(1, (face.mouthOpen ?? 0) * (F < B.stare + 40 ? 0.6 : 0.9)) : undefined },
      lean: [Math.sin(look) * (-0.12 * up + 0.3 * peer), Math.cos(look) * (-0.12 * up + 0.3 * peer)], tilt: -0.35 * peer, tremble: rp(F, B.notice, B.notice + 4) }) };
  }
  // 195-300: thrown back onto his butt (2-3 f after the burst), then crab-crawling backwards toward the trunk as it snaps
  if (F < B.grab) {
    const fall = rp(F, B.fall, B.fall + 9), dir = toCroc, p0: V3 = at(HERO0, yawTo(HERO0, [3.7, 0, 3.5]), 0, 0, 0.35);
    const crawl = rp(F, B.onDeck, B.grab - 4), base: V3 = mixv(at(p0, dir, 0, 0, -0.55 * fall), [0.62, DECK, 0.62], crawl);
    const step = Math.sin(F * 0.45), hipsY = HSTAND - (HSTAND - 0.17) * fall + 0.03 * Math.abs(step) * crawl;
    const hips = add(base, [0, hipsY, 0]), flinch = Math.max(...[B.snap1, ...B.snaps].map((s) => Math.exp(-(((F - s - 2) / 4) ** 2))));
    return { ground, pose: body({ F, hips, turn: dir, feet: [at(base, dir, 0.16, 0.03 + 0.12 * Math.max(0, step) * crawl, 0.45 * fall + 0.08 * step), at(base, dir, -0.16, 0.03 + 0.12 * Math.max(0, -step) * crawl, 0.45 * fall - 0.08 * step)],
      hands: fall < 0.6 ? [at(hips, dir, 0.3, 0.55, 0.25), at(hips, dir, -0.3, 0.55, 0.25)] : [at(base, dir, 0.3, 0.04 + 0.08 * Math.max(0, -step) * crawl, -0.28 - 0.06 * step), at(base, dir, -0.3, 0.04 + 0.08 * Math.max(0, step) * crawl, -0.28 + 0.06 * step)],
      face: { ...F_TERROR, mouthOpen: 0.75 + 0.25 * flinch }, lean: [-Math.sin(dir) * (0.35 * fall + 0.25 * flinch), -Math.cos(dir) * (0.35 * fall + 0.25 * flinch)], tilt: 0.15 + 0.2 * flinch, headTurn: -0.3 * flinch, tremble: 1, kneeOut: 0.6 }) };
  }
  // 300-350: grabs the slab beside him, kneels up, yells and shoves it into the jaws; falls back
  if (F < B.calm) {
    const dir = toCroc, base: V3 = [0.62, DECK, 0.62], kneel = rp(F, B.grab + 4, B.yell), push = rp(F, B.yell, B.shove) * (1 - rp(F, B.shove + 10, B.calm - 6));
    const hips = add(at(base, dir, 0, 0, 0.25 * push), [0, 0.17 + 0.3 * kneel, 0]);
    const slab = F < B.shove ? (F < B.grab + 6 ? at(base, dir, -0.45, 0.05, 0.3) : at(hips, dir, 0, 0.15 + 0.1 * push, 0.35 + 0.55 * push)) : at(hips, dir, 0, 0.2, 0.9);
    return { ground, pose: body({ F, hips, turn: dir, feet: [at(base, dir, 0.16, 0.03, 0.35), at(base, dir, -0.18, 0.03, -0.15)], hands: [add(slab, at([0, 0, 0], dir, 0.17, 0, 0)), add(slab, at([0, 0, 0], dir, -0.17, 0, 0))],
      face: F < B.yell - 4 ? F_TERROR : F_FOCUS, lean: [Math.sin(dir) * 0.35 * push, Math.cos(dir) * 0.35 * push], tremble: 1 - push, grip: "fist", kneeOut: 0.5 }) };
  }
  // 350-425: false calm: sits panting, trembling; gets up slowly, steps toward the edge to look
  if (F < B.dodge) {
    const base: V3 = mixv([0.62, DECK, 0.62], [1.15, DECK, 1.0], rp(F, B.stand, B.burst2 - 6)), dir = yawTo(base, [2.6, 0, 2.6]), up = rp(F, B.stand, B.stand + 24);
    const hips = add(base, [0, 0.17 + (HSTAND - 0.17) * up + 0.02 * Math.sin(F * 0.32), 0]);
    return { ground, pose: body({ F, hips, turn: dir, feet: [at(base, dir, 0.16, 0.03, 0.42 * (1 - up)), at(base, dir, -0.16, 0.03, 0.38 * (1 - up))],
      hands: up < 0.5 ? [at(hips, dir, 0.32, 0.05, 0.2), at(hips, dir, -0.32, 0.05, 0.2)] : [at(hips, dir, 0.22, 0.1, 0.3), at(hips, dir, -0.22, 0.1, 0.3)], face: fPant(F),
      lean: [Math.sin(dir) * 0.25, Math.cos(dir) * 0.25], tilt: -0.1, tremble: 0.6 }) };
  }
  // 425-446: the second burst behind-left: he spins and throws himself toward the trunk (a dive, on hands and knees)
  if (F < B.climb) {
    const k = rp(F, B.dodge, B.dodge + 12), from: V3 = [1.15, DECK, 1.0], to: V3 = [0.2, DECK, 0.95], base = mixv(from, to, k), dir = yawTo(from, to);
    const hips = add(base, [0, HSTAND - 0.4 * Math.sin(k * PI) - 0.15 * k, 0]);
    return { ground, pose: body({ F, hips, turn: dir, feet: [at(base, dir, 0.15, 0.03 + 0.2 * Math.sin(k * PI), -0.3 * k), at(base, dir, -0.15, 0.03, -0.1)], hands: [at(hips, dir, 0.3, 0.3 - 0.4 * k, 0.4), at(hips, dir, -0.3, 0.3 - 0.4 * k, 0.4)],
      face: { ...F_TERROR, mouthOpen: 1 }, lean: [Math.sin(dir) * 0.45 * k, Math.cos(dir) * 0.45 * k], tremble: 0.4 }) };
  }
  // 446-540: climbs the trunk (facing it, +z side), hand over hand; yanks a foot up at each snap below
  if (F < B.fallBack + 20) {
    const h = 1.6 * rp(F, B.climb, B.upSnaps[1] + 6) + 0.55 * rp(F, B.upSnaps[2] - 4, B.fallBack), dir = PI, tx = 0.0, tz = 0.62 + 0.3;
    const c = Math.sin(F * 0.5), yank = Math.max(...B.upSnaps.map((s) => Math.exp(-(((F - s - 2) / 4) ** 2))));
    const hips: V3 = [tx, DECK + 0.6 + h, tz + 0.05];
    return { ground: D(DECK + h), pose: body({ F, hips, turn: dir, feet: [[tx + 0.15, DECK + 0.1 + h + 0.18 * Math.max(0, c) + 0.3 * yank, tz - 0.12], [tx - 0.15, DECK + 0.1 + h + 0.18 * Math.max(0, -c) + 0.15 * yank, tz - 0.12]],
      hands: [[tx + 0.22, hips[1] + 0.75 + 0.15 * Math.max(0, -c), tz - 0.28], [tx - 0.22, hips[1] + 0.75 + 0.15 * Math.max(0, c), tz - 0.28]],
      face: { ...F_TERROR, mouthOpen: 0.6 + 0.4 * yank }, lean: [0, -0.15], tilt: 0.25 * yank - 0.4 * (1 - yank) * 0, headTurn: 0, tremble: 0.5, grip: "fist", kneeOut: 0.7 }) };
  }
  // 560-600: clinging up on the first fork, panting, looking down
  const hips: V3 = [0.05, DECK + 2.85, 0.85];
  return { ground: D(DECK + 2.2), pose: body({ F, hips, turn: PI * 0.92, feet: [[0.25, DECK + 2.35, 0.75], [-0.15, DECK + 2.3, 0.78]], hands: [[0.22, DECK + 3.6, 0.6], [-0.2, DECK + 3.5, 0.62]],
    face: fPant(F), lean: [0, -0.1], tilt: -0.45, headTurn: 0.4, tremble: 0.7, grip: "fist", kneeOut: 0.7 }) };
}
/** the slab: on the deck by the fire, in his hands, in the jaws, then falling into the water */
export const slabPos = (F: number, hands: V3 | null): V3 => {
  if (F < B.grab + 6 || !hands) return F < B.shove ? SLAB : [SLAB[0], W - 0.3, SLAB[2]];
  if (F < B.shove + 4) return hands;
  const c = crocPose(F).neck, fall = rp(F, B.shove + 6, B.splashBack);
  return [c[0] + 0.3 * fall, c[1] + 0.25 - 1.2 * fall * fall, c[2] + 0.3 * fall];
};

// ---------------------------------------------------------------- EFFECTS (events; drawn by fx.ts as pure functions of F)
export type FxEv = { f: number; kind: "splash" | "ripples" | "embers" | "splinters" | "bubbles" | "steam" | "dust"; p: V3; n: number; power: number };
export const FX: FxEv[] = [
  { f: B.burst - 1, kind: "splash", p: [2.55, W, 2.55], n: 140, power: 1.4 }, { f: B.burst - 1, kind: "ripples", p: [2.55, W, 2.55], n: 5, power: 1.2 },
  { f: B.snap1, kind: "dust", p: [2.0, DECK + 0.1, 1.9], n: 10, power: 0.4 },
  { f: B.onDeck - 2, kind: "splinters", p: [2.0, DECK + 0.05, 2.0], n: 16, power: 0.7 }, { f: B.onDeck - 2, kind: "dust", p: [2.0, DECK + 0.05, 2.0], n: 14, power: 0.6 },
  ...B.snaps.map((s) => ({ f: s, kind: "dust" as const, p: [1.75, DECK + 0.08, 1.75] as V3, n: 8, power: 0.4 })),
  { f: B.splinter, kind: "splinters", p: [1.55, DECK + 0.05, 1.55], n: 22, power: 0.9 },
  { f: B.shove, kind: "embers", p: [1.7, DECK + 0.5, 1.7], n: 90, power: 1.2 }, { f: B.shove, kind: "steam", p: [1.7, DECK + 0.45, 1.7], n: 8, power: 0.8 },
  { f: B.splashBack, kind: "splash", p: [2.8, W, 2.9], n: 170, power: 1.6 }, { f: B.splashBack, kind: "ripples", p: [2.8, W, 2.9], n: 6, power: 1.4 },
  { f: B.splashBack + 4, kind: "steam", p: [2.6, W + 0.1, 2.8], n: 6, power: 0.6 },
  { f: B.calm + 10, kind: "bubbles", p: [2.5, W, 3.2], n: 30, power: 1 }, { f: B.stand - 10, kind: "bubbles", p: [0.5, W, 3.1], n: 18, power: 0.8 },
  { f: B.burst2 - 1, kind: "splash", p: [-0.85, W, 2.45], n: 150, power: 1.5 }, { f: B.burst2 - 1, kind: "ripples", p: [-0.85, W, 2.45], n: 5, power: 1.2 },
  { f: B.snap2, kind: "splinters", p: [0.8, DECK + 0.05, 1.35], n: 24, power: 1.0 }, { f: B.snap2, kind: "dust", p: [0.8, DECK + 0.05, 1.35], n: 12, power: 0.6 },
  ...B.upSnaps.map((s) => ({ f: s, kind: "dust" as const, p: [0.05, DECK + 1.4, 0.75] as V3, n: 8, power: 0.35 })),
  { f: B.upSnaps[1] - 2, kind: "splinters", p: [0.0, DECK + 1.3, 0.62], n: 10, power: 0.5 },
  { f: B.splash3, kind: "splash", p: [1.2, W, 3.3], n: 160, power: 1.5 }, { f: B.splash3, kind: "ripples", p: [1.2, W, 3.3], n: 6, power: 1.3 },
  // the gliding approach: a V-wake of rings behind the head every 9 frames
  ...Array.from({ length: 11 }, (_, i) => { const f = 4 + i * 9, p = neckPath(f); return { f, kind: "ripples" as const, p: [p[0], W, p[2]] as V3, n: 1, power: 0.45 }; }),
  ...Array.from({ length: 5 }, (_, i) => { const f = B.splash3 + 8 + i * 7, p = neckPath(f); return { f, kind: "ripples" as const, p: [p[0], W, p[2]] as V3, n: 1, power: 0.4 }; }),
];

// ---------------------------------------------------------------- THE CAMERA: 12 shots (hard cuts like the reference), handheld + impact shake
type Shot = { f0: number; f1: number; from: (F: number) => { pos: V3; target: V3 }; to: (F: number) => { pos: V3; target: V3 }; fov: number };
const S = (pos: V3, target: V3) => () => ({ pos, target });
const heroHead = (F: number): V3 => { const h = heroPose(F).pose.hips; return [h[0] * D_SCALE, h[1] * D_SCALE + 0.6, h[2] * D_SCALE]; };
const crocHead = (F: number): V3 => { const n = crocPose(F).neck; return [n[0], n[1] + 0.15, n[2]]; };
/** in front of the croc's head and to its side, looking at its eye */
const eyeCam = (F: number, d: number) => { const c = crocPose(F), fw: V3 = [Math.sin(c.yaw), 0, Math.cos(c.yaw)], rt: V3 = [Math.cos(c.yaw), 0, -Math.sin(c.yaw)], eye: V3 = [c.neck[0] + fw[0] * 0.12 + rt[0] * 0.1, c.neck[1] + 0.2, c.neck[2] + fw[2] * 0.12 + rt[2] * 0.1];
  return { pos: [eye[0] + fw[0] * d * 0.8 + rt[0] * d * 0.6, eye[1] + 0.12, eye[2] + fw[2] * d * 0.8 + rt[2] * d * 0.6] as V3, target: eye }; };
export const SHOTS: Shot[] = [
  // 1 the croc's point of view: low behind its head as it glides in, the hero by his fire ahead (threat and hero in one frame)
  { f0: 0, f1: 62, fov: 50, from: (F) => { const c = crocHead(F); return { pos: [c[0] + 1.3, W + 0.35, c[2] + 2.1], target: [1.3, DECK + 0.9, 1.3] }; }, to: (F) => { const c = crocHead(F); return { pos: [c[0] + 0.9, W + 0.3, c[2] + 1.5], target: [1.4, DECK + 0.8, 1.4] }; } },
  // 2 the hero, nervous, looking round; he sees it and freezes
  { f0: 62, f1: 98, fov: 48, from: (F) => ({ pos: [2.9, DECK + 1.5, -1.3], target: heroHead(F) }), to: (F) => ({ pos: [2.6, DECK + 1.4, -1.0], target: heroHead(F) }) },
  // 3 the eye: extreme close-up from in front of the head (the slit pupil, the eyeshine); the hiss
  { f0: 98, f1: 126, fov: 36, from: (F) => eyeCam(F, 0.95), to: (F) => eyeCam(F, 0.75) },
  // 4 his face, terrified, trembling
  { f0: 126, f1: 152, fov: 42, from: (F) => { const h = heroHead(F); return { pos: [h[0] + 1.2, h[1] + 0.1, h[2] + 1.45], target: h }; }, to: (F) => { const h = heroHead(F); return { pos: [h[0] + 1.0, h[1] + 0.05, h[2] + 1.2], target: h }; } },
  // 5 over his shoulder down at the black water as it sinks; he creeps to the edge
  { f0: 152, f1: 195, fov: 54, from: () => ({ pos: [1.6, DECK + 2.7, -0.9], target: [2.6, W + 0.2, 2.6] }), to: () => ({ pos: [1.7, DECK + 2.4, -0.6], target: [2.5, W + 0.3, 2.4] }) },
  // 6 the burst: low at the deck edge, it fills the frame from below; jaws inches from his face
  { f0: 195, f1: 226, fov: 54, from: () => ({ pos: [4.4, DECK + 0.35, 0.5], target: [1.9, DECK + 0.6, 1.9] }), to: () => ({ pos: [4.6, DECK + 0.5, 0.3], target: [1.6, DECK + 0.45, 1.7] }) },
  // 7 on the deck: from the side, tracking as it creeps and snaps and he crawls back
  { f0: 226, f1: 300, fov: 52, from: () => ({ pos: [3.9, DECK + 1.7, -1.6], target: [1.45, DECK + 0.35, 1.45] }), to: () => ({ pos: [3.4, DECK + 1.5, -1.8], target: [1.1, DECK + 0.35, 1.15] }) },
  // 8 the shove: close, between them
  { f0: 300, f1: 348, fov: 52, from: () => ({ pos: [-0.3, DECK + 1.9, 4.4], target: [1.15, DECK + 0.55, 1.25] }), to: () => ({ pos: [0.0, DECK + 1.7, 4.7], target: [1.6, DECK + 0.45, 1.7] }) },
  // 9 false calm: wide, still; ripples, his panting
  { f0: 348, f1: 420, fov: 54, from: () => ({ pos: [4.6, DECK + 1.6, 4.4], target: [0.8, DECK + 0.4, 0.8] }), to: () => ({ pos: [4.1, DECK + 1.4, 3.9], target: [0.9, DECK + 0.5, 0.9] }) },
  // 10 the second attack: behind him, the burst from the left of frame
  { f0: 420, f1: 447, fov: 54, from: () => ({ pos: [3.4, DECK + 1.6, -1.0], target: [0.4, DECK + 0.4, 1.7] }), to: () => ({ pos: [3.1, DECK + 1.5, -0.9], target: [0.4, DECK + 0.5, 1.3] }) },
  // 11 ground level up the trunk: him climbing, the jaws snapping up from the bottom of frame
  { f0: 447, f1: 545, fov: 56, from: () => ({ pos: [2.6, DECK + 0.45, 2.1], target: [0.05, DECK + 1.5, 0.85] }), to: () => ({ pos: [2.4, DECK + 0.55, 1.9], target: [0.05, DECK + 2.4, 0.85] }) },
  // 12 pull back: the tree, him clinging, the eyes circling in the black water
  { f0: 545, f1: 600, fov: 52, from: () => ({ pos: [2.2, DECK + 1.6, 4.6], target: [0.4, DECK + 1.6, 1.0] }), to: () => ({ pos: [4.8, DECK + 3.2, 8.6], target: [0.6, DECK + 1.2, 1.6] }) },
];
/** impacts that shake the camera: frame, strength (m) */
const IMPACTS: [number, number][] = [[B.burst - 1, 0.05], [B.snap1, 0.06], [B.onDeck - 2, 0.05], ...B.snaps.map((s) => [s, 0.035] as [number, number]), [B.shove, 0.04], [B.splashBack, 0.04], [B.burst2 - 1, 0.06], [B.snap2, 0.06], ...B.upSnaps.map((s) => [s, 0.03] as [number, number]), [B.splash3, 0.035]];
export const camAt20 = (F: number): CamFrame => {
  const sh = SHOTS.find((s) => F >= s.f0 && F < s.f1) ?? SHOTS[SHOTS.length - 1], k = sm((F - sh.f0) / (sh.f1 - sh.f0)), a = sh.from(F), b = sh.to(F);
  const pos = mixv(a.pos, b.pos, k), target = mixv(a.target, b.target, k), t = F / 30;
  // handheld (the reference: 92 % handheld push/pull) + decaying impact shake
  let s = 0; for (const [f, amp] of IMPACTS) { const d = F - f; if (d >= 0 && d < 24) s += amp * Math.exp(-d / 6); }
  const hx = 0.012 * Math.sin(t * 1.7) + s * Math.sin(F * 2.3), hy = 0.01 * Math.sin(t * 2.3 + 1) + s * Math.sin(F * 3.1 + 2), hz = s * Math.sin(F * 2.7 + 4);
  return { pos: [pos[0] + hx, pos[1] + hy, pos[2] + hz], target, fov: sh.fov, roll: 0.6 * Math.sin(t * 0.9) + 18 * s * Math.sin(F * 1.9) };
};
export const CUT_FRAMES = SHOTS.slice(1).map((s) => s.f0);
void hsh; void curve; void actingKit;
