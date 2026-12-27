// Movement planner for the bean characters. Techniques adapted from NoCodeHack animation-engine (Apache-2.0, see NOTICE):
//   steps(): "a foot stays on a single tread until the other foot has landed", contact ratio 1 walk / 0.69 run, named contacts for measuring slip;
//   smooth(): monotone keys + Gaussian in time, used there for the camera and here for hips, height, heading and lean.
// New here: one footprint list for the WHOLE performance (turn, sit, jump and pick-up included), so no change of action can slide a foot;
// heel strike and toe-off, constant limb lengths (the hips drop to reach a foot, the leg never stretches), follow-through without state.
// Everything is a pure function of time. Units: D (head width), seconds, radians. Heading 0 = +z.
import type { V3 } from "../skeleton";
export const LIMB = { thigh: 0.6975, shin: 0.6975, hipUp: 0.06, hipX: 0.144, ankle: 0.041, ball: 0.222, heel: 0, splay: 0.397, stand: 1.352, seat: 0.012 };
type P2 = [number, number];
export const sat = (x: number) => Math.min(1, Math.max(0, x));
export const ease = (a: number, b: number, t: number) => { const x = sat((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };   // minimum jerk
const mix = (a: number, b: number, w: number) => a + (b - a) * w;

/** keyed channel: monotone cubic (never overshoots a hold) then a Gaussian, so position, speed and acceleration are continuous */
class Track {
  k: [number, number][] = [];
  private m: number[] | null = null;
  constructor(v: number, private sd = 0.06) { this.k.push([-1, v]); }
  key(t: number, v: number) { const l = this.k[this.k.length - 1]; if (t <= l[0] + 1e-4) l[1] = v; else this.k.push([t, v]); this.m = null; return this; }
  hold(t: number) { return this.key(t, this.k[this.k.length - 1][1]); }
  get last() { return this.k[this.k.length - 1][1]; }
  private raw(t: number) {
    const k = this.k, n = k.length; if (t <= k[0][0]) return k[0][1]; if (t >= k[n - 1][0]) return k[n - 1][1];
    if (!this.m) { const d = k.slice(1).map((q, i) => (q[1] - k[i][1]) / (q[0] - k[i][0])); this.m = k.map((_, i) => { if (!i || i === n - 1 || d[i - 1] * d[i] <= 0) return 0; const h0 = k[i][0] - k[i - 1][0], h1 = k[i + 1][0] - k[i][0]; return 3 * (h0 + h1) / ((2 * h1 + h0) / d[i - 1] + (h1 + 2 * h0) / d[i]); }); }
    let lo = 0, hi = n - 1; while (hi - lo > 1) { const c = (lo + hi) >> 1; if (k[c][0] <= t) lo = c; else hi = c; }
    const h = k[hi][0] - k[lo][0], u = (t - k[lo][0]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * k[lo][1] + (u3 - 2 * u2 + u) * h * this.m[lo] + (3 * u2 - 2 * u3) * k[hi][1] + (u3 - u2) * h * this.m[hi];
  }
  at(t: number) { let s = 0, w = 0; for (let i = -5; i <= 5; i++) { const g = Math.exp(-i * i / 8); w += g; s += g * this.raw(t + i * this.sd / 2); } return s / w; }
}
/** a plant: the foot stands on (x,z) with heading yaw from t0 (touch-down) to t1 (lift-off). lift, air = how the swing that FOLLOWS it travels */
interface Plant { t0: number; t1: number; x: number; z: number; yaw: number; roll: number; lift: number; air?: number }
export interface FootState { p: V3; heading: number; pitch: number; heel: V3; toe: V3; plant: number | null; on: "flat" | "heel" | "toe" | null; load: number }
export interface HandCue { side: 1 | -1; t0: number; t1: number; in?: number; out?: number; /** right, up, front from the hips (D) */ local?: (t: number) => V3; /** or a point of the world (D): a grip */ world?: (t: number) => V3 }
export interface Move { hips: V3; turn: number; lean: number; bank: number; feet: [FootState, FootState]; hands: [V3, V3]; head: { turn: number; tilt: number; nod: number }; hair: number; hem: number; /** 0..1 body off the ground */ air: number }

export class Performer {
  private x: Track; private z: Track; private y = new Track(LIMB.stand, 0.035); private yaw: Track; private lean = new Track(0, 0.06); private bank = new Track(0, 0.05); private arm = new Track(0, 0.05); private run = new Track(0, 0.08);
  private headTurn = new Track(0, 0.05); private headTilt = new Track(0, 0.05); private headNod = new Track(0, 0.05); private plants: [Plant[], Plant[]]; private cues: HandCue[] = []; private flights: [number, number][] = [];
  private p: P2; private g: number; private next: 0 | 1 = 1;
  /** feet index 0 = the character's right, 1 = left. seed varies breathing and sway */
  constructor(at: P2, yaw = 0, private seed = 0) { this.p = at; this.g = yaw; this.x = new Track(at[0], 0.05); this.z = new Track(at[1], 0.05); this.yaw = new Track(yaw, 0.05);
    this.plants = [0, 1].map((i) => { const q = this.stance(at, yaw, i); return [{ t0: -9, t1: 1e9, ...q, yaw, roll: 0, lift: 0.2 }]; }) as [Plant[], Plant[]]; }
  private stance(c: P2, yaw: number, i: number) { const s = i ? -1 : 1; return { x: c[0] - Math.cos(yaw) * 0.194 * s, z: c[1] + Math.sin(yaw) * 0.194 * s }; }
  private step(i: 0 | 1, off: number, land: number, x: number, z: number, yaw: number, lift: number, roll: number, air?: number) { const l = this.plants[i], q = l[l.length - 1]; q.t1 = Math.max(q.t0 + 0.02, off); q.lift = lift; q.air = air; q.roll = roll; l.push({ t0: land, t1: 1e9, x, z, yaw, roll, lift }); }
  private settle(t: number) { for (const c of [this.x, this.z, this.y, this.yaw, this.lean, this.bank, this.arm, this.run]) c.hold(t); }

  /** walk or run to a point; starts and brakes on its own steps. face = final heading */
  go(t0: number, t1: number, to: P2, o: { run?: boolean; face?: number; steps?: number } = {}) {
    this.settle(t0); const [ax, az] = this.p, d = Math.hypot(to[0] - ax, to[1] - az), h = Math.atan2(to[0] - ax, to[1] - az), run = !!o.run, dt = run ? 0.26 : 0.37;
    const n = Math.max(3, o.steps ?? Math.round((t1 - t0) / dt)), w: number[] = Array.from({ length: n }, (_, j): number => j === 0 || j === n - 1 ? 1.2 : 1), W = w.reduce((a, b) => a + b), tau = [t0]; w.forEach((q) => tau.push(tau[tau.length - 1] + q * (t1 - t0) / W));
    const g0 = this.g, near = (a: number, b: number) => b + Math.atan2(Math.sin(a - b), Math.cos(a - b)), hh = near(h, g0), end = o.face === undefined ? hh : near(o.face, hh), S = d / (n - 1.5), at = (s: number, i: number, yaw: number): P2 => { const k = i ? -1 : 1, lx = -Math.cos(yaw) * 0.165 * k, lz = Math.sin(yaw) * 0.165 * k; return [mix(ax, to[0], s) + lx, mix(az, to[1], s) + lz]; };
    const sOf = (j: number) => j <= 0 ? 0 : Math.min(1, (j - 0.5) / (n - 1.5));
    for (let j = 1; j <= n; j++) {
      const i = this.next, a = tau[j - 1], b = tau[j], T = b - a, yaw = j >= n - 1 ? end : hh, s = sOf(j), q = j >= n - 1 ? this.stance(to, end, i) : { x: at(s, i, yaw)[0], z: at(s, i, yaw)[1] };
      const off = run ? (j === 1 ? a + 0.1 * T : a - 0.31 * T) : a + 0.14 * T; this.step(i, off, b, q.x, q.z, yaw, (run ? 0.46 : 0.2) * (j === n ? 0.6 : 1), j === n ? 0.35 : Math.min(1, S / 0.6));
      const mid = (sOf(j) + sOf(j - 1)) / 2, half = mix((sOf(j - 1) + sOf(j - 2)) / 2, mid, 0.5), sup = i ? 1 : -1, sway = 0.035 * (run ? 0.4 : 1), px = (v: number, l: number): P2 => [mix(ax, to[0], v) - Math.cos(h) * l * sup, mix(az, to[1], v) + Math.sin(h) * l * sup];
      const c = px(half, sway), e = px(j === n ? 1 : mid, 0); this.x.key(a + T / 2, c[0]).key(b, e[0]); this.z.key(a + T / 2, c[1]).key(b, e[1]);
      if (run) this.y.key(a + 0.38 * T, LIMB.stand - 0.075).key(b - 0.12 * T, LIMB.stand + (j === n ? 0 : 0.085)); else this.y.key(a + 0.55 * T, LIMB.stand + 0.005).key(b, LIMB.stand - 0.05);
      const sw = (i ? -1 : 1) * (j === n ? 0 : 1); this.arm.key(b, sw); this.bank.key(a + T / 2, 0.03 * sup).key(b, 0); if (run && j > 1 && j < n) this.flights.push([a + 0.69 * T, b]); this.next = i ? 0 : 1;
    }
    this.lean.key(t0 + 0.22, run ? 0.2 : 0.05).key(t1 - (run ? 0.42 : 0.3), run ? 0.16 : 0.045).key(t1 - 0.08, run ? -0.09 : -0.02).key(t1 + 0.22, 0); this.run.key(t0 + 0.25, run ? 1 : 0).key(t1 - 0.25, run ? 1 : 0).key(t1 + 0.1, 0);
    this.yaw.key(t0 + 0.75 * (tau[1] - t0) + 0.08, hh).key(tau[Math.max(1, n - 2)], hh).key(t1, end); this.y.key(t1 + 0.12, LIMB.stand - 0.03).key(t1 + 0.34, LIMB.stand); this.p = to; this.g = end; return this;
  }
  /** turn on the spot by stepping: the standing foot never swivels */
  turn(t0: number, t1: number, yaw: number) {
    this.settle(t0); const a = this.g, d = yaw - a, n = Math.max(2, Math.ceil(Math.abs(d) / 0.95) + 1), T = (t1 - t0) / n; this.next = d > 0 ? 1 : 0; let prev = a;
    for (let j = 1; j <= n; j++) { const i = this.next, y = a + d * Math.min(1, j / (n - 1)), q = this.stance(this.p, y, i), b = t0 + j * T; this.step(i, b - 0.84 * T, b, q.x, q.z, y, 0.13, 0.3); this.yaw.key(b, j === n ? yaw : (y + prev) / 2); this.y.key(b - T / 2, LIMB.stand).key(b, LIMB.stand - 0.03); prev = y; this.next = i ? 0 : 1; }
    this.y.key(t1 + 0.2, LIMB.stand); this.g = yaw; return this;
  }
  /** sit: feet stay planted, the weight goes forward over the toes, then the hips travel back and down to the seat (centre x,z and top height) */
  sit(t0: number, t1: number, seat: { x: number; z: number; top: number }) { this.settle(t0); const T = t1 - t0, H = seat.top + LIMB.seat; this.stood = [...this.p];
    this.x.key(t0 + 0.18 * T, this.p[0]).key(t1, seat.x); this.z.key(t0 + 0.12 * T, this.p[1]).key(t1 - 0.06 * T, seat.z); this.y.key(t0 + 0.2 * T, LIMB.stand - 0.05).key(t1 - 0.08 * T, H + 0.01).key(t1 + 0.05, H - 0.012).key(t1 + 0.25, H); this.lean.key(t0 + 0.55 * T, 0.42).key(t1 + 0.12, -0.03).key(t1 + 0.4, 0); this.p = [seat.x, seat.z]; return this; }
  private stood: P2 = [0, 0];
  stand(t0: number, t1: number) { this.settle(t0); const T = t1 - t0, y0 = this.y.last; this.lean.key(t0 + 0.42 * T, 0.46).key(t1 + 0.1, 0); this.y.key(t0 + 0.24 * T, y0 + 0.01).key(t1, LIMB.stand); this.x.key(t0 + 0.15 * T, this.p[0]).key(t1 - 0.12 * T, this.stood[0]); this.z.key(t0 + 0.15 * T, this.p[1]).key(t1 - 0.12 * T, this.stood[1]); this.p = this.stood; return this; }
  /** two-footed jump: anticipation, ballistic flight, absorbed landing */
  jump(t0: number, t1: number, to: P2, height: number, o: { air?: number } = {}) {
    this.settle(t0); const air = o.air ?? 0.52, tl = t0 + 0.42, td = tl + air, [ax, az] = this.p, L = (s: number): P2 => [mix(ax, to[0], s), mix(az, to[1], s)], H = LIMB.stand;
    this.y.key(t0 + 0.27, H - 0.36).key(tl, H + 0.03); for (const u of [0.15, 0.3, 0.5, 0.7, 0.85]) this.y.key(tl + u * air, H + 0.03 + 4 * u * (1 - u) * height); this.y.key(td, H - 0.03).key(td + 0.15, H - 0.38).key(td + 0.34, H - 0.2).key(t1, H);
    const pts: [number, number][] = [[t0 + 0.25, 0.02], [tl, 0.11], [td, 0.93], [t1 - 0.1, 1]]; for (const [t, s] of pts) { const q = L(s); this.x.key(t, q[0]); this.z.key(t, q[1]); }
    this.lean.key(t0 + 0.27, 0.44).key(tl + 0.03, 0.06).key(tl + 0.6 * air, 0.12).key(td + 0.14, 0.4).key(t1, 0); for (const i of [0, 1] as const) { const q = this.stance(to, this.g, i); this.step(i, tl + i * 0.01, td + i * 0.015, q.x, q.z, this.g, 0, 1, height + 0.2); }
    this.flights.push([tl, td]); this.cues.push(...([1, -1] as const).map((side) => ({ side, t0: t0, t1: t1 - 0.15, in: 0.22, out: 0.35, local: (t: number): V3 => { const back = ease(t0, t0 + 0.26, t) * (1 - ease(t0 + 0.28, tl + 0.1, t)), up = ease(t0 + 0.3, tl + 0.12, t) * (1 - ease(td - 0.16, td + 0.16, t)); return [side * (0.5 + 0.3 * up), 0.12 + 0.12 * back + 0.56 * up, 0.12 - 0.5 * back + 0.42 * up]; } }))); this.p = to; return this;
  }
  /** lower to `depth` (D) and lean; depth 0 = back up. The hips shift back so the weight stays over the feet */
  crouch(t0: number, t1: number, depth: number, lean = 0.5 * depth) { this.settle(t0); this.y.key(t1, LIMB.stand - depth); this.lean.key(t1, lean); const b = 0.22 * depth; this.x.key(t1, this.p[0] - Math.sin(this.g) * b); this.z.key(t1, this.p[1] - Math.cos(this.g) * b); return this; }
  hand(c: HandCue) { this.cues.push(c); return this; }
  look(t: number, turn: number, nod = 0, tilt = 0) { this.headTurn.hold(t).key(t + 0.24, turn); this.headNod.hold(t).key(t + 0.24, nod); this.headTilt.hold(t).key(t + 0.24, tilt); return this; }

  foot(i: 0 | 1, t: number): FootState {
    const spl = LIMB.splay * (i ? 1 : -1), l = this.plants[i]; let k = l.length - 1; while (k > 0 && l[k].t0 > t) k--; const a = l[k], b = l[k + 1], hz = (y: number): V3 => [Math.sin(y), 0, Math.cos(y)], len = (a.t1 - a.t0), { ankle, ball, heel } = LIMB;
    const at = (x: number, z: number, yaw: number, pitch: number, pivot: "heel" | "toe" | null, y = 0): FootState => { const f = hz(yaw + spl), d = pivot === "toe" ? ball : pivot === "heel" ? -heel : 0, c = Math.cos(pitch), s = Math.sin(pitch), fw = d - d * c, up = d * s + ankle, p: V3 = [x + f[0] * fw, y + up, z + f[2] * fw], q = (e: number): V3 => [p[0] + f[0] * e * c, p[1] - e * s - ankle, p[2] + f[2] * e * c]; return { p, heading: yaw, pitch, heel: q(-heel), toe: q(ball), plant: null, on: null, load: 0 }; };
    const PUSH = 0.62 * a.roll, STRIKE = -0.34;
    if (t < a.t1) { const dn = k ? Math.min(0.09, len * 0.25) : 0, up = b ? Math.min(0.17, len * 0.32) : 0; const r = l[k - 1]?.air ? 0 : (l[k - 1]?.roll ?? 0);
      if (dn && t < a.t0 + dn && r > 0.01) { const o = at(a.x, a.z, a.yaw, STRIKE * r * (1 - ease(a.t0, a.t0 + dn, t)), "heel"); return { ...o, plant: k, on: "heel", load: 1 }; }
      if (up && t > a.t1 - up) { const o = at(a.x, a.z, a.yaw, PUSH * ease(a.t1 - up, a.t1 + up * 0.35, t) , "toe"); return { ...o, plant: k, on: "toe", load: 1 }; }
      return { ...at(a.x, a.z, a.yaw, 0, null), plant: k, on: "flat", load: 1 }; }
    // swing: starts from the toe-off attitude and ends in the heel-strike attitude, so the ankle path has no corner
    const T = b.t0 - a.t1, u = (t - a.t1) / T, w = a.air ? mix(u, ease(0, 1, u), 0.45) : ease(0, 1, u), up0 = Math.min(0.17, len * 0.32), p0 = PUSH * ease(-up0, up0 * 0.35, 0), p1 = a.air ? 0.12 : STRIKE * a.roll, pit = mix(p0 + (PUSH - p0) * Math.min(1, u * 4) * (1 - u), p1, ease(0.12, 0.95, u));
    const s = at(a.x, a.z, a.yaw, pit, "toe"), e = at(b.x, b.z, b.yaw, pit, "heel"), h = a.air ? 4 * u * (1 - u) * a.air : a.lift * 16 * u * u * (1 - u) * (1 - u) * (1 + 0.5 * (0.5 - u));
    const yaw = mix(a.yaw, b.yaw, w), f = hz(yaw + spl), p: V3 = [mix(s.p[0], e.p[0], w), mix(s.p[1], e.p[1], w) + h, mix(s.p[2], e.p[2], w)], c = Math.cos(pit), sn = Math.sin(pit), q = (d: number): V3 => [p[0] + f[0] * d * c, p[1] - d * sn - ankle, p[2] + f[2] * d * c];
    return { p, heading: yaw, pitch: pit, heel: q(-heel), toe: q(ball), plant: null, on: null, load: Math.max(0, 1 - Math.min(u, 1 - u) * T / 0.05) };
  }
  /** hips height after the reach limit: a loaded leg keeps its length, the pelvis comes down instead (the reference stretches the leg) */
  private hip(t: number): V3 {
    const y = this.y.at(t) + 0.011 * Math.sin(2.6 * t + this.seed) * (1 - this.air(t)), G = 1 / 120, N = 9, c = Math.round(t / G); let sum = 0, W = 0;
    for (let i = c - N; i <= c + N; i++) { const u = (t - i * G) / ((N + 0.5) * G), w = Math.max(0, 1 - u * u) ** 3; if (!w) continue; let d = 0; for (let j = i - N; j <= i + N; j++) d = Math.max(d, this.need(j, G)); sum += w * d; W += w; }
    return [this.x.at(t), y - sum / W, this.z.at(t)];
  }
  private needs = new Map<number, number>();
  /** how far the hips must come down at grid time n so that every loaded foot is within reach */
  private need(n: number, G: number) { let v = this.needs.get(n); if (v !== undefined) return v; const t = n * G, x = this.x.at(t), z = this.z.at(t), g = this.yaw.at(t), y = this.y.at(t) + 0.011, L = (LIMB.thigh + LIMB.shin) * 0.992; v = 0;
    for (const i of [0, 1] as const) { const f = this.foot(i, t); if (f.load < 1) continue; const k = i ? -1 : 1, r = Math.hypot(f.p[0] - x + Math.cos(g) * LIMB.hipX * k, f.p[2] - z - Math.sin(g) * LIMB.hipX * k); v = Math.max(v, y + LIMB.hipUp - f.p[1] - Math.sqrt(Math.max(0.05, L * L - r * r))); }
    this.needs.set(n, v); return v; }
  private air(t: number) { let v = 0; for (const [a, b] of this.flights) v = Math.max(v, ease(a - 0.02, a + 0.08, t) * (1 - ease(b - 0.08, b + 0.02, t))); return v; }
  /** damped-spring answer of loose hair and hem to the body's vertical and forward acceleration: an integral over the last half second, no state */
  private spring(t: number, f: (t: number) => number, w: number, z: number) { let o = 0; const d = 1 / 45; for (let i = 1; i < 26; i++) { const q = i * d, a = (f(t - q + d) - 2 * f(t - q) + f(t - q - d)) / (d * d); o -= Math.exp(-z * q) * Math.sin(w * q) / w * a * d; } return o; }
  /** hips and heading only: use this to carry a prop with the body (a hand cue may then follow the prop) */
  body(t: number) { return { hips: this.hip(t), turn: this.yaw.at(t) }; }
  at(t: number): Move {
    const feet: [FootState, FootState] = [this.foot(0, t), this.foot(1, t)], hips = this.hip(t), turn = this.yaw.at(t), run = this.run.at(t), life = 1.9 * t + this.seed;
    const free = (side: 1 | -1, q: number): V3 => { const a = this.arm.at(q) * side, r = this.run.at(q), amp = mix(0.4, 0.46, r); return [side * (0.496 - 0.05 * r), 0.06 + 0.012 * Math.sin(life - side) + 0.1 * a * a + r * (0.36 + 0.2 * a), 0.1 + amp * a + r * 0.14]; };
    const world = (l: V3): V3 => [hips[0] - Math.cos(turn) * l[0] + Math.sin(turn) * l[2], hips[1] + l[1], hips[2] + Math.sin(turn) * l[0] + Math.cos(turn) * l[2]];
    const hands = ([1, -1] as const).map((side) => { let p = world(free(side, t - 0.045)); for (const c of this.cues) if (c.side === side && t > c.t0 && t < c.t1) { const w = ease(c.t0, c.t0 + (c.in ?? 0.28), t) * (1 - ease(c.t1 - (c.out ?? 0.3), c.t1, t)), q = c.world ? c.world(t) : world(c.local!(t - 0.03)); p = p.map((v, k) => mix(v, q[k], w)) as V3; } return p; }) as [V3, V3];
    const lead = this.yaw.at(t + 0.11) - turn, yy = (q: number) => this.y.at(q), hair = this.spring(t, yy, 17, 5.5), fwd = this.spring(t, (q) => this.x.at(q) * Math.sin(turn) + this.z.at(q) * Math.cos(turn), 15, 6);
    return { hips, turn, lean: this.lean.at(t), bank: this.bank.at(t), feet, hands, air: this.air(t), hair: hair * 1.1 - fwd * 0.5, hem: hair * 0.6,
      head: { turn: this.headTurn.at(t) + Math.max(-0.7, Math.min(0.7, 1.5 * lead)), tilt: this.headTilt.at(t) - 0.9 * this.bank.at(t) + 0.018 * Math.sin(life * 0.7), nod: this.headNod.at(t) - 0.55 * this.lean.at(t) + 0.5 * fwd } };
  }
}
