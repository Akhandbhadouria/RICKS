// KIT · ENV · SURFACES: procedural PBR materials (base colour, normal, roughness, height and metal, all drawn from one height field, so they agree).
//   surface("brick")                                     cached: the same kind, seed and options share one material
//   surface("plaster", { tint: "#cfe3ee", over: "concrete", where: "low", grime: 0.5 })       a second material near the floor
//   surface("grass", { over: "soil", where: "path" })     blended by the geometry's `path` attribute (kit/env/ground.ts)
// Projected in the object's own metres from three sides: no UVs, no stretching, right on Builder boxes, instances and displaced ground.
// WEATHER.wet and WEATHER.snow (0..1, set by Environment) darken and polish, or whiten, everything that faces up.
import * as THREE from "three";
import { fbm, noise, hash2, smooth } from "./place";

export type Kind = "grass" | "soil" | "sand" | "mud" | "snow" | "gravel" | "rock" | "leaves" | "asphalt" | "concrete" | "cobble" | "brick" | "plaster" | "planks" | "parquet" | "tiles" | "marble" | "steel" | "rust" | "fabric" | "carpet" | "shingles" | "bark" | "ice";
export const WEATHER = { wet: { value: 0 }, snow: { value: 0 } };
type Px = { h: number; c: number; r: number; m?: number };   // height 0..1, place on the colour ramp 0..1, roughness 0..1, metal
type Recipe = { m: number; ramp: string[]; bump: number; fn: (u: number, v: number, s: number) => Px };

const cell = (u: number, v: number, n: number, s: number) => { const x = u * n, y = v * n, X = Math.floor(x), Y = Math.floor(y); let a = 9, b = 9, id = 0;   // Worley, tiling
  for (let i = -1; i < 2; i++) for (let k = -1; k < 2; k++) { const p = ((X + i) % n + n) % n, q = ((Y + k) % n + n) % n, d = Math.hypot(X + i + 0.04 + 0.92 * hash2(p, q, s) - x, Y + k + 0.04 + 0.92 * hash2(p, q, s + 5) - y); if (d < a) { b = a; a = d; id = hash2(p, q, s + 9); } else if (d < b) b = d; }
  return { a, edge: b - a, id }; };
const N = (u: number, v: number, f: number, s: number, o = 4) => fbm(u * f, v * f, s, o, f);
/** rows of blocks with joints: across × down per tile, half offset, joint width (share of a block) */
const blocks = (u: number, v: number, nx: number, ny: number, jx: number, jy: number, off = 0.5) => { const y = v * ny, Y = Math.floor(y), x = u * nx + (Y % 2) * off, X = Math.floor(x), fx = x - X, fy = y - Y, e = Math.min(Math.min(fx, 1 - fx) / jx, Math.min(fy, 1 - fy) / jy); return { e: smooth(0.5, 1.4, e), id: hash2(X % nx, Y, 3), fx, fy }; };
const board = (u: number, v: number, n: number, s: number, gap: number) => { const x = u * n, X = Math.floor(x), f = x - X, id = hash2(X, 0, s), y = (v + id) % 1, end = Math.min(y, 1 - y) * 60, grain = 0.5 + 0.5 * Math.sin((f * 5 + 2.2 * N(u, v, 4, s + X, 3) + id * 9) * 6.283), fine = noise(u * 256, v * 12, s, 256, 12);
  return { e: smooth(0, 1, Math.min(Math.min(f, 1 - f) / gap, end)), id, grain, fine }; };

export const RECIPES: Record<Kind, Recipe> = {
  grass: { m: 3, bump: 1.6, ramp: ["#3c6a30", "#5a9440", "#86bb55", "#b3d470"], fn: (u, v, s) => { const b = noise(u * 96 + 3 * N(u, v, 8, s), v * 24, s, 96, 24), n = N(u, v, 6, s + 2); return { h: 0.55 * b + 0.45 * n, c: 0.15 + 0.45 * b + 0.4 * n, r: 0.92 }; } },
  soil: { m: 2.6, bump: 2, ramp: ["#5b3f2a", "#7d5a3b", "#9d774f", "#bd9768"], fn: (u, v, s) => { const n = N(u, v, 6, s, 5), p = cell(u, v, 30, s), k = p.id > 0.86 ? smooth(0.34, 0.12, p.a) * (0.4 + 4 * (p.id - 0.86)) : 0, g = noise(u * 128, v * 128, s, 128); return { h: 0.75 * n + 0.22 * k + 0.12 * g, c: n * 0.8 + 0.18 * k + 0.15 * g, r: 0.96 - 0.1 * k }; } },
  sand: { m: 3, bump: 1.1, ramp: ["#cfa468", "#e2bd80", "#f0d29a", "#f8e2b4"], fn: (u, v, s) => { const w = 0.5 + 0.5 * Math.sin((v * 14 + 1.6 * N(u, v, 3, s)) * 6.283), n = noise(u * 256, v * 256, s, 256); return { h: 0.75 * w * (0.4 + 0.6 * N(u, v, 2, s + 4)) + 0.12 * n, c: 0.3 + 0.35 * w + 0.35 * n, r: 0.93 }; } },
  mud: { m: 3, bump: 1.6, ramp: ["#3e2c20", "#5a4130", "#765843", "#8c6d53"], fn: (u, v, s) => { const n = N(u, v, 4, s, 5), w = smooth(0.46, 0.36, n); return { h: Math.max(n, 0.4), c: n, r: 0.85 - 0.62 * w }; } },
  snow: { m: 4, bump: 1.5, ramp: ["#a5bfde", "#c2d5ec", "#d8e5f5", "#eaf2fc"], fn: (u, v, s) => { const n = N(u, v, 3, s, 4), g = noise(u * 256, v * 256, s, 256); return { h: n, c: 0.35 + 0.6 * n, r: 0.72 - 0.3 * (g > 0.93 ? 1 : 0) }; } },
  gravel: { m: 0.95, bump: 2.6, ramp: ["#6f6a63", "#928b80", "#b3aa9b", "#d3cabb"], fn: (u, v, s) => { const p = cell(u, v, 26, s); const e = smooth(0.62, 0.18, p.a / (0.65 + 0.5 * p.id)), g = N(u, v, 32, s, 2); return { h: 0.85 * e + 0.15 * g, c: e < 0.12 ? 0.12 * g : 0.22 + 0.5 * ((p.id * 7.3) % 1) + 0.25 * e, r: 0.9 }; } },
  rock: { m: 3.4, bump: 2.4, ramp: ["#6d6257", "#8f8374", "#ada08d", "#cabda7"], fn: (u, v, s) => { const n = N(u, v, 4, s, 5), st = 0.5 + 0.5 * Math.sin((v * 7 + 1.4 * n) * 6.283); return { h: 0.5 * n + 0.3 * st + 0.24 * N(u, v, 24, s, 3), c: 0.62 * n + 0.22 * st + 0.16 * N(u, v, 24, s, 3), r: 0.88 }; } },
  leaves: { m: 1.8, bump: 2, ramp: ["#6b3f22", "#a65f2a", "#cf8a35", "#e3b14f"], fn: (u, v, s) => { const p = cell(u, v, 16, s), n = N(u, v, 5, s); return { h: smooth(0.6, 0, p.a), c: 0.75 * p.id + 0.25 * n, r: 0.8 }; } },
  asphalt: { m: 2.4, bump: 0.75, ramp: ["#3b3e44", "#50545b", "#666a70", "#8a8d90"], fn: (u, v, s) => { const p = cell(u, v, 110, s), n = N(u, v, 4, s), c = cell(u + 0.05 * n, v, 3, s + 4); const crack = smooth(0.03, 0, c.edge) * smooth(0.5, 0.65, N(u, v, 2, s + 8)); return { h: 0.5 * smooth(0.6, 0.1, p.a) + 0.3 * n - 0.6 * crack, c: 0.25 + 0.3 * n + 0.35 * p.id - 0.4 * crack, r: 0.9 - 0.12 * p.id }; } },
  concrete: { m: 3, bump: 0.8, ramp: ["#a29d95", "#b9b4ab", "#cdc8bf", "#dedad2"], fn: (u, v, s) => { const n = N(u, v, 4, s, 5), p = cell(u, v, 26, s), hole = p.id > 0.94 ? smooth(0.12, 0.03, p.a) : 0, g = noise(u * 128, v * 128, s, 128); return { h: 0.5 + 0.35 * n + 0.08 * g - 0.35 * hole, c: 0.12 + 0.75 * n + 0.1 * g - 0.2 * hole, r: 0.84 + 0.1 * n }; } },
  cobble: { m: 1.8, bump: 2.8, ramp: ["#5f5b58", "#83807b", "#a39d94", "#c0b8ab"], fn: (u, v, s) => { const p = cell(u, v, 9, s), n = N(u, v, 16, s, 3), e = smooth(0.03, 0.4, p.edge); return { h: 0.85 * e + 0.12 * n, c: 0.05 + 0.4 * p.id + 0.35 * smooth(0, 0.14, p.edge) + 0.15 * n, r: 0.9 - 0.25 * e }; } },
  brick: { m: 1.5, bump: 2, ramp: ["#a08d7e", "#a8543f", "#c26a4e", "#d98a68"], fn: (u, v, s) => { const b = blocks(u, v, 6, 20, 0.045, 0.13), n = N(u, v, 24, s, 3); return { h: 0.8 * b.e + 0.18 * n, c: b.e < 0.5 ? 0.02 + 0.1 * n : 0.34 + 0.5 * b.id + 0.14 * n, r: 0.9 - 0.08 * b.e }; } },
  plaster: { m: 3.2, bump: 0.7, ramp: ["#d8d0c4", "#e9e3d9", "#f4f0e8", "#fbf9f4"], fn: (u, v, s) => { const n = N(u, v, 5, s, 5), t = N(u + 0.2 * n, v, 12, s + 3, 3); return { h: 0.5 * n + 0.4 * t, c: 0.25 + 0.4 * n + 0.35 * t, r: 0.86 }; } },
  planks: { m: 1.6, bump: 1.7, ramp: ["#6d4527", "#a06b3c", "#c48c54", "#deb07a"], fn: (u, v, s) => { const b = board(u, v, 8, s, 0.035); return { h: 0.75 * b.e + 0.1 * b.grain + 0.1 * b.fine, c: b.e * (0.2 + 0.4 * b.id + 0.22 * b.grain + 0.15 * b.fine), r: 0.72 + 0.12 * b.grain }; } },
  parquet: { m: 1.9, bump: 0.7, ramp: ["#8a5a32", "#b67f4a", "#cf9b62", "#e3b880"], fn: (u, v, s) => { const b = board(u, v, 12, s, 0.02); return { h: 0.8 * b.e + 0.06 * b.grain, c: 0.4 * b.e + 0.38 * b.id + 0.14 * b.grain + 0.08 * b.fine, r: 0.36 + 0.14 * b.grain + 0.1 * N(u, v, 5, s) }; } },
  tiles: { m: 1.6, bump: 0.9, ramp: ["#9fa7ab", "#dfe6e8", "#edf2f3", "#fbfdfd"], fn: (u, v, s) => { const b = blocks(u, v, 4, 4, 0.02, 0.02, 0); return { h: b.e, c: b.e < 0.5 ? 0.05 : 0.45 + 0.35 * b.id + 0.15 * N(u, v, 6, s), r: b.e < 0.5 ? 0.9 : 0.2 + 0.12 * N(u, v, 5, s) }; } },
  marble: { m: 2.4, bump: 0.15, ramp: ["#8f959c", "#cfd3d6", "#eceded", "#fbfaf7"], fn: (u, v, s) => { const n = N(u, v, 3, s, 5), k = Math.abs(Math.sin((u * 2 + v + 1.8 * n) * 6.283)); return { h: 0.5, c: 0.15 + 0.85 * smooth(0, 0.35, k), r: 0.16 + 0.08 * n }; } },
  steel: { m: 1, bump: 0.35, ramp: ["#8d959d", "#aab2ba", "#c2c9cf", "#d9dee2"], fn: (u, v, s) => { const n = noise(u * 6, v * 256, s, 6, 256), k = N(u, v, 4, s); return { h: 0.5 + 0.2 * n, c: 0.25 + 0.5 * n + 0.2 * k, r: 0.28 + 0.16 * n + 0.14 * k, m: 0.85 }; } },
  rust: { m: 1.6, bump: 1.4, ramp: ["#5e3524", "#93502e", "#b9713e", "#8f979d"], fn: (u, v, s) => { const n = N(u, v, 5, s, 5), k = smooth(0.56, 0.62, n); return { h: 0.6 * n + 0.3 * k, c: k ? 0.7 + 0.3 * k : 0.62 * n + 0.15 * noise(u * 64, v * 64, s, 64), r: 0.94 - 0.5 * k, m: 0.8 * k }; } },
  fabric: { m: 0.5, bump: 1, ramp: ["#c2bcb4", "#d8d3cb", "#e9e5de", "#f6f3ee"], fn: (u, v, s) => { const a = Math.sin(u * 48 * 6.283), b = Math.sin(v * 48 * 6.283); return { h: 0.5 + 0.25 * a * (b > 0 ? 1 : -1) + 0.2 * Math.abs(b), c: 0.4 + 0.2 * Math.abs(a * b) + 0.4 * N(u, v, 6, s), r: 0.95 }; } },
  carpet: { m: 0.8, bump: 1.6, ramp: ["#a9a29a", "#c4bdb4", "#d8d2c9", "#ebe6de"], fn: (u, v, s) => { const p = cell(u, v, 48, s); return { h: smooth(0.6, 0, p.a), c: 0.5 * p.id + 0.4 * N(u, v, 5, s), r: 0.98 }; } },
  shingles: { m: 1.8, bump: 2.4, ramp: ["#6b3d33", "#a4574a", "#c46f5a", "#dc8f75"], fn: (u, v, s) => { const b = blocks(u, v, 7, 9, 0.03, 0.05); return { h: b.e * (0.3 + 0.7 * (1 - b.fy)), c: b.e * (0.25 + 0.45 * b.id + 0.2 * (1 - b.fy)) + 0.08 * N(u, v, 20, s), r: 0.85 }; } },
  bark: { m: 1.2, bump: 3, ramp: ["#3f2c21", "#644a37", "#86684e", "#a78a6b"], fn: (u, v, s) => { const n = N(u, v, 4, s), k = Math.abs(Math.sin((u * 7 + 1.2 * n) * 6.283)), e = noise(u * 32, v * 8, s, 32, 8); return { h: 0.7 * k + 0.3 * e, c: 0.15 + 0.5 * k + 0.3 * e, r: 0.95 }; } },
  ice: { m: 4, bump: 0.35, ramp: ["#7fb4d6", "#a9d2e8", "#cbe6f3", "#f1fbff"], fn: (u, v, s) => { const p = cell(u + 0.05 * N(u, v, 4, s), v, 4, s), k = smooth(0.05, 0, p.edge); return { h: 0.5 + 0.2 * N(u, v, 6, s) + 0.3 * k, c: 0.15 + 0.45 * N(u, v, 3, s + 2) + 0.6 * k, r: 0.12 + 0.35 * k }; } },
};

/** indoors only part of the sky light arrives, and it is warmer (a cheap, stable stand-in for bounced light) */
const shade = (sh: { fragmentShader: string }) => { sh.fragmentShader = sh.fragmentShader.replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n reflectedLight.indirectDiffuse *= vec3(0.6, 0.545, 0.5); reflectedLight.indirectSpecular *= 0.7;"); };
const INDOOR = new Map<THREE.Material, THREE.Material>();
/** the indoor twin of a plain material (rooms swap theirs in; the same material outdoors stays bright) */
export const indoor = (m: THREE.Material) => { if (m.userData.env || !(m as THREE.MeshStandardMaterial).isMeshStandardMaterial) return m; let q = INDOOR.get(m); if (!q) { q = m.clone(); q.onBeforeCompile = (sh) => shade(sh); q.customProgramCacheKey = () => "env indoor"; INDOOR.set(m, q); } return q; };
const lin = (h: string) => new THREE.Color(h);
type Maps = { col: THREE.Texture; nor: THREE.Texture };
const MAPS = new Map<string, Maps>();
/** the texture pair (cached): col = colour + height in alpha, nor = normal xy + roughness + metal. Bigger tiles for what the camera sees close: px 512, far 256 */
export const maps = (kind: Kind, seed = 1, px = 512): Maps => { const key = `${kind}|${seed}|${px}`, had = MAPS.get(key); if (had) return had;
  const R = RECIPES[kind], ramp = R.ramp.map((c) => { const k = lin(c); k.convertLinearToSRGB(); return [k.r * 255, k.g * 255, k.b * 255]; }), col = new Uint8Array(px * px * 4), nor = new Uint8Array(px * px * 4), H = new Float32Array(px * px);
  for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) { const i = y * px + x, p = R.fn(x / px, y / px, seed), c = Math.min(0.999, Math.max(0, p.c)) * (ramp.length - 1), k = Math.floor(c), f = c - k; H[i] = p.h;
    for (let j = 0; j < 3; j++) col[i * 4 + j] = ramp[k][j] + (ramp[k + 1][j] - ramp[k][j]) * f; col[i * 4 + 3] = Math.min(255, Math.max(0, p.h * 255)); nor[i * 4 + 2] = Math.min(255, Math.max(0, p.r * 255)); nor[i * 4 + 3] = (p.m ?? 0) * 255; }
  const k = R.bump * px / 512 * 6; for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) { const g = (a: number, b: number) => H[((y + b + px) % px) * px + ((x + a + px) % px)], dx = (g(-1, 0) - g(1, 0)) * k, dy = (g(0, -1) - g(0, 1)) * k, l = Math.hypot(dx, dy, 1), i = (y * px + x) * 4; nor[i] = 127.5 + 127.5 * dx / l; nor[i + 1] = 127.5 + 127.5 * dy / l; }
  const tex = (d: Uint8Array<ArrayBuffer>, srgb: boolean) => { const t = new THREE.DataTexture(d, px, px, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 16; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  const m = { col: tex(col, true), nor: tex(nor, false) }; MAPS.set(key, m); return m; };

export type SurfaceOpts = { seed?: number; /** multiplies the colour (white = as designed) */ tint?: string; /** repaint in this colour, keeping the pattern's light and dark */ paint?: string; /** metres one tile covers (default per kind) */ metres?: number;
  /** a second surface … */ over?: Kind; overTint?: string; /** … where: patches of noise, near the floor (object y 0..`reach`), facing up, or the geometry's `path` attribute */ where?: "patches" | "low" | "up" | "path"; /** how much of it, 0..1 */ amount?: number; reach?: number;
  /** relief 0..2 */ relief?: number; /** dirt in the hollows and near the floor 0..1 */ grime?: number; /** worn bright edges on bevels 0..1 */ wear?: number; wearColor?: string; /** roughness multiplier */ rough?: number; /** follows WEATHER (default true; false indoors) */ outdoors?: boolean; /** 0..1: loose, trodden: less pattern and relief (`overCalm` for the second surface) */ calm?: number; overCalm?: number; /** torn edge: discard where the `edge` attribute runs out */ torn?: boolean; px?: number; side?: THREE.Side };
const CACHE = new Map<string, THREE.MeshStandardMaterial>();
const F1 = (n: number) => n.toFixed(4);
export function surface(kind: Kind, o: SurfaceOpts = {}): THREE.MeshStandardMaterial {
  const id = kind + JSON.stringify(o), had = CACHE.get(id); if (had) return had;
  const A = maps(kind, o.seed ?? 1, o.px), B = o.over ? maps(o.over, (o.seed ?? 1) + 1, o.px) : null, out = o.outdoors !== false;
  const m = new THREE.MeshStandardMaterial({ color: o.tint ?? "#ffffff", roughness: 1, metalness: 1, side: o.side ?? THREE.FrontSide }), sa = 1 / (o.metres ?? RECIPES[kind].m), sb = o.over ? 1 / RECIPES[o.over].m : 1, where = o.where ?? "patches", amount = o.amount ?? 0.5, attr = where === "path" && !!B;
  m.name = `env ${kind}`; m.userData.env = true;
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { eA: { value: A.col }, eAn: { value: A.nor }, eN: { value: maps("snow", 3, 256).col }, eB: { value: B?.col ?? null }, eBn: { value: B?.nor ?? null }, eWet: WEATHER.wet, eSnow: WEATHER.snow, ePaint: { value: new THREE.Color(o.paint ?? "#ffffff") }, eOver: { value: new THREE.Color(o.overTint ?? "#ffffff") }, eWearC: { value: new THREE.Color(o.wearColor ?? "#e9dfcf") } });
    sh.vertexShader = `varying vec3 vEP; varying vec3 vEN; ${attr ? "attribute float path; varying float vPath;" : ""} ${o.torn ? "attribute float edge; varying float vEdge;" : ""}\n` + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      vEP = transformed; vEN = normal; ${attr ? "vPath = path;" : ""} ${o.torn ? "vEdge = edge;" : ""}
      #ifdef USE_INSTANCING
        vEP = (instanceMatrix * vec4(transformed, 1.0)).xyz; vEN = normalize(mat3(instanceMatrix) * normal);
      #endif`);
    sh.fragmentShader = `varying vec3 vEP; varying vec3 vEN; uniform sampler2D eA, eAn, eN; ${B ? "uniform sampler2D eB, eBn;" : ""} uniform float eWet, eSnow; uniform vec3 ePaint, eOver, eWearC; uniform mat3 normalMatrix; ${attr ? "varying float vPath;" : ""} ${o.torn ? "varying float vEdge;" : ""}
      vec3 eW; float eRough, eMetal; vec3 eBend;
      vec4 e3(sampler2D t, float s) { vec4 c = vec4(0.0); if (eW.x > 0.01) c += eW.x * texture2D(t, vEP.zy * s); if (eW.y > 0.01) c += eW.y * texture2D(t, vEP.xz * s); if (eW.z > 0.01) c += eW.z * texture2D(t, vEP.xy * s); return c; }
      vec3 e3n(sampler2D t, float s, out float r, out float m) { vec4 x = texture2D(t, vEP.zy * s), y = texture2D(t, vEP.xz * s), z = texture2D(t, vEP.xy * s); r = eW.x * x.b + eW.y * y.b + eW.z * z.b; m = eW.x * x.a + eW.y * y.a + eW.z * z.a;
        x.xy = x.xy * 2.0 - 1.0; y.xy = y.xy * 2.0 - 1.0; z.xy = z.xy * 2.0 - 1.0; return eW.x * vec3(0.0, x.y, x.x) + eW.y * vec3(y.x, 0.0, y.y) + eW.z * vec3(z.x, z.y, 0.0); }\n` + sh.fragmentShader
      .replace("#include <map_fragment>", `{ vec3 n0 = normalize(vEN); eW = pow(abs(n0), vec3(6.0)); eW /= eW.x + eW.y + eW.z;
        ${o.torn ? "if (vEdge < 0.004 || vEdge < 0.999 && vEdge < texture2D(eA, vEP.xz * 0.31).a * 0.6 + texture2D(eA, vEP.xz * 1.7).a * 0.4) discard;" : ""}
        vec4 a = e3(eA, ${F1(sa)}); float big = clamp((e3(eN, 0.047).a - 0.5) * 1.7 + 0.5, 0.0, 1.0), mid = clamp((e3(eN, 0.21).a - 0.5) * 1.7 + 0.5, 0.0, 1.0); float h = a.a;   // soft noise at two larger scales
        eBend = e3n(eAn, ${F1(sa)}, eRough, eMetal) * ${F1(o.relief ?? 1)};
        ${o.calm ? `{ vec3 flat_ = texture2D(eA, vEP.xz * 0.3, 12.0).rgb; float k_ = ${F1(o.calm)} * (0.75 + 0.5 * mid); a.rgb = mix(a.rgb, flat_, clamp(k_, 0.0, 1.0)); eBend *= 1.0 - 0.9 * clamp(k_, 0.0, 1.0); }` : ""}
        ${o.paint ? "{ float l = dot(a.rgb, vec3(0.2126, 0.7152, 0.0722)); a.rgb = ePaint * (0.62 + 0.55 * l); }" : ""}
        a.rgb *= 0.86 + 0.3 * big * (0.6 + 0.8 * mid);   // large soft variation hides the repeat
        eRough = clamp(eRough + 0.16 * (mid - 0.5), 0.05, 1.0);
        ${B ? `{ vec4 b = e3(eB, ${F1(sb)}); float br, bm; vec3 bn = e3n(eBn, ${F1(sb)}, br, bm) * ${F1(o.relief ?? 1)};
          ${o.overCalm ? `{ vec3 flat_ = texture2D(eB, vEP.xz * 0.3, 12.0).rgb; float k_ = clamp(${F1(o.overCalm)} * (0.75 + 0.5 * mid), 0.0, 1.0); b.rgb = mix(b.rgb, flat_, k_); bn *= 1.0 - 0.9 * k_; }` : ""}
          float k = ${where === "path" ? "vPath" : where === "up" ? `smoothstep(${F1(1 - amount)}, ${F1(1.25 - amount)}, n0.y)` : where === "low" ? `1.0 - smoothstep(0.0, ${F1(o.reach ?? 0.8)}, vEP.y)` : `smoothstep(${F1(0.72 - 0.5 * amount)}, ${F1(0.86 - 0.5 * amount)}, big * 0.6 + mid * 0.4)`};
          k = smoothstep(0.35, 0.65, k + 0.55 * (b.a - h) * (1.0 - abs(2.0 * k - 1.0)) ); b.rgb *= eOver * (0.88 + 0.24 * big); a.rgb = mix(a.rgb, b.rgb, k); eRough = mix(eRough, br, k); eMetal = mix(eMetal, bm, k); eBend = mix(eBend, bn, k); h = mix(h, b.a, k); }` : ""}
        ${o.grime ? `{ float g = ${F1(o.grime)} * clamp(0.75 * smoothstep(0.55, 0.15, h) + 0.7 * smoothstep(0.9, 0.0, vEP.y) * mid * 1.4, 0.0, 1.0); a.rgb = mix(a.rgb, a.rgb * vec3(0.46, 0.4, 0.34), g); eRough = mix(eRough, 0.95, g); }` : ""}
        ${o.wear ? `{ float cv = length(fwidth(vEN)) / max(length(fwidth(vEP)), 1e-5), w = smoothstep(6.0, 26.0, cv) * smoothstep(0.35, 0.6, mid * 0.5 + h * 0.5) * ${F1(o.wear)}; a.rgb = mix(a.rgb, eWearC, w); }` : ""}
        ${out ? `{ float up = smoothstep(0.35, 0.8, n0.y), hollow = smoothstep(0.62, 0.3, h * 0.5 + big * 0.5), w = eWet * (0.55 + 0.45 * up); a.rgb *= 1.0 - 0.38 * w; eRough = mix(eRough, mix(0.42, 0.06, hollow * up), w); eBend *= 1.0 - 0.75 * w * hollow * up;
          float sn = eSnow * smoothstep(0.32, 0.62, n0.y + 0.25 * (big - 0.5) + 0.2 * (h - 0.5)); a.rgb = mix(a.rgb, vec3(0.72, 0.8, 0.93), sn); eRough = mix(eRough, 0.75, sn); eMetal *= 1.0 - sn; eBend *= 1.0 - 0.7 * sn; }` : ""}
        diffuseColor.rgb *= a.rgb; }`)
      .replace("#include <roughnessmap_fragment>", `float roughnessFactor = clamp(roughness * eRough * ${F1(o.rough ?? 1)}, 0.04, 1.0);`).replace("#include <metalnessmap_fragment>", "float metalnessFactor = metalness * eMetal;")
      .replace("#include <normal_fragment_maps>", "normal = normalize(normal + normalMatrix * eBend * (gl_FrontFacing ? 1.0 : -1.0));"); if (!out) shade(sh); };
  const key = `env|${sa}|${sb}|${where}|${amount}|${JSON.stringify({ ...o, seed: 0, tint: 0, overTint: 0, wearColor: 0, paint: !!o.paint })}`; m.customProgramCacheKey = () => key;
  CACHE.set(id, m); return m;
}
/** a plain painted or varnished part (handles, frames, plastic): one colour with believable gloss, no texture */
const PLAIN = new Map<string, THREE.MeshStandardMaterial>();
export const plain = (color: string, rough = 0.55, metal = 0) => { const k = `${color}|${rough}|${metal}`; let m = PLAIN.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }); PLAIN.set(k, m); } return m; };
export const glow = (color: string, k = 1) => { const id = `g${color}|${k}`; let m = PLAIN.get(id); if (!m) { m = new THREE.MeshStandardMaterial({ color: "#000", emissive: color, emissiveIntensity: k }); PLAIN.set(id, m); } return m; };
