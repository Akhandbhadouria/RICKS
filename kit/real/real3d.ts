// REAL-LOOKING 3D (approved on ghost_army, 2026-12-15; R&D in experiments/ghost_army_real): realistic vehicles and a natural world
// inside the toon look. The toon characters stay exactly as they are; only machines and ground get real.
//   Vehicles: modelled in Sculta (github.com/wrong-nebula/sculta, GPL-3; a headless CAD modeller, Z-up metres, PBR mat("name", ...)),
//     exported .glb → `node scripts/glb2json.mjs in.glb out.json` (baked, merged per material) → `realModel(json)` builds it synchronously
//     (no async loader in Remotion's frame loop). Weathering is in the shader from object-space noise (no UVs): dust and dried mud that
//     climb from the ground, sun-faded mottled paint, chipped paint, rougher worn spots. Ready models: kit/real/models (tank, dozer, truck:
//     1940s, original designs; their gen_*.py write the .sculta). How to make a new one: references/real_vehicles.md.
//   World: `forest()` scatters dense mixed trees off the sets, `meadow()` repaints the land's grass (less neon, dry olive and lush patches,
//     worn bare earth around the places people work), `mud()` patches under vehicles, `naturalShore()` sculpted boulders at the water's edge
//     instead of the land's smooth shore balls.
// Measured (experiments/ghost_army_real, scored iter0 3.4 → iter2 6.8 / 10 on vehicle realism, geometry, materials, lighting, environment).
import * as THREE from "three";
import { rock } from "../set_dressing";

export type RealPart = { name: string; color: number[]; metallic: number; roughness: number; P: string; N: string; I: string };
export type Wear = { dust: number; dustH: number; chips: number; mottle: number; rough?: number };

const f32 = (b64: string) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Float32Array(u.buffer); };
const u32 = (b64: string) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Uint32Array(u.buffer); };

/** how each named Sculta material weathers: dust (0-1) from the ground up to `dustH` m, chips on paint, mottling */
export const WEAR: Record<string, Wear> = {
  olive_paint: { dust: 0.95, dustH: 1.5, chips: 0.6, mottle: 0.22 },
  cat_yellow: { dust: 0.9, dustH: 1.3, chips: 0.7, mottle: 0.16 },
  horn_paint: { dust: 0.4, dustH: 1.0, chips: 0.4, mottle: 0.12 },
  track_steel: { dust: 1.0, dustH: 1.2, chips: 0.0, mottle: 0.25, rough: 0.92 },
  rubber: { dust: 0.8, dustH: 0.9, chips: 0.0, mottle: 0.1 },
  dark_steel: { dust: 0.6, dustH: 1.1, chips: 0.2, mottle: 0.15 },
  blade_steel: { dust: 0.85, dustH: 1.0, chips: 0.0, mottle: 0.25 },
  gun_steel: { dust: 0.25, dustH: 1.0, chips: 0.0, mottle: 0.1 },
  // aircraft and boats (rickenbacker, 2026-12-16): sun-faded paint and exhaust streaks, almost no ground dust
  aircraft_olive: { dust: 0.12, dustH: 0.8, chips: 0.35, mottle: 0.24 }, aircraft_grey: { dust: 0.1, dustH: 0.8, chips: 0.25, mottle: 0.15 },
  navy_bluegrey: { dust: 0.1, dustH: 0.8, chips: 0.3, mottle: 0.2 }, navy_grey: { dust: 0.15, dustH: 0.8, chips: 0.3, mottle: 0.18 }, navy_hull: { dust: 0.2, dustH: 0.6, chips: 0.35, mottle: 0.22 },
  aluminium: { dust: 0.05, dustH: 0.6, chips: 0.0, mottle: 0.1 }, fabric_khaki: { dust: 0.2, dustH: 0.8, chips: 0.0, mottle: 0.2 },
  racing_red: { dust: 0.35, dustH: 0.6, chips: 0.25, mottle: 0.1 }, gear_steel: { dust: 0.4, dustH: 1.0, chips: 0.1, mottle: 0.12 },
};

export const NOISE = /* glsl */ `
float gaH(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float gaN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(gaH(i), gaH(i + vec3(1,0,0)), f.x), mix(gaH(i + vec3(0,1,0)), gaH(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(gaH(i + vec3(0,0,1)), gaH(i + vec3(1,0,1)), f.x), mix(gaH(i + vec3(0,1,1)), gaH(i + vec3(1,1,1)), f.x), f.y), f.z); }
float gaF(vec3 p) { return 0.5 * gaN(p) + 0.25 * gaN(p * 2.03) + 0.125 * gaN(p * 4.01) + 0.0625 * gaN(p * 8.07); }`;

export function weathered(p: RealPart, wear?: Wear) {
  const w = wear ?? WEAR[p.name] ?? { dust: 0.3, dustH: 1.0, chips: 0, mottle: 0.08 };
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(p.color[0], p.color[1], p.color[2]), metalness: p.metallic, roughness: w.rough ?? p.roughness, envMapIntensity: 0.9 });
  if (p.name === "glass") { m.roughness = 0.05; m.metalness = 0.2; m.envMapIntensity = 1.6; return m; }
  if (p.name === "lamp_glow") return new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(p.color[0], p.color[1], p.color[2]), toneMapped: false });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.gaDust = { value: w.dust }; sh.uniforms.gaDustH = { value: w.dustH }; sh.uniforms.gaChips = { value: w.chips }; sh.uniforms.gaMottle = { value: w.mottle };
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 gaObj; varying vec3 gaNrm;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\ngaObj = position; gaNrm = normal;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 gaObj; varying vec3 gaNrm; uniform float gaDust, gaDustH, gaChips, gaMottle;" + NOISE)
      .replace("#include <color_fragment>", `#include <color_fragment>
        float big = gaF(gaObj * 1.7), fine = gaF(gaObj * 9.0 + 3.1);
        // faded, mottled paint (sun-bleached on top faces)
        diffuseColor.rgb *= 1.0 + gaMottle * (big - 0.5) * 2.0;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.08, 1.06, 0.98) + 0.015, clamp(gaNrm.y, 0.0, 1.0) * 0.35);
        // chipped paint: small bare-metal flecks where the fine noise peaks
        float chip = smoothstep(0.70, 0.74, fine) * gaChips;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.29, 0.27), chip);
        // dust and dried mud climbing from the ground, broken up by noise
        float d = (1.0 - smoothstep(0.0, gaDustH, gaObj.y + (big - 0.5) * 0.5)) * gaDust;
        d = clamp(d + (fine - 0.55) * 0.35 * gaDust, 0.0, 1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.42, 0.35, 0.25), vec3(0.30, 0.24, 0.17), fine), d * 0.85);
        gaWear = d; gaChip = chip;`)
      .replace("void main() {", "float gaWear = 0.0; float gaChip = 0.0;\nvoid main() {")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + gaWear * 0.25 - gaChip * 0.3 + (gaF(gaObj * 5.0) - 0.5) * 0.2, 0.05, 1.0);")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = clamp(metalnessFactor * (1.0 - gaWear * 0.8) + gaChip * 0.5, 0.0, 1.0);");
  };
  m.customProgramCacheKey = () => "ga-wear-" + p.name;
  return m;
}

const cache = new Map<RealPart[], { geo: THREE.BufferGeometry; mat: THREE.Material; name: string }[]>();
/** a model (glb2json output) as a THREE.Group with its base on y = 0. `turn`: radians about y (a Sculta model with its nose on +x faces
 *  +z, like the toon sets, at turn = −π/2). Kept out of the vq1 world pass (it would make the materials satin). */
export function realModel(parts: RealPart[], o: { turn?: number; wear?: Record<string, Wear> } = {}) {
  let built = cache.get(parts);
  if (!built) { built = parts.map((p) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(f32(p.P), 3));
      if (p.N) g.setAttribute("normal", new THREE.BufferAttribute(f32(p.N), 3)); else g.computeVertexNormals(); g.setIndex(new THREE.BufferAttribute(u32(p.I), 1));
      return { geo: g, mat: weathered(p, o.wear?.[p.name]), name: p.name }; }); cache.set(parts, built); }
  const g = new THREE.Group(), inner = new THREE.Group();
  // each mesh is named after its material ("gear_steel", "rubber"…) so a short can hide a part (the gear in flight)
  for (const p of built) { const me = new THREE.Mesh(p.geo, p.mat); me.name = p.name; me.castShadow = me.receiveShadow = true; inner.add(me); }
  inner.rotation.y = o.turn ?? 0; g.add(inner); g.userData.vqSkip = true; return g;
}

// ---------------- the natural world ----------------
let envSeed = 97; /** the shared seeded random of these helpers (deterministic per render) */
export const rnd = () => { envSeed = (envSeed * 16807) % 2147483647; return (envSeed - 1) / 2147483646; };
export const reseed = (s: number) => { envSeed = s; };
const PI = Math.PI;
export type Tree = [string, number, number, number, number];
/** scatter n trees in a box, mixed species, skipping where keep(x, z) is false */
export const forest = (x: [number, number], z: [number, number], n: number, keep: (x: number, z: number) => boolean, species = ["oak", "pine", "linden", "fir", "birch", "spread", "poplar", "pine"], h: [number, number] = [8, 15]): Tree[] => {
  const out: Tree[] = []; let tries = 0;
  while (out.length < n && tries++ < n * 10) { const px = x[0] + rnd() * (x[1] - x[0]), pz = z[0] + rnd() * (z[1] - z[0]); if (!keep(px, pz)) continue;
    out.push([species[Math.floor(rnd() * species.length)], 20 + Math.floor(rnd() * 12), px, pz, h[0] + rnd() * (h[1] - h[0])]); }
  return out; };
/** a mud patch (soft radial decal) under a vehicle */
const mudTex = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  for (let i = 0; i < 90; i++) { const a = rnd() * PI * 2, r = rnd() * 80, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r * 1.3, s = 18 + rnd() * 40; const gr = g.createRadialGradient(x, y, 0, x, y, s);
    gr.addColorStop(0, `rgba(${70 + rnd() * 30},${54 + rnd() * 20},${36 + rnd() * 14},0.6)`); gr.addColorStop(1, "rgba(90,70,48,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
/** y: the ground height there */
export const mud = (x: number, z: number, w: number, d: number, rot = 0, y = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: mudTex(), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.set(-PI / 2, 0, rot); m.position.set(x, y + 0.015, z); m.receiveShadow = true; m.userData.noInk = true; return m; };


/** a natural meadow instead of one flat bright green: big patches of dry olive grass and darker lush grass,
 *  bare earth worn in at up to 8 spots [x, z, radius], and less saturation overall (the vq1 grade boosts green maps by 1.22). */
export const meadow = (land: { g: THREE.Group }, worn: [number, number, number][]) => {
  const ground = land.g.children[0] as THREE.Mesh, m = ground.material as THREE.MeshStandardMaterial, prev = m.onBeforeCompile.bind(m);
  const W = worn.slice(0, 8); while (W.length < 8) W.push([0, 0, -1]);
  m.onBeforeCompile = (sh, r) => { prev(sh, r); sh.uniforms.gaWorn = { value: W.map((w) => new THREE.Vector3(...w)) };
    sh.vertexShader = sh.vertexShader.replace("void main() {", "varying vec3 gaWP;\nvoid main() {").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\n  gaWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", "varying vec3 gaWP; uniform vec3 gaWorn[8];" + NOISE + "\nvoid main() {")
      .replace("#include <map_fragment>", `#include <map_fragment>
      { vec3 p = vec3(gaWP.x, 0.0, gaWP.z);
        float big = gaF(p * 0.018), mid = gaF(p * 0.07 + 11.0), fine = gaF(p * 0.6);
        vec3 c = diffuseColor.rgb; float l = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(c, vec3(l), 0.28);                                                    // less neon
        c = mix(c, c * vec3(1.18, 1.06, 0.62) + vec3(0.05, 0.035, 0.0), smoothstep(0.5, 0.72, big) * 0.75);   // dry olive patches
        c = mix(c, c * vec3(0.62, 0.78, 0.6), smoothstep(0.52, 0.3, big) * 0.55);     // darker lush grass
        c *= 0.9 + 0.2 * mid;
        float earth = 0.0; for (int i = 0; i < 8; i++) { vec3 w = gaWorn[i]; if (w.z > 0.0) earth = max(earth, 1.0 - smoothstep(w.z * 0.45, w.z, distance(gaWP.xz, w.xy) * (0.8 + 0.4 * mid))); }
        earth = clamp(earth * (0.75 + 0.5 * fine), 0.0, 1.0);
        c = mix(c, mix(vec3(0.36, 0.29, 0.2), vec3(0.47, 0.39, 0.27), fine), earth * 0.85);
        diffuseColor.rgb = c; }`); };
  m.customProgramCacheKey = () => "real-meadow"; m.needsUpdate = true;
};
/** the land's shore rocks are smooth grey balls (they read as pillows): hide them, put sculpted boulders at the
 *  water's edge instead, half in the water, in clusters */
/** edge: the shore line z; out: +1 if the water is at larger z; skip(x): leave a gap (a bridge, a jetty) */
export const naturalShore = (land: { g: THREE.Group }, root: THREE.Group, edge: number, out: number, skip: (x: number) => boolean = () => false, x0 = -200, x1 = 250) => {
  const B = land.g.children[1] as THREE.Group; B.children.forEach((c, i) => { if (i > 0) c.visible = false; });
  for (let x = x0; x < x1; x += 3 + rnd() * 7) { if (skip(x)) continue; const n = 1 + Math.floor(rnd() * 3);
    for (let j = 0; j < n; j++) { const r = 0.45 + rnd() * (j ? 0.6 : 1.3), k = rock(Math.floor(rnd() * 99), [r * (1.2 + rnd() * 0.6), r, r * (1 + rnd() * 0.5)], rnd() < 0.5 ? "#9a8f80" : "#a99b85");
      k.position.set(x + (rnd() - 0.5) * 2.5, r * 0.25 + rnd() * 0.3, edge + out * (0.3 + rnd() * 1.6)); root.add(k); } } };

