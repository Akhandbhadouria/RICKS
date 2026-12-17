// helicopter · THE ACTING: the pilot sits in the machine the whole film, as a PURE function of the frame. The pose is built in
// the machine's own frame (nose +z) and carried by it (layout.ts craftPoint), so the pilot rides every hop, spin and tip-over.
import { actingKit, type Actor, type Prop } from "../../kit/film/acting";
import { faceChange, ramp } from "../../kit/character/motion";
import { local, type Face, type Pose3, type V3 as V3D } from "../../kit/character/skeleton";
import type { ToonPose } from "../../kit/character/toon/build_toon";
import { PILOT, T_NEUTRAL, T_SURPRISED as SHOCK, T_HAPPY as HAPPY, T_EXCITED as EXCITED, T_SAD as SAD, T_CONFUSED as DIZZY, T_SERIOUS as SERIOUS, T_LAUGHING as LAUGH, T_THINKING as THINK } from "./cast";
import { PLACES, D_SCALE, RIG, T, SENT, craftAt, craftPoint, parts, camAt, wordOf } from "./layout";
export type { Actor, Prop };
const { D, dl, stance, actor } = actingKit({ places: PLACES, dScale: D_SCALE, camAt });
const S = D_SCALE;

/** a face timeline: [frame, face] steps, each blended over 8 frames */
const faceTrack = (F: number, steps: [number, Face][]): Face => steps.reduce((f, [at, x]) => faceChange(f, x, ramp(F, at - 4, at + 4)), steps[0][1]);
/** sitting in the chair, in the machine's frame (D, origin on the ground under the seat, facing +z) */
function sitLocal(f: number, face: Face, handR: V3D, handL: V3D, lean = 0): ToonPose {
  const floor: V3D = [0, D(0.14), D(0.05)], base = stance({ p: floor, turn: 0, f, face, seed: 3 }), breathe = 0.01 * Math.sin(f * 0.11 + 3);
  const hips = local([0, D(0.6) + 0.3 + breathe, 0], 0, 0, 0, 0.02), ft = (side: number) => ({ p: local([0, D(0.17), 0], 0, side * 0.17, 0, D(0.42)), heading: 0, toe: 0 });
  return { ...base, hips, lean: [0, lean], footR: ft(-1), footL: ft(1), kneePoleR: dl(0, -0.25, 0.2, 1), kneePoleL: dl(0, 0.25, 0.2, 1), handR, handL };
}
/** machine frame (D) → world (D): points through craftPoint, directions rotated only */
function carry(F: number, p: ToonPose): ToonPose {
  const pt = (v: V3D): V3D => { const w = craftPoint(F, [v[0] * S, v[1] * S, v[2] * S]); return [w[0] / S, w[1] / S, w[2] / S]; };
  const o = craftPoint(F, [0, 0, 0]), dir = (v?: V3D): V3D | undefined => { if (!v) return v; const w = craftPoint(F, [v[0], v[1], v[2]]); return [w[0] - o[0], w[1] - o[1], w[2] - o[2]]; };
  const c = craftAt(F), ft = (x: Pose3["footR"]) => ({ ...x, p: pt(x.p), heading: x.heading + c.yaw });
  return { ...p, hips: pt(p.hips), turn: p.turn + c.yaw, lean: [(p.lean?.[0] ?? 0) - c.roll * 0.8, (p.lean?.[1] ?? 0) + c.pitch], footR: ft(p.footR), footL: ft(p.footL),
    handR: pt(p.handR), handL: pt(p.handL), kneePoleR: dir(p.kneePoleR), kneePoleL: dir(p.kneePoleL), elbowPoleR: dir(p.elbowPoleR), elbowPoleL: dir(p.elbowPoleL) };
}

export function castAt(F: number): { actors: Actor[]; props: Prop[] } {
  const w = wordOf, P = parts(F);
  const face = faceTrack(F, [[0, SERIOUS], [w(0, "helicopter"), HAPPY], [w(1, "slices"), THINK], [w(1, "nowhere"), SAD], [w(2, "carve"), SERIOUS], [w(3, "up"), EXCITED],
    [w(5, "spins") + 6, DIZZY], [w(6, "back") + 4, HAPPY], [w(7, "only"), THINK], [w(8, "stick"), SERIOUS], [w(9, "fly"), EXCITED], [w(11, "tip") - 2, SHOCK], [w(12, "tubes") + 8, HAPPY],
    [w(15, "stops"), SHOCK], [w(15, "maple"), T_NEUTRAL], [w(16, "safely"), HAPPY], [w(17, "won't"), LAUGH], [w(18, "rescue"), HAPPY], [w(19, "done"), EXCITED]]);
  // hands: on the seat edges; the right hand takes the stick when it arrives; both up on "Well done, pilot!"
  const seatR: V3D = [D(-0.33), D(0.62), D(0.12)], seatL: V3D = [D(0.33), D(0.62), D(0.12)];
  const stickTop: V3D = [D(-0.17), D(0.56 + 0.44), D(0.3 + 0.16 * ramp(F, T.lean - 4, T.lean + 6) * (1 - ramp(F, T.rocks - 10, T.rocks + 4)))];
  const onStick = ramp(F, T.stick, T.stick + 8) * (1 - ramp(F, T.safely, T.safely + 10));
  const cheer = ramp(F, T.done - 6, T.done + 4), point = ramp(F, T.goat - 6, T.goat + 4) * (1 - ramp(F, T.rescue - 6, T.rescue + 4));
  const tipFlail = Math.sin(Math.PI * ramp(F, T.tip - 4, T.tubes)) * 0.5;
  const mixV = (a: V3D, b: V3D, k: number): V3D => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  let hR = mixV(seatR, stickTop, onStick), hL = seatL;
  hL = mixV(hL, [D(0.62), D(1.05), D(0.38)], point);                                   // points at the goat (on his left)
  hL = mixV(hL, [D(0.5), D(1.0) + tipFlail, D(0.1)], Math.min(1, tipFlail * 2));
  hR = mixV(hR, [D(-0.42), D(1.75), D(0.15)], cheer); hL = mixV(hL, [D(0.42), D(1.75), D(0.15)], cheer);
  const lean = 0.1 * ramp(F, T.lean - 4, T.lean + 6) * (1 - ramp(F, T.rocks - 10, T.rocks + 4));
  const pose = carry(F, { ...sitLocal(F, face, hR, hL, lean), gripR: onStick > 0.5 && cheer < 0.5 ? "fist" : "open", gripL: point > 0.5 ? "point" : "open" } as ToonPose);
  void P; void SENT; void RIG;
  return { actors: [actor("pilot", pose, PILOT.style, pose.footR.p[1] - 0.03)], props: [] };
}
