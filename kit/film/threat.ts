// KIT · THREAT STAGING: the danger scenes of every survival short (approved 2026-12-17 on croc_swamp, after the reference
// teardown teardowns/croc_attack_ref/teardown.md). Everything here is a pure function of the frame.
//
// THE RULES (each one measured on the reference or approved by the user; references/survival.md explains them):
//  1. Build-up: the threat approaches SLOWLY and stares (an eye close-up), the hero is visibly nervous (trembling, hands up,
//     backing off). A heartbeat and a rising drone under it.
//  2. False calm: the threat vanishes for a beat (it sinks, steps out of sight); the hero leans in to look.
//  3. The attack: the threat fills the frame from OUTSIDE it in ~0.25 s, extremely close to the hero (a near miss: jaws, claws,
//     hands within ~0.3 m); an impact sound on the contact frame; the hero's body reacts 2-3 frames later (flinch, scream,
//     thrown down). Impact camera shake.
//  4. The fight: the threat's second motion (thrash, snap, grab) while the hero escapes physically (crawls, stumbles, runs,
//     climbs), red with fear or anger, trembling, gasping. Every reaction answers the threat's last move.
//  5. The hero's own move: a planted object or trick used in desperation (a burning slab, a door, the river).
//  6. Inside the attack window ONLY: hard cuts every ~1-1.6 s, handheld + impact shake; the one-take camera resumes after it.
//  7. Sound (audio/fear_mix.py): creature voice (hiss, growl, snap), the hero's screams IN THE BACKGROUND (pitched ~8 % down,
//     ducked 16 dB under every narrator word), a score with a stab on every attack. Effects: splash, wood, dust (kit/film/fx.ts).
//  8. No gore. Nobody is killed on screen.
//
//   import { F_NERVOUS, F_TERROR, F_FOCUS, facePant, poseFromPoints, snapAt, attackCamera, withAttackWindows } from "../../kit/film/threat";
import { local, type Face } from "../character/skeleton";
import type { ToonPose } from "../character/toon/build_toon";
import type { CamFrame } from "./Short";

export type V3 = [number, number, number];
export const sm = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
/** 0 → 1 between frames a and b, eased */
export const rp = (F: number, a: number, b: number) => sm((F - a) / Math.max(1, b - a));
export const mixv = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const yawTo = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** a smooth path through [frame, point] keys */
export const keyPath = (keys: [number, V3][], map: (p: V3, F: number) => V3 = (p) => p) => (F: number): V3 => {
  if (F <= keys[0][0]) return map(keys[0][1], F);
  for (let i = 1; i < keys.length; i++) if (F <= keys[i][0]) return mixv(map(keys[i - 1][1], F), map(keys[i][1], F), sm((F - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
  return map(keys[keys.length - 1][1], F);
};

// ---------------------------------------------------------------- fear faces (toon look v6)
const B_ = (ang: number, height = 0) => ({ ang, height });
/** nervous: wide eyes, small pupils, a wavy mouth, brows up */
export const F_NERVOUS: Face = { eyes: "ref", lid: 0.05, pupil: 0.75, mouth: "wavy", mouthScale: 0.65, brows: B_(0.32, 0.03) };
/** terror / scream: round eyes, pin pupils, the mouth wide open */
export const F_TERROR: Face = { eyes: "O", lid: 0, pupil: 0.42, mouth: "dopen", mouthOpen: 1, mouthScale: 1.25, brows: B_(0.4, 0.06) };
/** desperate effort (the shove, the yell): teeth, brows down, red in the face */
export const F_FOCUS: Face = { eyes: "ref", lid: 0.35, pupil: 0.6, mouth: "teeth", mouthScale: 0.9, brows: B_(-0.35, -0.01), flush: 0.55 };
/** panting after the attack: the mouth opens and closes with the breath */
export const facePant = (F: number): Face => ({ eyes: "ref", lid: 0.32, pupil: 0.6, mouth: "dopen", mouthOpen: 0.35 + 0.3 * Math.abs(Math.sin(F * 0.32)), brows: B_(0.28, 0.02) });

// ---------------------------------------------------------------- the body from points (falls, crawls, shoves, climbs)
/** a toon pose from world points in METRES (hips = bottom of the bean; ~0.73 m above the floor when standing): feet, hands, a
 *  turn, a lean; `tremble` 0..1 shakes hips, hands and head (fear); `kneeOut` spreads the knees (sitting, crawling) */
export function poseFromPoints(o: { dScale: number; hips: V3; turn: number; feet: [V3, V3]; hands: [V3, V3]; face: Face; lean?: [number, number]; tilt?: number; headTurn?: number;
  tremble?: number; F: number; kneeOut?: number; grip?: "fist" | "open" }): ToonPose {
  const D = (m: number) => m / o.dScale, DP = (p: V3): V3 => [D(p[0]), D(p[1]), D(p[2])], add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const t = o.tremble ?? 0, j = (k: number) => t * 0.012 * Math.sin(o.F * 2.7 + k * 1.9), g = o.turn, ko = o.kneeOut ?? 0.4;
  return { hips: DP(add(o.hips, [j(1), j(2) * 0.5, j(3)])), turn: g, lean: o.lean, head: { tilt: (o.tilt ?? 0) + j(4) * 3, turn: o.headTurn ?? 0, dy: 0.01 * Math.sin(o.F * 0.33) },
    footR: { p: DP(o.feet[0]), heading: g - 0.3 }, footL: { p: DP(o.feet[1]), heading: g + 0.3 }, kneePoleR: local([0, 0, 0], g, ko, 0.3, 1), kneePoleL: local([0, 0, 0], g, -ko, 0.3, 1),
    handR: DP(add(o.hands[0], [j(5), j(6), j(7)])), handL: DP(add(o.hands[1], [j(8), j(9), j(10)])), elbowPoleR: local([0, 0, 0], g, 1, -0.2, -0.3), elbowPoleL: local([0, 0, 0], g, -1, -0.2, -0.3),
    face: o.face, gripR: o.grip ?? "open", gripL: o.grip ?? "open" } as ToonPose;
}
/** a point at (right, up, front) metres from p, facing `turn` */
export const atLocal = (p: V3, turn: number, r: number, u: number, f: number): V3 => local(p, turn, r, u, f) as V3;
/** the standing hips height (metres above the floor) for the v6 toon at D_SCALE 0.6 */
export const HIPS_STAND = 0.73, HIPS_SIT = 0.17;
/** thrown down onto the back: hips drop to the floor over `dur` frames from f0, feet slide forward, hands back to catch the fall */
export const fallBack = (F: number, f0: number, dur = 9) => rp(F, f0, f0 + dur);
/** the flinch envelope around a list of attack frames (peaks 2 frames after each) */
export const flinch = (F: number, hits: number[]) => Math.max(0, ...hits.map((s) => Math.exp(-(((F - s - 2) / 4) ** 2))));

// ---------------------------------------------------------------- the threat's jaws / strikes
/** a snap: a fast open over 6 frames, then a slam shut ON frame f (the impact sound goes there) */
export const snapAt = (F: number, f: number, open = 1) => { const d = F - f; return d < -7 || d > 6 ? 0 : d < 0 ? open * sm((d + 7) / 5) : open * (1 - sm(d / 2)) * 0.15; };
/** a swim / slither wave along a spine (joint i of n): amplitude grows toward the tail */
export const swimWave = (F: number, amp = 0.05, n = 36) => (i: number) => amp * (i / n + 0.3) * Math.sin(F * 0.22 - i * 0.42);

// ---------------------------------------------------------------- the attack camera: shots with hard cuts + impact shake
export type AttackShot = { f0: number; f1: number; fov: number; from: (F: number) => { pos: V3; target: V3 }; to: (F: number) => { pos: V3; target: V3 } };
/** the camera inside an attack window: each shot eases from `from` to `to`; handheld drift + a decaying shake after every
 *  impact [frame, metres]. `blendLast`: the last shot hands back to the one-take camera (shake fades out over it). */
export function attackCamera(shots: AttackShot[], impacts: [number, number][], o: { blendLast?: boolean } = {}) {
  return (F: number): CamFrame & { roll: number } => {
    const sh = shots.find((s) => F >= s.f0 && F < s.f1) ?? shots[shots.length - 1], k = sm((F - sh.f0) / (sh.f1 - sh.f0)), a = sh.from(F), b = sh.to(F);
    const pos = mixv(a.pos, b.pos, k), target = mixv(a.target, b.target, k), t = F / 30;
    let s = 0; for (const [f, amp] of impacts) { const d = F - f; if (d >= 0 && d < 24) s += amp * Math.exp(-d / 6); }
    const calm = o.blendLast !== false && sh === shots[shots.length - 1] ? 1 - k : 1;
    return { pos: [pos[0] + calm * (0.012 * Math.sin(t * 1.7) + s * Math.sin(F * 2.3)), pos[1] + calm * (0.01 * Math.sin(t * 2.3 + 1) + s * Math.sin(F * 3.1 + 2)), pos[2] + calm * s * Math.sin(F * 2.7 + 4)],
      target, fov: sh.fov, roll: calm * (0.6 * Math.sin(t * 0.9) + 18 * s * Math.sin(F * 1.9)) };
  };
}
/** the film's camera: the one-take camera everywhere, an attack camera inside each window (declare the windows as SWEEPS
 *  in checks.ts: their cuts are on purpose) */
export const withAttackWindows = <C extends CamFrame>(base: (F: number) => C, windows: { f0: number; f1: number; cam: (F: number) => CamFrame }[]) =>
  (F: number) => { for (const w of windows) if (F >= w.f0 && F < w.f1) return w.cam(F) as C; return base(F); };
/** a late-bound hook for the same thing, when the attack module imports layout.ts (no import cycle): layout exports
 *  `camAt = hookedCamera(base, HOOK)`, attack.ts sets `HOOK.cam` and `HOOK.win` */
export type CamHook = { cam: ((F: number) => CamFrame) | null; win: (F: number) => boolean };
export const hookedCamera = <C extends CamFrame>(base: (F: number) => C, hook: CamHook) => (F: number) => (hook.cam && hook.win(F) ? (hook.cam(F) as C) : base(F));
