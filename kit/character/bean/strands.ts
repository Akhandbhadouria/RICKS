// NATURAL HAIR FOR EVERY BEAN (asked for by the owner on 2026-12-27; Look.strands). The smooth hair pieces of look.ts stay as a dark undercoat; this covers them with single strands
// that follow each piece from root to tip: gathered in clumps, with their own length, width, bend and tone, a few loose ones breaking the outline. The numbers are drawn once per person, so nothing crawls.
import { add3, ap, cross, sub3, unit, type M3, type V } from "./mesh";
export const HAIRS = 23;
export interface Flow { /** rows of the grid at the roots and at the tips */ root: number; tip: number; /** how far tips run past the edge, share of the length */ over?: number; /** drift around the head from root to tip, share of a turn */ drift?: number; /** strands per square D */ dens?: number; /** size of the curl, D */ curl?: number; /** clumps around */ clumps?: number; /** shortest strand, share of the way */ least?: number; closed?: boolean }
/** one piece of hair, prepared once: for every point of every strand the grid cell it sits on, its place in the cell and its offsets */
interface Piece { count: number; N: number; cell: Int32Array; q: Float32Array; look: Float32Array; curl: number }
export type HairStore = Map<number, Piece>;
/** the strands of one person in one frame, in the vertex layout of Mesh */
export class HairBuffer { v = new Float32Array(1 << 18); n = 0; i: number[] = []; room(k: number) { if (this.n + k > this.v.length) { const b = new Float32Array(Math.max(this.v.length * 2, this.n + k)); b.set(this.v); this.v = b; } } }
const { sin, cos, PI, min, max, floor, hypot } = Math, sm = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const random = (seed: number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** an ellipsoid as a grid that runs along its longest side, so its strands do too */
export function lockGrid(pos: V, s: V, R: M3, long = s.indexOf(max(...s))) { const o = [0, 1, 2].filter((i) => i !== long), p: V[][] = [], n: V[][] = []; for (let i = 0; i < 9; i++) { const a = 0.12 + (PI - 0.24) * i / 8, P: V[] = [], N: V[] = []; for (let j = 0; j < 17; j++) { const b = j / 16 * 2 * PI, q: V = [0, 0, 0]; q[long] = cos(a); q[o[0]] = sin(a) * cos(b); q[o[1]] = sin(a) * sin(b); P.push(add3(ap(R, [q[0] * s[0], q[1] * s[1], q[2] * s[2]]), pos)); N.push(ap(R, unit([q[0] / s[0], q[1] / s[1], q[2] / s[2]]))); } p.push(P); n.push(N); } return { p, n }; }
const Q = 5;   // per point: a, b (place in the cell), lift along the normal, run past the tip, angle of the curl
export function strands(m: HairBuffer, p: V[][], n: V[][], f: Flow, id: number, store: HairStore, eye: V) {
  const C = p[0].length - 1, span = f.tip - f.root, steps = Math.abs(span), dir = Math.sign(span), closed = f.closed ?? true, lo = min(f.root, f.tip);
  let S = store.get(id); if (!S) { // drawn once: where each strand grows, by area, so that the crown is not crowded
    const r = random(id * 7919 + 77), area: number[] = []; let sum = 0; for (let i = 0; i < steps; i++) { let q = 0; for (let j = 0; j < C; j++) { const a = p[f.root + dir * i][j], b = p[f.root + dir * i][j + 1], c = p[f.root + dir * (i + 1)][j]; q += hypot(...cross(sub3(b, a), sub3(c, a))); } sum += q; area.push(sum); }
    const count = Math.round(sum * (f.dens ?? 1150)), N = f.curl ? 11 : 8, K = f.clumps ?? 44, tone = Array.from({ length: K }, () => 0.84 + 0.32 * r()), end = Array.from({ length: K }, () => r()), mid = Array.from({ length: K }, (_, i) => (i + 0.5 + 0.6 * (r() - 0.5)) / K), cp = Array.from({ length: K }, () => r() * 6.28), turn = Array.from({ length: K }, () => r() - 0.5);
    S = { count, N, cell: new Int32Array(count * N * 2), q: new Float32Array(count * N * Q), look: new Float32Array(count * N * 2), curl: f.curl ?? 0 }; let k0 = 0;
    for (let s = 0; s < count; s++) { const v0 = r(), k = min(K - 1, floor(v0 * K)), at = r() * sum, row = max(0, area.findIndex((q) => q >= at)), here = (row + r()) / steps, len = (f.least ?? 0.3) + 0.45 * r(), a0 = max(0, here - len * r()), lay = r(), fly = r() < 0.02 ? 0.03 + 0.05 * r() : 0, g = (v0 - mid[k]) * K * 2;
      const b0 = min(1 + (f.over ?? 0.05) * (end[k] * 0.9 + 0.35 * r() - 0.2), a0 + len + 0.12), lift = 0.003 + 0.017 * lay + 0.010 * max(0, 1 - g * g), w = 0.0050 + 0.0056 * r() * r(), shade = tone[k] * (0.76 + 0.4 * r()) * (0.68 + 0.32 * max(0, 1 - g * g)) * (0.78 + 0.25 * lay), ph = r() * 6.28, drift = (f.drift ?? 0.02) * (0.6 + 0.8 * r()) + 0.03 * turn[k];
      for (let i = 0; i < N; i++, k0++) { const t = i / (N - 1), u = a0 + (b0 - a0) * t, v = v0 + (mid[k] - v0) * 0.62 * sm(0.35, 1.02, u) + drift * (u - 0.5) + 0.004 * sin(4 * t + ph), y = f.root + span * min(1, max(0, u)), ci = min(lo + steps - 1, max(lo, floor(y))), x = (closed ? v - floor(v) : min(0.9999, max(0, v))) * C, cj = min(C - 1, floor(x));
        S.cell[k0 * 2] = ci; S.cell[k0 * 2 + 1] = cj; S.q.set([y - ci, x - cj, lift * (1 - 0.55 * sm(0.8, 1, t)) * sm(0, 0.12, t) + fly * t * t, max(0, u - 1) * steps, cp[k] + u * 17 + 0.35 * sin(ph)], k0 * Q); S.look.set([w * (0.55 + 0.45 * sm(0, 0.2, t)) * (1 - 0.85 * t ** 4), shade * (0.7 + 0.3 * sm(0, 0.3, t))], k0 * 2); } }
    store.set(id, S); }
  const { count, N, cell, q, look, curl } = S, P = new Float64Array(N * 6), total = count * N; m.room(total * 22); const o = m.v; let w = m.n, base = w / 11;
  for (let s = 0; s < count; s++) {
    for (let i = 0; i < N; i++) { const k = s * N + i, ci = cell[k * 2], cj = cell[k * 2 + 1], a = q[k * Q], b = q[k * Q + 1], lift = q[k * Q + 2], past = q[k * Q + 3], A = p[ci][cj], B = p[ci][cj + 1], D = p[ci + 1][cj], E = p[ci + 1][cj + 1], a1 = (1 - a) * (1 - b), b1 = (1 - a) * b, d1 = a * (1 - b), e1 = a * b, Na = n[ci][cj], Nb = n[ci][cj + 1], Nd = n[ci + 1][cj], Ne = n[ci + 1][cj + 1];
      let x = A[0] * a1 + B[0] * b1 + D[0] * d1 + E[0] * e1, y = A[1] * a1 + B[1] * b1 + D[1] * d1 + E[1] * e1, z = A[2] * a1 + B[2] * b1 + D[2] * d1 + E[2] * e1, nx = Na[0] * a1 + Nb[0] * b1 + Nd[0] * d1 + Ne[0] * e1, ny = Na[1] * a1 + Nb[1] * b1 + Nd[1] * d1 + Ne[1] * e1, nz = Na[2] * a1 + Nb[2] * b1 + Nd[2] * d1 + Ne[2] * e1; const l = 1 / max(1e-9, Math.sqrt(nx * nx + ny * ny + nz * nz)); nx *= l; ny *= l; nz *= l;
      let tx = 0, ty = 0, tz = 0; if (past > 0 || curl) { tx = ((D[0] - A[0]) * (1 - b) + (E[0] - B[0]) * b) * dir; ty = ((D[1] - A[1]) * (1 - b) + (E[1] - B[1]) * b) * dir; tz = ((D[2] - A[2]) * (1 - b) + (E[2] - B[2]) * b) * dir; x += tx * past; y += ty * past; z += tz * past; }
      x += nx * lift; y += ny * lift; z += nz * lift;
      if (curl) { const h = 1 / max(1e-9, Math.sqrt(tx * tx + ty * ty + tz * tz)), sa = curl * sin(q[k * Q + 4]) * h, ca = curl * 0.8 * (1 + cos(q[k * Q + 4])); x += (ty * nz - tz * ny) * sa + nx * ca; y += (tz * nx - tx * nz) * sa + ny * ca; z += (tx * ny - ty * nx) * sa + nz * ca; }
      const c = i * 6; P[c] = x; P[c + 1] = y; P[c + 2] = z; P[c + 3] = nx; P[c + 4] = ny; P[c + 5] = nz; }
    for (let i = 0; i < N; i++) { const c = i * 6, u = min(N - 1, i + 1) * 6, d = max(0, i - 1) * 6, k = s * N + i; let dx = P[u] - P[d], dy = P[u + 1] - P[d + 1], dz = P[u + 2] - P[d + 2]; const l = 1 / max(1e-9, Math.sqrt(dx * dx + dy * dy + dz * dz)); dx *= l; dy *= l; dz *= l;
      const ex = eye[0] - P[c], ey = eye[1] - P[c + 1], ez = eye[2] - P[c + 2]; let x = dy * ez - dz * ey, y = dz * ex - dx * ez, z = dx * ey - dy * ex; const h = 1 / max(1e-9, Math.sqrt(x * x + y * y + z * z)); x *= h; y *= h; z *= h;
      for (let e = -1; e < 2; e += 2) { const r = e * look[k * 2]; o[w] = P[c] + x * r; o[w + 1] = P[c + 1] + y * r; o[w + 2] = P[c + 2] + z * r; o[w + 3] = P[c + 3] + x * e * 0.35; o[w + 4] = P[c + 4] + y * e * 0.35; o[w + 5] = P[c + 5] + z * e * 0.35; o[w + 6] = dx; o[w + 7] = dy; o[w + 8] = dz; o[w + 9] = HAIRS; o[w + 10] = look[k * 2 + 1]; w += 11; }
      if (i < N - 1) { const g = base + i * 2; m.i.push(g, g + 1, g + 2, g + 2, g + 1, g + 3); } }
    base += N * 2; }
  m.n = w;
}
