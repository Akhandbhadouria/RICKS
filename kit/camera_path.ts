// KIT · CONTINUOUS CAMERA PATH: one camera for the whole film, no cuts. Keys say where the camera is and what it looks at on a
// given frame (anchor them to the narration's words); between keys the position, the aim and the lens follow a cubic Hermite
// spline with monotone tangents on the real key times, so the speed changes smoothly (natural acceleration and braking),
// the camera flows through keys on a straight run and eases out and in where it turns back, and never overshoots a key. The aim is splined separately from the position, so pans, tilts, dollies and
// orbits all come from the same keys.
//   const keys: CamKey[] = [{ f: 0, pos, target, fov }, { f: wordOf(1, "kicks"), pos, target, fov }, …];
//   const c = pathAt(keys, F);   // { pos, target, fov }
// Rules that keep it watchable: keys at least ~20 f apart; ≤ ~2 m/f of travel except declared flights; when the path must clear
// a wall or a roof, add a key above it rather than trusting the curve.
export type CamV3 = [number, number, number];
export type CamKey = { f: number; pos: CamV3; target: CamV3; fov: number };

/** tangent scale (1 = full monotone tangent) */
const TENSION = 1;

const hermite = (p0: number, p1: number, m0: number, m1: number, t: number, dt: number) => {
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p0 + (t3 - 2 * t2 + t) * dt * m0 + (-2 * t3 + 3 * t2) * p1 + (t3 - t2) * dt * m1;
};

/** the value of channel `get` at frame F through the keys (per-frame tangents from the neighbours' times) */
function channel(keys: CamKey[], F: number, get: (k: CamKey) => number, flat = false): number {
  const n = keys.length;
  if (F <= keys[0].f) return get(keys[0]);
  if (F >= keys[n - 1].f) return get(keys[n - 1]);
  let i = 0; while (i < n - 2 && F > keys[i + 1].f) i++;
  const a = keys[i], b = keys[i + 1], dt = b.f - a.f, t = (F - a.f) / dt;
  // monotone cubic tangents (Fritsch-Carlson): flow through a key when both sides go the same way, ease to a stop where
  // the path turns back, and never overshoot a key (an overshooting camera swings off its subject or through a wall)
  const sec = (j: number) => (get(keys[j + 1]) - get(keys[j])) / (keys[j + 1].f - keys[j].f);
  const slope = (j: number) => {
    if (flat || j === 0 || j === n - 1) return 0;
    const s0 = sec(j - 1), s1 = sec(j); if (s0 * s1 <= 0) return 0;
    const h0 = keys[j].f - keys[j - 1].f, h1 = keys[j + 1].f - keys[j].f, w0 = 2 * h1 + h0, w1 = h1 + 2 * h0;
    return TENSION * (w0 + w1) / (w0 / s0 + w1 / s1);   // weighted harmonic mean of the two secants
  };
  return hermite(get(a), get(b), slope(i), slope(i + 1), t, dt);
}

/** look direction of a key as yaw (around y, 0 = +z) and pitch */
const aim = (k: CamKey) => { const d = [k.target[0] - k.pos[0], k.target[1] - k.pos[1], k.target[2] - k.pos[2]], l = Math.hypot(d[0], d[1], d[2]);
  return { yaw: Math.atan2(d[0], d[2]), pitch: Math.asin(d[1] / l), dist: l }; };

/** the camera at frame F. Position and lens are splined (monotone cubic: the camera keeps flowing through keys); the AIM is
 *  splined as yaw/pitch angles (unwrapped, so the camera always turns the short way) that ease in and out ON each key, so
 *  the frame settles exactly on what the narration names at that word (a Catmull-Rom aim overshoots its subject in a narrow
 *  portrait frame) — splining the look-at point instead makes the view whip when that point passes near the camera */
export function pathAt(keys: CamKey[], F: number): { pos: CamV3; target: CamV3; fov: number } {
  const K = keys as CamKey[] & { _aim?: { yaw: number; pitch: number }[] };
  if (!K._aim) { let prev = 0; K._aim = keys.map((k, i) => { const a = aim(k); let y = a.yaw; if (i > 0) { while (y - prev > Math.PI) y -= 2 * Math.PI; while (y - prev < -Math.PI) y += 2 * Math.PI; } prev = y; return { yaw: y, pitch: a.pitch }; }); }
  const A = K._aim, idx = new Map(keys.map((k, i) => [k, i]));
  const pos = [0, 1, 2].map((j) => channel(keys, F, (q) => q.pos[j])) as CamV3;
  const yaw = channel(keys, F, (q) => A[idx.get(q)!].yaw, true), pitch = channel(keys, F, (q) => A[idx.get(q)!].pitch, true);
  const target: CamV3 = [pos[0] + Math.sin(yaw) * Math.cos(pitch) * 10, pos[1] + Math.sin(pitch) * 10, pos[2] + Math.cos(yaw) * Math.cos(pitch) * 10];
  return { pos, target, fov: channel(keys, F, (q) => q.fov) };
}
