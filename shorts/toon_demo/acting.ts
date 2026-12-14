// TOON DEMO · the acting: pure functions of the frame, the kit's stance()/faceChange() driving the toon rig (ToonPose).
import { actingKit } from "../../kit/film/acting";
import { local, type V3, type Face, type Pose3 } from "../../kit/character/skeleton";
import { faceChange, ramp, mix, mix3 } from "../../kit/character/motion";
import type { ToonPose, ToonStyle } from "../../kit/character/toon/build_toon";
import { EXPRS, T_NEUTRAL, T_HAPPY, T_EXCITED, T_LAUGHING, T_SURPRISED } from "../../kit/character/toon/faces";
import { HERO, OUTFITS6 } from "./cast";
import { D_SCALE, HERO_AT, LINEUP, RUN, PUSH, PART, EXPR_F0, EXPR_STEP, runAt, rockAt, camAt } from "./layout";

import type { Actor } from "../../kit/film/acting";
type ToonActor = { id: string; pose: ToonPose; style: ToonStyle };
const D = (m: number) => m / D_SCALE, DV = (v: V3): V3 => [D(v[0]), D(v[1]), D(v[2])];
const K = actingKit({ places: { o: [0, 0, 0] }, dScale: D_SCALE, camAt });
const smoothTurn = (from: number, to: number, k: number) => from + (((to - from + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * k;
const EXPR_ORDER = ["Happy", "Excited", "Thinking", "Surprised", "Angry", "Confused", "Laughing", "Serious"];
/** gesture hands (relative to the hips: right, up, front, D) for each expression */
const GEST: Record<string, { R: V3; L: V3; gR?: "fist" | "point" | "open"; gL?: "fist" | "point" | "open" }> = {
  Happy: { R: [0.62, 0.45, 0.3], L: [-0.62, 0.45, 0.3], gR: "open", gL: "open" }, Excited: { R: [0.5, 1.05, 0.25], L: [-0.5, 1.05, 0.25] },
  Thinking: { R: [0.02, 0.62, 0.42], L: [-0.1, 0.38, 0.32] }, Surprised: { R: [0.62, 0.78, 0.3], L: [-0.62, 0.78, 0.3], gR: "open", gL: "open" },
  Angry: { R: [0.48, 0.12, 0.1], L: [-0.48, 0.12, 0.1] }, Confused: { R: [0.34, 1.12, -0.2], L: [-0.5, 0.15, 0.1] },
  Laughing: { R: [0.18, 0.32, 0.42], L: [-0.18, 0.3, 0.42], gR: "open", gL: "open" }, Serious: { R: [-0.18, 0.42, 0.34], L: [0.18, 0.38, 0.36] },
};
const REST: { R: V3; L: V3 } = { R: [0.48, 0.1, 0.06], L: [-0.48, 0.1, 0.06] };

/** a run cycle along a line (world D): legs pump, arms swing against them, body leans into the run */
function runPose(F: number, p: V3, heading: number, face: Face): ToonPose {
  const ph = F * 0.52, s = Math.sin(ph), c = Math.cos(ph), fwd: V3 = [Math.sin(heading), 0, Math.cos(heading)];
  const hips: V3 = [p[0], p[1] + 1.14 + 0.06 * Math.abs(c), p[2]];
  const foot = (side: number, sg: number) => { const a = sg * s, lift = Math.max(0, sg * c) * 0.42;
    return { p: [hips[0] + fwd[0] * 0.5 * a + Math.cos(heading) * -side * 0.16, p[1] + 0.034 + lift, hips[2] + fwd[2] * 0.5 * a - Math.sin(heading) * -side * 0.16] as V3, heading, toe: lift * 0.5 }; };
  return { hips, turn: heading, lean: [0.22 * fwd[0], 0.22 * fwd[2]], footR: foot(1, 1), footL: foot(-1, -1),
    handR: local(hips, heading, 0.45, 0.48 + 0.12 * s, -0.4 * s), handL: local(hips, heading, -0.45, 0.48 - 0.12 * s, 0.4 * s),
    elbowPoleR: K.dl(heading, 0.6, -0.2, -1), elbowPoleL: K.dl(heading, -0.6, -0.2, -1), kneePoleR: K.dl(heading, 0, 0, 1), kneePoleL: K.dl(heading, 0, 0, 1), face, gripR: "fist", gripL: "fist" };
}

/** a mix of two poses (positions, angles, feet); the face, grips and effects come from the second one once it is half way in */
function blendPose(a: ToonPose, b: ToonPose, k: number): ToonPose {
  if (k <= 0) return a; if (k >= 1) return b;
  const ft = (x: Pose3["footR"], y: Pose3["footR"]) => ({ p: mix3(x.p, y.p, k), heading: smoothTurn(x.heading, y.heading, k), toe: mix(x.toe ?? 0, y.toe ?? 0, k) });
  const opt = (x?: V3, y?: V3) => (x && y ? mix3(x, y, k) : (k < 0.5 ? x : y));
  const ln = (x?: [number, number], y?: [number, number]): [number, number] => { const p = x ?? [0, 0], q = y ?? [0, 0]; return [mix(p[0], q[0], k), mix(p[1], q[1], k)]; };
  const h = k < 0.5 ? a : b;
  return { ...h, hips: mix3(a.hips, b.hips, k), turn: smoothTurn(a.turn, b.turn, k), lean: ln(a.lean, b.lean), footR: ft(a.footR, b.footR), footL: ft(a.footL, b.footL),
    handR: mix3(a.handR, b.handR, k), handL: mix3(a.handL, b.handL, k), elbowPoleR: opt(a.elbowPoleR, b.elbowPoleR), elbowPoleL: opt(a.elbowPoleL, b.elbowPoleL),
    kneePoleR: opt(a.kneePoleR, b.kneePoleR), kneePoleL: opt(a.kneePoleL, b.kneePoleL), face: faceChange(a.face, b.face, k) };
}

export function castAt(F: number): { actors: Actor[]; props: [] } {
  const A: ToonActor[] = [], hp = DV(HERO_AT), faceCam = K.camTurn(F, hp);
  // ---------------- the hero: one pose function per phase, blended over a few frames at every switch (no snaps) ----------------
  const idleP = (F: number): ToonPose => {
    let turn = faceCam * 0.85, face: Face = T_NEUTRAL, hand = REST, extra: Partial<ToonPose> = {};
    if (F < PART.b) {                                   // A: scratch the head, then a full turnaround
      const up = ramp(F, 4, 14) * (1 - ramp(F, 46, 56)), scr = 0.04 * Math.sin(F * 0.9);
      hand = { R: mix3(REST.R, [0.32 + scr, 1.15, -0.22], up), L: REST.L }; face = faceChange(T_NEUTRAL, { ...T_NEUTRAL, mouthTilt: 0.3, lid: 0.42 }, up);
      turn = faceCam * 0.85 + Math.PI * 2 * ramp(F, 62, 118); extra = { gripR: "fist" };
    } else if (F < PART.c) {                            // B: the expressions
      const i = Math.min(EXPR_ORDER.length - 1, Math.max(0, Math.floor((F - EXPR_F0) / EXPR_STEP))), k = ramp(F, EXPR_F0 + i * EXPR_STEP - 1, EXPR_F0 + i * EXPR_STEP + 4);
      const name = EXPR_ORDER[i], prev = i > 0 ? EXPR_ORDER[i - 1] : null, e = EXPRS[name], pe = prev ? EXPRS[prev] : { face: T_NEUTRAL };
      const g1 = GEST[name], g0 = prev ? GEST[prev] : REST, q = F < EXPR_F0 ? 0 : k;
      face = faceChange(pe.face, e.face, q); hand = { R: mix3(g0.R, g1.R, ramp(F, EXPR_F0 + i * EXPR_STEP - 3, EXPR_F0 + i * EXPR_STEP + 5)), L: mix3(g0.L, g1.L, ramp(F, EXPR_F0 + i * EXPR_STEP - 3, EXPR_F0 + i * EXPR_STEP + 5)) };
      if (F < EXPR_F0) { face = faceChange(T_NEUTRAL, T_NEUTRAL, 0); hand = REST; }
      extra = { fx: F >= EXPR_F0 && q > 0.5 ? e.fx ?? null : null, brow: (e.brow ?? 0) * q, gripR: g1.gR ?? "fist", gripL: g1.gL ?? "fist", nod: name === "Laughing" ? 0.08 * Math.sin(F * 0.9) : name === "Thinking" ? -0.08 : 0 };
      turn = faceCam * 0.7;
    } else {                                            // C and the wind-up before the run: idle, then looks off toward the rock
      const k = ramp(F, RUN.f0 - 14, RUN.f0); turn = smoothTurn(faceCam * 0.7, Math.atan2(RUN.to[0] - RUN.from[0], RUN.to[2] - RUN.from[2]), k);
      face = faceChange(T_NEUTRAL, T_EXCITED, k); hand = { R: mix3(REST.R, [0.45, 0.45, -0.2], k), L: mix3(REST.L, [-0.45, 0.45, 0.2], k) };
    }
    const st = K.stance({ p: hp, turn, f: F, face, handR: hand.R, handL: hand.L, crouch: F >= RUN.f0 - 14 ? 0.1 * ramp(F, RUN.f0 - 14, RUN.f0) : 0 });
    return { ...st, ...extra } as ToonPose;
  };
  const runP = (F: number): ToonPose => {
    const hd = Math.atan2(RUN.to[0] - RUN.from[0], RUN.to[2] - RUN.from[2]);
    return runPose(F, DV(runAt(F)), hd, faceChange(T_EXCITED, { ...T_EXCITED, eyes: "chevron", mouth: "teeth" }, ramp(F, RUN.f1 - 8, RUN.f1)));
  };
  const pushP = (F: number): ToonPose => {
    const r = rockAt(F), p = DV([r[0] + 1.25, r[1], r[2] + 0.55]), hd = Math.atan2(-1.25, -0.55), ph = (F - PUSH.f0) * 0.45;
    const hips: V3 = [p[0], p[1] + 1.02, p[2]], fwd: V3 = [Math.sin(hd), 0, Math.cos(hd)];
    const foot = (side: number, o: number) => { const a = Math.sin(ph + o); return { p: [hips[0] - fwd[0] * (0.35 - 0.25 * a) - Math.cos(hd) * side * 0.18, p[1] + 0.034 + Math.max(0, Math.cos(ph + o)) * 0.12, hips[2] - fwd[2] * (0.35 - 0.25 * a) + Math.sin(hd) * side * 0.18] as V3, heading: hd, toe: 0.3 }; };
    return { hips, turn: hd, lean: [0.55 * fwd[0], 0.55 * fwd[2]], footR: foot(1, 0), footL: foot(-1, Math.PI),
      handR: local(hips, hd, 0.28, 0.82, 0.78), handL: local(hips, hd, -0.28, 0.82, 0.78), elbowPoleR: K.dl(hd, 1, -0.5, -0.3), elbowPoleL: K.dl(hd, -1, -0.5, -0.3),
      face: { ...T_EXCITED, eyes: "chevron", mouth: "teeth", brows: { ang: -0.3, height: -0.01 } }, gripR: "open", gripL: "open" } as ToonPose;
  };
  const cheerP = (F: number): ToonPose => {
    const r = rockAt(F), p = DV([r[0] + 1.25, r[1], r[2] + 0.55]), hop = Math.max(0, Math.sin((F - PUSH.f1 - 6) * 0.32)) * 0.35 * (1 - ramp(F, 585, 600));
    const st = K.stance({ p: [p[0], p[1] + hop, p[2]], turn: K.camTurn(F, p), f: F, face: faceChange(T_SURPRISED, T_LAUGHING, ramp(F, PUSH.f1 + 6, PUSH.f1 + 12)), handR: [0.55, 1.28, 0.1], handL: [-0.55, 1.28, 0.1] });
    return { ...st, fx: "pop", gripR: "open", gripL: "open" } as ToonPose;
  };
  const hero = F < RUN.f0 ? idleP(F) : F < PUSH.f0 ? blendPose(idleP(RUN.f0 - 1), runP(F), ramp(F, RUN.f0, RUN.f0 + 7))
    : F < PUSH.f1 + 6 ? blendPose(runP(F), pushP(F), ramp(F, PUSH.f0, PUSH.f0 + 8)) : blendPose(pushP(F), cheerP(F), ramp(F, PUSH.f1 + 6, PUSH.f1 + 14));
  A.push({ id: "hero", pose: hero, style: HERO });
  // ---------------- the line-up: each with its own idle gesture, all cheering at the end ----------------
  OUTFITS6.forEach((o, i) => {
    const p = DV(LINEUP[i]), cheer = ramp(F, PUSH.f1 + 4 + i * 2, PUSH.f1 + 12 + i * 2), t = F * 0.12 + i;
    const g: { R: V3; L: V3; gR?: "fist" | "point" | "open"; gL?: "fist" | "point" | "open" } = [
      { R: [0.5 + 0.12 * Math.sin(F * 0.35), 1.12, 0.15] as V3, L: REST.L, gR: "open" as const },          // casual: waves
      { R: [0.62, 0.48, 0.45] as V3, L: [-0.42, 0.3, 0.3] as V3, gR: "open" as const },                       // explorer: explains
      { R: [0.85, 0.62, 0.45] as V3, L: REST.L, gR: "point" as const },                                     // engineer: points
      { R: [-0.2, 0.42, 0.32] as V3, L: [0.2, 0.38, 0.34] as V3 },                                          // scientist: arms crossed
      { R: [0.4, 0.2, -0.08] as V3, L: [-0.4, 0.2, -0.08] as V3 },                                          // historical: hands on hips
      { R: [0.3, 0.6, 0.5] as V3, L: [-0.55, 0.25, 0.15] as V3, gR: "fist" as const },                      // futuristic: fist forward
    ][i];
    const face = faceChange(o.face ?? T_NEUTRAL, i % 2 ? T_LAUGHING : T_HAPPY, cheer);
    const st = K.stance({ p: [p[0], p[1] + Math.max(0, Math.sin((F - PUSH.f1 - i * 3) * 0.32)) * 0.25 * cheer, p[2]], turn: mix(K.camTurn(F, p) * 0.6, K.camTurn(F, p), cheer), f: F, seed: i + 2, w: i % 2 ? -1 : 1,
      face, handR: mix3(g.R, [0.55, 1.25, 0.1], cheer), handL: mix3(g.L, [-0.55, 1.25, 0.1], cheer),
      head: { tilt: 0.05 * Math.sin(t) } });
    A.push({ id: "c" + i, pose: { ...st, gripR: cheer > 0.5 ? "open" : g.gR ?? "fist", gripL: cheer > 0.5 ? "open" : g.gL ?? "fist", fx: cheer > 0.6 && i % 2 ? "pop" : null } as ToonPose, style: o.style });
  });
  return { actors: A.map((a) => ({ ...a, ground: D(HERO_AT[1]) })), props: [] };
}
export type { Pose3 };
