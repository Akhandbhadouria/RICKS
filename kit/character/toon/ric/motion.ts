// NoCodeHack engine/animation and characters.pose, adapted to 30 fps Pose3 and kit marks.
// Apache-2.0, see NOTICE. Phase is in steps, never accumulated across rendered frames.
import { clamp, mix, mix3, ramp, STEP_F } from "../../motion";
import { local, type Face, type Pose3, type V3 } from "../../skeleton";

export const gesture = (frame: number, start: number, end: number) =>
  Math.sin(Math.PI * ramp(frame, start, end));

export function idle(frame: number, seed: number) {
  const t = frame / 30;
  return {
    sway: 0.031 * Math.sin(4 * t + seed),
    breath: 0.014 * Math.sin(6 * t + seed),
    roll: 0.043 * Math.sin(4 * t + seed),
    hand: (side: number) => 0.036 + 0.05 * Math.sin(5 * t + seed - side),
  };
}

export function ricWalk(f: number, a: V3, b: V3, f0: number, steps: number, face: Face,
  faceTurn?: number, swing = 0.48, running = false, wave = 0): Pose3 {
  const n = Math.max(1, Math.round(steps));
  const phase = clamp((f - f0) / STEP_F, 0, n);
  const heading = Math.atan2(b[0] - a[0], b[2] - a[2]);
  const env = ramp(phase, 0, 0.5) * (1 - ramp(phase, n - 0.5, n));
  const angle = faceTurn === undefined ? 0 :
    Math.atan2(Math.sin(faceTurn - heading), Math.cos(faceTurn - heading));
  const turn = heading + angle * ramp(f - f0, n * STEP_F - 4, n * STEP_F + 10);
  // Place the closing pair in the final stance. Never swivel a foot during support.
  const yaw = (j: number) => heading + (j > 0 && j >= n - 1 ? angle : 0);
  const stride = (j: number, side: number) =>
    local(mix3(a, b, j <= 0 ? 0 : j >= n - 1 ? 1 : (j + 0.5) / n), yaw(j), 0.17 * side, 0.034, 0);
  const foot = (side: number) => {
    const offset = side === 1 ? 1 : 0;
    const j = 2 * Math.floor((phase - offset) / 2) + offset;
    const w = ramp(phase - j, running && j >= 0 && j < n - 2 ? 0.69 : 1, 2);
    const p = mix3(stride(j, side), stride(j + 2, side), w);
    p[1] += (running ? 0.54 : 0.28) * Math.sin(Math.PI * w);
    return { p, heading: mix(yaw(j), yaw(j + 2), w) };
  };
  const cycle = phase * Math.PI, arm = -Math.cos(cycle) * env;
  const bank = 0.054 * arm, lean = (running ? 0.16 : 0.043) * env;
  const life = idle(f, 0);
  const bob = (running ? 0.14 : 0.07) * Math.sin(cycle) ** 2;
  const hips = local(mix3(a, b, phase / n), heading, life.sway, 1.21 + life.breath + bob, 0);
  const handY = 0.16 + (running ? 0.22 : 0) + 0.13 * arm ** 2 - bob;
  return {
    hips, turn, face, footR: foot(1), footL: foot(-1),
    lean: [lean * Math.sin(turn) - bank * Math.cos(turn), lean * Math.cos(turn) + bank * Math.sin(turn)],
    head: { tilt: 1.1 * bank + life.roll },
    handR: local(hips, turn, 0.476, handY, 0.12 - swing * arm),
    handL: mix3(local(hips, turn, -0.476, handY, 0.12 + swing * arm),
      local(hips, turn, -0.75 - 0.14 * Math.sin(f * 16 / 30), 1.35, 0.32), clamp(wave)),
  };
}
