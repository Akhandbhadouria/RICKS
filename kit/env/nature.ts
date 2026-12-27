// KIT · ENV · GROUND, PLANTS, WATER. Real displaced ground with blended materials, instanced plants in chunks (wind, level of detail), flowing water.
// All of it is a pure function of the seed and the frame. Feet need flat ground: `clear` (kit/env/place.ts keepClear) flattens and empties every zone.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { fbm, noise, poisson, random, smooth, patches, type XZ } from "./place";
import { surface, maps, type Kind, type SurfaceOpts } from "./surface";
import { rockGeo } from "../set_dressing";
import { inkOutline } from "../ink";

export type Clear = (x: number, z: number) => number;
export const WIND = { t: { value: 0 }, power: { value: 1 }, dir: { value: new THREE.Vector2(0.9, 0.44) } };
const never: Clear = () => 1e6;

// ---- ground --------------------------------------------------------------------------------------------------------------------
export type GroundOpts = { x: XZ; z: XZ; main: Kind; path?: Kind; /** relief in metres outside the clear zones */ relief?: number; clear?: Clear; /** metres from a clear zone to full relief */ ease?: number;
  /** where nothing is drawn at all (a road, a floor, water): < 0 inside */ hole?: Clear; /** metres over which the outer border breaks up into the land */ torn?: number; seed?: number; cell?: number; mat?: SurfaceOpts; /** share of natural bare patches of the `path` material */ bare?: number };
export function ground(o: GroundOpts) {
  const clear = o.clear ?? never, hole = o.hole ?? never, relief = o.relief ?? 0.25, ease = o.ease ?? 2.5, seed = o.seed ?? 1, torn = o.torn ?? 4, border = (x: number, z: number) => Math.min(x - o.x[0], o.x[1] - x, z - o.z[0], o.z[1] - z);
  /** displacement (m): broad swells, lumps and grain; exactly 0 in the clear zones and at the border */
  const height = (x: number, z: number) => { const k = smooth(0, ease, Math.min(clear(x, z), hole(x, z))) * smooth(0, torn, border(x, z)); return k <= 0 ? 0 : k * relief * (0.75 * fbm(x * 0.16 + 9, z * 0.16 + 9, seed, 3) + 0.2 * noise(x * 0.9 + 40, z * 0.9 + 40, seed + 3) + 0.05 * noise(x * 3.1 + 80, z * 3.1 + 80, seed + 5)); };
  const W = o.x[1] - o.x[0], D = o.z[1] - o.z[0], c = Math.max(o.cell ?? 0.3, Math.sqrt(W * D / 90000)), nx = Math.ceil(W / c), nz = Math.ceil(D / c), g = new THREE.PlaneGeometry(W, D, nx, nz).rotateX(-Math.PI / 2); g.translate((o.x[0] + o.x[1]) / 2, 0, (o.z[0] + o.z[1]) / 2);
  const p = g.attributes.position as THREE.BufferAttribute, path = new Float32Array(p.count), edge = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = clear(x, z), wob = 0.7 * (noise(x * 1.1 + 20, z * 1.1 + 20, seed + 8) - 0.5); p.setY(i, 0.008 + height(x, z));
    path[i] = Math.max(o.path ? smooth(0.55, -0.35, d + wob) : 0, (o.bare ?? 0) > 0 ? smooth(1 - o.bare! * 0.8, 1.08 - o.bare! * 0.8, fbm(x * 0.33 + 60, z * 0.33 + 60, seed + 12, 3) + 0.32) : 0); edge[i] = Math.min(smooth(0, torn, border(x, z)), hole(x, z) > 900 ? 1 : smooth(-0.2, 0.35, hole(x, z))); }
  g.setAttribute("path", new THREE.BufferAttribute(path, 1)); g.setAttribute("edge", new THREE.BufferAttribute(edge, 1)); g.computeVertexNormals();
  const mat = surface(o.main, { over: o.path ?? "soil", where: "path", torn: true, seed, ...o.mat }); mat.polygonOffset = true; mat.polygonOffsetFactor = -1; mat.polygonOffsetUnits = -1;
  const mesh = new THREE.Mesh(g, mat); mesh.receiveShadow = true; mesh.userData.noInk = true; return { mesh, height };
}

// ---- plants --------------------------------------------------------------------------------------------------------------------
type G = THREE.BufferGeometry;
const paintG = (g: G, lo: string, hi: string, h: number) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color(lo), b = new THREE.Color(hi), q = new THREE.Color(); for (let i = 0; i < p.count; i++) q.copy(a).lerp(b, Math.min(1, Math.max(0, p.getY(i) / h))).toArray(c, i * 3); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; };
/** a curved, tapering blade: base at the origin, leaning toward `yaw`; normals tilted up so a lawn shades softly */
const blade = (h: number, w: number, lean: number, yaw: number, n = 3, x = 0, z = 0): G => { const P: number[] = [], Nn: number[] = [], I: number[] = [], cy = Math.cos(yaw), sy = Math.sin(yaw);
  for (let i = 0; i <= n; i++) { const k = i / n, y = h * k * (1 - 0.22 * lean * k), out = h * lean * k * k, ww = w * (1 - k * k) * 0.5 + (i === n ? 0.0005 : 0); for (const s of [-1, 1]) { P.push(x + out * cy - s * ww * sy, y, z + out * sy + s * ww * cy); Nn.push(cy * 0.35, 0.9, sy * 0.35); } if (i < n) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(Nn, 3)); g.setIndex(I); return g.toNonIndexed(); };
const clean = (g: G) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!["position", "normal", "color"].includes(k)) q.deleteAttribute(k); return q; };
const merge = (l: G[]) => mergeGeometries(l.map(clean), false)!;
const tuft = (n: number, h: number, w: number, lean: number, lo: string, hi: string, spread = 0.05) => { const r = random(n * 7 + Math.round(h * 100)); return merge(Array.from({ length: n }, (_, i) => { const a = i * 2.4 + r(), hh = h * (0.65 + 0.35 * r()); return paintG(blade(hh, w, lean * (0.5 + r()), a, 3, Math.cos(a) * spread * r(), Math.sin(a) * spread * r()), lo, hi, h); })); };
const leafBall = (n: number, R: number, h: number, size: number, lo: string, hi: string) => { const r = random(n + 5), l: G[] = [];
  for (let i = 0; i < n; i++) { const y = 1 - 1.7 * (i + 0.5) / n, a = i * 2.39996, q = Math.sqrt(Math.max(0, 1 - y * y)), d = new THREE.Vector3(Math.cos(a) * q, y, Math.sin(a) * q), rr = 0.82 + 0.26 * r(), s = size * (0.7 + 0.6 * r());
    const g = new THREE.CircleGeometry(s, 5); g.scale(0.62, 1, 1); g.rotateZ(r() * 6.28); g.lookAt(d.clone().add(new THREE.Vector3((r() - 0.5) * 0.9, 0.5, (r() - 0.5) * 0.9))); g.translate(d.x * R * rr, h * 0.5 + d.y * h * 0.5 * rr, d.z * R * rr); const nn = g.attributes.normal as THREE.BufferAttribute; for (let k = 0; k < nn.count; k++) nn.setXYZ(k, d.x, d.y + 0.35, d.z); l.push(paintG(g, lo, hi, h)); }
  const core = new THREE.IcosahedronGeometry(1, 1); core.scale(R * 0.8, h * 0.42, R * 0.8); core.translate(0, h * 0.48, 0); l.push(paintG(core, lo, lo, h)); return merge(l); };
const flower = (petal: string, h: number) => { const l: G[] = [paintG(blade(h, 0.022, 0.12, 0, 2), "#3a7a38", "#5fa548", h), paintG(blade(h * 0.5, 0.05, 0.8, 2, 2), "#3a7a38", "#67ad4c", h), paintG(blade(h * 0.45, 0.05, 0.8, 5, 2), "#3a7a38", "#67ad4c", h)], tx = h * 0.12;
  for (let i = 0; i < 6; i++) { const g = new THREE.CircleGeometry(0.036, 5); g.scale(1, 1.35, 1); g.translate(0, 0.045, 0); g.rotateX(-1.15); g.rotateY(i * Math.PI / 3); g.translate(tx, h * 0.98, 0); l.push(paintG(g, petal, petal, 1)); } const eye = new THREE.SphereGeometry(0.024, 6, 4); eye.translate(tx, h, 0); l.push(paintG(eye, "#f5b52e", "#ffd45c", h)); return merge(l); };
const wheat = () => { const l: G[] = []; for (let i = 0; i < 5; i++) { const a = i * 2.4, x = Math.cos(a) * 0.05, z = Math.sin(a) * 0.05; l.push(paintG(blade(0.8, 0.018, 0.16, a, 3, x, z), "#b0873c", "#dcb75c", 0.8)); const e = new THREE.SphereGeometry(0.028, 5, 5); e.scale(1, 3.2, 1); e.translate(x + Math.cos(a) * 0.12, 0.8, z + Math.sin(a) * 0.12); l.push(paintG(e, "#e8c46a", "#f5dc92", 0.9)); } return merge(l); };
/** arching fronds: a spine and pairs of leaflets that grow out of it, shorter toward the tip */
const fern = () => { const P: number[] = [], C: number[] = [], lo = new THREE.Color("#2c6a38"), hi = new THREE.Color("#74b856"), c = new THREE.Color(), tri = (...v: [THREE.Vector3, number][]) => v.forEach(([p, k]) => { P.push(p.x, p.y, p.z); c.copy(lo).lerp(hi, k).toArray(C, C.length); }), V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.25 * (i % 3), L = 0.5 + 0.09 * (i % 3), cx = Math.cos(a), sz = Math.sin(a), at = (f: number) => V(cx * L * f, 0.4 * Math.sin(f * 2.35), sz * L * f), n = 15;
    for (let k = 0; k < n; k++) { const f = (k + 0.6) / n, p = at(f), q = at(f + 0.05), r = 0.15 * Math.sin(Math.min(1, f * 1.5 + 0.25) * 1.57) * (1.12 - f); for (const s of [-1, 1]) { const tip = p.clone().lerp(q, 0.5).add(V(-sz * s * r + cx * r * 0.45, -r * 0.28, cx * s * r + sz * r * 0.45)); tri([p, 0.25 + 0.4 * f], [q, 0.3 + 0.4 * f], [tip, 0.6 + 0.4 * f]); } const w = 0.006; tri([V(p.x - sz * w, p.y, p.z + cx * w), 0], [V(p.x + sz * w, p.y, p.z - cx * w), 0], [q, 0.2]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(P.map((_, k) => k % 3 === 1 ? 0.95 : 0.3 * Math.sign(P[k])), 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); return g; };
const cactus = () => { const l: G[] = [], arm = (r: number, h: number, x: number, y: number, z: number, rz = 0) => { const g = new THREE.CapsuleGeometry(r, h, 4, 10); g.translate(0, h / 2, 0); g.rotateZ(rz); g.translate(x, y, z); l.push(paintG(g, "#3f7a4c", "#74b06a", 2)); }; arm(0.17, 1.6, 0, 0, 0); arm(0.1, 0.3, 0.12, 0.7, 0, -1.4); arm(0.1, 0.55, 0.47, 0.76, 0); arm(0.09, 0.24, -0.12, 1, 0, 1.4); arm(0.09, 0.4, -0.4, 1.05, 0); return merge(l); };
const mushroom = () => { const s = new THREE.CylinderGeometry(0.02, 0.03, 0.1, 7), c = new THREE.SphereGeometry(0.065, 10, 5, 0, 6.3, 0, 1.5); s.translate(0, 0.05, 0); c.scale(1, 0.75, 1); c.translate(0, 0.09, 0); return merge([paintG(s, "#e8dcc6", "#fff6e4", 0.1), paintG(c, "#b8412f", "#d9604a", 0.15)]); };
const litter = (cols: [string, string]) => { const l: G[] = [], r = random(77); for (let i = 0; i < 6; i++) { const g = new THREE.CircleGeometry(0.034, 9); g.scale(0.66, 1, 1); g.rotateX(-1.45 + 0.3 * r()); g.rotateY(r() * 6.28); g.translate((r() - 0.5) * 0.42, 0.02 + 0.02 * r(), (r() - 0.5) * 0.42); l.push(paintG(g, cols[i % 2], cols[i % 2], 1)); } return merge(l); };

export type Plant = "grass" | "tall" | "dry" | "wheat" | "reed" | "fern" | "clover" | "daisy" | "poppy" | "bluebell" | "shrub" | "hedge" | "drybush" | "cactus" | "mushroom" | "autumn" | "pebble" | "boulder" | "shell";
type Spec = { geo: () => G; far?: () => G; gap: number; size: XZ; sway: number; reach: number; shadow?: boolean; rock?: boolean };
const PLANTS: Record<Plant, Spec> = {
  grass: { geo: () => tuft(11, 0.3, 0.024, 0.5, "#3f7a34", "#a3d062"), far: () => tuft(4, 0.3, 0.05, 0.5, "#3f7a34", "#a3d062"), gap: 0.2, size: [0.6, 1.25], sway: 1, reach: 34 }, tall: { geo: () => tuft(12, 0.75, 0.026, 0.42, "#3b7036", "#b4cc6a", 0.08), far: () => tuft(5, 0.75, 0.05, 0.42, "#3b7036", "#b4cc6a", 0.08), gap: 0.42, size: [0.6, 1.2], sway: 1.2, reach: 48 },
  dry: { geo: () => tuft(9, 0.42, 0.02, 0.6, "#a8823f", "#e9cf8a", 0.05), gap: 0.7, size: [0.6, 1.3], sway: 0.9, reach: 44 }, wheat: { geo: wheat, gap: 0.24, size: [0.85, 1.15], sway: 1.1, reach: 60 }, reed: { geo: () => tuft(9, 1.35, 0.03, 0.22, "#4c6f3a", "#a9b562", 0.1), gap: 0.4, size: [0.7, 1.25], sway: 0.8, reach: 60 },
  fern: { geo: fern, gap: 0.8, size: [0.7, 1.5], sway: 0.5, reach: 38 }, clover: { geo: () => litter(["#4d9444", "#78b955"]), gap: 0.36, size: [0.8, 1.3], sway: 0, reach: 20 }, daisy: { geo: () => flower("#fffdf5", 0.26), gap: 0.5, size: [0.8, 1.3], sway: 0.8, reach: 30 }, poppy: { geo: () => flower("#e8503c", 0.34), gap: 0.6, size: [0.8, 1.3], sway: 0.9, reach: 34 }, bluebell: { geo: () => flower("#8d85e6", 0.28), gap: 0.55, size: [0.8, 1.3], sway: 0.8, reach: 30 },
  shrub: { geo: () => leafBall(150, 0.5, 0.85, 0.12, "#2b5c33", "#83bd58"), gap: 2.6, size: [0.7, 1.7], sway: 0.22, reach: 90, shadow: true }, hedge: { geo: () => leafBall(170, 0.55, 1, 0.1, "#2c5f3a", "#6da851"), gap: 1, size: [0.95, 1.1], sway: 0.12, reach: 90, shadow: true }, drybush: { geo: () => leafBall(190, 0.42, 0.6, 0.05, "#7a5a34", "#cfa868"), gap: 2.4, size: [0.6, 1.4], sway: 0.25, reach: 70, shadow: true },
  cactus: { geo: cactus, gap: 7, size: [0.6, 1.5], sway: 0, reach: 160, shadow: true }, mushroom: { geo: mushroom, gap: 0.9, size: [0.7, 1.8], sway: 0, reach: 22 }, autumn: { geo: () => litter(["#c8742c", "#e2a83e"]), gap: 0.4, size: [0.7, 1.4], sway: 0, reach: 28 },
  pebble: { geo: () => clean(rockGeo(9).clone()), gap: 0.55, size: [0.03, 0.1], sway: 0, reach: 30, shadow: true, rock: true }, boulder: { geo: () => clean(rockGeo(4).clone()), gap: 3.2, size: [0.25, 0.95], sway: 0, reach: 200, shadow: true, rock: true }, shell: { geo: () => clean(rockGeo(2).clone()), gap: 0.9, size: [0.02, 0.05], sway: 0, reach: 18, rock: true },
};
const GEO = new Map<string, G>(); const geoOf = (k: string, f: () => G) => { let g = GEO.get(k); if (!g) { g = f(); GEO.set(k, g); } return g; };
const leafMat = (sway: number, reach: number, tint: string) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, side: THREE.DoubleSide, color: tint });
  m.onBeforeCompile = (s) => { s.uniforms.wT = WIND.t; s.uniforms.wP = WIND.power; s.uniforms.wD = WIND.dir; s.vertexShader = "uniform float wT, wP; uniform vec2 wD;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
    #ifdef USE_INSTANCING
    { vec3 at = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xyz; float d = distance(at, cameraPosition); transformed *= 1.0 - smoothstep(${F(reach * 0.72)}, ${F(reach)}, d);   // shrinks away before it is dropped: no popping
      float ph = dot(at.xz, wD) * 0.55 - wT * 1.9, gust = 0.45 + 0.55 * sin(ph * 0.31 + 0.7 * sin(at.z * 0.21)), k = position.y * position.y * ${F(sway)} * wP * (gust * (0.5 + 0.35 * sin(ph)) + 0.14 * sin(wT * 6.1 + at.x * 5.0 + at.z * 3.0));
      vec3 push = vec3(wD.x, 0.0, wD.y) * mat3(instanceMatrix); transformed += normalize(push) * k; }
    #endif`); s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\n normal = normalize(vNormal);"); };
  m.customProgramCacheKey = () => `leaf${sway}|${reach}`; return m; };
const F = (n: number) => n.toFixed(3);

export type PlantOpts = { kind: Plant; x: XZ; z: XZ; clear?: Clear; /** metres kept from the clear zones */ off?: number; /** density 0..1, or a map */ density?: number | ((x: number, z: number) => number); gap?: number; scale?: number; height?: (x: number, z: number) => number; seed?: number; max?: number; tint?: string; tints?: string[]; stone?: Kind };
/** instanced in 14 m chunks: chunks outside the camera are skipped, far ones draw fewer and simpler plants */
export function plants(o: PlantOpts) {
  const S = PLANTS[o.kind], g = new THREE.Group(), clear = o.clear ?? never, off = o.off ?? 0.12, dn = o.density ?? 1, dens = typeof dn === "number" ? (() => { const p = patches(5, (o.seed ?? 1) + 31, 0.62 - 0.5 * dn); return dn >= 1 ? () => 1 : p; })() : dn, rnd = random((o.seed ?? 1) * 97 + 13), gap = (o.gap ?? S.gap) * (o.scale ?? 1) ** 0.5;
  const pts = poisson({ x: o.x, z: o.z, gap, seed: o.seed, density: (x, z) => clear(x, z) > off ? dens(x, z) : 0, max: o.max }), chunks = new Map<string, XZ[]>(), C = 14; for (const p of pts) { const k = `${Math.floor(p[0] / C)},${Math.floor(p[1] / C)}`; (chunks.get(k) ?? chunks.set(k, []).get(k)!).push(p); }
  const near = geoOf(o.kind, S.geo), far = S.far ? geoOf(o.kind + "~", S.far) : near, mat = S.rock ? surface(o.stone ?? "rock", { tint: o.tint, relief: 0.8, metres: o.kind === "boulder" ? 2.2 : 0.8 }) : leafMat(S.sway, S.reach, o.tint ?? "#ffffff"), M = new THREE.Object3D(), list: { a: THREE.InstancedMesh; b: THREE.InstancedMesh | null; n: number; c: THREE.Vector3; r: number }[] = [], col = new THREE.Color(), H = o.height ?? (() => 0);
  for (const ps of chunks.values()) { const a = new THREE.InstancedMesh(near, mat, ps.length), b = far === near ? null : new THREE.InstancedMesh(far, mat, ps.length), c = new THREE.Vector3();
    ps.forEach(([x, z], i) => { const s = (S.size[0] + (S.size[1] - S.size[0]) * rnd() ** (S.rock ? 2.2 : 1)) * (o.scale ?? 1), y = H(x, z); M.position.set(x, y - (S.rock ? s * 0.12 : 0.012) + (S.rock ? s * 0.35 : 0), z); M.rotation.set(S.rock ? (rnd() - 0.5) * 0.4 : 0, rnd() * 6.283, 0); M.scale.set(s * (0.88 + 0.24 * rnd()), s * (S.rock ? 0.6 + 0.4 * rnd() : 0.85 + 0.35 * rnd()), s * (0.88 + 0.24 * rnd())); M.updateMatrix(); a.setMatrixAt(i, M.matrix); b?.setMatrixAt(i, M.matrix);
      const v = 0.84 + 0.3 * rnd(); if (o.tints) col.set(o.tints[Math.floor(rnd() * o.tints.length)]).multiplyScalar(v); else col.setRGB(v * (0.97 + 0.08 * rnd()), v, v * (0.9 + 0.12 * rnd())); a.setColorAt(i, col); b?.setColorAt(i, col); c.x += x; c.y += y; c.z += z; });
    c.divideScalar(ps.length); for (const m of [a, b]) if (m) { m.castShadow = !!S.shadow; m.receiveShadow = true; m.computeBoundingSphere(); if (m.boundingSphere) m.boundingSphere.radius += 0.6; if (!S.rock) { m.userData.isInk = true; m.userData.noInk = true; } g.add(m); } list.push({ a, b, n: ps.length, c, r: C * 0.7 }); }
  if (o.kind === "boulder") inkOutline(g, { width: 0.008, min: 0.8, max: 2.4 });
  const w = new THREE.Vector3(); return { g, count: pts.length, update(cam: THREE.Camera) { for (const q of list) { const d = w.copy(q.c).applyMatrix4(g.matrixWorld).distanceTo(cam.position) - q.r, vis = d < S.reach, simple = !!q.b && d > S.reach * 0.38, n = Math.max(1, Math.round(q.n * (S.rock || S.gap > 0.7 ? 1 : 1 - 0.45 * smooth(S.reach * 0.3, S.reach, d)))); q.a.visible = vis && !simple; q.a.count = n; q.a.children.forEach((k) => { if ((k as THREE.InstancedMesh).isInstancedMesh) (k as THREE.InstancedMesh).count = n; }); if (q.b) { q.b.visible = vis && simple; q.b.count = n; } } } };
}

// ---- far peaks ------------------------------------------------------------------------------------------------------------------
/** a mountain range as one displaced mesh: ridged noise, bare rock on the steep sides, snow where it is flat enough and high enough */
export function peaks(o: { x: XZ; z: XZ; height: number; seed?: number; snow?: number }) {
  const W = o.x[1] - o.x[0], D = o.z[1] - o.z[0], g = new THREE.PlaneGeometry(W, D, 150, 56).rotateX(-Math.PI / 2); g.translate((o.x[0] + o.x[1]) / 2, 0, (o.z[0] + o.z[1]) / 2); const p = g.attributes.position as THREE.BufferAttribute, k = new Float32Array(p.count), s = o.seed ?? 1, sz = o.height * 1.15;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), f = (z - o.z[0]) / D, env = smooth(1, 0.45, f) * smooth(0, 0.12, f); let h = 0, a = 0.56, q = 1 / sz; for (let n = 0; n < 5; n++) { const r = 1 - Math.abs(2 * noise(x * q + 300, z * q + 300, s + n) - 1); h += a * r * r; a *= 0.48; q *= 2.1; } const y = o.height * env * (0.25 + h) - 3; p.setY(i, y); k[i] = smooth(o.height * (0.5 - 0.35 * (o.snow ?? 0.5)), o.height * (0.85 - 0.35 * (o.snow ?? 0.5)), y + o.height * 0.25 * (noise(x * 0.08 + 9, z * 0.08 + 9, s) - 0.5)); }
  g.setAttribute("path", new THREE.BufferAttribute(k, 1)); g.computeVertexNormals(); const nn = g.attributes.normal; for (let i = 0; i < p.count; i++) k[i] *= smooth(0.42, 0.7, nn.getY(i));
  const m = new THREE.Mesh(g, surface("rock", { over: "snow", where: "path", metres: 46, relief: 0.9, tint: "#c3c8d6" })); m.receiveShadow = true; m.userData.noInk = true; return m;
}

// ---- water ---------------------------------------------------------------------------------------------------------------------
export type WaterOpts = { /** centre line of a stream, or one point for a pond */ path: XZ[]; width: number; y?: number; shallow?: string; deep?: string; speed?: number; seed?: number };
/** a stream or pond: a flow map (stored per vertex) carries the ripples along the banks, foam at the edge, clear shallows; the sky reflects in it (Fresnel) */
export function water(o: WaterOpts) {
  const pond = o.path.length === 1, sg = 26, across = 12, P: number[] = [], Fl: number[] = [], E: number[] = [], I: number[] = [], c = new THREE.CatmullRomCurve3((pond ? [[o.path[0][0], o.path[0][1]]] : o.path).map(([x, z]) => new THREE.Vector3(x, 0, z))), nU = pond ? 48 : sg * (o.path.length - 1), a = new THREE.Vector3(), t = new THREE.Vector3(), seed = o.seed ?? 3;
  for (let i = 0; i <= nU; i++) for (let k = 0; k <= across; k++) { const f = k / across; if (pond) { const an = i / nU * 6.2832, r = o.width / 2 * (0.85 + 0.3 * fbm(Math.cos(an) * 1.3 + 9, Math.sin(an) * 1.3 + 9, seed, 3)) * f; P.push(o.path[0][0] + Math.cos(an) * r, 0, o.path[0][1] + Math.sin(an) * r); Fl.push(-Math.sin(an) * 0.35, Math.cos(an) * 0.35); E.push(1 - f); }
    else { const u = i / nU; c.getPoint(u, a); c.getTangent(u, t); const w = o.width / 2 * (0.85 + 0.35 * noise(u * 9 + 4, 2, seed)), s = f * 2 - 1, slow = 1 - 0.75 * s * s; P.push(a.x - t.z * w * s, 0, a.z + t.x * w * s); Fl.push(t.x * slow, t.z * slow); E.push(1 - Math.abs(s)); } }
  for (let i = 0; i < nU; i++) for (let k = 0; k < across; k++) { const q = i * (across + 1) + k; I.push(q, q + 1, q + across + 1, q + 1, q + across + 2, q + across + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("flow", new THREE.Float32BufferAttribute(Fl, 2)); g.setAttribute("rim", new THREE.Float32BufferAttribute(E, 1)); g.setIndex(I); g.setAttribute("normal", new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
  const m = new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.07, metalness: 0, transparent: true, side: THREE.DoubleSide, envMapIntensity: 2.2, polygonOffset: true, polygonOffsetFactor: -3 }), N = maps("snow", seed).nor, H = maps("gravel", seed, 256).col;
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { wT: WIND.t, tN: { value: N }, tH: { value: H }, cS: { value: new THREE.Color(o.shallow ?? "#62c2bd") }, cD: { value: new THREE.Color(o.deep ?? "#1d6f8c") } });
    s.vertexShader = "attribute vec2 flow; attribute float rim; varying vec2 vF; varying float vR; varying vec3 vWp;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vF = flow; vR = rim; vWp = position;");
    s.fragmentShader = "varying vec2 vF; varying float vR; varying vec3 vWp; uniform float wT; uniform sampler2D tN, tH; uniform vec3 cS, cD; uniform mat3 normalMatrix;\n" + s.fragmentShader.replace("#include <map_fragment>", `
      float sp = ${F(o.speed ?? 0.5)}, p1 = fract(wT * 0.35), p2 = fract(wT * 0.35 + 0.5), mixP = abs(p1 * 2.0 - 1.0); vec2 q = vWp.xz * 0.55;   // two phases, cross-faded: the flow never jumps back
      vec2 u1 = q - vF * sp * p1, u2 = q + 0.37 - vF * sp * p2; vec2 nn = mix(texture2D(tN, u1).xy, texture2D(tN, u2).xy, mixP) - 0.5; float fo = mix(texture2D(tH, u1 * 1.3).a, texture2D(tH, u2 * 1.3).a, mixP);
      float deep = smoothstep(0.0, 0.75, vR); diffuseColor.rgb = mix(cS, cD, deep); float foam = smoothstep(0.2, 0.02, vR + 0.16 * (fo - 0.5)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.99, 1.0), foam * 0.8); diffuseColor.a = mix(0.5, 0.93, deep) * smoothstep(0.0, 0.05, vR + 0.03 * fo) ;`)
      .replace("#include <normal_fragment_maps>", "normal = normalize(normal + normalMatrix * vec3(nn.x, 0.0, nn.y) * 1.5);"); }; m.customProgramCacheKey = () => `flow${o.speed ?? 0.5}`;
  const mesh = new THREE.Mesh(g, m); mesh.position.y = o.y ?? 0.02; mesh.receiveShadow = true; mesh.userData.noInk = true; return mesh;
}
