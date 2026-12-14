// KIT · TOON LOOK v2 (2026-12-13): the illustrated 2.5D finish learned from the user's reference frames, on the SAME rig.
//   shape: a slightly irregular, asymmetric egg head (wider cranium, narrower chin), a bean torso, thin limbs, small round
//          hands, L-shaped feet, thicker ink;
//   costumes: 3D buttons, pockets with flaps, belts with buckles, lapels, ties, scarves, badges, watch chains, stitching and
//          fabric patterns painted into the cloth, role hats (cowboy, bowler, top hat, beanie, flat cap, miner, rail cap);
//   light: every material keeps reacting to the scene's real lights (sun, sky fill, HDR, lamp point lights) and adds an
//          illustrated response: a fresnel rim tinted by the sky and the back light, a soft lift of the core shadow toward the
//          ambient colour (never black), baked ambient occlusion (chin, under the collar, the hem), a ground contact shadow,
//          and high roughness (no plastic shine).
// Nothing here touches the camera, the sets, the animation or the pipeline: buildToon() calls these when style.look is "v2".
import * as THREE from "three";

// ---------------- materials: the illustrated light response ----------------
/** patch a MeshStandardMaterial: rim light (sky + back light), shadow lift toward the ambient colour. Lights stay the scene's. */
/** flat: 0..1, how much the light's falloff is compressed (sqrt toward a reference level, per channel): less round, less
 *  burnt by a strong lamp, never black; the light's colour stays */
/** flatLit: the light's colour and strength but NO direction (no N·L): a flat 2D fill, like a drawn face */
export function illustrate<T extends THREE.MeshStandardMaterial>(m: T, rim = 0.6, lift = 1, flat = 0.75, cel = 0, flatLit = false): T {
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
{
  {
    // soften the light's falloff with NO hard terminator: blend toward a level filled by the scene's own sky/ambient colour
    // (so night stays blue, fire stays warm) plus a gentle share of the direct light
    vec3 amb0 = ambientLightColor;
    #if NUM_HEMI_LIGHTS > 0
      amb0 += mix( hemisphereLights[ 0 ].groundColor, hemisphereLights[ 0 ].skyColor, 0.5 + 0.5 * normal.y );
    #endif
    vec3 dc = max( diffuseColor.rgb, vec3( 0.02 ) ) * RECIPROCAL_PI;
    vec3 I = reflectedLight.directDiffuse / dc;
    ${flatLit ? `
    // flat: every light counts as if it faced the surface half way, the same on the whole part (no gradient, no terminator)
    I = vec3( 0.0 );
    #if NUM_DIR_LIGHTS > 0
      for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) I += directionalLights[ i ].color * 0.72;
    #endif
    #if NUM_POINT_LIGHTS > 0
      for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) { vec3 lv = pointLights[ i ].position + vViewPosition; I += pointLights[ i ].color * getDistanceAttenuation( length( lv ), pointLights[ i ].distance, pointLights[ i ].decay ) * 0.72; }
    #endif` : ""}
    reflectedLight.directDiffuse = dc * mix( I, amb0 * 1.1 + I * 0.55, ${flat.toFixed(3)} );
    #if NUM_DIR_LIGHTS > 0
      // cel: one clean step where the key light turns away (or a shadow falls): lit side / shadow side, a soft 2-tone edge
      float lk = dot( I, vec3( 0.299, 0.587, 0.114 ) ) / max( dot( directionalLights[ 0 ].color, vec3( 0.299, 0.587, 0.114 ) ), 1e-3 );
      reflectedLight.directDiffuse *= mix( 1.0 - 0.42 * ${cel.toFixed(3)}, 1.0, smoothstep( 0.16, 0.3, lk ) );
    #endif
    reflectedLight.directSpecular *= 0.3;
  }
  vec3 vdir = normalize( vViewPosition );
  float ndv = clamp( dot( normal, vdir ), 0.0, 1.0 );
  float fres = pow( 1.0 - ndv, 2.6 );
  vec3 amb = ambientLightColor;
  #if NUM_HEMI_LIGHTS > 0
    amb += mix( hemisphereLights[ 0 ].groundColor, hemisphereLights[ 0 ].skyColor, 0.5 + 0.5 * normal.y ) * 0.7;
  #endif
  vec3 rimC = amb * 0.3;
  #if NUM_DIR_LIGHTS > 0
    float back = clamp( 0.3 - dot( directionalLights[ 0 ].direction, vdir ), 0.0, 1.0 );
    rimC += directionalLights[ 0 ].color * back * 0.2;
  #endif
  reflectedLight.indirectDiffuse += fres * rimC * ( 0.4 + 0.6 * diffuseColor.rgb ) * ${rim.toFixed(3)};
  reflectedLight.indirectDiffuse += diffuseColor.rgb * amb * 0.1 * ${lift.toFixed(3)};
}`);
  };
  m.customProgramCacheKey = () => `toon2-${rim}-${lift}-${flat}-${cel}-${flatLit}`;
  m.envMapIntensity = 0.2;
  return m;
}
const cache = new Map<string, THREE.Material>();
/** an illustrated cloth / skin / prop material (cached; vertex colours = baked AO when ao is true) */
/** v2 ink parts (limbs, hands): matte, with only a trace of rim, so a thin tube reads as one flat stroke, not piping */
const inkCache = new Map<string, THREE.MeshStandardMaterial>();
export const ink2 = (c: string) => { let m = inkCache.get(c); if (!m) { m = illustrate(new THREE.MeshStandardMaterial({ color: c, roughness: 1, envMapIntensity: 0.05 }), 0.12, 0.6, 0.3); inkCache.set(c, m); } return m; };
export const mat2 = (c: string, rough = 0.86, extra: Partial<THREE.MeshStandardMaterialParameters> = {}, key = "", ao = false, cel = 0) => {
  const k = c + rough + key + (ao ? "ao" : "") + cel; let m = cache.get(k);
  if (!m) { m = illustrate(new THREE.MeshStandardMaterial({ color: c, roughness: Math.max(rough, 0.8), metalness: 0, vertexColors: ao, ...extra }), 0.6, ao ? 1.6 : 1, ao ? 0.93 : 0.75, cel); if (ao) { (m as THREE.MeshStandardMaterial).roughness = 1; (m as THREE.MeshStandardMaterial).envMapIntensity = 0.06; } cache.set(k, m); }   // ao = skin: softest shading
  return m;
};
/** thicker ink for v2 (view-space inverted hull, same as v1's shell) */
export const outline2 = (() => { let m: THREE.ShaderMaterial | null = null; return (col = "#120d0f") => {
  if (m) return m; m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uInk: { value: 0.038 }, uCol: { value: new THREE.Color(col) } },
    vertexShader: "uniform float uInk; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vec3 n = normalize(normalMatrix * normal); mv.xyz += n * uInk * (1.0 + 0.004 * -mv.z); gl_Position = projectionMatrix * mv; }",
    fragmentShader: "uniform vec3 uCol;\nvoid main(){ gl_FragColor = vec4(uCol,1.0);\n#include <colorspace_fragment>\n}" }); return m; }; })();

/** v3: thick dark ink, as in the hand-drawn references (about 3 % of the head's width) */
export const outline3 = (() => { let m: THREE.ShaderMaterial | null = null; return () => {
  if (m) return m; m = (outline2() as THREE.ShaderMaterial).clone(); m.uniforms = { uInk: { value: 0.052 }, uCol: { value: new THREE.Color("#141018") } }; return m; }; })();

// ---------------- shape ----------------
const sm = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** the head's radius multiplier along a unit direction: an egg (cranium wider, chin narrower, a flatter face), slightly
 *  asymmetric per seed (one side of the skull a touch fuller, a soft bump), so no two heads are perfect spheres */
/** a repeatable 0..1 number per (seed, channel) */
export const hash01 = (seed: number, ch: number) => { const x = Math.sin(seed * 127.1 + ch * 311.7) * 43758.5453; return x - Math.floor(x); };
/** each character's own build, from its seed (any field can be set by style.build): tall = torso height, girth = body width,
 *  head = head size. Ranges keep everyone in the family look: no two the same, none a different species. */
export interface Build { tall?: number; girth?: number; head?: number }
export function bodyBuild(seed: number, o: Build = {}): Required<Build> {
  const r = (ch: number, a: number, b: number) => a + (b - a) * hash01(seed, ch);
  return { tall: o.tall ?? r(1, 0.9, 1.14), girth: o.girth ?? r(2, 0.84, 1.32), head: o.head ?? r(3, 0.9, 1.1) };
}
/** v3 (the 2026-12-14 references, docs/char_refs/): the head is a near-perfect CIRCLE from the front (a touch wider than tall),
 *  only its width varies a little per character */
export function headShape3(d: THREE.Vector3, seed: number): THREE.Vector3 {
  // a slightly FLATTENED rounded head (wider than tall), round over the crown, squaring toward a broad, clearly rounded chin;
  // a little irregular per character (one cheek fuller, the chin leaning a hair, a soft temple dent)
  const a = Math.sin(seed * 12.9898) * 0.5, b = Math.cos(seed * 78.233) * 0.5;
  // measured on docs/char_refs/ref_23_face.webp: widest at the cheeks just below the eyes (1.0), 0.9 half way down to the chin,
  // 0.8 at three quarters, a broad rounded chin about 0.55 of the width: a clear jawline
  const wide = 1.04 + 0.07 * hash01(seed, 4), crown = 0.86 + 0.06 * hash01(seed, 5), sq = 1.0 + 0.4 * hash01(seed, 6), jaw = 0.86 + 0.05 * hash01(seed, 7);
  const dn = Math.max(0, -d.y), n = 2.1 + sq * Math.pow(dn, 0.7);
  const cheek = 1 + 0.045 * Math.exp(-((d.y + 0.28) ** 2) / 0.035);   // full cheeks just below the eye line
  const A = (wide + 0.035 * a * Math.sign(d.x)) * cheek, B = d.y > 0 ? crown : jaw, C = 0.88 - 0.04 * dn;
  const k = Math.pow(Math.pow(Math.abs(d.x / A), n) + Math.pow(Math.abs(d.y / B), n) + Math.pow(Math.abs(d.z / C), n), -1 / n);
  const dent = 1 - 0.018 * Math.exp(-((d.y - 0.35) ** 2 + (Math.abs(d.x) - 0.75) ** 2) / 0.05) * (1 + b), lean = 0.03 * a * dn * dn;
  return new THREE.Vector3(d.x * k * dent + lean, d.y * k * dent, d.z * k * dent);
}
/** which head and torso the next build uses (set by buildToon per character: v2 or v3) */
export let ROUND_HEAD = false;
export const setShapeMode = (v3: boolean) => { ROUND_HEAD = v3; TORSO_ACTIVE = v3 ? TORSO3 : TORSO2; };
export const shapeOf = (d: THREE.Vector3, seed: number) => (ROUND_HEAD ? headShape3(d, seed) : headShape(d, seed));
export function headShape(d: THREE.Vector3, seed: number): THREE.Vector3 {
  // the reference frames' head: NOT an oval or an egg. A superellipse (a soft rounded square) that is round over the crown and
  // gets squarer toward the bottom: full cheeks, a short gently curved jawline and a BROAD, rounded chin. A touch wider than tall,
  // and slightly irregular per character (one cheek fuller, a small lean of the chin, a soft dent at the temple).
  const a = Math.sin(seed * 12.9898) * 0.5, b = Math.cos(seed * 78.233) * 0.5;
  // per character: how wide the face is, how tall the crown, how square and how long the chin
  const wide = 1.0 + 0.15 * hash01(seed, 4), crown = 0.94 + 0.12 * hash01(seed, 5), sq = 0.55 + 0.7 * hash01(seed, 6), jaw = 0.92 + 0.1 * hash01(seed, 7);
  const dn = Math.max(0, -d.y), n = 2.05 + sq * Math.pow(dn, 0.9);             // exponent: 2 = round crown, ~3.2 = square-ish broad chin
  const A = wide + 0.03 * a * Math.sign(d.x), B = d.y > 0 ? crown : jaw, C = 0.92 - 0.04 * dn;
  const k = Math.pow(Math.pow(Math.abs(d.x / A), n) + Math.pow(Math.abs(d.y / B), n) + Math.pow(Math.abs(d.z / C), n), -1 / n);
  const dent = 1 - 0.015 * Math.exp(-((d.y - 0.35) ** 2 + (Math.abs(d.x) - 0.75) ** 2) / 0.05) * (1 + b);   // a soft temple dent
  const lean = 0.025 * a * dn * dn;                                             // the chin leans a hair to one side
  return new THREE.Vector3(d.x * k * dent + lean, d.y * k * dent, d.z * k * dent);
}
/** AO baked in vertex colours: darker under the chin and toward the neck */
const headAO = (y: number) => 0.95 + 0.05 * sm(-0.95, 0.1, y);
const geoCache = new Map<string, THREE.BufferGeometry>();
export function headGeo2(R: number, seed: number) {
  const k = `h${R}-${seed}-${ROUND_HEAD}`; let g = geoCache.get(k); if (g) return g;
  g = new THREE.SphereGeometry(1, 48, 36); const p = g.attributes.position, col = new Float32Array(p.count * 3), d = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { d.set(p.getX(i), p.getY(i), p.getZ(i)).normalize(); const s = shapeOf(d, seed).multiplyScalar(R); p.setXYZ(i, s.x, s.y, s.z); col.fill(headAO(d.y), i * 3, i * 3 + 3); }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); geoCache.set(k, g); return g;
}
/** the face decal's cap on the same egg (UVs planar from the undeformed sphere, so the features stretch with the head) */
export function faceCap2(R: number, seed: number) {
  const k = `f${R}-${seed}-${ROUND_HEAD}`; let g = geoCache.get(k); if (g) return g;
  g = new THREE.SphereGeometry(1, 48, 36, Math.PI / 2 - 1.25, 2.5, 0.25, Math.PI - 0.5);
  const p = g.attributes.position, uv = g.attributes.uv, col = new Float32Array(p.count * 3), d = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { d.set(p.getX(i), p.getY(i), p.getZ(i)).normalize(); uv.setXY(i, 0.5 + d.x / 2, 0.5 + d.y / 2);
    const s = shapeOf(d, seed).multiplyScalar(R * 1.006); p.setXYZ(i, s.x, s.y, s.z); col.fill(headAO(d.y), i * 3, i * 3 + 3); }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); uv.needsUpdate = true; g.computeVertexNormals(); geoCache.set(k, g); return g;
}
/** the bean torso: rounded, a little fuller at the belly, tapering to rounded shoulders (profile: [radius, height] in torso units) */
/** a rounded trapezoid: widest at the hips, narrowing to small rounded shoulders, so the head's chin shows above it */
export const TORSO2: [number, number][] = [[0.001, -0.05], [0.14, -0.045], [0.24, -0.015], [0.31, 0.04], [0.345, 0.13], [0.355, 0.26], [0.345, 0.43], [0.32, 0.6], [0.285, 0.74], [0.235, 0.855], [0.165, 0.94], [0.08, 0.99], [0.001, 1.01]];
/** v3: a broad bean, as tall as the head and nearly as wide: full round shoulders (no neck), widest at the belly, a flat round hem */
export const TORSO3: [number, number][] = [[0.001, -0.03], [0.2, -0.028], [0.3, 0.0], [0.335, 0.06], [0.345, 0.2], [0.335, 0.42], [0.315, 0.62], [0.3, 0.8], [0.285, 0.9], [0.25, 0.96], [0.16, 0.995], [0.001, 1.01]];
let TORSO_ACTIVE: [number, number][] = TORSO2;
export const torsoR2 = (h: number) => { const P = TORSO_ACTIVE; for (let i = 1; i < P.length; i++) { const [r1, h1] = P[i], [r0, h0] = P[i - 1]; if (h <= h1) return r0 + ((r1 - r0) * (h - h0)) / (h1 - h0 || 1); } return 0.001; };
/** torso profile heights are in torso units (0..1.01) */
export function torsoGeo2(w: number, torsoH: number) {
  const k = `t${w}-${torsoH}-${ROUND_HEAD}`; let g = geoCache.get(k); if (g) return g;
  g = new THREE.LatheGeometry(TORSO_ACTIVE.map(([r, h]) => new THREE.Vector2(r * w, h * torsoH)), 48, Math.PI, Math.PI * 2); g.scale(1, 1, 0.82); g.computeVertexNormals();
  const p = g.attributes.position, uv = g.attributes.uv, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const v = Math.min(1, Math.max(0, p.getY(i) / (1.01 * torsoH))); uv.setY(i, v);
    // a bean: the belly a little fuller in front, the whole body bowed gently forward in the middle
    const z = p.getZ(i), bow = Math.sin(Math.PI * Math.min(1, Math.max(0, v))); p.setZ(i, z * (z > 0 ? 1 + 0.1 * bow * (1 - v) : 1) + 0.025 * torsoH * bow);
    col.fill((0.86 + 0.14 * sm(0.0, 0.35, v)) * (1 - 0.08 * sm(0.88, 1.0, v)), i * 3, i * 3 + 3); }   // soft AO: the hem and under the collar
  g.computeVertexNormals();
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); uv.needsUpdate = true; geoCache.set(k, g); return g;
}

// ---------------- contact shadow ----------------
let blobTex: THREE.Texture | null = null;
export function contactShadow(): THREE.Mesh {
  if (!blobTex) { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!, gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, "rgba(0,0,0,0.55)"); gr.addColorStop(0.55, "rgba(0,0,0,0.28)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); blobTex = new THREE.CanvasTexture(c); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 1; m.userData.contact = true; (m.material as THREE.Material).userData.own = true; m.userData.geo = true; return m;
}

// ---------------- cloth: patterns and stitching painted into the outfit texture ----------------
export type Pattern = "plaid" | "stripes" | "pinstripe" | "check" | null;
/** a colour as the canvas stores it (sRGB 0-255): THREE.Color keeps linear values, getHex() converts back */
const hex = (c: string) => { const h = new THREE.Color(c).getHex(); return [(h >> 16) & 255, (h >> 8) & 255, h & 255]; };
/** after an outfit is painted: the base cloth (pixels near `base`) gets the pattern; every seam between two colours gets a
 *  dashed stitch line 5 px inside it (a lighter thread on dark cloth, a darker one on light cloth) */
export function finishCloth(g: CanvasRenderingContext2D, base: string, pattern: Pattern, patternColor: string | undefined, stitch: boolean) {
  const W = g.canvas.width, H = g.canvas.height, img = g.getImageData(0, 0, W, H), d = img.data, src = new Uint8ClampedArray(d), Z = Math.round(W / 1024);   // Z: pixel scale
  const [br, bg, bb] = hex(base), [pr, pg, pb] = hex(patternColor ?? new THREE.Color(base).multiplyScalar(0.6).getStyle());
  const near = (i: number) => Math.abs(src[i] - br) + Math.abs(src[i + 1] - bg) + Math.abs(src[i + 2] - bb) < 46;
  const diff = (i: number, j: number) => Math.abs(src[i] - src[j]) + Math.abs(src[i + 1] - src[j + 1]) + Math.abs(src[i + 2] - src[j + 2]) > 70;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    if (pattern && near(i)) {
      let a = 0;
      const X = x / Z, Y = y / Z;
      if (pattern === "plaid") a = ((X % 64) < 14 ? 0.42 : 0) + ((Y % 48) < 10 ? 0.42 : 0) + (Math.abs((X % 64) - 30) < 0.8 || Math.abs((Y % 48) - 24) < 0.8 ? 0.5 : 0);
      else if (pattern === "stripes") a = (X % 36) < 14 ? 0.55 : 0;
      else if (pattern === "pinstripe") a = (X % 22) < 1.4 ? 0.5 : 0;
      else if (pattern === "check") a = (((X >> 4) + (Y >> 4)) & 1) ? 0.35 : 0;
      a = Math.min(0.8, a);
      d[i] = d[i] * (1 - a) + pr * a; d[i + 1] = d[i + 1] * (1 - a) + pg * a; d[i + 2] = d[i + 2] * (1 - a) + pb * a;
    }
    if (stitch && x > 6 * Z && y > 6 * Z && x < W - 7 * Z && y < H - 7 * Z) {
      // a seam 5 (x Z) px away in x or y, and this pixel the same colour as its neighbour on our side; dashes 10 long, 1.5 wide
      const o = 5 * Z * 4, n = 4, s2 = Z === 1 ? 0 : 1;
      const sx = (diff(i, i + o) && !diff(i, i - n) && !diff(i, i + o - 4 - s2 * 4)) || (diff(i, i - o) && !diff(i, i + n) && !diff(i, i - o + 4 + s2 * 4));
      const sy = (diff(i, i + o * W) && !diff(i, i - n * W) && !diff(i, i + (o - 4 - s2 * 4) * W)) || (diff(i, i - o * W) && !diff(i, i + n * W) && !diff(i, i - (o - 4 - s2 * 4) * W));
      if ((sx && (y % (10 * Z)) < 5 * Z) || (sy && (x % (10 * Z)) < 5 * Z)) { const lum = src[i] * 0.3 + src[i + 1] * 0.59 + src[i + 2] * 0.11, k = lum < 110 ? 1.55 : 0.7;
        d[i] = Math.min(255, src[i] * k + (k > 1 ? 18 : 0)); d[i + 1] = Math.min(255, src[i + 1] * k + (k > 1 ? 18 : 0)); d[i + 2] = Math.min(255, src[i + 2] * k + (k > 1 ? 18 : 0)); }
    }
  }
  g.putImageData(img, 0, 0);
}

// ---------------- costume parts (3D, parented to the torso frame so they move with the body) ----------------
export interface Costume {
  buttons?: string | null; buttonRows?: 1 | 2; nButtons?: number; buttonFrom?: number; buttonTo?: number;
  belt?: string | null; buckle?: string; pockets?: string | null; pocketH?: number; chestPocket?: string | null;
  lapels?: string | null; tie?: string | null; scarf?: string | null; badge?: string | null; chain?: string | null; flower?: string | null;
  suspenders?: string | null; pattern?: Pattern; patternColor?: string; stitch?: boolean;
  /** a shirt collar: two flat pointed flaps at the neck */ collar?: string | null;
  /** a coloured band round the body at bandH (torso units) */ band?: string | null; bandH?: number;
}
type Add = (geo: THREE.BufferGeometry, m: THREE.Material, parent?: THREE.Object3D, ink?: boolean) => THREE.Mesh;
const SPH = new THREE.SphereGeometry(1, 16, 12), BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 16), TOR = new THREE.TorusGeometry(1, 0.2, 8, 32);
/** a point on the torso surface at height h (torso units), around-angle a (0 = front, + toward the character's left), lifted off by `off` */
export function onTorso(h: number, a: number, w: number, torsoH: number, off = 0.012) {
  // the same bean as torsoGeo2: belly fuller in front, the body bowed forward in the middle
  const v = Math.min(1, Math.max(0, h / 1.01)), bow = Math.sin(Math.PI * v), r = torsoR2(h) * w, x = Math.sin(a) * r;
  let z = Math.cos(a) * r * 0.82; z = z * (z > 0 ? 1 + 0.1 * bow * (1 - v) : 1) + 0.025 * torsoH * bow;
  const n = new THREE.Vector3(Math.sin(a) * 0.82, 0, Math.cos(a)).normalize();
  return { p: new THREE.Vector3(x, h * torsoH, z).addScaledVector(n, off), rotY: Math.atan2(n.x, n.z) };
}
export function addCostume(frame: THREE.Object3D, c: Costume, w: number, torsoH: number, add: Add, M: (col: string, rough?: number) => THREE.Material) {
  const metal = (col: string) => M(col, 0.42);
  // buttons: one row (0) or a double-breasted pair of rows
  if (c.buttons) { const n = c.nButtons ?? 4, h0 = c.buttonFrom ?? 0.34, h1 = c.buttonTo ?? 0.78;
    const angs = c.buttonRows === 2 ? [-0.2, 0.2] : [c.lapels ? 0.0 : 0.0];
    for (const a of angs) for (let i = 0; i < n; i++) { const h = h0 + ((h1 - h0) * i) / Math.max(1, n - 1), s = onTorso(h, a, w, torsoH, 0.006);
      const b = add(SPH, M(c.buttons, 0.9), frame); b.position.copy(s.p); b.rotation.y = s.rotY; b.scale.set(0.022, 0.022, 0.012); } }
  // belt: a band round the waist with a buckle at the front
  if (c.belt) { const h = 0.2, r = torsoR2(h) * w; const band = add(CYL, M(c.belt, 0.7), frame, true); band.position.set(0, h * torsoH, 0.025 * torsoH * Math.sin(Math.PI * h / 1.01)); band.scale.set(r + 0.014, 0.07, (r + 0.014) * 0.82 * 1.05);   // follows the bean's forward bow
    const s = onTorso(h, 0, w, torsoH, 0.02); const bk = add(BOX, metal(c.buckle ?? "#d8b24a"), frame, true); bk.position.copy(s.p); bk.scale.set(0.1, 0.08, 0.02);
    const hole = add(BOX, M(c.belt, 0.7), frame); hole.position.copy(s.p).add(new THREE.Vector3(0, 0, 0.008)); hole.scale.set(0.055, 0.04, 0.01); }
  // pockets with flaps, low on both sides (+ an optional chest pocket on the character's left)
  const pocket = (h: number, a: number, col: string, sx = 0.14, sy = 0.12) => { const s = onTorso(h, a, w, torsoH, 0.008);
    const pk = add(BOX, M(col, 0.85), frame, true); pk.position.copy(s.p); pk.rotation.y = s.rotY; pk.scale.set(sx, sy, 0.014);
    const fl = add(BOX, M(new THREE.Color(col).multiplyScalar(0.82).getStyle(), 0.85), frame, true); fl.position.copy(s.p).add(new THREE.Vector3(0, sy / 2 - 0.012, 0)); fl.rotation.y = s.rotY; fl.scale.set(sx * 1.05, 0.04, 0.02); };
  if (c.pockets) for (const a of [-0.55, 0.55]) pocket(c.pocketH ?? 0.36, a, c.pockets);
  if (c.chestPocket) pocket(0.66, 0.5, c.chestPocket, 0.11, 0.09);
  // lapels: two flattened wedges folding open from the collar
  if (c.lapels) for (const sd of [-1, 1]) { const s = onTorso(0.8, sd * 0.2, w, torsoH, 0.008); const l = add(SPH, M(c.lapels, 0.85), frame, true);
    l.position.copy(s.p); l.rotation.set(0, s.rotY, sd * 0.42); l.scale.set(0.05, 0.17, 0.014); }
  if (c.tie) { const s = onTorso(0.7, 0, w, torsoH, 0.016); const t = add(SPH, M(c.tie, 0.75), frame, true); t.position.copy(s.p); t.scale.set(0.04, 0.15, 0.012);
    const k = add(SPH, M(c.tie, 0.75), frame, true); k.position.copy(onTorso(0.86, 0, w, torsoH, 0.02).p); k.scale.set(0.035, 0.03, 0.02); }
  // a neckerchief: a soft triangle tied at the throat, its point down the chest, and a knot
  if (c.scarf) { const s = onTorso(0.84, 0, w, torsoH, 0.02), tri = new THREE.Shape(); tri.moveTo(-0.15 * w, 0.05); tri.quadraticCurveTo(0, 0.08, 0.15 * w, 0.05); tri.quadraticCurveTo(0.05, -0.06, 0, -0.15); tri.quadraticCurveTo(-0.05, -0.06, -0.15 * w, 0.05);
    const tg = new THREE.ExtrudeGeometry(tri, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 }); const sc = add(tg, M(c.scarf, 0.9), frame, true); sc.position.copy(s.p); sc.rotation.set(-0.25, s.rotY, 0); sc.userData.geo = true;
    const kn = add(SPH, M(new THREE.Color(c.scarf).multiplyScalar(0.85).getStyle(), 0.9), frame, true); kn.position.copy(onTorso(0.9, 0.12, w, torsoH, 0.03).p); kn.scale.set(0.045, 0.035, 0.03); }
  if (c.suspenders) for (const sd of [-1, 1]) { const st = add(BOX, M(c.suspenders, 0.8), frame, true); const a = onTorso(0.55, sd * 0.42, w, torsoH, 0.006);
    st.position.copy(a.p); st.rotation.y = a.rotY; st.scale.set(0.045, 0.62 * torsoH, 0.01);
    const cl = add(BOX, metal("#c9c4b6"), frame); cl.position.copy(onTorso(0.27, sd * 0.42, w, torsoH, 0.014).p); cl.rotation.y = a.rotY; cl.scale.set(0.055, 0.04, 0.012); }
  // a star badge on the chest (character's left)
  if (c.badge) { const s = onTorso(0.64, 0.42, w, torsoH, 0.014), shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.032 : 0.072, a = (i / 10) * Math.PI * 2 + Math.PI / 2; i ? shape.lineTo(Math.cos(a) * r, Math.sin(a) * r) : shape.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const bg = new THREE.ExtrudeGeometry(shape, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 1 }); const b = add(bg, metal(c.badge), frame, true);
    b.position.copy(s.p); b.rotation.y = s.rotY; b.userData.geo = true; }
  // a watch chain draped from a button to a pocket
  if (c.chain) { const pts: THREE.Vector3[] = []; for (let i = 0; i <= 12; i++) { const t = i / 12, a = -0.05 + 0.5 * t, h = 0.5 - 0.09 * Math.sin(t * Math.PI); pts.push(onTorso(h, a, w, torsoH, 0.014).p); }
    const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.008, 6); const ch = add(tg, metal(c.chain), frame); ch.userData.geo = true; }
  // a shirt collar: two flat flaps, points down and out, lying on the top of the chest
  if (c.collar) for (const sd of [-1, 1]) { const s = onTorso(0.9, sd * 0.16, w, torsoH, 0.012), sh = new THREE.Shape();
    sh.moveTo(-sd * 0.012, 0.035); sh.quadraticCurveTo(sd * 0.06, 0.05, sd * 0.115, 0.03); sh.lineTo(sd * 0.05, -0.085); sh.quadraticCurveTo(sd * 0.01, -0.03, -sd * 0.012, 0.035);
    const cg = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 2 }); const cm = add(cg, M(c.collar, 0.95), frame, true);
    cm.position.copy(s.p); cm.rotation.set(-0.55, s.rotY, 0, "YXZ"); cm.userData.geo = true; }
  if (c.band) { const h = c.bandH ?? 0.42, r = torsoR2(h) * w; const bd = add(CYL, M(c.band, 0.95), frame, true);
    bd.position.set(0, h * torsoH, 0.025 * torsoH * Math.sin(Math.PI * h / 1.01)); bd.scale.set(r + 0.008, 0.075, (r + 0.008) * 0.82 * 1.06); }
  if (c.flower) { const s = onTorso(0.76, 0.45, w, torsoH, 0.03); const f = add(SPH, M(c.flower, 0.8), frame, true); f.position.copy(s.p); f.scale.setScalar(0.045);
    const lf = add(SPH, M("#3f7a3a", 0.8), frame); lf.position.copy(s.p).add(new THREE.Vector3(0.03, -0.04, 0)); lf.scale.set(0.03, 0.015, 0.012); }
}

// ---------------- role hats (head-local units: the head is a sphere of radius 0.5 centred at the origin) ----------------
export type ToonHat = "cowboy" | "bowler" | "top" | "beanie" | "flatcap" | "miner" | "railcap";
let stripeTex: THREE.Texture | null = null;
const stripes = () => { if (stripeTex) return stripeTex; const c = document.createElement("canvas"); c.width = 256; c.height = 16; const g = c.getContext("2d")!;
  g.fillStyle = "#2c4f8c"; g.fillRect(0, 0, 256, 16); g.fillStyle = "#eef0f4"; for (let i = 0; i < 256; i += 16) g.fillRect(i, 0, 6, 16);
  stripeTex = new THREE.CanvasTexture(c); stripeTex.wrapS = THREE.RepeatWrapping; stripeTex.repeat.set(3, 1); stripeTex.colorSpace = THREE.SRGBColorSpace; return stripeTex; };
/** a lathe that faces OUT whichever way the profile was written (three.js wants it bottom → top) */
const lathe = (pts: [number, number][], seg = 40) => { const q = pts[0][1] > pts[pts.length - 1][1] ? pts.slice().reverse() : pts; const g = new THREE.LatheGeometry(q.map(([r, y]) => new THREE.Vector2(r, y)), seg); g.computeVertexNormals(); return g; };
/** a brim: a flat ring curled up at the sides (curl) and dipped at the front (dip) */
const brim = (r0: number, r1: number, curl: number, dip: number) => { const g = new THREE.RingGeometry(r0, r1, 48, 2); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = Math.max(0, (Math.hypot(x, z) - r0) / (r1 - r0));
    p.setY(i, curl * k * k * (x / r1) * (x / r1) - dip * k * Math.max(0, z / r1)); }
  g.computeVertexNormals(); return g; };
export function buildHat(top: THREE.Object3D, hat: ToonHat, color: string | undefined, add: Add, M0: (col: string, rough?: number, extra?: Partial<THREE.MeshStandardMaterialParameters>, key?: string) => THREE.Material) {
  const h = new THREE.Group(); top.add(h); const ds = { side: THREE.DoubleSide };
  const M = (col: string, rough = 0.9, extra?: Partial<THREE.MeshStandardMaterialParameters>, key?: string) => M0(col, Math.max(0.85, rough), extra, key);   // felt and straw: matte
  const put = (g: THREE.BufferGeometry, m: THREE.Material, ink = true) => { const me = add(g, m, h, ink); me.userData.geo = true; return me; };
  if (hat === "cowboy") { const c = color ?? "#cdb07a", m = M(c, 0.9, ds, "ds"); h.position.set(0, 0.2, -0.02); h.rotation.x = -0.1;
    put(lathe([[0.001, 0.42], [0.12, 0.39], [0.24, 0.44], [0.33, 0.4], [0.37, 0.2], [0.39, 0.02], [0.39, 0]]), m);
    put(brim(0.38, 0.92, 0.32, 0.06), m); const bd = put(lathe([[0.395, 0.0], [0.4, 0.1], [0.385, 0.11]]), M("#5a3a22", 0.8)); void bd; }
  else if (hat === "bowler") { const c = color ?? "#121216", m = M(c, 0.7, ds, "ds"); h.position.set(0, 0.24, -0.02); h.rotation.x = -0.08;
    put(lathe([[0.001, 0.36], [0.2, 0.34], [0.33, 0.24], [0.38, 0.08], [0.39, 0]]), m); put(brim(0.38, 0.56, 0.16, 0.0), m);
    put(lathe([[0.392, 0.0], [0.395, 0.07], [0.385, 0.075]]), M("#6b1c22", 0.7)); }
  else if (hat === "top") { const c = color ?? "#202026", m = M(c, 0.7, ds, "ds"); h.position.set(0, 0.24, -0.03); h.rotation.x = -0.06;
    put(lathe([[0.001, 0.72], [0.34, 0.72], [0.355, 0.7], [0.33, 0.2], [0.36, 0], [0.36, -0.001]]), m); put(brim(0.35, 0.6, 0.14, 0.0), m);
    put(lathe([[0.345, 0.04], [0.35, 0.16], [0.335, 0.165]]), M("#8a2a2a", 0.75)); }
  else if (hat === "beanie") { const c = color ?? "#d9a531", m = M(c, 0.95); h.position.set(0, 0.04, -0.03); h.rotation.x = -0.22;
    put(lathe([[0.001, 0.56], [0.2, 0.54], [0.38, 0.45], [0.53, 0.2], [0.56, 0.0]]), m);
    const cuff = put(lathe([[0.56, -0.02], [0.585, 0.0], [0.585, 0.15], [0.56, 0.17]]), M(new THREE.Color(c).multiplyScalar(0.85).getStyle(), 0.95)); void cuff;
    for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, rib = add(BOX, M(new THREE.Color(c).multiplyScalar(0.72).getStyle(), 0.95), h); rib.position.set(Math.sin(a) * 0.587, 0.075, Math.cos(a) * 0.587); rib.rotation.y = a; rib.scale.set(0.012, 0.14, 0.006); } }
  else if (hat === "flatcap") { const c = color ?? "#6b6658", m = M(c, 0.95, ds, "ds"); h.position.set(0, 0.22, 0.02); h.rotation.x = 0.16;
    const crown = put(lathe([[0.001, 0.2], [0.3, 0.18], [0.5, 0.08], [0.54, 0.0]]), m); crown.scale.set(1, 1, 1.08);
    const vz = new THREE.CircleGeometry(0.32, 24, -Math.PI * 0.05, Math.PI * 1.1); vz.rotateX(-Math.PI / 2); const v = put(vz, m); v.position.set(0, -0.005, 0.38); v.scale.set(1.2, 1, 0.7); }
  else if (hat === "miner") { const c = color ?? "#9b7a4a", m = M(c, 0.8, ds, "ds"); h.position.set(0, 0.16, -0.02); h.rotation.x = -0.1;
    put(lathe([[0.001, 0.54], [0.25, 0.51], [0.43, 0.36], [0.5, 0.12], [0.52, 0]]), m); put(brim(0.5, 0.62, 0.04, -0.02), m);
    const lamp = add(CYL, M("#c9a64a", 0.45), h, true); lamp.rotation.x = Math.PI / 2; lamp.position.set(0, 0.24, 0.47); lamp.scale.set(0.1, 0.09, 0.1);
    const lens = add(CYL, M("#fff2c4", 0.3, { emissive: new THREE.Color("#ffe8a0"), emissiveIntensity: 1.4 }, "lamp"), h); lens.rotation.x = Math.PI / 2; lens.position.set(0, 0.24, 0.52); lens.scale.set(0.075, 0.02, 0.075); }
  else if (hat === "railcap") { const m = new THREE.MeshStandardMaterial({ map: stripes(), roughness: 0.92 }); illustrate(m); m.userData.own = true; h.position.set(0, 0.2, -0.02); h.rotation.x = -0.05;
    put(lathe([[0.001, 0.3], [0.32, 0.29], [0.5, 0.2], [0.52, 0.06], [0.49, 0]]), m);
    const vz = new THREE.CircleGeometry(0.3, 24, -Math.PI * 0.05, Math.PI * 1.1); vz.rotateX(-Math.PI / 2); const v = put(vz, M("#1f3260", 0.8, ds, "ds")); v.position.set(0, 0.0, 0.36); v.scale.set(1.15, 1, 0.65); v.rotation.x = 0.12; }
}

// ---------------- v2 hair: a flat matte cap that follows the egg head, with a soft zigzag hairline ----------------
export type Hair2 = "short" | "bob" | "bun" | "ponytail" | "curly" | "spiky" | "none";
/** the cap reaches `reach` rad from the crown (tilted back: the hairline sits high on the forehead, low at the nape); the edge
 *  zigzags `zig` rad with `teeth` points round the head (stronger at the front) */
export function hairCapGeo(R: number, seed: number, front: number, back: number, sweep: number, puff: number, spikes = 0) {
  const k = `hair${ROUND_HEAD}${R}-${seed}-${front}-${back}-${sweep}-${puff}-${spikes}`; let g = geoCache.get(k); if (g) return g;
  // a unit cap (theta 0..1); each column is stretched to the hairline at its heading: one smooth curve, high on the forehead,
  // dipping on one side (a side-swept fringe), easing down past the temples to the nape. The crown is a little fuller than the
  // skull so the silhouette reads as hair, not a helmet.
  g = new THREE.SphereGeometry(1, 128, 32, 0, Math.PI * 2, 0, 1); const p = g.attributes.position, d = new THREE.Vector3();
  const side = Math.sin(seed * 3.7) >= 0 ? 1 : -1;
  for (let i = 0; i < p.count; i++) {
    d.set(p.getX(i), p.getY(i), p.getZ(i)).normalize(); const t = Math.acos(Math.max(-1, Math.min(1, d.y))), ph = Math.atan2(d.x, d.z);
    const fw = Math.pow(Math.max(0, Math.cos(ph)), 1.6), dip = sweep * Math.max(0, Math.sin(ph * side + 0.5)) * Math.max(0, Math.cos(ph * 0.8));
    const reach = (front + dip) * fw + back * (1 - fw), th = t * reach;
    d.set(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph));
    let lift = 1.025 + puff * Math.pow(1 - t, 1.5) * (0.6 + 0.4 * (1 - fw)) - 0.012 * Math.pow(t, 4);   // fuller crown, thin at the hairline
    if (spikes) { const q = (t * 3.2 + 0.5 * Math.sin(ph * 5 + seed)) % 1, tri = 1 - Math.abs(q * 2 - 1); lift += spikes * Math.pow(tri, 2.2) * Math.min(1, t * 2.2) * (1 - 0.6 * t); }   // short pointed tufts
    const s = shapeOf(d, seed).multiplyScalar(R * lift); p.setXYZ(i, s.x, s.y, s.z);
  }
  g.computeVertexNormals(); geoCache.set(k, g); return g;
}
export function buildHair2(head: THREE.Object3D, style: Hair2, color: string, R: number, seed: number, add: Add, M: (c: string, rough?: number) => THREE.Material, flat = false) {
  if (style === "none") return;
  const m = M(color, 1);
  // [forehead, sides/back] hairline angles from the crown (rad), scallop depth
  const [front, back, sweep, puff] = style === "bob" ? [0.86, 1.85, 0.1, 0.06] : style === "curly" ? [0.82, 1.35, 0.0, 0.05] : style === "spiky" ? [0.8, 1.3, 0.0, 0.05] : [0.84, 1.32, 0.2, 0.06];
  const cap = add(hairCapGeo(R, seed, front, back, sweep, puff), m, head, true);
  if (style === "spiky") {   // short pointed tufts standing out round the crown: flat-shaded cones, each inked
    const cone = new THREE.ConeGeometry(1, 1, 10); cone.translate(0, 0.5, 0);
    const tuft = (th: number, ph: number, len: number, wid: number) => { const d = new THREE.Vector3(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph));
      const c = add(cone, m, head, true); c.position.copy(shapeOf(d, seed).multiplyScalar(R * 0.95)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().add(new THREE.Vector3(0, 0.35, 0)).normalize());
      c.scale.set(R * wid, R * len, R * wid * 0.8); c.userData.geo = false; };
    if (flat) { const blade = new THREE.ConeGeometry(1, 1, 4); blade.translate(0, 0.5, 0); blade.scale(1, 1, 0.45);   // v3: a few big flat blades in a crown
      for (let i = 0; i < 7; i++) { const ph = -1.5 + (i / 6) * 3.0, th = 0.5 + 0.1 * Math.abs(i - 3) / 3, d = new THREE.Vector3(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph));
        const c = add(blade, m, head, true); c.position.copy(shapeOf(d, seed).multiplyScalar(R * 0.96)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().add(new THREE.Vector3(0, 0.9, 0)).normalize());
        c.rotateY(ph); c.scale.set(R * 0.2, R * (0.36 + 0.05 * Math.sin(i * 2.1 + seed)), R * 0.2); } }
    else { for (let i = 0; i < 9; i++) tuft(0.62 + 0.12 * (i % 2), -1.75 + (i / 8) * 3.5, 0.3 + 0.06 * Math.sin(i * 2.3 + seed), 0.2);   // a ring round the head
    for (let i = 0; i < 5; i++) tuft(0.25, (i / 5) * Math.PI * 2 + seed, 0.28, 0.2); } }
  if (style === "curly") {   // ringlets: small round curls round the hairline and over the crown, each with its own ink ring
    const ring = (th: number, n: number, rr: number) => { for (let i = 0; i < n; i++) { const ph = (i / n) * Math.PI * 2 + th * 3, fw = Math.pow(Math.max(0, Math.cos(ph)), 1.6), tt = th * (front * fw + back * (1 - fw)) / back;
      const d = new THREE.Vector3(Math.sin(tt) * Math.sin(ph), Math.cos(tt), Math.sin(tt) * Math.cos(ph)), c = add(SPH, m, head, true); c.position.copy(shapeOf(d, seed).multiplyScalar(R * 1.07)); c.scale.setScalar(R * rr); } };
    if (flat) { ring(back, 14, 0.16); ring(back * 0.55, 9, 0.16); } else { ring(back, 22, 0.13); ring(back * 0.7, 18, 0.13); ring(back * 0.4, 12, 0.12); } } cap.userData.geo = false;
  if (style === "bun" || style === "ponytail") { const b = add(SPH, m, head, true); const at = shapeOf(new THREE.Vector3(0, style === "bun" ? 0.55 : 0.1, -1).normalize(), seed).multiplyScalar(R * 1.08);
    b.position.copy(at); b.scale.setScalar(R * (style === "bun" ? 0.3 : 0.24));
    if (style === "ponytail") { const tl = add(SPH, m, head, true); tl.position.copy(at).add(new THREE.Vector3(0, -R * 0.4, -R * 0.08)); tl.scale.set(R * 0.17, R * 0.42, R * 0.17); } }
}
/** a limb as ONE smooth stroke through its joints (no ball joints): a tube along a centripetal curve, rounded ends */
export function stroke(pts: THREE.Vector3[], r: number, m: THREE.Material, add: Add, parent: THREE.Object3D, ends = true) {
  const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal"), tg = new THREE.TubeGeometry(curve, Math.max(12, pts.length * 10), r, 14, false);
  const me = add(tg, m, parent, true); me.userData.geo = true;
  if (ends) for (const q of [pts[0], pts[pts.length - 1]]) { const e = add(SPH, m, parent); e.position.copy(q); e.scale.setScalar(r); }
  return me;
}
