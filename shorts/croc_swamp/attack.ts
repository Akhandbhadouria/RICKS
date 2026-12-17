// croc_swamp · THE NIGHT ATTACK (sentences 12-13), staged like the approved 20 s experiment (shorts/croc_attack_test, after
// the reference teardown teardowns/croc_attack_ref): the croc glides in with glowing eyes while the tide climbs, an eye
// close-up, the hero's terrified face, the eyes vanish, it BURSTS up under him on "lunges" (jaws snap by his face, he is
// thrown down), drags itself onto the boards thrashing and snapping, he shoves the burning slab into its jaws, it recoils and
// slides back into the water on "sinks away". Hard cuts and impact shake inside this window; the one-take camera resumes on "Well,".
import { local, type Face } from "../../kit/character/skeleton";
import type { ToonPose } from "../../kit/character/toon/build_toon";
import type { CamFrame } from "../../kit/film/Short";
import { sm, rp, mixv, yawTo, snapAt, swimWave, F_NERVOUS as F_NERV, F_TERROR, F_FOCUS, facePant as fPant, poseFromPoints, atLocal as at, attackCamera, type AttackShot } from "../../kit/film/threat";
import type { CrocPose } from "../../kit/real/croc";
import type { FxEv } from "../../kit/film/fx";
import { wordOf as W, tideAt, P2, SLAB, ON_P2, D_SCALE, SENT, CAM_HOOK, crocAt as toonCrocAt } from "./layout";

export type V3 = [number, number, number];
const PI = Math.PI, DECK = P2.c[1];

/** the window: from "That night" to "Well," */
export const ATT0 = SENT[12], ATT1 = W(14, "Well");
export const inAttack = (F: number) => F >= ATT0 && F < ATT1;
/** the beats, on the narration's words */
export const AB = {
  notice: W(12, "tide") + 4, stare: W(12, "ever") - 4, hiss: W(12, "ever") + 6, sink: W(12, "crocodile"), burst: W(12, "lunges") - 2, snap1: W(12, "lunges") + 4, fall: W(12, "lunges") + 6,
  onDeck: W(12, "your"), snaps: [W(12, "platform") - 2, W(12, "platform") + 10, W(13, "You") - 1], grab: W(13, "You") + 1, yell: W(13, "shove") + 2, shove: W(13, "burning") + 2,
  slide: W(13, "slab") + 2, splashBack: W(13, "snout"), calm: W(13, "and") + 2, stand: W(13, "away") - 4,
};
/** the water during the attack: the tide climbs to the deck ("higher than ever") */
const lvl = (F: number) => tideAt(F);
/** a neck key: y ≥ 5 is absolute (on the deck); lower values are relative to a 4.6 m water line and follow the tide */
const path = (keys: [number, V3][]) => (F: number): V3 => {
  const at = (k: V3): V3 => [k[0], k[1] >= 5 ? k[1] : lvl(F) + (k[1] - 4.6), k[2]];
  if (F <= keys[0][0]) return at(keys[0][1]);
  for (let i = 1; i < keys.length; i++) if (F <= keys[i][0]) return mixv(at(keys[i - 1][1]), at(keys[i][1]), sm((F - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
  return at(keys[keys.length - 1][1]); };
const HERO0: V3 = [ON_P2[0] - 0.15, DECK, ON_P2[2] - 0.2];
const swim = swimWave;
const neckPath = path([
  [ATT0, [9.5, 4.47, 9.8]], [AB.stare - 2, [3.9, 4.47, 3.7]], [AB.sink - 1, [3.75, 4.47, 3.55]], [AB.sink + 6, [3.0, 3.5, 2.9]], [AB.burst - 2, [2.6, 3.45, 2.55]],
  [AB.snap1, [2.15, DECK + 0.75, 2.1]], [AB.onDeck, [2.05, DECK + 0.32, 2.05]], [AB.snaps[0], [1.9, DECK + 0.3, 1.9]], [AB.snaps[1], [1.75, DECK + 0.3, 1.78]], [AB.snaps[2], [1.62, DECK + 0.3, 1.64]],
  [AB.shove, [1.62, DECK + 0.3, 1.62]], [AB.slide + 4, [2.0, DECK + 0.42, 2.05]], [AB.splashBack, [2.9, 4.1, 3.0]], [ATT1, [3.4, 3.2, 4.0]],
]);
export function attackCroc(F: number): CrocPose {
  const neck = neckPath(F), nx = neckPath(F + 3), moving = Math.hypot(nx[0] - neck[0], nx[2] - neck[2]) > 0.01;
  let yaw = moving && F < AB.sink ? yawTo(neck, nx) : yawTo(neck, HERO0), pitch = 0, legs: CrocPose["legs"] = "tuck", jaw = 0, headYaw = 0, headPitch = 0, headRoll = 0, tense = 0;
  let bendPitch = (_i: number) => 0, bendYaw = swim(F, moving ? 0.06 : 0.025), reachL: V3 | undefined, reachR: V3 | undefined;
  if (F >= AB.stare && F < AB.sink) { headPitch = 0.08 * rp(F, AB.stare, AB.stare + 8); jaw = 0.22 * rp(F, AB.hiss - 3, AB.hiss + 3); yaw = yawTo(neck, HERO0); }
  if (F >= AB.burst - 6 && F < AB.onDeck) { const k = rp(F, AB.burst - 6, AB.burst + 2); pitch = 1.15 * k - 0.6 * rp(F, AB.snap1 + 3, AB.onDeck);
    jaw = Math.max(snapAt(F, AB.snap1), F > AB.snap1 + 4 ? 0.7 * rp(F, AB.snap1 + 5, AB.snap1 + 11) : 0); tense = 1; bendPitch = (i) => (i > 3 && i < 12 ? -0.05 * k : 0); bendYaw = swim(F, 0.12); }
  if (F >= AB.onDeck && F < AB.slide) { pitch = 0.12; legs = "reach"; tense = 1;
    const fwd: V3 = [Math.sin(yaw), 0, Math.cos(yaw)], rgt: V3 = [Math.cos(yaw), 0, -Math.sin(yaw)];
    reachL = [neck[0] - fwd[0] * 0.35 - rgt[0] * 0.42, DECK + 0.02, neck[2] - fwd[2] * 0.35 - rgt[2] * 0.42]; reachR = [neck[0] - fwd[0] * 0.35 + rgt[0] * 0.42, DECK + 0.02, neck[2] - fwd[2] * 0.35 + rgt[2] * 0.42];
    bendPitch = (i) => (i >= 3 && i <= 9 ? -0.17 : 0); bendYaw = (i) => 0.06 * Math.sin(F * 0.5 - i * 0.5) * (i / 36 + 0.4);
    headYaw = 0.45 * Math.sin(F * 0.55) * (0.6 + 0.4 * Math.sin(F * 0.13)); headRoll = 0.25 * Math.sin(F * 0.55 + 1);
    jaw = Math.max(...AB.snaps.map((s) => snapAt(F, s)), F > AB.snaps[2] + 6 ? 0.85 : 0); }
  if (F >= AB.slide) { const k = rp(F, AB.slide, AB.splashBack); pitch = 0.1 - 0.5 * k; headPitch = 0.7 * (1 - rp(F, AB.slide + 5, AB.slide + 14)); headYaw = 0.3 * Math.sin(F * 0.9) * (1 - k);
    bendPitch = (i) => (i >= 3 && i <= 9 ? -0.17 * (1 - k) : 0); bendYaw = swim(F, 0.14); tense = 1 - k; }
  const under = neck[1] < lvl(F) - 0.6;
  return { neck, yaw, pitch, headYaw, headPitch, headRoll, jaw, bendYaw, bendPitch, legs, reachL, reachR, phase: F * 0.45, tense, shine: under ? 0 : 0.9 };
}
/** the platform tips under its weight */
export const deckTilt = (F: number) => 0.075 * rp(F, AB.onDeck - 6, AB.onDeck + 4) * (1 - rp(F, AB.slide, AB.splashBack));

// ---------------------------------------------------------------- the hero (same explorer; poses from points: fall, crawl, shove)
const D = (m: number) => m / D_SCALE, DP = (p: V3): V3 => [D(p[0]), D(p[1]), D(p[2])];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** the body from points (kit/film/threat.ts) at this short's scale */
const body = (o: Omit<Parameters<typeof poseFromPoints>[0], "dScale">): ToonPose => poseFromPoints({ dScale: D_SCALE, ...o });
const HSTAND = 0.73, SITB: V3 = [0.62, DECK, 0.62];
export function attackHero(F: number): ToonPose {
  const toCroc = yawTo(HERO0, attackCroc(F).neck);
  if (F < AB.burst + 4) {   // by the fire, nervous; notices the eyes, hands up, backs off a step
    const back = rp(F, AB.notice + 4, AB.stare + 10) * 0.35, dir = yawTo(HERO0, [3.7, 0, 3.5]), p = at(HERO0, dir, 0, 0, -back);
    const look = F < AB.notice ? dir - 0.8 + 0.7 * Math.sin(F * 0.06) : dir, up = rp(F, AB.notice, AB.notice + 5);
    const hips = add(p, [0, HSTAND - 0.08 * up + 0.012 * Math.sin(F * 0.42), 0]);
    return body({ F, hips, turn: look, feet: [at(p, look, 0.14, 0.03, -0.05), at(p, look, -0.14, 0.03, 0.08)], hands: [at(hips, look, 0.28, 0.2 + 0.45 * up, 0.25 + 0.15 * up), at(hips, look, -0.28, 0.2 + 0.45 * up, 0.25 + 0.15 * up)],
      face: F < AB.notice ? F_NERV : { ...F_TERROR, mouthOpen: 0.55 }, lean: [-Math.sin(look) * 0.12 * up, -Math.cos(look) * 0.12 * up], tremble: up });
  }
  if (F < AB.grab) {   // thrown onto his back 2-3 f after the burst; crab-crawls back as it snaps
    const fall = rp(F, AB.fall, AB.fall + 9), dir = toCroc, p0 = at(HERO0, yawTo(HERO0, [3.7, 0, 3.5]), 0, 0, -0.35);
    const crawl = rp(F, AB.onDeck, AB.grab - 2), base = mixv(at(p0, dir, 0, 0, -0.45 * fall), SITB, crawl), step = Math.sin(F * 0.5);
    const hips = add(base, [0, HSTAND - (HSTAND - 0.17) * fall + 0.03 * Math.abs(step) * crawl, 0]), flinch = Math.max(...[AB.snap1, ...AB.snaps].map((s) => Math.exp(-(((F - s - 2) / 4) ** 2))));
    return body({ F, hips, turn: dir, feet: [at(base, dir, 0.16, 0.03 + 0.12 * Math.max(0, step) * crawl, 0.45 * fall + 0.08 * step), at(base, dir, -0.16, 0.03 + 0.12 * Math.max(0, -step) * crawl, 0.45 * fall - 0.08 * step)],
      hands: fall < 0.6 ? [at(hips, dir, 0.3, 0.55, 0.25), at(hips, dir, -0.3, 0.55, 0.25)] : [at(base, dir, 0.3, 0.04, -0.28 - 0.06 * step), at(base, dir, -0.3, 0.04, -0.28 + 0.06 * step)],
      face: { ...F_TERROR, mouthOpen: 0.75 + 0.25 * flinch }, lean: [-Math.sin(dir) * (0.35 * fall + 0.25 * flinch), -Math.cos(dir) * (0.35 * fall + 0.25 * flinch)], tilt: 0.15 + 0.2 * flinch, headTurn: -0.3 * flinch, tremble: 1, kneeOut: 0.6 });
  }
  if (F < AB.calm) {   // grabs the slab, kneels up, yells (red), shoves it into the jaws
    const dir = toCroc, kneel = rp(F, AB.grab + 2, AB.yell), push = rp(F, AB.yell, AB.shove) * (1 - rp(F, AB.shove + 8, AB.calm - 2));
    const hips = add(at(SITB, dir, 0, 0, 0.25 * push), [0, 0.17 + 0.3 * kneel, 0]);
    const slab = F < AB.grab + 4 ? at(SITB, dir, -0.45, 0.05, 0.3) : at(hips, dir, 0, 0.15 + 0.1 * push, 0.35 + 0.55 * push);
    return body({ F, hips, turn: dir, feet: [at(SITB, dir, 0.16, 0.03, 0.35), at(SITB, dir, -0.18, 0.03, -0.15)], hands: [add(slab, at([0, 0, 0], dir, 0.17, 0, 0)), add(slab, at([0, 0, 0], dir, -0.17, 0, 0))],
      face: F < AB.yell - 3 ? F_TERROR : F_FOCUS, lean: [Math.sin(dir) * 0.35 * push, Math.cos(dir) * 0.35 * push], tremble: 1 - push, grip: "fist", kneeOut: 0.5 });
  }
  // panting, trembling; gets up and steps back to his mark (the film's own acting takes over on "Well,")
  const up = rp(F, AB.stand, ATT1 - 2), base = mixv(SITB, ON_P2, up), dir = yawTo(base, [2.6, 0, 2.6]);
  const hips = add(base, [0, 0.17 + (HSTAND - 0.17) * up + 0.02 * Math.sin(F * 0.32), 0]);
  return body({ F, hips, turn: dir, feet: [at(base, dir, 0.16, 0.03, 0.42 * (1 - up)), at(base, dir, -0.16, 0.03, 0.38 * (1 - up))],
    hands: [at(hips, dir, 0.3, 0.06, 0.22), at(hips, dir, -0.3, 0.06, 0.22)], face: fPant(F), lean: [Math.sin(dir) * 0.2, Math.cos(dir) * 0.2], tilt: -0.1, tremble: 0.6 });
}
/** the slab with the fire: by him, in his hands, into the jaws, falling into the water */
export const attackSlab = (F: number, hands: V3): V3 => {
  if (F < AB.grab + 4) return SLAB;
  if (F < AB.shove + 3) return hands;
  const c = attackCroc(F).neck, fall = rp(F, AB.shove + 5, AB.splashBack);
  return [c[0] + 0.3 * fall, c[1] + 0.25 - 1.2 * fall * fall, c[2] + 0.3 * fall];
};
export const fireOut = (F: number) => (F < AB.shove + 8 ? 0 : Math.min(1, (F - AB.shove - 8) / 10));

// ---------------------------------------------------------------- effects
export const ATTACK_FX: FxEv[] = [
  ...Array.from({ length: 8 }, (_, i) => { const f = ATT0 + 4 + i * 9, p = neckPath(f); return { f, kind: "ripples" as const, p: [p[0], 4.6, p[2]] as V3, n: 1, power: 0.45 }; }),
  { f: AB.sink, kind: "ripples", p: [3.7, 4.6, 3.5], n: 3, power: 0.6 },
  { f: AB.burst - 1, kind: "splash", p: [2.55, 4.6, 2.55], n: 150, power: 1.4 }, { f: AB.burst - 1, kind: "ripples", p: [2.55, 4.6, 2.55], n: 5, power: 1.2 },
  { f: AB.onDeck - 2, kind: "splinters", p: [2.0, DECK + 0.05, 2.0], n: 18, power: 0.7 }, { f: AB.onDeck - 2, kind: "dust", p: [2.0, DECK + 0.05, 2.0], n: 12, power: 0.6 },
  ...AB.snaps.map((s) => ({ f: s, kind: "dust" as const, p: [1.75, DECK + 0.08, 1.75] as V3, n: 8, power: 0.4 })),
  { f: AB.snaps[2], kind: "splinters", p: [1.55, DECK + 0.05, 1.55], n: 22, power: 0.9 },
  { f: AB.shove, kind: "embers", p: [1.7, DECK + 0.5, 1.7], n: 90, power: 1.2 }, { f: AB.shove, kind: "steam", p: [1.7, DECK + 0.45, 1.7], n: 8, power: 0.8 },
  { f: AB.splashBack, kind: "splash", p: [2.8, 4.6, 2.9], n: 170, power: 1.6 }, { f: AB.splashBack, kind: "ripples", p: [2.8, 4.6, 2.9], n: 6, power: 1.4 },
  { f: AB.splashBack + 4, kind: "steam", p: [2.6, 4.7, 2.8], n: 6, power: 0.6 }, { f: AB.calm + 8, kind: "bubbles", p: [3.0, 4.6, 3.4], n: 30, power: 1 },
];

// ---------------------------------------------------------------- the camera inside the window: 8 shots with hard cuts + impact shake
type Shot = AttackShot;
const heroHead = (F: number): V3 => { const h = attackHero(F).hips; return [h[0] * D_SCALE, h[1] * D_SCALE + 0.6, h[2] * D_SCALE]; };
const crocHead = (F: number): V3 => { const n = attackCroc(F).neck; return [n[0], n[1] + 0.15, n[2]]; };
const eyeCam = (F: number, d: number) => { const c = attackCroc(F), fw: V3 = [Math.sin(c.yaw), 0, Math.cos(c.yaw)], rt: V3 = [Math.cos(c.yaw), 0, -Math.sin(c.yaw)], eye: V3 = [c.neck[0] + fw[0] * 0.12 + rt[0] * 0.1, c.neck[1] + 0.2, c.neck[2] + fw[2] * 0.12 + rt[2] * 0.1];
  return { pos: [eye[0] + fw[0] * d * 0.8 + rt[0] * d * 0.6, eye[1] + 0.12, eye[2] + fw[2] * d * 0.8 + rt[2] * d * 0.6] as V3, target: eye }; };
const WELL_POS: V3 = [20, 12, 22], WELL_TGT: V3 = [0, 4, 0];
export const SHOTS: Shot[] = [
  { f0: ATT0, f1: AB.notice, fov: 50, from: (F) => { const c = crocHead(F); return { pos: [c[0] + 1.3, c[1] + 0.45, c[2] + 2.1], target: [1.3, DECK + 0.9, 1.3] }; }, to: (F) => { const c = crocHead(F); return { pos: [c[0] + 0.9, c[1] + 0.4, c[2] + 1.5], target: [1.4, DECK + 0.8, 1.4] }; } },
  { f0: AB.notice, f1: AB.stare, fov: 48, from: (F) => ({ pos: [2.9, DECK + 1.5, -1.3], target: heroHead(F) }), to: (F) => ({ pos: [2.6, DECK + 1.4, -1.0], target: heroHead(F) }) },
  { f0: AB.stare, f1: AB.sink, fov: 36, from: (F) => eyeCam(F, 0.95), to: (F) => eyeCam(F, 0.75) },
  { f0: AB.sink, f1: AB.burst, fov: 42, from: (F) => { const h = heroHead(F); return { pos: [h[0] + 1.2, h[1] + 0.1, h[2] + 1.45], target: h }; }, to: (F) => { const h = heroHead(F); return { pos: [h[0] + 1.0, h[1] + 0.05, h[2] + 1.2], target: h }; } },
  { f0: AB.burst, f1: AB.onDeck, fov: 54, from: () => ({ pos: [4.4, DECK + 0.35, 0.5], target: [1.9, DECK + 0.6, 1.9] }), to: () => ({ pos: [4.6, DECK + 0.5, 0.3], target: [1.6, DECK + 0.45, 1.7] }) },
  { f0: AB.onDeck, f1: AB.grab, fov: 52, from: () => ({ pos: [3.9, DECK + 1.7, -1.6], target: [1.45, DECK + 0.35, 1.45] }), to: () => ({ pos: [3.4, DECK + 1.5, -1.8], target: [1.1, DECK + 0.35, 1.15] }) },
  { f0: AB.grab, f1: AB.splashBack - 4, fov: 52, from: () => ({ pos: [-0.3, DECK + 1.9, 4.4], target: [1.15, DECK + 0.55, 1.25] }), to: () => ({ pos: [0.0, DECK + 1.7, 4.7], target: [1.6, DECK + 0.45, 1.7] }) },
  // the last shot flies out to the one-take camera's "Well," key, so the film continues without a cut
  { f0: AB.splashBack - 4, f1: ATT1, fov: 54, from: () => ({ pos: [4.6, DECK + 1.6, 4.4], target: [1.0, DECK + 0.4, 1.0] }), to: () => ({ pos: WELL_POS, target: WELL_TGT }) },
];
const IMPACTS: [number, number][] = [[AB.burst - 1, 0.05], [AB.snap1, 0.06], [AB.onDeck - 2, 0.05], ...AB.snaps.map((s) => [s, 0.035] as [number, number]), [AB.shove, 0.04], [AB.splashBack, 0.04]];
export const ATTACK_CUTS = SHOTS.map((s) => s.f0).filter((f) => f > ATT0).concat([ATT0]).sort((a, b) => a - b);
export const attackCam = attackCamera(SHOTS, IMPACTS);
CAM_HOOK.cam = attackCam; CAM_HOOK.win = inAttack;

/** the realistic croc's pose for the WHOLE film: the attack window from attackCroc, the other scenes from the story clock
 *  (layout.crocAt: eyes in the channel, waiting under the tree, the bump under the raft, left on the mud) */
export function crocReal(F: number): CrocPose {
  if (inAttack(F)) return attackCroc(F);
  const c = toonCrocAt(F), lv = tideAt(F), neck: V3 = c.onMud ? [c.p[0], c.p[1] + 0.32, c.p[2]] : [c.p[0], lv - 0.13 - 0.6 * (c.sink - 0.62) + c.rear * 0.75, c.p[2]];
  return { neck, yaw: c.yaw, pitch: c.rear * 0.9, jaw: c.jaw, bendYaw: swim(F, c.onMud ? 0.015 : 0.05), bendPitch: () => 0, legs: c.onMud ? "walk" : "tuck", phase: c.onMud ? 0.6 : 0,
    tense: c.rear, shine: c.onMud ? 0 : 0.35 };
}
void PI;
