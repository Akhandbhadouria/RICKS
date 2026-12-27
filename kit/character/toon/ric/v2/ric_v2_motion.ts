// Isolated R&D: Upgraded Ric v2 Locomotion, Sitting, Jumping, Pose Blending & Contact Tracking.
// Adapted from https://github.com/nocodehack/animation-engine (Apache-2.0) to 30 fps Pose3.
import { clamp, mix, mix3, ramp, STEP_F } from "../../../motion";
import { local, type Face, type V3 } from "../../../skeleton";
import type { ToonPose } from "../../build_toon";

export interface SoleContactRecord {
  contactR: boolean;
  contactL: boolean;
  heelR: V3;
  toeR: V3;
  heelL: V3;
  toeL: V3;
}

export type RicPoseV2 = ToonPose & {
  sitting?: boolean;
  seatH?: number;
  contacts?: SoleContactRecord;
};

export const gestureV2 = (frame: number, start: number, end: number) =>
  Math.sin(Math.PI * ramp(frame, start, end));

export const smooth01 = (t: number) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};

/** Natural periodic blink envelope (0 = open, 1 = closed) */
export function blinkAt(frame: number, seed = 0, period = 105): number {
  const phase = (frame + Math.round(seed * 37)) % period;
  if (phase < 0 || phase > 6) return 0;
  return Math.sin((phase / 6) * Math.PI);
}

export function idleV2(frame: number, seed = 0) {
  const t = frame / 30;
  return {
    sway: 0.031 * Math.sin(4 * t + seed),
    breath: 0.014 * Math.sin(6 * t + seed),
    roll: 0.043 * Math.sin(4 * t + seed),
    hand: (side: number) => 0.036 + 0.05 * Math.sin(5 * t + seed - side),
    blink: blinkAt(frame, seed),
  };
}

function computeFootSole(p: V3, heading: number, side: number): { heel: V3; toe: V3 } {
  const fx = Math.sin(heading);
  const fz = Math.cos(heading);
  const rx = fz;
  const rz = -fx;
  const heel: V3 = [p[0], p[1] - 0.034, p[2]];
  const toe: V3 = [
    p[0] + fx * 0.205 + rx * (side === 1 ? -0.086 : 0.086),
    p[1] - 0.034,
    p[2] + fz * 0.205 + rz * (side === 1 ? -0.086 : 0.086),
  ];
  return { heel, toe };
}

/**
 * Standing idle pose with subtle organic breathing, sway, and optional gesture/wave/point.
 */
export function ricStandV2(
  f: number,
  at: V3,
  turn: number,
  face: Face,
  opts: {
    seed?: number;
    wave?: number;
    pointR?: number;
    headTurn?: number;
    nod?: number;
    autoBlink?: boolean;
  } = {},
): RicPoseV2 {
  const seed = opts.seed ?? 0;
  const life = idleV2(f, seed);
  const hips = local(at, turn, life.sway, 1.21 + life.breath, 0);
  const footRp = local([at[0], at[1] + 0.034, at[2]], turn, 0.175, 0, 0);
  const footLp = local([at[0], at[1] + 0.034, at[2]], turn, -0.175, 0, 0);
  const soleR = computeFootSole(footRp, turn, 1);
  const soleL = computeFootSole(footLp, turn, -1);

  const wave = clamp(opts.wave ?? 0);
  const pointR = clamp(opts.pointR ?? 0);
  const baseHandR = local(hips, turn, 0.476, 0.15 + life.hand(1), 0.10);
  const pointHandR = local(hips, turn, 0.36, 0.62, 0.72);
  const baseHandL = local(hips, turn, -0.476, 0.15 + life.hand(-1), 0.10);
  const waveHandL = local(hips, turn, -0.74 - 0.16 * Math.sin((f * 16) / 30), 1.32, 0.28);

  const mergedFace: Face =
    opts.autoBlink && face.eyes !== "line" && face.eyes !== "O"
      ? { ...face, blink: Math.max(face.blink ?? 0, life.blink) }
      : face;

  return {
    hips,
    turn,
    face: mergedFace,
    footR: { p: footRp, heading: turn },
    footL: { p: footLp, heading: turn },
    handR: mix3(baseHandR, pointHandR, pointR),
    handL: mix3(baseHandL, waveHandL, wave),
    gripR: pointR > 0.5 ? "point" : "fist",
    gripL: wave > 0.5 ? "open" : "fist",
    lean: [0.01 * Math.sin(f / 20 + seed), 0.015 * Math.cos(f / 25 + seed)],
    head: { tilt: life.roll, turn: opts.headTurn ?? 0 },
    nod: opts.nod ?? 0,
    contacts: {
      contactR: true,
      contactL: true,
      heelR: soleR.heel,
      toeR: soleR.toe,
      heelL: soleL.heel,
      toeL: soleL.toe,
    },
  };
}

/**
 * Upgraded walk/run locomotion with zero planted-foot slip, heel-to-toe roll,
 * flight phase for running (contact = 0.69), and world sole contact records.
 */
export function ricWalkV2(
  f: number,
  a: V3,
  b: V3,
  f0: number,
  steps: number,
  face: Face,
  opts: {
    faceTurn?: number;
    swing?: number;
    running?: boolean;
    wave?: number;
    seed?: number;
    stepFrames?: number;
  } = {},
): RicPoseV2 {
  const stepF = opts.stepFrames ?? (opts.running ? 11 : STEP_F);
  const running = !!opts.running;
  const swing = opts.swing ?? (running ? 0.68 : 0.48);
  const wave = clamp(opts.wave ?? 0);
  const n = Math.max(1, Math.round(steps));
  const phase = clamp((f - f0) / stepF, 0, n);
  const heading = Math.atan2(b[0] - a[0], b[2] - a[2]);
  const env = ramp(phase, 0, 0.5) * (1 - ramp(phase, n - 0.5, n));
  const angle =
    opts.faceTurn === undefined
      ? 0
      : Math.atan2(Math.sin(opts.faceTurn - heading), Math.cos(opts.faceTurn - heading));
  const turn = heading + angle * ramp(f - f0, n * stepF - 4, n * stepF + 10);

  // Never swivel a foot during support
  const yaw = (j: number) => heading + (j > 0 && j >= n - 1 ? angle : 0);
  const stride = (j: number, side: number) =>
    local(mix3(a, b, j <= 0 ? 0 : j >= n - 1 ? 1 : (j + 0.5) / n), yaw(j), 0.17 * side, 0.034, 0);

  const footInfo = (side: number) => {
    const offset = side === 1 ? 1 : 0;
    const j = 2 * Math.floor((phase - offset) / 2) + offset;
    const contactCut = running && j >= 0 && j < n - 2 ? 0.69 : 1.0;
    const w = ramp(phase - j, contactCut, 2);
    const p = mix3(stride(j, side), stride(j + 2, side), w);
    const lift = (running ? 0.52 : 0.28) * Math.sin(Math.PI * w);
    p[1] += lift;
    const h = mix(yaw(j), yaw(j + 2), w);
    const planted = w <= 0.001 || w >= 0.999;
    const toePitch = planted ? 0 : Math.sin(Math.PI * w) * (running ? 0.35 : 0.22);
    const sole = computeFootSole(p, h, side);
    return { p, heading: h, toe: toePitch, planted, sole };
  };

  const fR = footInfo(1);
  const fL = footInfo(-1);

  const cycle = phase * Math.PI;
  const arm = -Math.cos(cycle) * env;
  const bank = 0.054 * arm;
  const lean = (running ? 0.18 : 0.048) * env;
  const life = idleV2(f, opts.seed ?? 0);
  const bob = (running ? 0.11 : 0.068) * Math.sin(cycle) ** 2 - (running ? 0.07 : 0.02) * env;
  const hips = local(mix3(a, b, phase / n), heading, life.sway * (1 - 0.5 * env), 1.19 + life.breath + bob, 0);
  const handY = 0.16 + (running ? 0.24 : 0) + 0.13 * arm ** 2 - bob;

  return {
    hips,
    turn,
    face,
    footR: { p: fR.p, heading: fR.heading, toe: fR.toe },
    footL: { p: fL.p, heading: fL.heading, toe: fL.toe },
    lean: [lean * Math.sin(turn) - bank * Math.cos(turn), lean * Math.cos(turn) + bank * Math.sin(turn)],
    head: { tilt: 1.1 * bank + life.roll },
    handR: local(hips, turn, 0.476, handY, 0.12 - swing * arm),
    handL: mix3(
      local(hips, turn, -0.476, handY, 0.12 + swing * arm),
      local(hips, turn, -0.75 - 0.14 * Math.sin((f * 16) / 30), 1.35, 0.32),
      wave,
    ),
    gripR: "fist",
    gripL: wave > 0.5 ? "open" : "fist",
    contacts: {
      contactR: fR.planted,
      contactL: fL.planted,
      heelR: fR.sole.heel,
      toeR: fR.sole.toe,
      heelL: fL.sole.heel,
      toeL: fL.sole.toe,
    },
  };
}

export const ricRunV2 = (
  f: number,
  a: V3,
  b: V3,
  f0: number,
  steps: number,
  face: Face,
  opts: Omit<Parameters<typeof ricWalkV2>[6], "running"> = {},
) => ricWalkV2(f, a, b, f0, steps, face, { ...opts, running: true });

/**
 * 4-Phase Cartoon Jump:
 * 0.00–0.22: Anticipation crouch (feet planted, hips drop, arms pull back)
 * 0.22–0.76: Airborne arc (parabolic trajectory, knees tucked, arms raised)
 * 0.76–0.90: Cushioned landing squash (feet planted at b, hips absorb impact)
 * 0.90–1.00: Elastic recovery to upright stand
 */
export function ricJumpV2(
  f: number,
  a: V3,
  b: V3,
  f0: number,
  dur: number,
  peakH: number,
  face: Face,
  turn?: number,
): RicPoseV2 {
  const u = clamp((f - f0) / Math.max(1, dur), 0, 1);
  const heading = turn ?? Math.atan2(b[0] - a[0], b[2] - a[2]);

  let horizT = 0;
  let hipOffset = 0;
  let footLift = 0;
  let leanFwd = 0;
  let armY = 0.16;
  let armZ = 0.10;
  let planted = true;

  if (u < 0.22) {
    // Anticipation crouch: drops smoothly to -0.22 then rebounds to 0 at launch (u=0.22)
    const k = Math.sin((u / 0.22) * Math.PI);
    hipOffset = -0.22 * k;
    leanFwd = 0.15 * k;
    armY = 0.16 - 0.10 * k;
    armZ = 0.10 - 0.28 * k;
    planted = true;
  } else if (u < 0.76) {
    // Airborne arc: C0-continuous from 0 at launch -> peakH -> 0 at touch-down
    const air = (u - 0.22) / 0.54;
    horizT = smooth01(air);
    const arc = 4 * air * (1 - air);
    hipOffset = peakH * arc;
    footLift = peakH * arc * 0.92 + 0.16 * Math.sin(air * Math.PI);
    leanFwd = 0.12 * Math.sin(air * Math.PI) * (1 - 2 * air);
    armY = 0.16 + 0.68 * Math.sin(air * Math.PI);
    armZ = 0.10 + 0.24 * Math.sin(air * Math.PI);
    planted = false;
  } else if (u < 0.92) {
    // Cushioned landing squash: 0 -> -0.20 -> 0 smoothly
    horizT = 1;
    const land = (u - 0.76) / 0.16;
    const squash = Math.sin(land * Math.PI);
    hipOffset = -0.20 * squash;
    leanFwd = 0.12 * squash;
    armY = 0.16 - 0.08 * squash;
    armZ = 0.10 + 0.16 * squash;
    planted = true;
  } else {
    horizT = 1;
    planted = true;
  }

  const basePos = mix3(a, b, horizT);
  const hips = local(basePos, heading, 0, 1.21 + hipOffset, 0);
  const footRp = local([basePos[0], basePos[1] + 0.034 + footLift, basePos[2]], heading, 0.18, 0, planted ? 0 : -0.08);
  const footLp = local([basePos[0], basePos[1] + 0.034 + footLift, basePos[2]], heading, -0.18, 0, planted ? 0 : 0.06);
  const soleR = computeFootSole(footRp, heading, 1);
  const soleL = computeFootSole(footLp, heading, -1);

  return {
    hips,
    turn: heading,
    face,
    footR: { p: footRp, heading, toe: planted ? 0 : 0.25 },
    footL: { p: footLp, heading, toe: planted ? 0 : 0.25 },
    handR: local(hips, heading, 0.50, armY, armZ),
    handL: local(hips, heading, -0.50, armY, armZ),
    lean: [leanFwd * Math.sin(heading), leanFwd * Math.cos(heading)],
    head: { tilt: 0 },
    nod: planted ? 0.05 : -0.08,
    gripR: planted ? "fist" : "open",
    gripL: planted ? "fist" : "open",
    contacts: {
      contactR: planted,
      contactL: planted,
      heelR: soleR.heel,
      toeR: soleR.toe,
      heelL: soleL.heel,
      toeL: soleL.toe,
    },
  };
}

/**
 * Anatomically clean sitting pose:
 * - Hips grounded directly on seat top (seatH).
 * - Knees project cleanly forward (kneePole forward) without clipping torso or seat.
 * - Both feet planted flat on floor ahead of the seat (y = 0.034).
 * - Hands rest naturally on lap/knees or perform a seated wave/gesture.
 */
export function ricSitV2(
  f: number,
  seatCenter: V3,
  turn: number,
  seatH: number,
  face: Face,
  opts: {
    seed?: number;
    wave?: number;
    headTurn?: number;
    leanBack?: number;
  } = {},
): RicPoseV2 {
  const life = idleV2(f, opts.seed ?? 0);
  const wave = clamp(opts.wave ?? 0);
  const leanBack = opts.leanBack ?? -0.05;

  // Hips rest cleanly on seat surface (torso bottom sits at hips.y)
  const hips = local([seatCenter[0], seatH + life.breath * 0.4, seatCenter[2]], turn, life.sway * 0.4, 0, 0);

  // Feet planted firmly on ground ahead of seat (z = +0.52 in character local space)
  const footFwd = 0.52;
  const footRp = local([seatCenter[0], 0.034, seatCenter[2]], turn, 0.19, 0, footFwd);
  const footLp = local([seatCenter[0], 0.034, seatCenter[2]], turn, -0.19, 0, footFwd);
  const soleR = computeFootSole(footRp, turn, 1);
  const soleL = computeFootSole(footLp, turn, -1);

  // Strong forward knee poles ensure clean ~90-degree bent legs in front of the seat
  const fx = Math.sin(turn);
  const fz = Math.cos(turn);
  const rx = -Math.cos(turn);
  const rz = Math.sin(turn);
  const kneePoleR: V3 = [fx * 1.0 + rx * 0.18, 0.35, fz * 1.0 + rz * 0.18];
  const kneePoleL: V3 = [fx * 1.0 - rx * 0.18, 0.35, fz * 1.0 - rz * 0.18];

  // Hands rest on thighs/knees naturally
  const handR = local(hips, turn, 0.28, 0.16 + life.breath * 0.5, 0.42);
  const lapHandL = local(hips, turn, -0.28, 0.16 + life.breath * 0.5, 0.42);
  const waveHandL = local(hips, turn, -0.68 - 0.14 * Math.sin((f * 16) / 30), 1.24, 0.28);

  return {
    hips,
    turn,
    face,
    sitting: true,
    seatH,
    footR: { p: footRp, heading: turn },
    footL: { p: footLp, heading: turn },
    kneePoleR,
    kneePoleL,
    handR,
    handL: mix3(lapHandL, waveHandL, wave),
    gripR: "open",
    gripL: wave > 0.5 ? "open" : "open",
    lean: [leanBack * Math.sin(turn), leanBack * Math.cos(turn)],
    head: { tilt: life.roll * 0.7, turn: opts.headTurn ?? 0 },
    contacts: {
      contactR: true,
      contactL: true,
      heelR: soleR.heel,
      toeR: soleR.toe,
      heelL: soleL.heel,
      toeL: soleL.toe,
    },
  };
}

/**
 * Smooth pose-to-pose transition with cubic ease-in-out and optional secondary-motion
 * follow-through on head tilt & hands.
 */
/**
 * Zero-slip 2-step turn in place: right foot lifts & pivots during first half while left is planted,
 * then left foot lifts & pivots during second half while right is planted.
 */
export function ricTurnInPlaceV2(
  f: number,
  at: V3,
  fromTurn: number,
  toTurn: number,
  f0: number,
  dur: number,
  face: Face,
  seed = 0,
): RicPoseV2 {
  const u = clamp((f - f0) / Math.max(1, dur), 0, 1);
  const dTurn = Math.atan2(Math.sin(toTurn - fromTurn), Math.cos(toTurn - fromTurn));
  const turn = fromTurn + dTurn * smooth01(u);
  const life = idleV2(f, seed);

  const wR = smooth01(clamp(u * 2, 0, 1));
  const wL = smooth01(clamp((u - 0.5) * 2, 0, 1));
  const hR = fromTurn + dTurn * wR;
  const hL = fromTurn + dTurn * wL;

  const pR0 = local([at[0], at[1] + 0.034, at[2]], fromTurn, 0.175, 0, 0);
  const pR1 = local([at[0], at[1] + 0.034, at[2]], toTurn, 0.175, 0, 0);
  const pR = mix3(pR0, pR1, wR);
  pR[1] += 0.18 * Math.sin(Math.PI * wR);

  const pL0 = local([at[0], at[1] + 0.034, at[2]], fromTurn, -0.175, 0, 0);
  const pL1 = local([at[0], at[1] + 0.034, at[2]], toTurn, -0.175, 0, 0);
  const pL = mix3(pL0, pL1, wL);
  pL[1] += 0.18 * Math.sin(Math.PI * wL);

  const plantedR = wR <= 0.001 || wR >= 0.999;
  const plantedL = wL <= 0.001 || wL >= 0.999;
  const soleR = computeFootSole(pR, hR, 1);
  const soleL = computeFootSole(pL, hL, -1);

  const hips = local(at, turn, life.sway * 0.5, 1.21 + life.breath + 0.03 * Math.sin(u * Math.PI * 2), 0);
  return {
    hips,
    turn,
    face,
    footR: { p: pR, heading: hR, toe: plantedR ? 0 : 0.18 },
    footL: { p: pL, heading: hL, toe: plantedL ? 0 : 0.18 },
    handR: local(hips, turn, 0.476, 0.16, 0.10),
    handL: local(hips, turn, -0.476, 0.16, 0.10),
    lean: [0, 0],
    head: { tilt: 0.06 * Math.sin(u * Math.PI) * Math.sign(dTurn || 1) },
    gripR: "fist",
    gripL: "fist",
    contacts: {
      contactR: plantedR,
      contactL: plantedL,
      heelR: soleR.heel,
      toeR: soleR.toe,
      heelL: soleL.heel,
      toeL: soleL.toe,
    },
  };
}

export function blendPoseV2(
  a: RicPoseV2,
  b: RicPoseV2,
  t: number,
  secondary = 0.08,
): RicPoseV2 {
  const w = smooth01(t);
  const follow = Math.sin(Math.PI * clamp(t, 0, 1)) * secondary;
  const dTurn = Math.atan2(Math.sin(b.turn - a.turn), Math.cos(b.turn - a.turn));
  const turn = a.turn + dTurn * w;
  const dFootR = Math.atan2(Math.sin(b.footR.heading - a.footR.heading), Math.cos(b.footR.heading - a.footR.heading));
  const dFootL = Math.atan2(Math.sin(b.footL.heading - a.footL.heading), Math.cos(b.footL.heading - a.footL.heading));

  const leanA = a.lean ?? [0, 0];
  const leanB = b.lean ?? [0, 0];

  const pR = mix3(a.footR.p, b.footR.p, w);
  const pL = mix3(a.footL.p, b.footL.p, w);
  const hR = a.footR.heading + dFootR * w;
  const hL = a.footL.heading + dFootL * w;
  const moveR = Math.hypot(b.footR.p[0] - a.footR.p[0], b.footR.p[2] - a.footR.p[2]) + Math.abs(dFootR) * 0.2;
  const moveL = Math.hypot(b.footL.p[0] - a.footL.p[0], b.footL.p[2] - a.footL.p[2]) + Math.abs(dFootL) * 0.2;
  if (moveR > 0.02) pR[1] += 0.14 * Math.sin(Math.PI * w);
  if (moveL > 0.02) pL[1] += 0.14 * Math.sin(Math.PI * w);
  const soleR = computeFootSole(pR, hR, 1);
  const soleL = computeFootSole(pL, hL, -1);

  return {
    ...(w < 0.5 ? a : b),
    hips: mix3(a.hips, b.hips, w),
    turn,
    footR: { p: pR, heading: hR, toe: mix(a.footR.toe ?? 0, b.footR.toe ?? 0, w) },
    footL: { p: pL, heading: hL, toe: mix(a.footL.toe ?? 0, b.footL.toe ?? 0, w) },
    handR: mix3(a.handR, b.handR, clamp(w + follow * 0.4, 0, 1)),
    handL: mix3(a.handL, b.handL, clamp(w + follow * 0.4, 0, 1)),
    lean: [mix(leanA[0], leanB[0], w), mix(leanA[1], leanB[1], w)],
    head: {
      dx: mix(a.head?.dx ?? 0, b.head?.dx ?? 0, w),
      dy: mix(a.head?.dy ?? 0, b.head?.dy ?? 0, w),
      turn: mix(a.head?.turn ?? 0, b.head?.turn ?? 0, w),
      tilt: mix(a.head?.tilt ?? 0, b.head?.tilt ?? 0, w) + follow * 0.45 * Math.sign(dTurn || 1),
    },
    nod: mix(a.nod ?? 0, b.nod ?? 0, w),
    face: w < 0.5 ? a.face : b.face,
    sitting: w > 0.5 ? b.sitting : a.sitting,
    seatH: w > 0.5 ? b.seatH : a.seatH,
    kneePoleR: a.kneePoleR && b.kneePoleR ? mix3(a.kneePoleR, b.kneePoleR, w) : w > 0.5 ? b.kneePoleR : a.kneePoleR,
    kneePoleL: a.kneePoleL && b.kneePoleL ? mix3(a.kneePoleL, b.kneePoleL, w) : w > 0.5 ? b.kneePoleL : a.kneePoleL,
    contacts: {
      contactR: moveR <= 0.02 || w <= 0.001 || w >= 0.999,
      contactL: moveL <= 0.02 || w <= 0.001 || w >= 0.999,
      heelR: soleR.heel,
      toeR: soleR.toe,
      heelL: soleL.heel,
      toeL: soleL.toe,
    },
  };
}
