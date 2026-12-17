// EXPERIMENT (ghost_army_real) · realistic vehicles: Sculta-modelled meshes (models/*.sculta → .glb → .json by glb2json.mjs)
// built synchronously, with PBR materials and procedural weathering in the shader (no UVs needed: object-space noise):
//   dust and dried mud that climb from the ground, mottled faded paint, chipped paint on painted steel, rougher worn spots.
import * as THREE from "three";
import TANK from "./models/tank.json";
import DOZER from "./models/dozer.json";
import TRUCK from "./models/truck.json";

type Part = { name: string; color: number[]; metallic: number; roughness: number; P: string; N: string; I: string };
const MODELS: Record<string, Part[]> = { tank: TANK as Part[], dozer: DOZER as Part[], truck: TRUCK as Part[] };

const f32 = (b64: string) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Float32Array(u.buffer); };
const u32 = (b64: string) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Uint32Array(u.buffer); };

/** how each named Sculta material weathers: dust (0-1) from the ground up to `dustH` m, chips on paint, mottling */
const WEAR: Record<string, { dust: number; dustH: number; chips: number; mottle: number; rough?: number }> = {
  olive_paint: { dust: 0.95, dustH: 1.5, chips: 0.6, mottle: 0.22 },
  cat_yellow: { dust: 0.9, dustH: 1.3, chips: 0.7, mottle: 0.16 },
  horn_paint: { dust: 0.4, dustH: 1.0, chips: 0.4, mottle: 0.12 },
  track_steel: { dust: 1.0, dustH: 1.2, chips: 0.0, mottle: 0.25, rough: 0.92 },
  rubber: { dust: 0.8, dustH: 0.9, chips: 0.0, mottle: 0.1 },
  dark_steel: { dust: 0.6, dustH: 1.1, chips: 0.2, mottle: 0.15 },
  blade_steel: { dust: 0.85, dustH: 1.0, chips: 0.0, mottle: 0.25 },
  gun_steel: { dust: 0.25, dustH: 1.0, chips: 0.0, mottle: 0.1 },
};

export const NOISE = /* glsl */ `
float gaH(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float gaN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(gaH(i), gaH(i + vec3(1,0,0)), f.x), mix(gaH(i + vec3(0,1,0)), gaH(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(gaH(i + vec3(0,0,1)), gaH(i + vec3(1,0,1)), f.x), mix(gaH(i + vec3(0,1,1)), gaH(i + vec3(1,1,1)), f.x), f.y), f.z); }
float gaF(vec3 p) { return 0.5 * gaN(p) + 0.25 * gaN(p * 2.03) + 0.125 * gaN(p * 4.01) + 0.0625 * gaN(p * 8.07); }`;

function weathered(p: Part) {
  const w = WEAR[p.name] ?? { dust: 0.3, dustH: 1.0, chips: 0, mottle: 0.08 };
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(p.color[0], p.color[1], p.color[2]), metalness: p.metallic, roughness: w.rough ?? p.roughness, envMapIntensity: 0.9 });
  if (p.name === "glass") { m.roughness = 0.05; m.metalness = 0.2; m.envMapIntensity = 1.6; return m; }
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

const cache = new Map<string, { geo: THREE.BufferGeometry; mat: THREE.Material }[]>();
/** a vehicle as a THREE.Group: front faces +z (like the cartoon sets), base on y = 0.
 *  tank and dozer are modelled nose +x in Sculta (glTF puts Sculta's +x at +x, its z-up at +y): turned −90° about y here. */
export function realVehicle(kind: "tank" | "dozer" | "truck") {
  let parts = cache.get(kind);
  if (!parts) { parts = MODELS[kind].map((p) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(f32(p.P), 3));
      if (p.N) g.setAttribute("normal", new THREE.BufferAttribute(f32(p.N), 3)); else g.computeVertexNormals(); g.setIndex(new THREE.BufferAttribute(u32(p.I), 1));
      return { geo: g, mat: weathered(p) }; }); cache.set(kind, parts); }
  const g = new THREE.Group(), inner = new THREE.Group();
  for (const p of parts) { const me = new THREE.Mesh(p.geo, p.mat); me.castShadow = me.receiveShadow = true; inner.add(me); }
  if (kind !== "truck") inner.rotation.y = -Math.PI / 2;
  g.add(inner); g.userData.vqSkip = true;   // keep these materials out of the vq1 world pass (it would make them satin)
  return g;
}
