// KIT · SET DRESSING (merged 2026-12-15 from the tent_hideout R&D, iter9-11): the reusable pieces that made the camp read rich.
//   rockGeo(seed)     a sculpted, chiselled rock (noise-pushed icosphere cut by flat planes, creased normals): use instead of squashed balls
//   warmStone(seed)   painted warm stone for those rocks (large, subtle strata and few cracks: the iter11 values)
//   rock(seed, size)  the two together, ink-outlined, flagged as rock for the vq1 picture pass
//   halo(col, size)   an additive glow sprite for a light you can see (lantern, lamp, fire): pairs with a PointLight as a light pool
//   scatterDressing(group, opts)  grass tufts, flowers and pebbles over an area, kept off the action areas with `free(x, z)`
// The frames of the reference style are full of small things; a bare lawn reads as unfinished. Dress every place the camera stops at.
import * as THREE from "three";
import { mergeVertices, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Builder } from "./builder";
import { paintedStone } from "./painted_wood";
import { inkOutline } from "./ink";
import { haloTex } from "./film/lights";

const hash3 = (x: number, y: number, z: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
const vnoise = (x: number, y: number, z: number) => { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf); let r = 0;
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) r += hash3(xi + a, yi + b, zi + c) * (a ? u : 1 - u) * (b ? v : 1 - v) * (c ? w : 1 - w); return r; };
const rockCache = new Map<number, THREE.BufferGeometry>();
/** a unit-radius sculpted rock (12 shapes, by seed % 12); flat-ish bottom at y = −0.6 */
export const rockGeo = (seed: number) => { const key = ((seed % 12) + 12) % 12; let g = rockCache.get(key); if (g) return g;
  let geo: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, 4); geo.deleteAttribute("uv"); geo.deleteAttribute("normal"); geo = mergeVertices(geo);
  const p = geo.attributes.position, d = new THREE.Vector3(), o = key * 13.37;
  const planes = Array.from({ length: 5 }, (_, i) => { const n = new THREE.Vector3(hash3(key, i, 1) - 0.5, hash3(key, i, 2) * 0.9 - 0.2, hash3(key, i, 3) - 0.5).normalize(); return { n, c: 0.72 + 0.16 * hash3(key, i, 4) }; });
  for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize();
    const r = 1 + 0.32 * (vnoise(d.x * 1.7 + o, d.y * 1.7, d.z * 1.7) - 0.5) + 0.1 * (vnoise(d.x * 4.3, d.y * 4.3 + o, d.z * 4.3) - 0.5);
    const q = d.clone().multiplyScalar(r); for (const pl of planes) { const t = q.dot(pl.n) - pl.c; if (t > 0) q.addScaledVector(pl.n, -t); }
    q.y = Math.max(q.y, -0.6); p.setXYZ(i, q.x, q.y, q.z); }
  g = toCreasedNormals(geo, 0.6); rockCache.set(key, g); return g; };
/** painted warm stone (iter11: 4.5 m pattern, 0.45 × the cracks) */
export const warmStone = (seed: number, base = "#b49a7c", cracks = 8) => { const m = paintedStone({ base, metres: 4.5, cracks: Math.max(1, Math.round(cracks * 0.45)), seed }); m.userData.rock = true; return m; };
/** a finished rock: sculpted shape, warm stone, ink outline, shadows; size = [x, y, z] metres (radius) */
export const rock = (seed: number, size: [number, number, number], base?: string) => {
  const me = new THREE.Mesh(rockGeo(seed), warmStone(seed * 7 + 1, base)); me.scale.set(...size); me.rotation.y = hash3(seed, 9, 9) * 6.28;
  me.castShadow = me.receiveShadow = true; inkOutline(me, { width: 0.012, min: 1, max: 3 }); return me; };
/** an additive glow sprite (a lantern, a window, a fire): put a PointLight with it for a light pool on the ground */
export const halo = (col: string, size: number) => { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: col, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, transparent: true }));
  h.scale.setScalar(size); h.userData.noInk = true; return h; };

export type DressingOpts = { /** area in the group's local metres */ x: [number, number]; z: [number, number];
  /** false where nothing may stand (paths, marks, set footprints, the camera's low passes) */ free?: (x: number, z: number) => boolean;
  /** counts (defaults for a ~60 × 50 m area: 1600 tufts, 700 flowers, 260 pebbles); scale them with the area */ tufts?: number; flowers?: number; pebbles?: number;
  /** ground height in the group's local metres */ y?: number; seed?: number };
/** grass tufts (two greens), flowers (white, yellow, pink, lilac) and pebbles, instanced (cheap) */
export function scatterDressing(group: THREE.Group, o: DressingOpts) {
  let sd = o.seed ?? 11; const R = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  const free = o.free ?? (() => true), y = o.y ?? 0;
  const place = (n: number, fn: (x: number, z: number) => void) => { let i = 0, tries = 0; while (i < n && tries++ < n * 8) { const x = o.x[0] + R() * (o.x[1] - o.x[0]), z = o.z[0] + R() * (o.z[1] - o.z[0]); if (free(x, z)) { fn(x, z); i++; } } };
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler();
  const nT = o.tufts ?? 1600, nF = o.flowers ?? 700, nP = o.pebbles ?? 260;
  if (nT > 0) { const B = new Builder(), mm = new THREE.MeshBasicMaterial();
    for (let b = 0; b < 5; b++) { const g = new THREE.ConeGeometry(0.035, 0.34 + 0.12 * (b % 2), 4, 1); g.translate(0, 0.17, 0); g.rotateZ((b - 2) * 0.28); g.rotateY(b * 1.3); g.translate((b - 2) * 0.03, 0, 0); B.put(g, mm); }
    const geo = (B.done().children[0] as THREE.Mesh).geometry;
    for (const [col, share] of [["#4f9a3c", 0.56], ["#79b84a", 0.44]] as const) { const n = Math.round(nT * share), im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 }), n); let k = 0;
      place(n, (x, z) => { const s = 0.7 + 0.7 * R(); M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, R() * 6.28, 0)), S.set(s, s * (0.8 + 0.5 * R()), s)); im.setMatrixAt(k++, M4); });
      im.count = k; im.receiveShadow = true; im.userData.noInk = true; group.add(im); } }
  if (nF > 0) { const stem = new THREE.CylinderGeometry(0.008, 0.01, 0.26, 4); stem.translate(0, 0.13, 0);
    const head = new THREE.CylinderGeometry(0.06, 0.05, 0.02, 7); head.translate(0, 0.27, 0); const eye = new THREE.SphereGeometry(0.025, 6, 4); eye.translate(0, 0.285, 0);
    const ims = [new THREE.InstancedMesh(stem, new THREE.MeshStandardMaterial({ color: "#3f8a3a" }), nF), new THREE.InstancedMesh(head, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.7 }), nF), new THREE.InstancedMesh(eye, new THREE.MeshStandardMaterial({ color: "#ffc93c" }), nF)];
    const cols = ["#ffffff", "#fff3a0", "#ff9ec4", "#c7a8ff", "#ffffff"].map((c) => new THREE.Color(c)); let k = 0;
    place(nF, (x, z) => { const s = 0.8 + 0.6 * R(); M4.compose(V.set(x, y, z), Q.setFromEuler(E.set((R() - 0.5) * 0.3, R() * 6.28, (R() - 0.5) * 0.3)), S.set(s, s, s));
      ims.forEach((im) => im.setMatrixAt(k, M4)); ims[1].setColorAt(k, cols[(R() * cols.length) | 0]); k++; });
    ims.forEach((im) => { im.count = k; im.castShadow = false; im.receiveShadow = true; group.add(im); }); inkOutline(ims[1], { width: 0.006, min: 0.8, max: 1.6 }); }
  if (nP > 0) { const im = new THREE.InstancedMesh(rockGeo(9), warmStone(51, "#b9a68e", 2), nP); let k = 0;
    place(nP, (x, z) => { const s = 0.06 + 0.12 * R(); M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, R() * 6.28, 0)), S.set(s * 1.3, s * 0.7, s)); im.setMatrixAt(k++, M4); });
    im.count = k; im.castShadow = true; im.receiveShadow = true; inkOutline(im, { width: 0.006, min: 0.8, max: 2 }); group.add(im); }
}
