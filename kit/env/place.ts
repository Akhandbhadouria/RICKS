// KIT · ENV · PLACEMENT (pure, runs in Node too): seeded noise, distance fields for "keep this clear", density maps and Poisson-disk points.
//   const clear = keepClear([{ at: [0, 0], r: 3 }, { path: [[0, 2], [14, -8]], r: 1.6 }]);       metres to the nearest protected zone (< 0 inside it)
//   const pts = poisson({ x: [-20, 20], z: [-20, 20], gap: 0.5, seed: 3, density: (x, z) => clear(x, z) > 0.3 ? patches(x, z) : 0 });
export type XZ = [number, number];
export type Zone = { at: XZ; r: number } | { path: XZ[]; r: number } | { box: [number, number, number, number]; r?: number };

export const random = (seed: number) => { let s = (Math.abs(Math.floor(seed)) * 48271 + 11) % 2147483647 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
export const hash2 = (x: number, y: number, s = 0) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((s | 0) + 7, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** value noise 0..1; `wrap` > 0 makes it repeat every `wrap` cells (for tiling textures; wrapY when the two sides differ) */
export const noise = (x: number, y: number, seed = 0, wrap = 0, wrapY = wrap) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); let x0 = X, x1 = X + 1, y0 = Y, y1 = Y + 1;
  if (wrap) { x0 = ((x0 % wrap) + wrap) % wrap; x1 = x0 + 1 >= wrap ? 0 : x0 + 1; } if (wrapY) { y0 = ((y0 % wrapY) + wrapY) % wrapY; y1 = y0 + 1 >= wrapY ? 0 : y0 + 1; }
  const a = hash2(x0, y0, seed), b = hash2(x1, y0, seed), c = hash2(x0, y1, seed), d = hash2(x1, y1, seed); return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v; };
export const fbm = (x: number, y: number, seed = 0, oct = 4, wrap = 0) => { let s = 0, a = 0.5, n = 0; for (let i = 0; i < oct; i++) { s += a * noise(x, y, seed + i * 17, wrap); n += a; a *= 0.5; x *= 2; y *= 2; wrap *= 2; } return s / n; };
export const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const seg = (x: number, z: number, a: XZ, b: XZ) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); };
/** metres from (x, z) to the edge of the nearest zone; negative inside one */
export const keepClear = (zones: Zone[]) => (x: number, z: number) => { let d = 1e6;
  for (const q of zones) { if ("at" in q) d = Math.min(d, Math.hypot(x - q.at[0], z - q.at[1]) - q.r);
    else if ("path" in q) for (let i = 0; i + 1 < q.path.length; i++) d = Math.min(d, seg(x, z, q.path[i], q.path[i + 1]) - q.r);
    else { const [x0, x1, z0, z1] = q.box, a = Math.max(x0 - x, x - x1), b = Math.max(z0 - z, z - z1); d = Math.min(d, (a > 0 || b > 0 ? Math.hypot(Math.max(a, 0), Math.max(b, 0)) : Math.max(a, b)) - (q.r ?? 0)); } }
  return d; };
/** a natural density map 0..1: thick patches and bare gaps, `size` metres across */
export const patches = (size = 6, seed = 1, bare = 0.35) => (x: number, z: number) => smooth(bare, bare + 0.35, fbm(x / size + 50, z / size + 50, seed, 3));

/** POISSON DISK: no two points closer than `gap` (which grows where the density is low), no grid, no clumps. density 0 = nothing there. */
export function poisson(o: { x: XZ; z: XZ; gap: number; seed?: number; density?: (x: number, z: number) => number; max?: number }): XZ[] {
  const rnd = random(o.seed ?? 1), W = o.x[1] - o.x[0], D = o.z[1] - o.z[0], c = o.gap / Math.SQRT2, nx = Math.ceil(W / c), nz = Math.ceil(D / c), grid = new Int32Array(nx * nz).fill(-1), pts: XZ[] = [], out: XZ[] = [], live: number[] = [];
  const ok = (x: number, z: number) => { const i = Math.floor((x - o.x[0]) / c), k = Math.floor((z - o.z[0]) / c); if (i < 0 || k < 0 || i >= nx || k >= nz) return false;
    for (let a = Math.max(0, i - 2); a <= Math.min(nx - 1, i + 2); a++) for (let b = Math.max(0, k - 2); b <= Math.min(nz - 1, k + 2); b++) { const j = grid[a + b * nx]; if (j >= 0 && Math.hypot(pts[j][0] - x, pts[j][1] - z) < o.gap) return false; } return true; };
  const add = (x: number, z: number) => { grid[Math.floor((x - o.x[0]) / c) + Math.floor((z - o.z[0]) / c) * nx] = pts.length; live.push(pts.length); pts.push([x, z]); };
  add(o.x[0] + rnd() * W * 0.999, o.z[0] + rnd() * D * 0.999); const cap = 60000;
  while (live.length && pts.length < cap) { const i = Math.floor(rnd() * live.length), p = pts[live[i]]; let hit = false;
    for (let t = 0; t < 14; t++) { const a = rnd() * 6.2832, r = o.gap * (1 + rnd()), x = p[0] + Math.cos(a) * r, z = p[1] + Math.sin(a) * r; if (ok(x, z)) { add(x, z); hit = true; break; } }
    if (!hit) { live[i] = live[live.length - 1]; live.pop(); } }
  // thinning by the density map keeps the minimum gap; the order is random, so taking the first n is an even thinning
  for (const p of pts) if (rnd() < (o.density ? o.density(p[0], p[1]) : 1)) out.push(p);
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return o.max ? out.slice(0, o.max) : out;
}
