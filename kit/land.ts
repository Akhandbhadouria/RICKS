// KIT · THE LAND (the benchmark's world): one grassy plateau that every set of a short stands on, its cliff and shore rocks
// where it meets the sea, dirt roads, rolling hills inland, utility poles with wires, painted trees and bushes, and painted
// cumulus overhead. Everything is a function of the spec (no Math.random), so the same short always builds the same land.
//   const land = buildLand({ bounds: { x: [-160, 260], z: [-420, 66] }, height: 1.6, shore: "+z", roads: [...], hills: [...],
//     poles: { from: [-24, -16], to: [124, -16] }, trees: [["oak", 2, x, z, 9], ...], bushes: [...], clouds: [...] });
//   root.add(land.g);  every frame: land.V.update(F, camera, { tint })
import * as THREE from "three";
import { Builder } from "./builder";
import { worldMat } from "./light";
import { paintedStone } from "./painted_wood";
import { inkOutline } from "./ink";
import { Vegetation, grassTexture, utilityPole, wires } from "./anime3d";

const M = (c: string) => worldMat(c);
type XZ = [number, number];
export type LandSpec = {
  bounds: { x: XZ; z: XZ }; height: number;
  /** which edge meets the sea (gets a cliff face and rocks): "+z" | "-z" | "+x" | "-x" | "none" */ shore?: "+z" | "-z" | "+x" | "-x" | "none";
  /** dirt roads: centre line from a to b, width (m) */ roads?: { a: XZ; b: XZ; w?: number }[];
  /** hills: x, z, size x/y/z, colour */ hills?: [number, number, number, number, number, string][];
  /** a line of utility poles from → to, one every `step` m, `h` m tall */ poles?: { from: XZ; to: XZ; step?: number; h?: number };
  /** trees: species, seed, x, z, height (m), optional base y (default: the land height) */ trees?: [string, number, number, number, number, number?][];
  /** bushes: seed, x, z, height (m), dry? */ bushes?: [number, number, number, number, boolean?][];
  /** clouds: x, y, z, size (m), seed */ clouds?: [number, number, number, number, number][];
  grass?: Parameters<typeof grassTexture>[0];
  /** a CUTAWAY: a box-shaped hole in the land (x and z ranges, depth below the grass) that opens from the +z edge toward −z as
   *  `land.cut(k)` goes 0 → 1. The grass and the land's body are clipped (renderer local clipping, set by kit/film/Short.tsx);
   *  the short builds what is seen inside (soil layers, a foundation, a tunnel) as its own set. The visual-reveal tool of
   *  references/storytelling.md §4: the secret stays buried until its reveal word. */ cutaway?: { x: XZ; z: XZ; depth: number };
};

export function buildLand(s: LandSpec) {
  const g = new THREE.Group(), [x0, x1] = s.bounds.x, [z0, z1] = s.bounds.z, W = x1 - x0, Dz = z1 - z0, H = s.height;
  // the grass: one plane with a painted grass texture tiled every ~9 m
  const gt = grassTexture({ seed: 3, ...(s.grass ?? {}) }); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(W / 9, Dz / 9);
  const groundMat = new THREE.MeshStandardMaterial({ map: gt, roughness: 0.96 }), ground = new THREE.Mesh(new THREE.PlaneGeometry(W, Dz), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.position.set((x0 + x1) / 2, H, (z0 + z1) / 2); ground.receiveShadow = true; ground.userData.noInk = true; g.add(ground);
  // the body of the land under it (its sides are the cliffs), and rocks along the shore, half in the water
  const B = new Builder(), cliff = paintedStone({ base: "#9a8f7e", metres: 6, cracks: 14, seed: 31 });
  B.box(W, H + 8, Dz, cliff, (x0 + x1) / 2, (H - 8) / 2 - 0.03, (z0 + z1) / 2, 0.4);
  let r = 7; const rnd = () => { r = (r * 16807) % 2147483647; return (r - 1) / 2147483646; };
  const rockM = [paintedStone({ base: "#8f8476", metres: 3, cracks: 8, seed: 32 }), paintedStone({ base: "#a49886", metres: 3, cracks: 8, seed: 33 })];
  const shore = s.shore ?? "+z";
  if (shore !== "none") {
    const alongX = shore === "+z" || shore === "-z", [a0, a1] = alongX ? [x0, x1] : [z0, z1], edge = shore === "+z" ? z1 : shore === "-z" ? z0 : shore === "+x" ? x1 : x0, out = shore[0] === "+" ? 1 : -1;
    for (let u = a0; u < a1; u += 3.5 + rnd() * 3) { const sz = 1.2 + rnd() * 2.4, o = edge + out * (0.4 + rnd() * 1.6), y = 0.2 + rnd() * 0.8;
      alongX ? B.ball(sz, rockM[(rnd() * 2) | 0], u, y, o, [1.3, 0.7 + rnd() * 0.4, 1]) : B.ball(sz, rockM[(rnd() * 2) | 0], o, y, u, [1, 0.7 + rnd() * 0.4, 1.3]); }
  }
  g.add(B.done());
  // the cutaway: four planes whose intersection is the hole (clipIntersection: a point is cut only if every plane cuts it)
  const cw = s.cutaway, planes = cw ? [new THREE.Plane(new THREE.Vector3(-1, 0, 0), cw.x[0]), new THREE.Plane(new THREE.Vector3(1, 0, 0), -cw.x[1]),
    new THREE.Plane(new THREE.Vector3(0, 0, 1), -cw.z[1]), new THREE.Plane(new THREE.Vector3(0, 0, 1), -cw.z[1]), new THREE.Plane(new THREE.Vector3(0, -1, 0), H - cw.depth)] : [];
  if (cw) { planes[2].normal.set(0, 0, -1); for (const m of [groundMat, cliff]) { m.clippingPlanes = planes; m.clipIntersection = true; m.clipShadows = true; } }
  /** open the cutaway: 0 = closed, 1 = the whole hole (it opens from the +z edge back to −z) */
  const cut = (k: number) => { if (!cw) return; const kk = Math.min(1, Math.max(0, k)), zb = cw.z[1] - (cw.z[1] - cw.z[0]) * kk;
    planes[2].constant = zb; planes[3].constant = -cw.z[1]; };
  cut(0);
  // dirt roads, a hair above the grass
  const roadTex = grassTexture({ base: "#cfae7a", dark: "#b89262", lite: "#e2c896", tip: "#d9bd88", seed: 4 });
  for (const rd of s.roads ?? []) { const L = Math.hypot(rd.b[0] - rd.a[0], rd.b[1] - rd.a[1]);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(L, rd.w ?? 3.2), new THREE.MeshStandardMaterial({ map: roadTex, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.rotation.set(-Math.PI / 2, 0, -Math.atan2(rd.b[1] - rd.a[1], rd.b[0] - rd.a[0])); m.position.set((rd.a[0] + rd.b[0]) / 2, H + 0.004, (rd.a[1] + rd.b[1]) / 2); m.receiveShadow = true; m.userData.noInk = true; g.add(m); }
  // hills
  for (const [x, z, sx, sy, sz, c] of s.hills ?? []) { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20), new THREE.MeshStandardMaterial({ color: c, roughness: 1 }));
    h.scale.set(sx, sy, sz); h.position.set(x, H - 4, z); h.receiveShadow = true; h.userData.noInk = true; g.add(h); }
  // utility poles and sagging wires
  if (s.poles) { const PB = new Builder(), pm = { wood: M("#6a5a4c"), arm: M("#5a4c40"), insul: M("#e8e2d6") }, { from, to } = s.poles, step = s.poles.step ?? 21;
    const L = Math.hypot(to[0] - from[0], to[1] - from[1]), n = Math.max(1, Math.round(L / step)), yaw = -Math.atan2(to[1] - from[1], to[0] - from[0]), pts: [number, number, number][][] = [];
    for (let i = 0; i <= n; i++) pts.push(utilityPole(PB, pm, from[0] + (to[0] - from[0]) * i / n, H, from[1] + (to[1] - from[1]) * i / n, s.poles.h ?? 8.5, yaw));
    g.add(PB.done()); for (let i = 0; i < pts.length - 1; i++) g.add(wires(pts[i], pts[i + 1], M("#2e2a28"), 0.45)); }
  inkOutline(g, { width: 0.03, min: 1.2, max: 4 });
  // painted vegetation and clouds (never inked)
  const V = new Vegetation(g);
  for (const [sp, seed, x, z, h, y] of s.trees ?? []) V.tree(sp, seed, [x, y ?? H, z], h);
  for (const [seed, x, z, h, dry] of s.bushes ?? []) V.bush(dry ? "shrubDry" : "shrub", seed, [x, H, z], h);
  for (const [x, y, z, size, seed] of s.clouds ?? []) V.cloud(seed, [x, y, z], size);
  const nightTint = new THREE.Color("#7a88c4");
  return { g, V, cut, update: (F: number, night: number, cam: THREE.Camera) => V.update(F, cam, { tint: "#" + new THREE.Color("#ffffff").lerp(nightTint, night).getHexString(), wind: 1 }) };
}

/** a belt of trees along a line (species cycle, deterministic jitter): handy in front of hills */
export const treeBelt = (from: XZ, to: XZ, n: number, species = ["oak", "linden", "poplar", "birch", "spread", "pine"], h: [number, number] = [9, 13], seed0 = 20): [string, number, number, number, number][] =>
  Array.from({ length: n }, (_, i) => { const k = n === 1 ? 0 : i / (n - 1);
    return [species[i % species.length], seed0 + (i % 5), from[0] + (to[0] - from[0]) * k + 3 * Math.sin(i * 2.7), from[1] + (to[1] - from[1]) * k - 10 * ((i * 7) % 3) - 4 * Math.sin(i), h[0] + (h[1] - h[0]) * ((i * 5) % 3) / 2]; });
