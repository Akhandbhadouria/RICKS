// KIT · PICTURE QUALITY PRESETS for kit/film/Short.tsx (FilmSpec.quality).
//   "vq1" (legacy fallback for unpinned films): the tent_hideout R&D's iter17 world and post chain (experiments/tent_hideout_vq, REPORT.md:
//         74.0 vs 71.3 for the shipped look). Post: colour grade (saturation + vibrance, S-curve, cool shadows / warm highlights, indigo
//         vignette), ambient occlusion (characters kept in the AO pass), bloom on light sources, depth of field BEHIND the focus only
//         (characters and foreground stay sharp), a soft display glow. Light: warmer key, saturated sky fill, warm ground bounce.
//         Materials (once after load): painted grass with soft cloud-shadow patches, crisp strokes; satin small props; a sky rim on set pieces.
//   "v1": the look before (no post chain, CSS vignette). Finished shorts pin it so they re-render unchanged.
// Not carried over from the R&D on purpose: its "big grey thing → warm sandstone" recolour (it would repaint metal racks and concrete);
// rocks get warm stone from kit/set_dressing.ts instead.
import * as THREE from "three";
import type { FX, Grade } from "./postfx";

import { nightFX } from "../cinema/studio";
export type Quality = "v1" | "vq1" | "cinema" | "real";
export let DEFAULT_QUALITY: Quality = "vq1";
export const setDefaultQuality = (q: Quality) => { DEFAULT_QUALITY = q; };
export type QualityPreset = { post: boolean; fx: FX; cssVignette: boolean;
  world?: (scene: THREE.Scene) => void; perFrame?: (scene: THREE.Scene, night: number) => void; focus?: (camToTarget: number) => number };

/** every standard material of the SET once (characters, ink and anything flagged userData.vqSkip are left alone) */
const eachSetMat = (scene: THREE.Scene, fn: (me: THREE.Mesh, m: THREE.MeshStandardMaterial, radius: number) => void) => {
  const done = new Set<THREE.Material>();
  const walk = (o: THREE.Object3D) => { if (o.userData.vqSkip || o.userData.isInk) return; o.children.forEach(walk); const me = o as THREE.Mesh; if (!me.isMesh) return; const m = me.material as THREE.MeshStandardMaterial;
    if (Array.isArray(m) || !m.isMeshStandardMaterial || done.has(m)) return; done.add(m);
    if (!me.geometry.boundingSphere) me.geometry.computeBoundingSphere(); const s = new THREE.Vector3(); me.getWorldScale(s);
    fn(me, m, (me.geometry.boundingSphere?.radius ?? 0) * Math.max(s.x, s.y, s.z)); };
  walk(scene);
};
/** a soft sky-coloured fresnel rim; CHAINED onto any onBeforeCompile the material already has (painted wood/stone project their texture there) */
const addRim = (m: THREE.MeshStandardMaterial, col: THREE.Color, k: number) => {
  if (m.userData.vqRim) return; m.userData.vqRim = true;
  const prev = m.onBeforeCompile.bind(m), prevKey = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, r) => { prev(sh, r); sh.uniforms.uRim = { value: col.clone().multiplyScalar(k) };
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", "uniform vec3 uRim;\nvoid main() {")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n  { float fr = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0); totalEmissiveRadiance += uRim * pow(fr, 3.0) * diffuseColor.rgb; }"); };
  m.customProgramCacheKey = () => prevKey() + "|vq-rim"; m.needsUpdate = true;
};
/** repaint a canvas map: soften its stroke noise toward the mean colour and lift saturation */
const repaint = (t: THREE.Texture, soften: number, sat: number) => {
  const img = t.image as HTMLCanvasElement; if (!img?.getContext) return;
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const g = c.getContext("2d")!;
  g.filter = `saturate(${sat})`; g.drawImage(img, 0, 0); g.filter = "none";
  const s = document.createElement("canvas"); s.width = s.height = 8; const sg = s.getContext("2d")!; sg.drawImage(img, 0, 0, 8, 8); const d = sg.getImageData(0, 0, 8, 8).data;
  let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; } const n = d.length / 4;
  g.globalAlpha = soften; g.fillStyle = `rgb(${r / n},${gg / n},${b / n})`; g.filter = `saturate(${sat})`; g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1;
  const nt = t.clone(); nt.image = c; nt.needsUpdate = true; return nt;
};
const isGreen = (t: THREE.Texture) => { const img = t.image as HTMLCanvasElement; if (!img?.getContext) return false; const s = document.createElement("canvas"); s.width = s.height = 4; const g = s.getContext("2d")!; g.drawImage(img, 0, 0, 4, 4); const d = g.getImageData(0, 0, 4, 4).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; } return gg > r * 1.15 && gg > b * 1.3; };
/** grass: painted sunlit / shaded patches (soft cloud shadows) */
const dapple = (m: THREE.MeshStandardMaterial) => { const prev = m.onBeforeCompile.bind(m), pk = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, r) => { prev(sh, r);
    sh.vertexShader = sh.vertexShader.replace("void main() {", "varying vec3 vWP;\nvoid main() {").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\n  vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", `varying vec3 vWP;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1,0)), f.x), mix(h2(i + vec2(0,1)), h2(i + vec2(1,1)), f.x), f.y); }
      void main() {`).replace("#include <map_fragment>", `#include <map_fragment>
      { vec2 q = vWP.xz * 0.045; float c = 0.6 * n2(q) + 0.3 * n2(q * 2.3 + 7.1) + 0.1 * n2(q * 5.1); float sun = smoothstep(0.42, 0.62, c);
        diffuseColor.rgb *= mix(vec3(0.80, 0.86, 0.98), vec3(1.07, 1.05, 0.93), sun); }`); };
  m.customProgramCacheKey = () => pk() + "|dapple"; m.needsUpdate = true; };

const worldVQ1 = (scene: THREE.Scene) => eachSetMat(scene, (me, m, rad) => {
  if (m.map && isGreen(m.map)) { const nt = repaint(m.map, 0.2, 1.22); if (nt) { m.map = nt; m.needsUpdate = true; } dapple(m); return; }
  const hsl = { h: 0, s: 0, l: 0 }; m.color.getHSL(hsl, THREE.SRGBColorSpace);
  if (m.userData.rock && m.flatShading) { m.flatShading = false; m.needsUpdate = true; }
  if (m.map && !isGreen(m.map) && !(m.map as THREE.CanvasTexture).isCanvasTexture) m.color.setRGB(1.05, 1.0, 0.94);   // painted wood / planks a touch warmer (signs keep their colours)
  if (hsl.s > 0.25 && rad < 40) m.color.offsetHSL(0, 0.06, 0);
  if (rad < 40) m.roughness = Math.min(m.roughness, m.userData.rock ? 0.8 : 0.65);
  if (rad < 60) addRim(m, new THREE.Color("#d6e4ff"), 0.6);
  void me;
});
const lightVQ1 = (scene: THREE.Scene, night: number) => {
  scene.traverse((o) => { const s = o as THREE.DirectionalLight; if (s.isDirectionalLight && s.castShadow) { s.intensity *= 1.1; s.color.lerp(new THREE.Color("#ffd9b0"), 0.35 * (1 - night)); s.shadow.radius = 2.4; }
    const h = o as THREE.HemisphereLight; if (h.isHemisphereLight) { h.color.lerp(new THREE.Color("#7fa8ff"), 0.45 * (1 - night)); h.groundColor.lerp(new THREE.Color("#ffcf9a"), 0.4 * (1 - night)); h.intensity *= 1.12; } });
  scene.environmentIntensity *= 1.25;
};
const gradeVQ1: Grade = { sat: 1.2, vib: 0.18, contrast: 0.26, lift: [0.025, 0.03, 0.065], gain: [1.02, 1.0, 0.98], gamma: 1.0,
  shadowTint: [-0.02, 0.0, 0.05], hiTint: [0.03, 0.015, -0.02], split: 1.0, vignette: 0.62, vigColor: [0.08, 0.06, 0.2] };

/** REAL (2026-12-27): for worlds of kit/real materials. No repainting of materials; contact AO, a little bloom on lamps and sunlit metal, depth of field behind the focus, a photographic grade */
export const realFX: FX = { toneMapping: THREE.ACESFilmicToneMapping, exposure: 0.92, ao: { radius: 0.42, distanceFalloff: 1, thickness: 0.5, scale: 1.25, blend: 0.85, charShaders: true }, bloom: { strength: 0.14, radius: 0.45, threshold: 1.35 }, dof: { aperture: 0.0011, maxblur: 0.0045, bgOnly: true },
  grade: { sat: 1.08, vib: 0.14, contrast: 0.20, lift: [0.004, 0.006, 0.014], gain: [1.02, 1.0, 0.985], gamma: 1.03, shadowTint: [-0.012, 0.0, 0.03], hiTint: [0.022, 0.010, -0.018], split: 0.7, vignette: 0.24, vigColor: [0.03, 0.04, 0.10] } };
export const QUALITY: Record<Quality, QualityPreset> = {
  real: { post: true, cssVignette: false, fx: realFX },
  cinema: { post: true, cssVignette: false, fx: nightFX, world: worldVQ1 },
  v1: { post: false, fx: {}, cssVignette: true },
  vq1: { post: true, cssVignette: false, world: worldVQ1, perFrame: lightVQ1, focus: (d) => d * 1.15,
    fx: { ao: { radius: 0.9, distanceFalloff: 1, thickness: 1, scale: 1.3, blend: 0.9, charShaders: true },
      bloom: { strength: 0.6, radius: 0.55, threshold: 1.8 },
      dof: { aperture: 0.0007, maxblur: 0.008, bgOnly: true },
      glow: { strength: 0.07, radius: 0.6, threshold: 0.92 },
      grade: gradeVQ1 } },
};
