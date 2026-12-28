// KIT · REAL WORLD: the look the owner chose for EVERY new short (2026-12-27; reference film shorts/holey_fence): only people are drawn, everything else looks like the real thing.
// It is kit/env (places, plants, props, rooms, weather, read from env.json) without a single outline, plus the photographic sky, the light, the mountains, snow, conifers, leaf trees and vapour of kit/real.
//   const world = new RealWorld(root, { weather: field.weather, storm: stormAt, dawn: dawnAt });        ONE per film; Film.tsx: quality "real", hours ["alpine", "night"], sea: false, heights: [9, 60]
//   world.place(plan("snowfield"), { at: [0, 0, 0], x: [-32, 46], z: [-32, 16], clear, hole });         the same call as Environment.place
//   world.keep(clear)                           more ground that stays flat and free of trees (houses, a railway: railway(world.g, ...) from kit/real/land.ts)
//   world.puffs((F, cam) => steam([x, y, z], F))    steam, smoke, powder, dust · world.breath((F) => people)    breath in the cold
//   world.held(mug, (F) => ({ bean: "hero", hand: "R", yaw }))       a real object in a drawn hand
//   every frame: world.update(F, night, cam)
// The story's own objects: Builder with pbr("timber" | "paint" | "iron" | "stone" ...) and rounded edges (kit/real/pbr.ts), or surface("brick" | "plaster" | "planks" ...) (kit/env/surface.ts).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { withoutInk } from "../ink";
import { Environment, type OutdoorOpts, type PlaceKind, type PlacePlan, type Weather, type Clear } from "../env/index";
import { OPEN } from "../env/plan";
import { fbm, hash2, poisson, random, smooth, type XZ } from "../env/place";
import { surface, type Kind } from "../env/surface";
import { WIND } from "../env/nature";
import { pbr, lampGlow } from "./pbr";
import { Builder } from "../builder";
import { RealSky, Vapour, type Puff } from "./air";
import { boulderGeo, massif, ridged, spruces, type Spot } from "./land";
export type { Puff };
type V3 = [number, number, number]; const { sin, cos, PI, abs, max, min, floor, hypot } = Math, lerp = (a: number, b: number, k: number) => a + (b - a) * k, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** marks something as finished: it casts and takes shadow, and neither the outline nor the picture preset touches it */
export const real = <T extends THREE.Object3D>(g: T) => { g.traverse((o) => { o.userData.noInk = o.userData.vqSkip = true; const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = m.receiveShadow = true; }); return g; };

// ---- the hours of the reference film: zenith, middle, horizon, ground ------------------------------------------------------------------
const col = (L: string[]) => L.map((c) => new THREE.Color(c));
export const SKIES = { day: ["#0b4fb8", "#2f86e0", "#a9d0ee", "#dfe8f4"], storm: ["#5d7492", "#8197b0", "#b6c4d4", "#dfe8f4"], night: ["#060d1e", "#12213f", "#33496f", "#34486a"], dawn: ["#2f6fc4", "#86b4e6", "#ffcfa0", "#f4dcd0"], sand: ["#a98a5e", "#c9a66e", "#dcbb84", "#cfae78"] };
const MOON = new THREE.Color("#a9b6cf"), SUNUP = new THREE.Color("#ffab66");
/** how heavy the sky is in each weather, 0..1, when the short gives no `storm` function */
const HEAVY: Record<Weather, number> = { clear: 0, wind: 0.05, cloudy: 0.45, snow: 0.3, rain: 0.6, fog: 0.7, storm: 0.85, sandstorm: 0.9 };

// ---- what lies around each kind of place -------------------------------------------------------------------------------------------------
type Around = { ground: Kind; far: "alps" | "hills" | "dunes" | "plain"; pine: number; leaf: number; tint?: string; /** size of trees, m */ h: XZ };
const AROUND: Partial<Record<PlaceKind, Around>> = {
  snowfield: { ground: "snow", far: "alps", pine: 1, leaf: 0, h: [3.2, 8.4] }, mountain: { ground: "rock", far: "alps", pine: 0.8, leaf: 0, h: [4, 9] }, meadow: { ground: "grass", far: "alps", pine: 0.35, leaf: 0.5, h: [6, 11] }, forest: { ground: "grass", far: "alps", pine: 0.9, leaf: 0.9, h: [7, 13] }, farm: { ground: "grass", far: "hills", pine: 0.1, leaf: 0.5, h: [7, 11] },
  village: { ground: "grass", far: "alps", pine: 0.4, leaf: 0.5, h: [6, 10] }, park: { ground: "grass", far: "hills", pine: 0.15, leaf: 0.8, h: [7, 11] }, yard: { ground: "grass", far: "hills", pine: 0.2, leaf: 0.6, h: [6, 10] }, street: { ground: "asphalt", far: "plain", pine: 0, leaf: 0, h: [6, 9] }, graveyard: { ground: "grass", far: "hills", pine: 0.4, leaf: 0.5, tint: "#c6cbaa", h: [6, 11] }, ruins: { ground: "soil", far: "hills", pine: 0.15, leaf: 0.35, h: [5, 9] },
  swamp: { ground: "mud", far: "plain", pine: 0.2, leaf: 0.9, tint: "#c9d8a8", h: [7, 12] }, jungle: { ground: "leaves", far: "hills", pine: 0, leaf: 1.5, tint: "#cfe8c0", h: [9, 16] }, desert: { ground: "sand", far: "dunes", pine: 0, leaf: 0, h: [4, 6] }, beach: { ground: "sand", far: "plain", pine: 0, leaf: 0.3, h: [5, 8] }, launchpad: { ground: "grass", far: "hills", pine: 0.3, leaf: 0.3, h: [6, 9] },
};
/** houses round a place: metres between them, from and to how far beyond the free ground, how many */
const TOWN: Partial<Record<PlaceKind, { gap: number; from: number; to: number; most: number }>> = { street: { gap: 10.5, from: 6.5, to: 34, most: 22 }, village: { gap: 14, from: 7.5, to: 32, most: 12 } };
const PEAKS: [number, number, number, number][] = [[-300, -170, 150, 170], [-205, -225, 160, 150], [-105, -245, 130, 140], [-25, -235, 150, 170], [75, -255, 150, 150], [170, -225, 150, 175], [290, -200, 150, 180], [-420, 40, 150, 190], [420, 30, 150, 170], [-300, 250, 170, 120], [180, 280, 200, 130]];
const alps = (x: number, z: number) => { let m = 0; for (const [px, pz, w, H] of PEAKS) { const d = hypot((x - px) / w, (z - pz) / (w * 0.8)); m = max(m, H * max(0, 1 - d) ** 1.12); } const wx = x + 26 * (fbm(x * 0.012 + 3, z * 0.012 + 3, 2, 3) - 0.5), wz = z + 26 * (fbm(x * 0.012 + 8, z * 0.012 + 8, 3, 3) - 0.5); return -6 + m * (0.42 + 0.95 * ridged(wx * 0.0135 + 50, wz * 0.0135 + 50, 21, 6)) + 11 * ridged(wx * 0.05 + 20, wz * 0.05 + 20, 4, 4) * smooth(4, 40, m); };

/** a leaf tree, 1 m tall: a trunk that forks, and clumps of single leaves that are dark inside and bright on top */
export function leafTreeGeo(seed: number, o: { leaves?: number; lo?: string; hi?: string; wide?: number } = {}) {
  const r = random(seed * 173 + 11), parts: THREE.BufferGeometry[] = [], bark = new THREE.Color("#4a3828"), tips: [THREE.Vector3, number][] = [], paint = (g: THREE.BufferGeometry, f: (y: number) => THREE.Color) => { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) f(p.getY(i)).toArray(c, i * 3); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; };
  const limb = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number) => { const L = a.distanceTo(b), g = new THREE.CylinderGeometry(r1, r0, L, 7, 1, true).toNonIndexed(); g.deleteAttribute("uv"); g.translate(0, L / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())).translate(a.x, a.y, a.z); parts.push(paint(g, (y) => bark.clone().multiplyScalar(0.7 + 0.6 * y))); };
  const w = o.wide ?? 0.33, fork = V((r() - 0.5) * 0.05, 0.30 + 0.06 * r(), (r() - 0.5) * 0.05); limb(V(0, -0.05, 0), fork, 0.030, 0.021); const n = 6 + floor(r() * 3);
  for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + r(), up = 0.48 + 0.42 * r(), q = w * (0.35 + 0.65 * r()) * (1 - 0.55 * smooth(0.6, 0.95, up)), e = V(sin(a) * q, up, cos(a) * q); limb(fork, e, 0.014, 0.004); tips.push([e, 0.13 + 0.07 * r()]); } tips.push([V(fork.x, 0.86, fork.z), 0.13], [V(fork.x, 0.64, fork.z), 0.17]);
  const lo = new THREE.Color(o.lo ?? "#1c3a1c"), hi = new THREE.Color(o.hi ?? "#7f9f42"), N = o.leaves ?? 1500, P: number[] = [], Nn: number[] = [], C: number[] = [], c = new THREE.Color(), mid = V(0, 0.62, 0);
  for (let i = 0; i < N; i++) { const [t, R] = tips[floor(r() * tips.length)], d = V(r() - 0.5, (r() - 0.5) * 0.85, r() - 0.5).normalize(), k = 0.45 + 0.6 * Math.sqrt(r()), p = t.clone().addScaledVector(d, R * k), s = (0.016 + 0.014 * r()) * (N > 3000 ? 0.68 : 1), u = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), v = u.clone().cross(d).normalize(), out = p.clone().sub(mid).normalize(), nn = d.multiplyScalar(0.7).add(out).add(V(0, 0.45, 0)).normalize(), light = min(1, max(0, 0.20 + 0.55 * (k - 0.45) / 0.6 + 0.45 * nn.y - 0.15 + 0.25 * (r() - 0.5)));
    c.copy(lo).lerp(hi, light); const q = [p.clone().addScaledVector(u, s * 1.5), p.clone().addScaledVector(v, s * 0.8), p.clone().addScaledVector(u, -s * 1.5), p.clone().addScaledVector(v, -s * 0.8)]; for (const j of [0, 1, 2, 0, 2, 3]) { P.push(q[j].x, q[j].y, q[j].z); Nn.push(nn.x, nn.y, nn.z); C.push(c.r, c.g, c.b); } }
  const L = new THREE.BufferGeometry(); L.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); L.setAttribute("normal", new THREE.Float32BufferAttribute(Nn, 3)); L.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); parts.push(L); return mergeGeometries(parts, false)!;
}
/** instanced leaf trees; h = height in metres */
export const leafTrees = (root: THREE.Object3D, spots: Spot[], o: { far?: boolean; tint?: string } = {}) => { const K = 4, mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide, color: o.tint ?? "#ffffff" }); mat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.;"); };
  const HUE: [string, string][] = [["#1c3a1c", "#7f9f42"], ["#21421f", "#93a94a"], ["#18351f", "#6b9444"], ["#2a4320", "#a3a94c"]], q = new THREE.Quaternion(), e = new THREE.Euler(), M = new THREE.Matrix4(), tone = new THREE.Color();
  for (let k = 0; k < K; k++) { const L = spots.filter((_, i) => i % K === k); if (!L.length) continue; const m = new THREE.InstancedMesh(leafTreeGeo(k + 1 + (o.far ? 30 : 0), { leaves: o.far ? 520 : 4800, lo: HUE[k][0], hi: HUE[k][1], wide: 0.28 + 0.04 * k }), mat, L.length); L.forEach((s, i) => { q.setFromEuler(e.set(0.04 * sin(i * 3.1), i * 2.4 + k, 0.04 * cos(i * 1.7))); m.setMatrixAt(i, M.compose(V(s.x, s.y, s.z), q, V(s.h * (0.9 + 0.3 * ((i * 0.37) % 1)), s.h, s.h * (0.9 + 0.3 * ((i * 0.71) % 1))))); const v = 0.8 + 0.4 * ((i * 0.618) % 1); m.setColorAt(i, tone.setRGB(v, v, v * 0.95)); }); m.frustumCulled = false; root.add(real(m)); } };

// ---- the town around a street or a village -------------------------------------------------------------------------------------------------
const WALLS: [Kind, string][] = [["brick", "#ffffff"], ["plaster", "#e9dcc3"], ["plaster", "#cfd6d3"], ["brick", "#d9b8a4"], ["plaster", "#dcb48e"]];
/** a plain real house for the background: walls, gabled roof, windows with frames and sills, a door, a chimney. The story's own houses are built with more care (shorts/_template/sets.ts) */
export function house(seed: number, o: { floors?: number; lit?: boolean; snow?: boolean } = {}) {
  const r = random(seed * 97 + 5), B = new Builder(), fl = o.floors ?? 1 + floor(r() * 2), w = 6.4 + 2.6 * r(), d = 6 + 1.6 * r(), H = fl * 2.8 + 0.45;
  const [kind, tint] = WALLS[seed % WALLS.length], wall = surface(kind, { seed: seed % 3, tint, grime: 0.28 }), roof = o.snow ? pbr("snow") : surface("shingles", { tint: ["#9a523e", "#5b5860", "#7c4e3a"][seed % 3] });
  const trim = pbr("paint", { color: "#ebe5d7", under: "#8b7f6c", wear: 0.45 }), door = pbr("paint", { color: ["#2e5344", "#722b24", "#284162"][seed % 3], under: "#b59a74", wear: 0.4 }), stone = pbr("stone", { color: "#80796f" }), metal = pbr("iron", { color: "#3d4147", wear: 0.4 });
  const glass = new THREE.MeshPhysicalMaterial({ color: "#14202b", roughness: 0.06, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: 0.62, envMapIntensity: 1.8 });
  const darkInt = new THREE.MeshStandardMaterial({ color: "#181512", roughness: 0.95 }), warmInt = lampGlow("#ffbe6b", 0.75);
  // Stone foundation plinth & corner quoins/pilasters
  B.box(w, H, d, wall, 0, H / 2, 0, 0.02); B.box(w + 0.24, 0.56, d + 0.24, stone, 0, 0.26, 0, 0.03);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.box(0.22, H - 0.1, 0.22, trim, sx * (w / 2 - 0.04), H / 2, sz * (d / 2 - 0.04), 0.015);
  // Pitched roof with overhang, fascia, ridge cap, gutters and corner downspouts
  const pitch = 0.60 + 0.14 * r(), L = d / 2 / cos(pitch) + 0.52, rise = Math.tan(pitch) * d / 2;
  for (const s of [-1, 1]) B.at([0, H + rise, 0], [s * pitch, 0, 0], 1, () => { B.box(w + 0.9, 0.14, L, roof, 0, 0.05, s * L / 2, 0.03); B.box(w + 0.94, 0.16, 0.08, trim, 0, 0, s * L, 0.02); B.cyl(0.055, w + 0.96, metal, 0, -0.07, s * (L + 0.04), [0, 0, PI / 2], 10); });
  B.box(w + 0.94, 0.12, 0.24, stone, 0, H + rise + 0.06, 0, 0.03);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.cyl(0.04, H + 0.1, metal, sx * (w / 2 + 0.06), H / 2, sz * (d / 2 + 0.06), [0, 0, 0], 10);
  const q = new THREE.Shape(); q.moveTo(-d / 2, 0); q.lineTo(d / 2, 0); q.lineTo(0, rise); for (const s of [-1, 1]) B.put(new THREE.ExtrudeGeometry(q, { depth: 0.1, bevelEnabled: false }).rotateY(PI / 2), wall, [s * (w / 2 - 0.05) - 0.05, H, 0]);
  B.box(0.74, 2.0, 0.74, surface("brick", { seed: 1, grime: 0.35 }), w * 0.27, H + rise * 0.9, -d * 0.12, 0.02); B.box(0.92, 0.14, 0.92, stone, w * 0.27, H + rise * 0.9 + 1.02, -d * 0.12, 0.02);
  // Recessed multi-pane windows with interior backing, transparent glass, stone sill & lintel
  const win = (x: number, y: number, z: number, ry: number) => B.at([x, y, z], [0, ry, 0], 1, () => {
    const lit = o.lit && r() < 0.45;
    B.box(1.18, 1.48, 0.12, trim, 0, 0, 0.02, 0.015);
    B.box(0.96, 1.26, 0.03, lit ? warmInt : darkInt, 0, 0, -0.02, 0);
    B.box(0.96, 1.26, 0.02, glass, 0, 0, 0.045, 0);
    B.box(0.05, 1.26, 0.05, trim, 0, 0, 0.075, 0.008);
    B.box(0.96, 0.05, 0.05, trim, 0, 0.16, 0.075, 0.008);
    B.box(1.26, 0.12, 0.20, stone, 0, 0.76, 0.07, 0.015);
    B.box(1.32, 0.10, 0.26, stone, 0, -0.78, 0.10, 0.015);
  });
  const n = floor(w / 2.1), mid = floor(n / 2);
  for (let f = 0; f < fl; f++) { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (w / n); if (f || i !== mid) win(x, 1.7 + f * 2.8, d / 2, 0); } for (const s of [-1, 1]) win(s * w / 2, 1.7 + f * 2.8, 0, s * PI / 2); }
  // Recessed panelled front door, transom, stoop steps & porch awning
  const dx = (mid - (n - 1) / 2) * (w / n);
  B.box(1.32, 2.38, 0.16, trim, dx, 1.38, d / 2 + 0.02, 0.02);
  B.box(1.04, 2.14, 0.10, door, dx, 1.30, d / 2 + 0.06, 0.015);
  for (const py of [0.85, 1.65]) for (const px of [-0.22, 0.22]) B.box(0.32, 0.54, 0.03, door, dx + px, py, d / 2 + 0.12, 0.008);
  B.ball(0.04, pbr("brass"), dx + 0.36, 1.25, d / 2 + 0.15);
  B.box(1.7, 0.24, 0.9, stone, dx, 0.12, d / 2 + 0.45, 0.03);
  B.box(1.85, 0.10, 0.85, trim, dx, 2.68, d / 2 + 0.42, 0.02, [0.18, 0, 0]);
  const g = new THREE.Group(); g.add(B.done()); return real(g);
}

/** living green as a camera sees it: olive, not neon */
const OLIVE = "#c8bd8c";
// ---- vapour helpers ----------------------------------------------------------------------------------------------------------------------
/** steam that rises from one point: a cup, a pot, a chimney (`size` 1 = a mug, 12 = a chimney) */
export const steam = (at: V3, F: number, o: { size?: number; n?: number; id?: number; a?: number; tone?: number; wind?: number } = {}): Puff[] => { const s = o.size ?? 1, n = o.n ?? 6, life = 45 + 5 * s; return Array.from({ length: n }, (_, i) => { const u = ((F + i * life / n) % life) / life; return { x: at[0] + (0.05 * sin(u * 7 + i) + (o.wind ?? 0.1) * u * u) * s, y: at[1] + 0.34 * u * s, z: at[2] + 0.03 * cos(u * 6 + i * 2) * s, r: (0.03 + 0.08 * u) * s, a: (o.a ?? 0.3) * sin(PI * min(1, u * 1.15)), id: (o.id ?? 900) + i, age: 0.3 + 0.7 * u, tone: o.tone ?? 1 }; }); };
export type Breather = { x: number; y: number; z: number; yaw: number };
export type Grip = { /** the person: cast.json `bean.name` */ bean: string; hand: "R" | "L" | "both"; /** where the person looks (personAt(...).yaw) */ yaw: number; /** metres from the palm: right, up, forward */ off?: V3; turn?: V3; scale?: number } | { /** or a place in the world */ at: V3; turn?: V3; scale?: number };

export class RealWorld extends Environment {
  readonly real = true; skyDome: RealSky; vapour: Vapour; private areas: { kind: PlaceKind; at: V3; x: XZ; z: XZ; clear: Clear; hole: Clear; around: Around; relief: number; seed: number; density: number }[] = []; private free: Clear[] = []; private built = false;
  private streams: ((F: number, cam: THREE.Camera) => Puff[])[] = []; private lungs?: (F: number) => Breather[]; private things: { o: THREE.Object3D; grip: (F: number) => Grip | null }[] = []; private storm: (F: number) => number; private dawn: (F: number) => number; private cold: boolean; private C = { day: col(SKIES.day), storm: col(SKIES.storm), night: col(SKIES.night), dawn: col(SKIES.dawn) }; private after: (() => void) | null = null;
  constructor(root: THREE.Object3D, public opt: { weather?: Weather; /** the short builds the ground inside `hole` itself and digs in it: the broad land under it dips away */ dig?: boolean; /** 0 a clear day .. 1 the worst of the storm, per frame */ storm?: (F: number) => number; /** 0..1: sunrise colours */ dawn?: (F: number) => number; wind?: number; haze?: number; /** 0..1: weather that falls is seen (0 inside a room) */ outside?: (F: number) => number; /** the far land; default by the kind of place */ far?: Around["far"]; /** snow on the peaks 0..1 */ peakSnow?: number; /** breath is seen (default: snow) */ cold?: boolean; /** true: no houses around a street or village (the short builds them all) */ noTown?: boolean; seed?: number } = {}) {
    super(root, { weather: "clear", wind: opt.wind, haze: 0 }); const w = this.weather = opt.weather ?? "clear"; this.wet = w === "rain" ? 0.85 : w === "storm" ? 1 : 0; this.snow = w === "snow" ? 0.9 : 0; this.cold = opt.cold ?? w === "snow";
    if (opt.wind === undefined) WIND.power.value = ({ storm: 3, wind: 2.2, sandstorm: 2.8, rain: 1.4, snow: 1.3, fog: 0.4 } as Partial<Record<Weather, number>>)[w] ?? 1; this.storm = opt.storm ?? (() => HEAVY[w]); this.dawn = opt.dawn ?? (() => 0); if (w === "sandstorm") this.C.storm = col(SKIES.sand);
    for (const [k, n] of ({ rain: [["rain", 1]], storm: [["rain", 1.7], ["leaves", 0.5]], snow: [["snow", 1.2]], sandstorm: [["sand", 2.4]], wind: [["leaves", 0.6]] } as Partial<Record<Weather, [Parameters<Environment["air"]>[0], number][]>>)[w] ?? []) { const p = this.air(k, n), out = opt.outside; if (out) this.ups.push((F) => { p.visible = out(F) > 0.5; }); }
    this.skyDome = new RealSky(this.g); this.vapour = new Vapour(this.g, 760);
  }
  // nothing in this world gets an outline
  prop(...a: Parameters<Environment["prop"]>) { return withoutInk(() => super.prop(...a)); }
  plants(...a: Parameters<Environment["plants"]>) { return withoutInk(() => super.plants(...a)); }
  room(...a: Parameters<Environment["room"]>) { const [k, o] = a, w = (o.w ?? 6.4) / 2 + 1.5, d = (o.d ?? 5.2) / 2 + 1.5, R = max(w, d); this.free.push((x, z) => max(abs(x - o.at[0]), abs(z - o.at[2])) - R); return withoutInk(() => super.room(k, o)); }
  open(...a: Parameters<Environment["open"]>) { return withoutInk(() => super.open(...a)); }
  /** more ground (world metres) that stays flat, bare and without trees: houses, a railway, a road */
  keep(clear: Clear) { if (this.built) throw new Error("world.keep() comes before the first world.update()"); this.free.push(clear); return this; }
  puffs(f: (F: number, cam: THREE.Camera) => Puff[]) { this.streams.push(f); return this; }
  breath(f: (F: number) => Breather[]) { this.lungs = f; return this; }
  /** a real object in a drawn hand, or at a place; null = not seen */
  held<T extends THREE.Object3D>(o: T, grip: (F: number) => Grip | null) { real(o); o.visible = false; this.g.add(o); this.things.push({ o, grip }); return o; }

  outdoor(kind: PlaceKind, o: OutdoorOpts) {
    if (OPEN.has(kind)) return withoutInk(() => super.outdoor(kind, o)); const found = AROUND[kind] ?? AROUND.meadow!, base = { ...found, tint: found.tint ?? (found.ground === "grass" ? OLIVE : undefined) }, white = this.snow > 0 || base.ground === "snow", around: Around = { ...base, ground: white ? "snow" : base.ground, far: this.opt.far ?? base.far }, far1: Clear = () => 1e6, clear = o.clear ?? ((x: number, z: number) => hypot(x, z) - 2.5), relief = ({ snowfield: 0.7, mountain: 1.3, desert: 1.1, forest: 0.5, meadow: 0.4 } as Partial<Record<PlaceKind, number>>)[kind] ?? 0.25;
    if (TOWN[kind] && !this.opt.noTown) o = { ...o, clear: this.town(kind, o, clear) }; const A = { kind, at: o.at, x: o.x, z: o.z, clear: o.clear ?? clear, hole: o.hole ?? far1, around, relief, seed: o.seed ?? 1, density: o.density ?? 1 }; this.areas.push(A);
    if (white) { const height = (x: number, z: number) => this.height(o.at[0] + x, o.at[2] + z) - o.at[1]; withoutInk(() => super.outdoor(kind, { ...o, skip: [...(o.skip ?? []), "ground", "plants"], height })); return { height }; }
    return withoutInk(() => super.outdoor(kind, { ...o, tint: around.tint, skip: [...(o.skip ?? []), "cactus"] }));   // the kit's cactus is smooth and green like plastic
  }
  /** houses that stand round the story's own places and look at them; returns the free ground with the houses taken out */
  private town(kind: PlaceKind, o: OutdoorOpts, clear: Clear): Clear {
    const T = TOWN[kind]!, r = random((o.seed ?? 1) * 31 + 7), hole = o.hole ?? (() => 1e6), spots: XZ[] = []; let n = 0;
    // the nearest rows first: a house needs 4.6 m of ground to itself beyond the story's free ground and a pavement
    const all = poisson({ x: [o.x[0] - 34, o.x[1] + 34], z: [o.z[0] - 34, o.z[1]], gap: T.gap, seed: (o.seed ?? 1) + 3, max: 400 }).map(([x, z]) => ({ x, z, d: min(clear(x, z), hole(x, z), ...this.free.map((f) => f(x + o.at[0], z + o.at[2]))) })).filter((p) => p.d > T.from && p.d < T.to).sort((a, b) => a.d - b.d);
    for (const p of all) { if (n >= T.most) break; const g = house((o.seed ?? 1) * 7 + n, { floors: kind === "street" ? 2 + floor(r() * 2) : undefined, lit: true, snow: this.snow > 0 }), e = 1; // turned to where the free ground is nearest, in quarter turns with a little life
      const gx = clear(p.x + e, p.z) - clear(p.x - e, p.z), gz = clear(p.x, p.z + e) - clear(p.x, p.z - e), yaw = Math.atan2(-gx, -gz); g.position.set(o.at[0] + p.x, o.at[1] - 0.05, o.at[2] + p.z); g.rotation.y = kind === "street" ? Math.round(yaw / (PI / 2)) * PI / 2 : yaw + 0.25 * (r() - 0.5); this.g.add(g); spots.push([p.x, p.z]); n++; }
    this.free.push((x, z) => spots.reduce((d, q) => min(d, hypot(x - o.at[0] - q[0], z - o.at[2] - q[1]) - 5.2), 1e6)); return (x, z) => spots.reduce((d, q) => min(d, hypot(x - q[0], z - q[1]) - 5.2), clear(x, z));
  }
  /** height of the land at a world point (before anything the short builds on it). On snow this is the ground itself; elsewhere the near ground adds its own small relief */
  height(x: number, z: number): number {
    if (!this.areas.length) return 0; let out = 1e6, near = this.areas[0], free = 1e6; for (const a of this.areas) { const X = x - a.at[0], Z = z - a.at[2], d = max(a.x[0] - X, X - a.x[1], a.z[0] - Z, Z - a.z[1]); if (d < out) { out = d; near = a; } free = min(free, a.clear(X, Z), a.hole(X, Z)); } for (const f of this.free) free = min(free, f(x, z));
    const a = near, y = a.at[1], ease = smooth(0, 5, free), snowy = a.around.ground === "snow", b = max(0, out), v = smooth(0, 90, b) * smooth(0, 14, free), far = a.around.far; let h = 0;
    if (snowy) h += ease * a.relief * (0.8 * fbm(x * 0.12 + 9, z * 0.12 + 9, a.seed, 4) + 0.25 * fbm(x * 0.5 + 40, z * 0.5 + 40, a.seed + 3, 3));
    if (far === "plain") h += v * 2.5 * fbm(x * 0.02 + 5, z * 0.02 + 5, 8, 4); else if (far === "dunes") { const q = fbm(x * 0.012 + 5, z * 0.02 + 5, 8, 3); h += v * (3 + 22 * (1 - abs(2 * q - 1)) ** 2); } else { h += smooth(0, 22, b) * smooth(0, 10, free) * 2.2 * fbm(x * 0.045 + 9, z * 0.045 + 9, 5, 4) + v * ((far === "hills" ? 9 : 6) + (far === "hills" ? 26 : 16) * fbm(x * 0.014 + 5, z * 0.014 + 5, 8, 4)); }
    if (a.kind === "beach") h = h * smooth(-4, 10, z - a.at[2] - a.z[0]) - 3 * (1 - smooth(-16, 3, z - a.at[2] - a.z[0]));   // the sea lies behind a beach (away from the lens, -z)
    return y + h;
  }
  /** the land around all places, once, before the first frame: broad ground, mountains or hills, groves, broken rocks */
  private build() {
    this.built = true; if (!this.areas.length) return; const A = this.areas[0], S = A.around, snowy = S.ground === "snow", x0 = min(...this.areas.map((a) => a.at[0] + a.x[0])), x1 = max(...this.areas.map((a) => a.at[0] + a.x[1])), z0 = min(...this.areas.map((a) => a.at[2] + a.z[0])), z1 = max(...this.areas.map((a) => a.at[2] + a.z[1])), cx = (x0 + x1) / 2, H = (x: number, z: number) => this.height(x, z), g = this.g, seed = (this.opt.seed ?? 0) + A.seed;
    const mat: THREE.Material = snowy ? pbr("snow") : surface(S.ground, { seed: A.seed, ...(S.tint ? { tint: S.tint } : {}), ...(S.ground === "grass" ? { over: "soil", where: "patches", amount: 0.08 } : {}) });
    // under a finely built place the broad land dips away, so that the two never fight
    const under = (x: number, z: number) => { let k = 0; for (const a of this.areas) { const X = x - a.at[0], Z = z - a.at[2], d = min(X - a.x[0], a.x[1] - X, Z - a.z[0], a.z[1] - Z); k = max(k, smooth(4.5, 7, d) * smooth(2.5, 4.5, a.hole(X, Z)), this.opt.dig ? smooth(1.2, -0.4, a.hole(X, Z)) : 0); } return H(x, z) - 0.03 - 0.7 * k; };
    const wide = (x: XZ, z: XZ, c: number) => g.add(massif(under, x, z, Math.ceil((x[1] - x[0]) / c), Math.ceil((z[1] - z[0]) / c), mat)); wide([x0 - 30, x1 + 30], [z0 - 25, z1 + 25], 1.2); wide([x0 - 230, x0 - 30], [z0 - 130, z1 + 150], 3.6); wide([x1 + 30, x1 + 230], [z0 - 130, z1 + 150], 3.6); wide([x0 - 30, x1 + 30], [z0 - 130, z0 - 25], 2); wide([x0 - 30, x1 + 30], [z1 + 25, z1 + 150], 3);
    for (const a of this.areas) if (a.kind === "beach") this.water({ path: [[cx - 420, a.at[2] + a.z[0] - 196], [cx, a.at[2] + a.z[0] - 196], [cx + 420, a.at[2] + a.z[0] - 196]], width: 400, y: a.at[1] - 0.5, shallow: "#7fb9b4", deep: "#1c5876", speed: 0.3 });
    if (snowy) for (const a of this.areas) { const x: XZ = [a.at[0] + a.x[0], a.at[0] + a.x[1]], z: XZ = [a.at[2] + a.z[0], a.at[2] + a.z[1]], c = max(0.2, Math.sqrt((x[1] - x[0]) * (z[1] - z[0]) / 95000)); g.add(massif((X, Z) => H(X, Z) - (a.hole(X - a.at[0], Z - a.at[2]) < 0 ? 0.9 : 0), x, z, Math.ceil((x[1] - x[0]) / c), Math.ceil((z[1] - z[0]) / c), mat)); }
    if (S.far === "alps") { const rock = pbr("rock", { color: "#8f8b88", under: "#4b494d", scale: 0.14, snow: this.opt.peakSnow ?? (snowy ? 0.66 : 0.5) }), back = z0 + 32, front = z1 - 16, f = (x: number, z: number) => A.at[1] + alps(x - cx, z); g.add(massif((x, z) => f(x, z - back), [cx - 560, cx + 560], [back - 400, back - 72], 420, 130, rock), massif((x, z) => f(x, z - front), [cx - 560, cx + 560], [front + 120, front + 420], 160, 50, rock)); }
    // free of everything the story needs, and never in front of a set
    const open = (x: number, z: number) => { let d = 1e6; for (const a of this.areas) d = min(d, a.clear(x - a.at[0], z - a.at[2]), a.hole(x - a.at[0], z - a.at[2])); for (const f of this.free) d = min(d, f(x, z)); return d; }, q = random(seed + 41), grove = (x: number, z: number) => fbm(x * 0.05 + 30, z * 0.05 + 30, 12, 3);
    const D = A.density, trees = (x: XZ, z: XZ, gap: number, k: number, h: XZ, cut: number, sd: number, gapTo: number, cap: number) => { const L: Spot[] = []; if (k <= 0 || x[1] <= x[0] || z[1] <= z[0]) return L; for (const [px, pz] of poisson({ x, z, gap: gap / Math.sqrt(k * D), seed: sd, max: cap * 3 })) if (L.length < cap && grove(px + sd * 7, pz) > cut && open(px, pz) > gapTo && (S.far !== "plain" || H(px, pz) > A.at[1] - 0.25)) L.push({ x: px, z: pz, y: H(px, pz) - 0.12, h: lerp(h[0], h[1], q()) }); return L; };
    const sides = (k: number, gap: number, cut: number, sd: number) => [...trees([x0 - 80, x0 + 5], [z0 + 2, z1 - 6], gap, k, S.h, cut, sd, 5, 60), ...trees([x1 - 5, x1 + 70], [z0 + 2, z1 - 6], gap, k, S.h, cut, sd + 1, 5, 60), ...trees([x0 - 34, x1 + 30], [z0 - 14, z0 + 7], gap, k, S.h, cut, sd + 2, 5, 80)], back = (k: number, gap: number, sd: number) => { const h: XZ = [S.h[1] * 0.75, S.h[1] * 1.25]; return trees([cx - 230, cx + 230], [z0 - 95, z0 - 15], gap, k, h, 0.43, sd, 8, 420); }, front = (k: number, gap: number, sd: number, cap: number) => trees([cx - 160, cx + 160], [z1 + 10, z1 + 66], gap, k, [S.h[1] * 0.75, S.h[1] * 1.25], 0.42, sd, 8, cap);
    if (S.pine) { const sn = snowy ? 0.6 : 0; spruces(g, sides(S.pine, snowy ? 3.8 : 5, 0.47, 3), { snow: sn }); spruces(g, [...back(S.pine, 5.6, 7), ...front(S.pine, 5.6, 8, 160)], { snow: snowy ? 0.42 : 0, far: true }); }
    if (S.leaf && !snowy) { leafTrees(g, [...sides(S.leaf, 6.2, 0.45, 23), ...front(S.leaf, 7.4, 28, 50)]);   // the trees behind the lens throw their shade into the picture: fine leaves too
      leafTrees(g, back(S.leaf, 7.4, 27), { far: true }); }
    if (["alps", "hills"].includes(S.far)) { const r = random(seed + 17), rock = pbr("rock", { color: "#928c86", under: "#4e4a49", scale: 1.5, snow: snowy ? 0.6 : 0 }), geos = [1, 2, 3, 4, 5].map((s) => boulderGeo(s, 20)), put = (x: number, z: number, s: number, tall: number) => { if (open(x, z) < s * 1.6 + 0.8) return; const m = real(new THREE.Mesh(geos[floor(r() * 5)], rock)); m.scale.set(s * (1 + 0.6 * r()), s * tall, s); m.rotation.set(0.3 * (r() - 0.5), r() * 6.3, 0.3 * (r() - 0.5)); m.position.set(x, H(x, z) + s * 0.2 * tall, z); g.add(m); };
      for (const [px, pz, K] of [[x0 - 4, z0 - 8, 4.6], [lerp(x0, x1, 0.6), z0 - 12, 4.6], [x0 - 30, z0 + 3, 5], [x1 + 4, z0 - 4, 4.6]]) for (let i = 0; i < 5; i++) put(px + (r() - 0.5) * 11, pz + (r() - 0.5) * 6, K * (0.45 + 0.6 * r()) * (snowy || S.far === "alps" ? 1 : 0.5), 1.15); for (let i = 0; i < 26; i++) put(lerp(x0, x1, r()), lerp(z0, z1 - 5, r()), 0.16 + 0.6 * r() ** 2, 0.8); }
  }
  update(F: number, night: number, cam: THREE.Camera) {
    if (!this.built) this.build(); super.update(F, night, cam); let scene = this.root as THREE.Object3D; while (scene.parent) scene = scene.parent; const S = scene as THREE.Scene, sky = this.skyDome, gl = S.userData.gl as THREE.WebGLRenderer | undefined; if (!sky.env && gl) { const rt = gl.getRenderTarget(); sky.bake(gl); gl.setRenderTarget(rt); }
    const st = min(1, max(0, this.storm(F))), dawn = this.dawn(F), grey = (1 - dawn) * smooth(0.10, 0.7, st), u = sky.u, cs = [u.uT, u.uM, u.uL, u.uG].map((q) => q.value as THREE.Color), C = this.C; cs.forEach((c, i) => c.copy(C.day[i]).lerp(C.dawn[i], dawn * 0.85).lerp(C.storm[i], grey).lerp(C.night[i], smooth(0.05, 0.9, night))); u.uC.value = lerp(0.85, 0.25, night); (u.uW.value as THREE.Color).set("#ffe0b0").multiplyScalar(lerp(1, 0.05, max(grey, night)));
    sky.update(F, cam); sky.dome.visible = this.void < 0.5; for (const d of (S.userData.skyDomes as THREE.Object3D[]) ?? []) d.visible = false; S.environment = sky.env; S.environmentRotation.set(0, 0, 0); S.environmentIntensity = lerp(lerp(0.85, 0.6, grey), 0.14, night) * (1 - 0.7 * this.void); S.userData.settle = true;
    // moonlight as the eye sees it: cool, not electric blue; a low red sun in the morning (the preset sets both colours anew on every frame)
    S.traverse((o) => { const l = o as THREE.DirectionalLight; if (l.isDirectionalLight || (o as THREE.HemisphereLight).isHemisphereLight) { l.color.lerp(MOON, 0.55 * night); const gr = (o as THREE.HemisphereLight).groundColor; if (gr) gr.lerp(MOON, 0.35 * night); else l.color.lerp(SUNUP, 0.6 * dawn); } });
    const fog = S.fog as THREE.Fog | null; if (fog?.isFog && this.void < 0.5) { const thick = this.weather === "fog" ? 0.55 : this.weather === "sandstorm" ? 0.4 : 1, up = smooth(12, 60, cam.position.y); fog.color.copy(cs[2]).lerp(cs[1], 0.25); fog.near = lerp(70, 16, st) * thick; fog.far = lerp(1050, 150, smooth(0, 0.7, st)) * thick * (1 + 2 * up); }
    // air with a lit and a shaded side
    const U = (this.vapour.mesh.material as THREE.ShaderMaterial).uniforms, P: Puff[] = this.streams.flatMap((f) => f(F, cam)); this.vapour.sun(sky.dir, 1); (U.uLit.value as THREE.Color).set("#fff3e2").multiplyScalar(2).lerp(new THREE.Color("#a9c4f2").multiplyScalar(0.92), night); (U.uSh.value as THREE.Color).set("#86a9e0").multiplyScalar(0.95).lerp(new THREE.Color("#2f4a80").multiplyScalar(0.7), night);
    if (this.cold) (this.lungs?.(F) ?? []).forEach((b, j) => { for (let i = 0; i < 2; i++) { const a = ((F + j * 19 + i * 5) % 64) / 64; if (a > 0.62) continue; const k = a / 0.62; P.push({ x: b.x + sin(b.yaw) * (0.42 + 0.5 * k), y: b.y + 1.36 + 0.12 * k, z: b.z + cos(b.yaw) * (0.42 + 0.5 * k), r: 0.06 + 0.17 * k, a: 0.14 * sin(PI * k), id: 800 + j * 9 + i, age: 0.5 + 0.5 * k }); } });
    // powder that runs over the snow in the wind, never across a face
    if (this.areas[0]?.around.ground === "snow" && st > 0.3 && cam.position.y < 30) { const c = cam.position, people = this.lungs?.(F) ?? []; for (let i = 0; i < 110; i++) { const w = (i * 31 + F) % 84 / 84, x = c.x - 13 + 26 * hash2(i, 61, 77) + 1.5 * w, z = c.z - 24 + 26 * ((hash2(i, 62, 77) + w) % 1), y = this.height(x, z); if (people.some((b) => hypot(b.x - x, b.z - z) < 1.6)) continue; P.push({ x, y: y + 0.16 + 0.3 * hash2(i, 63, 77), z, r: 0.35 + 0.7 * hash2(i, 64, 77), a: 0.20 * smooth(0.3, 0.9, st) * sin(PI * w), id: 200 + i, age: 0.6 + 0.4 * w }); } }
    this.vapour.draw(P, cam);
    // things in hands: placed when the drawn people stand (they are posed after this update)
    for (const t of this.things) t.o.visible = false; this.after = () => { const beans = S.getObjectByName("beans"); for (const t of this.things) { const g = t.grip(F); if (!g) continue; let p: THREE.Vector3, yaw = 0; if ("at" in g) p = V(...g.at); else { const b = beans?.children.find((o) => o.name === "bean_" + g.bean), J = b?.userData.joints?.hand as number[][] | undefined; if (!b || !J) continue; b.updateWorldMatrix(true, false); const [R, L] = J.map((j) => V(j[0], j[1], j[2]).applyMatrix4(b.matrixWorld)); p = g.hand === "R" ? R : g.hand === "L" ? L : R.clone().add(L).multiplyScalar(0.5); yaw = g.yaw; const f = g.off; if (f) p.add(V(-f[0] * cos(yaw) + f[2] * sin(yaw), f[1], f[0] * sin(yaw) + f[2] * cos(yaw))); }
      const r = g.turn ?? [0, 0, 0]; t.o.visible = true; t.o.position.copy(p); t.o.rotation.set(r[0], r[1] + yaw, r[2], "YXZ"); t.o.scale.setScalar(g.scale ?? 1); t.o.updateMatrixWorld(true); } }; S.onBeforeRender = () => { const f = this.after; this.after = null; f?.(); };
  }
}
/** a place of env.json by its id */
export const planOf = (env: { places: unknown }) => (id: string) => { const p = (env.places as PlacePlan[]).find((q) => q.id === id); if (!p) throw new Error(`"${id}" is not in env.json`); return p; };
