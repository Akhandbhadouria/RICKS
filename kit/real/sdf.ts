// Sculpt a creature from rounded cones that melt into one skin (signed distance + surface nets), weighted to bones.
import * as THREE from "three";
export type V = [number, number, number];
/** one muscle: a rounded cone a→b (radii r1→r2), k = how softly it melts into the rest, bone = what moves it, squash = [x,y,z] scale of space */
export type Cone = { a: V; b: V; r1: number; r2: number; k?: number; bone: number; tag?: number; carve?: boolean };

export function coneDist(p: V, c: Cone): number {
  const bx = c.b[0] - c.a[0], by = c.b[1] - c.a[1], bz = c.b[2] - c.a[2];
  const px = p[0] - c.a[0], py = p[1] - c.a[1], pz = p[2] - c.a[2];
  const l2 = bx * bx + by * by + bz * bz || 1e-9;
  let t = (px * bx + py * by + pz * bz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
  return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (c.r1 + (c.r2 - c.r1) * t);
}
export function field(cones: Cone[]) {
  const add = cones.filter((c) => !c.carve), cut = cones.filter((c) => c.carve);
  return (p: V) => {
    let d = 1e3;
    for (const c of add) {
      const e = coneDist(p, c), k = c.k ?? 0.05, h = Math.max(k - Math.abs(d - e), 0) / k;
      d = Math.min(d, e) - h * h * h * k / 6;
    }
    for (const c of cut) {
      const e = -coneDist(p, c), k = c.k ?? 0.02, h = Math.max(k - Math.abs(d - e), 0) / k;
      d = Math.max(d, e) + h * h * h * k / 6;
    }
    return d;
  };
}
/** surface nets → indexed geometry with gradient normals, `rest` (unposed position), skinIndex / skinWeight */
export function sculpt(cones: Cone[], cell: number, blend = 0.03): THREE.BufferGeometry {
  const lo: V = [1e9, 1e9, 1e9], hi: V = [-1e9, -1e9, -1e9];
  for (const c of cones) if (!c.carve) for (const [q, r] of [[c.a, c.r1], [c.b, c.r2]] as [V, number][]) for (let i = 0; i < 3; i++) {
    lo[i] = Math.min(lo[i], q[i] - r - 0.05); hi[i] = Math.max(hi[i], q[i] + r + 0.05);
  }
  const f = field(cones), n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / cell) + 1);
  const at = (x: number, y: number, z: number) => x + n[0] * (y + n[1] * z);
  const g = new Float32Array(n[0] * n[1] * n[2]);
  // blocks far from the skin take one sample; only the shell around the surface is evaluated cell by cell
  const B = 6, far = cell * B * 0.9 + 0.03;
  for (let Z = 0; Z < n[2]; Z += B) for (let Y = 0; Y < n[1]; Y += B) for (let X = 0; X < n[0]; X += B) {
    const m = (B - 1) / 2, d = f([lo[0] + (X + m) * cell, lo[1] + (Y + m) * cell, lo[2] + (Z + m) * cell]), skip = Math.abs(d) > far;
    for (let z = Z; z < Math.min(n[2], Z + B); z++) for (let y = Y; y < Math.min(n[1], Y + B); y++) for (let x = X; x < Math.min(n[0], X + B); x++)
      g[at(x, y, z)] = skip ? d : f([lo[0] + x * cell, lo[1] + y * cell, lo[2] + z * cell]);
  }
  const id = new Int32Array(g.length).fill(-1), pos: number[] = [], idx: number[] = [];
  const E: [number, number][] = []; for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) E.push([i, i | b]);
  for (let z = 0; z < n[2] - 1; z++) for (let y = 0; y < n[1] - 1; y++) for (let x = 0; x < n[0] - 1; x++) {
    const v: number[] = []; let m = 0;
    for (let i = 0; i < 8; i++) { const q = g[at(x + (i & 1), y + ((i >> 1) & 1), z + (i >> 2))]; v.push(q); if (q < 0) m |= 1 << i; }
    if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, c = 0;
    for (const [i, j] of E) {
      if ((v[i] < 0) === (v[j] < 0)) continue;
      const t = v[i] / (v[i] - v[j]);
      sx += (i & 1) + t * ((j & 1) - (i & 1)); sy += ((i >> 1) & 1) + t * (((j >> 1) & 1) - ((i >> 1) & 1)); sz += (i >> 2) + t * ((j >> 2) - (i >> 2)); c++;
    }
    id[at(x, y, z)] = pos.length / 3;
    pos.push(lo[0] + (x + sx / c) * cell, lo[1] + (y + sy / c) * cell, lo[2] + (z + sz / c) * cell);
  }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if (Math.min(a, b, c, d) < 0) return; flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
  for (let z = 1; z < n[2] - 1; z++) for (let y = 1; y < n[1] - 1; y++) for (let x = 1; x < n[0] - 1; x++) {
    const s = g[at(x, y, z)] < 0;
    if (s !== g[at(x + 1, y, z)] < 0) quad(id[at(x, y - 1, z - 1)], id[at(x, y, z - 1)], id[at(x, y, z)], id[at(x, y - 1, z)], !s);
    if (s !== g[at(x, y + 1, z)] < 0) quad(id[at(x - 1, y, z - 1)], id[at(x - 1, y, z)], id[at(x, y, z)], id[at(x, y, z - 1)], !s);
    if (s !== g[at(x, y, z + 1)] < 0) quad(id[at(x - 1, y - 1, z)], id[at(x, y - 1, z)], id[at(x, y, z)], id[at(x - 1, y, z)], !s);
  }
  const N = pos.length / 3, nor = new Float32Array(N * 3), si = new Uint16Array(N * 4), sw = new Float32Array(N * 4), tag = new Float32Array(N), e = cell * 0.6;
  const solid = cones.filter((c) => !c.carve);
  for (let i = 0; i < N; i++) {
    const p: V = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
    const gx = f([p[0] + e, p[1], p[2]]) - f([p[0] - e, p[1], p[2]]), gy = f([p[0], p[1] + e, p[2]]) - f([p[0], p[1] - e, p[2]]), gz = f([p[0], p[1], p[2] + e]) - f([p[0], p[1], p[2] - e]);
    const l = Math.hypot(gx, gy, gz) || 1; nor[i * 3] = gx / l; nor[i * 3 + 1] = gy / l; nor[i * 3 + 2] = gz / l;
    const ds = solid.map((c) => coneDist(p, c)); let m = 1e9, mi = 0; ds.forEach((d, j) => { if (d < m) { m = d; mi = j; } });
    tag[i] = solid[mi].tag ?? 0;
    const w = new Map<number, number>(); ds.forEach((d, j) => { const q = Math.exp(-(d - m) / blend); if (q > 0.02) w.set(solid[j].bone, Math.max(w.get(solid[j].bone) ?? 0, q)); });
    const top = [...w].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = top.reduce((a, b) => a + b[1], 0);
    top.forEach(([b, q], j) => { si[i * 4 + j] = b; sw[i * 4 + j] = q / sum; });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("rest", new THREE.Float32BufferAttribute(pos.slice(), 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); geo.setAttribute("tag", new THREE.BufferAttribute(tag, 1));
  geo.setAttribute("skinIndex", new THREE.BufferAttribute(si, 4)); geo.setAttribute("skinWeight", new THREE.BufferAttribute(sw, 4));
  geo.setIndex(idx); return geo;
}
/** skin weights of loose points (straps, bells): they follow the body like the skin under them */
export function weightsAt(cones: Cone[], pts: V[], blend = 0.05) {
  const si = new Uint16Array(pts.length * 4), sw = new Float32Array(pts.length * 4), solid = cones.filter((c) => !c.carve);
  pts.forEach((p, i) => {
    const ds = solid.map((c) => coneDist(p, c)), m = Math.min(...ds), w = new Map<number, number>();
    ds.forEach((d, j) => { const q = Math.exp(-(d - m) / blend); w.set(solid[j].bone, Math.max(w.get(solid[j].bone) ?? 0, q)); });
    const top = [...w].sort((a, b) => b[1] - a[1]).slice(0, 4), s = top.reduce((a, b) => a + b[1], 0);
    top.forEach(([b, q], j) => { si[i * 4 + j] = b; sw[i * 4 + j] = q / s; });
  });
  return { si, sw };
}
/** a tube along a curve with a radius per point, as cones (antlers, horns, claws) */
export function branch(pts: V[], r: number[], bone: number, k = 0.02, steps = 8): Cone[] {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), out: Cone[] = [];
  const R = (t: number) => { const u = t * (r.length - 1), i = Math.min(r.length - 2, Math.floor(u)); return r[i] + (r[i + 1] - r[i]) * (u - i); };
  for (let i = 0; i < steps; i++) out.push({ a: c.getPoint(i / steps).toArray() as V, b: c.getPoint((i + 1) / steps).toArray() as V, r1: R(i / steps), r2: R((i + 1) / steps), bone, k: i ? 0.003 : k }); // only the root melts into the parent, so the beam stays even
  return out;
}
