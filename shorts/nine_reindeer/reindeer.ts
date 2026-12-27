// Copied on 2026-12-26 from shorts/killer_reindeer/reindeer.ts and given variants: HERD holds the nine, buildDeer(shells, look) builds one.
// The threat: Santa's reindeer. One sculpted skin on a skeleton, shell fur, ice-blue winter eyes, a torn sleigh harness.
// Original design (no red nose). Female, so the antlers are the plot. Forward is +z, metres, shoulder about 1.25 before `scale`.
import * as THREE from "three";
import { sculpt, branch, field, weightsAt, type Cone, type V } from "../../kit/real/sdf";

const BONES: [string, string | null, V][] = [
  ["pelvis", null, [0, 1.06, -0.46]], ["spine", "pelvis", [0, 1.08, -0.08]], ["chest", "spine", [0, 1.06, 0.3]],
  ["neck1", "chest", [0, 1.12, 0.52]], ["neck2", "neck1", [0, 1.3, 0.74]], ["head", "neck2", [0, 1.47, 0.92]],
  ["jaw", "head", [0, 1.4, 0.98]], ["tail", "pelvis", [0, 1.16, -0.76]], ["earL", "head", [-0.085, 1.55, 0.9]], ["earR", "head", [0.085, 1.55, 0.9]],
];
const LEG = (s: number): [string, string, V][] => {
  const n = s < 0 ? "L" : "R";
  return [["fUp" + n, "chest", [s * 0.13, 1.0, 0.42]], ["fLo" + n, "fUp" + n, [s * 0.16, 0.76, 0.3]], ["fCan" + n, "fLo" + n, [s * 0.155, 0.45, 0.34]], ["fHoof" + n, "fCan" + n, [s * 0.155, 0.13, 0.33]],
    ["hUp" + n, "pelvis", [s * 0.12, 1.02, -0.5]], ["hLo" + n, "hUp" + n, [s * 0.17, 0.75, -0.36]], ["hCan" + n, "hLo" + n, [s * 0.155, 0.5, -0.66]], ["hHoof" + n, "hCan" + n, [s * 0.155, 0.13, -0.6]]];
};
const ALL = [...BONES, ...LEG(-1), ...LEG(1)] as [string, string | null, V][];
const ID: Record<string, number> = Object.fromEntries(ALL.map((b, i) => [b[0], i]));
// tags: 0 coat · 1 ruff · 2 head · 3 muzzle · 4 leg · 5 hoof · 6 rump · 7 nose
const body = (): Cone[] => {
  const c = (a: V, b: V, r1: number, r2: number, bone: string, k = 0.1, tag = 0): Cone => ({ a, b, r1, r2, bone: ID[bone], k, tag });
  const out: Cone[] = [
    c([0, 1.04, -0.5], [0, 1.0, -0.1], 0.235, 0.265, "pelvis"), c([0, 1.0, -0.12], [0, 1.0, 0.26], 0.27, 0.275, "spine"), c([0, 0.99, 0.24], [0, 1.04, 0.42], 0.27, 0.215, "chest"),
    c([0, 1.22, 0.2], [0, 1.2, 0.4], 0.11, 0.12, "chest"), c([0, 1.15, -0.6], [0, 1.1, -0.7], 0.12, 0.08, "pelvis", 0.12, 6),
    c([0, 1.1, 0.46], [0, 1.27, 0.7], 0.19, 0.14, "neck1", 0.12, 1), c([0, 1.27, 0.7], [0, 1.44, 0.88], 0.14, 0.1, "neck2", 0.08, 1),
    c([0, 0.93, 0.56], [0, 1.14, 0.76], 0.13, 0.11, "neck1", 0.12, 1),
    c([0, 1.485, 0.93], [0, 1.47, 1.04], 0.108, 0.092, "head", 0.05, 2), c([0, 1.46, 1.05], [0, 1.365, 1.3], 0.078, 0.058, "head", 0.06, 2),
    c([-0.028, 1.35, 1.315], [0.028, 1.35, 1.315], 0.057, 0.057, "head", 0.04, 3), c([0, 1.372, 1.345], [0, 1.352, 1.362], 0.034, 0.03, "head", 0.012, 7),
  ];
  for (const s of [-1, 1]) {
    const n = s < 0 ? "L" : "R", x = (v: V): V => [s * v[0], v[1], v[2]];
    out.push(
      c(x([0.05, 1.5, 1.0]), x([0.072, 1.515, 1.035]), 0.05, 0.036, "head", 0.03, 2), c(x([0.055, 1.41, 0.98]), x([0.035, 1.4, 1.1]), 0.055, 0.045, "head", 0.05, 2),
      c(x([0.12, 1.06, 0.36]), x([0.15, 0.78, 0.31]), 0.135, 0.088, "fUp" + n, 0.09), c(x([0.155, 0.76, 0.3]), x([0.155, 0.47, 0.34]), 0.074, 0.043, "fLo" + n, 0.05, 4),
      c(x([0.155, 0.45, 0.345]), x([0.155, 0.16, 0.33]), 0.043, 0.032, "fCan" + n, 0.02, 4), c(x([0.155, 0.15, 0.33]), x([0.155, 0.08, 0.37]), 0.039, 0.037, "fHoof" + n, 0.02, 4),
      c(x([0.11, 1.03, -0.5]), x([0.155, 0.77, -0.38]), 0.175, 0.105, "hUp" + n, 0.09), c(x([0.16, 0.75, -0.4]), x([0.155, 0.52, -0.64]), 0.09, 0.043, "hLo" + n, 0.05, 4),
      c(x([0.155, 0.5, -0.655]), x([0.155, 0.16, -0.605]), 0.046, 0.033, "hCan" + n, 0.02, 4), c(x([0.155, 0.15, -0.6]), x([0.155, 0.08, -0.56]), 0.04, 0.038, "hHoof" + n, 0.02, 4));
    for (const [b, z] of [["fHoof", 0.385], ["hHoof", -0.545]] as [string, number][]) for (const t of [-1, 1])
      out.push(c([s * 0.155 + t * 0.029, 0.062, z - 0.02], [s * 0.155 + t * 0.033, 0.026, z + 0.055], 0.033, 0.026, b + n, 0.006, 5));
  }
  // mouth slot, nostrils
  out.push({ a: [0, 1.335, 1.33], b: [0, 1.36, 1.1], r1: 0.03, r2: 0.012, bone: 0, k: 0.012, carve: true });
  for (const s of [-1, 1]) out.push({ a: [s * 0.03, 1.366, 1.365], b: [s * 0.044, 1.375, 1.38], r1: 0.013, r2: 0.013, bone: 0, k: 0.008, carve: true });
  return out;
};
const antlers = (): Cone[] => {
  const h = ID.head, out: Cone[] = [];
  for (const s of [-1, 1]) {
    const m = (p: V[]): V[] => p.map((v) => [s * v[0], v[1], v[2]]), w = s > 0 ? 1 : 0.93;
    out.push(...branch(m([[0.05, 1.56, 0.93], [0.12, 1.72, 0.8], [0.27, 1.95, 0.7], [0.36 * w, 2.2, 0.82], [0.3 * w, 2.42, 1.04]]), [0.034, 0.029, 0.026, 0.022, 0.006], h, 0.02, 14),
      ...branch(m([[0.36 * w, 2.19, 0.81], [0.43 * w, 2.34, 0.74], [0.44 * w, 2.5, 0.8]]), [0.02, 0.016, 0.004], h, 0.03),
      ...branch(m([[0.33 * w, 2.33, 0.95], [0.42 * w, 2.42, 1.0], [0.44 * w, 2.56, 1.08]]), [0.018, 0.013, 0.004], h, 0.03),
      ...branch(m([[0.25, 1.92, 0.7], [0.3, 1.97, 0.55], [0.29, 2.1, 0.46]]), [0.019, 0.014, 0.004], h, 0.03),
      ...branch(m([[0.09, 1.66, 0.86], [0.17, 1.74, 1.02], [0.2, 1.84, 1.22], [0.17, 1.96, 1.33]]), [0.024, 0.022, 0.017, 0.004], h, 0.03, 10),
      ...branch(m([[0.19, 1.82, 1.19], [0.25, 1.87, 1.31], [0.27, 1.95, 1.4]]), [0.016, 0.012, 0.004], h, 0.03));
  }
  // the brow shovel on one side only
  out.push(...branch([[0.06, 1.6, 0.93], [0.055, 1.65, 1.1], [0.03, 1.68, 1.25]], [0.024, 0.02, 0.02], h, 0.03));
  for (const [y, z] of [[1.77, 1.32], [1.7, 1.38], [1.62, 1.36]]) out.push(...branch([[0.03, 1.68, 1.23], [0.025, (y + 1.68) / 2, (z + 1.24) / 2 + 0.02], [0.02, y, z]], [0.018, 0.012, 0.003], h, 0.03, 5));
  return out;
};
const hash = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function paint(geo: THREE.BufferGeometry) {
  const P = geo.getAttribute("rest"), T = geo.getAttribute("tag"), Nn = geo.getAttribute("normal"), n = P.count;
  const col = new Float32Array(n * 3), fur = new Float32Array(n), C = (h: string) => new THREE.Color(h);
  const back = C("#6a5140"), flank = C("#8a7059"), belly = C("#d9cdb9"), cream = C("#efe6d6"), leg = C("#3d2e26"), face = C("#523f33"), hoof = C("#15120f"), nose = C("#1a1413"), white = C("#f4efe6"), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), t = Math.round(T.getX(i)), w = (hash(Math.floor(x * 14), Math.floor(y * 14), Math.floor(z * 14)) - 0.5) * 0.03;
    c.copy(flank).lerp(back, smooth(1.0, 1.2, y + w)).lerp(belly, 1 - smooth(0.76, 0.86, y + w)); let L = 0.05;
    c.lerp(cream, smooth(0.42, 0.58, z + (1.1 - y) * 0.15 + w)); L += 0.02 * smooth(0.4, 0.55, z);
    if (t === 1) { const top = smooth(0.0, 0.7, Nn.getY(i) - 0.3 * Nn.getZ(i)); c.copy(cream).lerp(flank, top * 0.55); L = 0.07 + 0.08 * smooth(-0.1, 0.7, -Nn.getY(i) + 0.45 * Nn.getZ(i)) * (1 - smooth(0.78, 0.95, z)); }
    if (t === 6) { c.lerp(white, smooth(-0.5, -0.66, z)); L = 0.05; }
    if (t === 4) { c.copy(leg).lerp(flank, smooth(0.62, 0.8, y)).lerp(white, smooth(0.15, 0.12, y) * smooth(0.075, 0.09, y)); L = y > 0.6 ? 0.03 : y < 0.16 ? 0.022 : 0.012; }
    if (t === 0 && y < 0.85 && (Math.abs(x) > 0.1)) { c.lerp(leg, 0.35 * (1 - smooth(0.72, 0.85, y))); L = 0.03; }
    if (t === 5) { c.copy(hoof); L = 0; }
    if (t === 2) { c.copy(cream).lerp(face, smooth(0.9, 0.99, z)); c.lerp(flank, 0.4 * smooth(1.12, 1.2, z)); L = 0.022 - 0.013 * smooth(0.95, 1.1, z); }
    if (t === 3) { c.copy(white).lerp(face, smooth(1.355, 1.4, y) * 0.6); L = 0.007; }
    if (t === 7) { c.copy(nose); L = 0; }
    if (z > 1.333 && y > 1.342 && Math.abs(x) < 0.062 && t !== 5) { c.copy(nose); L = 0; }
    if (Math.hypot(Math.abs(x) - 0.095, y - 1.515, z - 1.045) < 0.055) { c.lerp(leg, 0.75); L = 0.004; }
    col.set([c.r, c.g, c.b], i * 3); fur[i] = L;
  }
  // melt the borders between zones along the mesh, keeping bare skin (nose, hooves) bare
  const I = geo.index!, bare = Array.from(fur, (v) => v === 0);
  for (let k = 0; k < 7; k++) {
    const sc = new Float32Array(n * 3), sf = new Float32Array(n), m = new Float32Array(n);
    for (let i = 0; i < I.count; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const p = I.getX(i + a), q = I.getX(i + b); if (bare[p] || bare[q]) continue; for (const [u, v] of [[p, q], [q, p]]) { m[u]++; sf[u] += fur[v]; for (let j = 0; j < 3; j++) sc[u * 3 + j] += col[v * 3 + j]; } }
    for (let i = 0; i < n; i++) if (m[i]) { fur[i] = fur[i] * 0.4 + 0.6 * sf[i] / m[i]; if (k < 3) for (let j = 0; j < 3; j++) col[i * 3 + j] = col[i * 3 + j] * 0.4 + 0.6 * sc[i * 3 + j] / m[i]; }
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.setAttribute("fur", new THREE.BufferAttribute(fur, 1));
}
/** what tells one reindeer from another: coat multiplier, a marking painted in the fur, antler shape, build */
export type DeerLook = { name: string; coat?: [number, number, number]; mark?: 0 | 1 | 2 | 3 | 4; antler?: { wide?: number; high?: number; sweep?: number; broken?: boolean }; size?: number; stout?: number };
export const HERD: DeerLook[] = [
  { name: "the leader", size: 1.06 },
  { name: "the ghost", coat: [2.9, 3.6, 4.6], antler: { wide: 0.72, high: 1.12 } },
  { name: "the dark one", coat: [0.42, 0.38, 0.4], antler: { wide: 1.4, high: 0.86 }, stout: 1.06 },
  { name: "white blaze", coat: [1.12, 0.78, 0.55], mark: 1, antler: { wide: 1.05, high: 0.92, sweep: 0.5 } },
  { name: "broken antler", coat: [0.78, 0.76, 0.8], antler: { broken: true }, stout: 1.1, size: 1.02 },
  { name: "snow spots", coat: [0.95, 0.72, 0.56], mark: 2, antler: { wide: 0.85, high: 0.8 } },
  { name: "the young one", coat: [1.3, 1.12, 0.9], antler: { wide: 0.6, high: 0.46, sweep: 0.6 }, size: 0.8, stout: 0.93 },
  { name: "black mane", coat: [1.2, 1.1, 1.0], mark: 3, antler: { wide: 1.2, high: 1.05, sweep: 1.25 }, stout: 1.12 },
  { name: "white saddle", coat: [0.62, 0.52, 0.48], mark: 4, antler: { wide: 1.55, high: 0.66, sweep: 0.8 } },
];
function furMaterial(h: number, shells: number, look: DeerLook) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 });
  m.customProgramCacheKey = () => "reindeerfur" + (h > 0 ? 1 : 0);
  m.onBeforeCompile = (s) => {
    s.uniforms.uH = { value: h }; s.uniforms.uCoat = { value: new THREE.Vector3(...(look.coat ?? [1, 1, 1])) }; s.uniforms.uMark = { value: look.mark ?? 0 };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 rest; attribute float fur; uniform float uH; varying vec3 vRest; varying float vFur;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest = rest; vFur = fur; vec3 comb = rest.z > .5 ? vec3(0., -1.1, -.15) : vec3(0., -.5, -.95); comb -= normal * dot(comb, normal) * .8; transformed += (normal * uH * .8 + comb * uH * uH * .75) * fur;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      uniform float uH, uMark; uniform vec3 uCoat; varying vec3 vRest; varying float vFur;
      float h3(vec3 p){ p = fract(p * .1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      vec3 q = vRest * (vFur < .02 ? 520. : 250.); q *= vRest.z > .5 ? vec3(1., .45, 1.) : vec3(1., 1., .45);
      float r = h3(floor(q)); vec3 fq = fract(q) - .5; float clump = h3(floor(vRest * 42.) + 7.);
      ${h > 0 ? "if (vFur < .003 || uH > .35 + .65 * r - .22 * clump || length(fq) > mix(.72, .2, uH)) discard;" : ""}
      float pale = smoothstep(.42, .72, dot(diffuseColor.rgb, vec3(.33)));   // the coat colour leaves the cream parts cream
      if (vFur > .003) diffuseColor.rgb *= mix(uCoat, mix(vec3(1.), uCoat, .12), pale);
      float jag = .03 * (h3(floor(vRest * 60.)) - .5); vec3 snowy = vec3(.86, .83, .78);
      if (uMark == 1.) diffuseColor.rgb = mix(diffuseColor.rgb, snowy, vFur > .003 && vRest.z > .98 && vRest.y > 1.38 ? 1. - smoothstep(.05, .062, abs(vRest.x) + jag * .3) : 0.);
      if (uMark == 2. && vRest.z < .42 && vRest.y > .92) { vec3 c = vRest * 9.; vec3 id = floor(c), o = vec3(h3(id), h3(id + 3.), h3(id + 9.)) * .5 + .25; diffuseColor.rgb = mix(diffuseColor.rgb, snowy, 1. - smoothstep(.2, .27, length(fract(c) - o) + jag)); }
      if (uMark == 3. && vFur > .003) diffuseColor.rgb *= mix(vec3(1.), vec3(.1, .085, .09), smoothstep(.4, .5, vRest.z + jag) * (1. - smoothstep(.86, .92, vRest.z)));
      if (uMark == 4.) diffuseColor.rgb = mix(diffuseColor.rgb, snowy, smoothstep(.98, 1.04, vRest.y + jag) * (1. - smoothstep(.3, .36, abs(vRest.z + .2) + jag)));
      diffuseColor.rgb *= mix(vFur > .003 ? .5 : 1., 1.16, uH) * (.86 + .28 * r) * (.92 + .16 * clump);`);
  };
  void shells; return m;
}
let cache: { skin: THREE.BufferGeometry; jaw: THREE.BufferGeometry; horn: THREE.BufferGeometry } | null = null;
const clean = (g: THREE.BufferGeometry) => { g.deleteAttribute("tag"); return g; };
function geometry() {
  if (cache) return cache;
  const skin = sculpt(body(), 0.0125); paint(skin);
  const jb = ID.jaw, jaw = sculpt([{ a: [0, 1.375, 0.99], b: [0, 1.318, 1.27], r1: 0.05, r2: 0.034, bone: jb, k: 0.03 }, { a: [-0.018, 1.314, 1.285], b: [0.018, 1.314, 1.285], r1: 0.03, r2: 0.03, bone: jb, k: 0.03 },
    { a: [0, 1.362, 1.32], b: [0, 1.4, 1.1], r1: 0.026, r2: 0.03, bone: jb, k: 0.015, carve: true }], 0.008);
  const n = jaw.getAttribute("position").count, c = new THREE.Color(), P = jaw.getAttribute("position"), col = new Float32Array(n * 3), fur = new Float32Array(n).fill(0.012);
  for (let i = 0; i < n; i++) { c.set("#f4efe6").lerp(new THREE.Color("#efe6d6"), smooth(1.2, 1.05, P.getZ(i))); if (P.getY(i) > 1.335 - (P.getZ(i) - 1.27) * 0.2 && Math.abs(P.getX(i)) < 0.026) { c.set("#5a1c1f"); fur[i] = 0; } col.set([c.r, c.g, c.b], i * 3); }
  jaw.setAttribute("color", new THREE.BufferAttribute(col, 3)); jaw.setAttribute("fur", new THREE.BufferAttribute(fur, 1));
  const horn = sculpt(antlers(), 0.0085), H = horn.getAttribute("position"), hc = new Float32Array(H.count * 3);
  for (let i = 0; i < H.count; i++) {
    const y = H.getY(i), z = H.getZ(i), tip = Math.max(smooth(2.2, 2.5, y), smooth(1.22, 1.38, z), smooth(0.56, 0.47, z)), g = 0.86 + 0.24 * hash(Math.floor(H.getX(i) * 160), Math.floor(y * 22), Math.floor(z * 160));
    c.set("#7b5c41").lerp(new THREE.Color("#e8d6b4"), tip).multiplyScalar(g); hc.set([c.r, c.g, c.b], i * 3);
  }
  horn.setAttribute("color", new THREE.BufferAttribute(hc, 3));
  return (cache = { skin: clean(skin), jaw: clean(jaw), horn: clean(horn) });
}
function eyeTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  const r = g.createRadialGradient(128, 128, 8, 128, 128, 128); r.addColorStop(0, "#ffffff"); r.addColorStop(0.3, "#b8f1ff"); r.addColorStop(0.66, "#2fa6ee"); r.addColorStop(0.86, "#0c3f86"); r.addColorStop(1, "#04070f");
  g.fillStyle = r; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(235,252,255,.35)"; g.lineWidth = 2;
  for (let i = 0; i < 70; i++) { const a = i * 0.0898; g.beginPath(); g.moveTo(128 + Math.cos(a) * 40, 128 + Math.sin(a) * 40); g.lineTo(128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** angles in radians. anger -1 (soft) … 1 (furious); jaw 0..1; tongue 0..1; glow = eyeshine; leg = [upper, lower, cannon, hoof] */
export type DeerPose = { neck1?: number; neck2?: number; head?: number; turn?: number; tilt?: number; jaw?: number; tongue?: number; anger?: number; ears?: number; tail?: number; blink?: number; pupil?: number; glow?: number; spine?: number; lift?: number; pitch?: number;
  fL?: number[]; fR?: number[]; hL?: number[]; hR?: number[] };
export type Deer = THREE.Group & { pose(p: DeerPose): void; bones: Record<string, THREE.Bone> };

/** film scale: 1.5 m at the shoulder, 3 m to the antler tips */
export const DEER_SCALE = 1.2;
/** the antlers of one reindeer: the shared sculpt, reshaped around the skull; `broken` snaps the left beam */
function hornOf(g: THREE.BufferGeometry, a: DeerLook["antler"]) {
  if (!a) return g; const h = g.clone(), p = h.getAttribute("position"), { wide = 1, high = 1, sweep = 1 } = a, snapY = (x: number, z: number) => 1.8 + 0.02 * Math.sin(x * 90) + 0.02 * Math.sin(z * 110);
  if (a.broken) { const keep: number[] = [], ix = h.index!; for (let i = 0; i < ix.count; i += 3) { const v = [0, 1, 2].map((k) => ix.getX(i + k)); if (v.every((q) => p.getX(q) < 0.04 || p.getY(q) < snapY(p.getX(q), p.getZ(q)) && p.getZ(q) < 1.08)) keep.push(...v); } h.setIndex(keep); }
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) - 1.58, z = p.getZ(i) - 0.93, k = smooth(0, 0.18, y); p.setXYZ(i, x * (1 + (wide - 1) * k), 1.58 + y * (y > 0 ? high : 1), 0.93 + z * (1 + (sweep - 1) * k)); }
  h.computeVertexNormals(); return h;
}
export function buildDeer(shells = 22, look: DeerLook = HERD[0]): Deer {
  const root = new THREE.Group() as Deer, rig = new THREE.Group(), G = geometry(), bones = {} as Record<string, THREE.Bone>, list: THREE.Bone[] = [];
  const restAt = Object.fromEntries(ALL.map(([n, , p]) => [n, p]));
  for (const [n, par, p] of ALL) { const b = new THREE.Bone(); b.name = n; const q = par ? restAt[par] : [0, 0, 0]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); bones[n] = b; list.push(b); if (par) bones[par].add(b); else rig.add(b); }
  root.add(rig); rig.updateMatrixWorld(true); const sk = new THREE.Skeleton(list);
  const add = (g: THREE.BufferGeometry, m: THREE.Material, shadow: boolean) => { const o = new THREE.SkinnedMesh(g, m); o.bind(sk, new THREE.Matrix4()); o.frustumCulled = false; o.castShadow = shadow; o.receiveShadow = true; rig.add(o); };
  for (let i = 0; i <= shells; i++) { const m = furMaterial(i / shells, shells, look); add(G.skin, m, i === 0); if (i % 3 === 0) add(G.jaw, furMaterial(i / shells, shells, look), i === 0); }
  add(hornOf(G.horn, look.antler), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: look.antler?.broken ? THREE.DoubleSide : THREE.FrontSide }), true);
  // rigid parts are placed in rest space, then handed to their bone
  const hang = (o: THREE.Object3D, bone: string) => { const q = restAt[bone]; o.position.x -= q[0]; o.position.y -= q[1]; o.position.z -= q[2]; o.traverse((x) => { x.castShadow = true; }); bones[bone].add(o); return o; };
  const std = (color: string, roughness: number, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const furry = std("#4a392e", 0.95), dark = std("#120d0c", 0.3), eyeMap = eyeTexture();
  const eyes: { ball: THREE.Mesh; mat: THREE.MeshPhysicalMaterial; lid: THREE.Group; low: THREE.Group; brow: THREE.Mesh; pupil: THREE.Mesh; s: number; halo: THREE.Sprite }[] = [];
  const hc = document.createElement("canvas"); hc.width = hc.height = 64; const hg = hc.getContext("2d")!, rg = hg.createRadialGradient(32, 32, 0, 32, 32, 32); rg.addColorStop(0, "rgba(120,215,255,.9)"); rg.addColorStop(0.3, "rgba(60,160,255,.3)"); rg.addColorStop(1, "rgba(30,90,255,0)"); hg.fillStyle = rg; hg.fillRect(0, 0, 64, 64); const haloMap = new THREE.CanvasTexture(hc);
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.087, 1.512, 1.047); e.rotation.order = "YXZ"; e.rotation.y = s * 0.78; const R = 0.041;
    const mat = new THREE.MeshPhysicalMaterial({ color: "#05070c", roughness: 0.08, clearcoat: 1 }), ball = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 24), mat);
    const im = new THREE.MeshPhysicalMaterial({ map: eyeMap, emissiveMap: eyeMap, emissive: "#ffffff", emissiveIntensity: 0.5, roughness: 0.1, clearcoat: 1 });
    const iris = new THREE.Mesh(new THREE.SphereGeometry(R * 1.012, 32, 16, 0, Math.PI * 2, 0, 0.98), im); { const uv = iris.geometry.getAttribute("uv"), p = iris.geometry.getAttribute("position"); const k = 0.5 / (R * 1.012 * Math.sin(0.98)); for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + p.getX(i) * k, 0.5 + p.getZ(i) * k); } iris.rotation.x = Math.PI / 2;
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(R * 0.5, 20, 12), std("#010203", 0.05)); pupil.scale.set(0.85, 0.32, 0.12); pupil.position.z = R * 0.985;
    const glint = new THREE.Mesh(new THREE.SphereGeometry(R * 0.13, 10, 8), new THREE.MeshBasicMaterial({ color: "#fff" })); glint.position.set(R * 0.28, R * 0.42, R * 0.9);
    const lidGeo = new THREE.SphereGeometry(R * 1.12, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), lid = new THREE.Group(), low = new THREE.Group(); lid.rotation.order = low.rotation.order = "ZXY";
    furry.side = THREE.DoubleSide; lid.add(new THREE.Mesh(lidGeo, furry)); const l2 = new THREE.Mesh(lidGeo, furry); l2.rotation.z = Math.PI; low.add(l2);
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.058, 6, 12), furry); brow.rotation.z = Math.PI / 2; brow.position.set(0, R * 1.12, R * 0.62); 
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloMap, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); halo.scale.setScalar(0.34); halo.position.z = 0.06;
    e.add(ball, iris, pupil, glint, lid, low, brow, halo); hang(e, "head"); eyes.push({ ball, mat: im, lid, low, brow, pupil, s, halo });
    // ear: a cupped leaf
    const shape = (w: number, m: THREE.Material, d: number) => { const g = new THREE.SphereGeometry(1, 20, 14), p = g.getAttribute("position"); for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = (y + 1) / 2, ww = w * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 0.8) + 0.004; const a = p.getX(i) / Math.max(0.05, Math.hypot(p.getX(i), p.getZ(i))), b = p.getZ(i) / Math.max(0.05, Math.hypot(p.getX(i), p.getZ(i))); p.setXYZ(i, a * ww, t * 0.17, b * 0.012 + a * a * ww * 0.5 + d); } g.computeVertexNormals(); return new THREE.Mesh(g, m); };
    const ear = new THREE.Group(); ear.add(shape(0.05, std("#6a5344", 0.95), 0), shape(0.036, std("#d8b8a4", 0.95), 0.012)); ear.position.set(s * 0.078, 1.545, 0.9); ear.rotation.set(0.1, s * 0.5, -s * 1.12); hang(ear, s < 0 ? "earL" : "earR");
  }
  // tongue + lower teeth live on the jaw
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), std("#d9687a", 0.35)); tongue.scale.set(0.022, 0.009, 0.09); tongue.position.set(0, 1.35, 1.2); hang(tongue, "jaw"); const tz = tongue.position.z;
  for (let i = -2; i <= 2; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.016, 0.006), std("#efe6cf", 0.35)); t.position.set(i * 0.0095, 1.346, 1.306 - Math.abs(i) * 0.003); hang(t, "jaw"); }
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), std("#2c0b0f", 0.7)); mouth.scale.set(0.03, 0.014, 0.12); mouth.position.set(0, 1.352, 1.2); hang(mouth, "head");
  // tail
  const tail = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), std("#f4efe6", 0.95)); tail.scale.set(0.045, 0.1, 0.04); tail.position.set(0, 1.08, -0.8); tail.rotation.x = 0.3; hang(tail, "tail");
  // the torn sleigh harness: straps cast onto the real body shape
  const torso = body().filter((c) => c.carve || (c.tag ?? 0) < 2 || c.tag === 6), f = field(torso), red = std("#a3191f", 0.55), brass = std("#e0ac3e", 0.28, 0.9), trim = std("#d9a441", 0.4, 0.7);
  const ring = (o: V, u: V, v: V, lift: number, from = 0, to = 1) => { const pts: THREE.Vector3[] = []; for (let i = 0; i <= 60; i++) { const a = (from + (to - from) * i / 60) * Math.PI * 2, d: V = [0, 1, 2].map((k) => u[k] * Math.sin(a) + v[k] * Math.cos(a)) as V; let t = 0.05; while (t < 0.7 && f([o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t]) < lift) t += 0.004; pts.push(new THREE.Vector3(o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t)); } return pts; };
  const strap = (pts: THREE.Vector3[], axis: V, w: number, m: THREE.Material, off = 0, thick = 0.009) => { const pos: number[] = [], ix: number[] = [], A = new THREE.Vector3(...axis), c = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(pts.length);
    pts.forEach((p, i) => { const n = p.clone().sub(c); n.addScaledVector(A, -n.dot(A)).normalize(); for (const [e, h] of [[-1, 0], [-1, 1], [1, 1], [1, 0]]) { const q = p.clone().addScaledVector(A, e * w).addScaledVector(n, off + h * thick); pos.push(q.x, q.y, q.z); } if (i) for (let k = 0; k < 4; k++) { const a = (i - 1) * 4 + k, b = (i - 1) * 4 + (k + 1) % 4; ix.push(a, b, a + 4, b, b + 4, a + 4); } });
    const g0 = new THREE.BufferGeometry(); g0.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g0.setIndex(ix); const g = g0.toNonIndexed(); g.computeVertexNormals(); const mm = (m as THREE.MeshStandardMaterial).clone(); mm.side = THREE.DoubleSide; return new THREE.Mesh(g, mm); };
  const girth = ring([0, 1.02, 0.12], [1, 0, 0], [0, 1, 0], 0.046); /* girth skinned below */ 
  const skinned = (m: THREE.Mesh, at?: V) => { const P = m.geometry.getAttribute('position'), pts: V[] = []; for (let i = 0; i < P.count; i++) pts.push(at ?? [P.getX(i), P.getY(i), P.getZ(i)]); const { si, sw } = weightsAt(torso, at ? [at] : pts); const I = new Uint16Array(P.count * 4), Q = new Float32Array(P.count * 4); for (let i = 0; i < P.count * 4; i++) { I[i] = si[at ? i % 4 : i]; Q[i] = sw[at ? i % 4 : i]; } m.geometry.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); m.geometry.setAttribute('skinWeight', new THREE.BufferAttribute(Q, 4)); add(m.geometry, m.material as THREE.Material, true); };
  const nx: V = [0, 0.8, -0.6], nd: V = [0, 0.6, 0.8], col = ring([0, 1.2, 0.6], [1, 0, 0], nx, 0.05); skinned(strap(col, nd, 0.03, red)); skinned(strap(col, nd, 0.005, trim, 0.008));
  skinned(strap(girth, [0, 0, 1], 0.036, red)); skinned(strap(girth, [0, 0, 1], 0.005, trim, 0.008));
  const jingle = (p: THREE.Vector3, r: number) => { const g = new THREE.Group(); g.position.copy(p); g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), brass)); const slot = new THREE.Mesh(new THREE.BoxGeometry(r * 1.5, r * 0.18, r * 2.04), dark); slot.position.y = -r * 0.45; g.add(slot); const band = new THREE.Mesh(new THREE.TorusGeometry(r * 1.0, r * 0.1, 8, 24), brass); band.rotation.x = Math.PI / 2; g.add(band); g.updateMatrixWorld(true); for (const c of g.children as THREE.Mesh[]) { const q = new THREE.Mesh(c.geometry.clone().applyMatrix4(c.matrixWorld), c.material); skinned(q, p.toArray() as V); } };
  for (const i of [18, 22, 26, 30, 34, 38, 42]) { if (i === 26) continue; const p = col[i].clone(); p.y -= 0.02; p.z += 0.02; jingle(p, i === 30 ? 0.042 : 0.03); }
  // a snapped trace on each flank, frayed end hanging
  for (const s of [-1, 1]) { const p = girth[s > 0 ? 17 : 43], long = s > 0; const pts = (long ? [[0, 0, 0], [0.03, -0.06, -0.12], [0.02, -0.16, -0.26], [0.03, -0.32, -0.32]] : [[0, 0, 0], [0.02, -0.08, -0.06], [0.02, -0.18, -0.08]]).map((v) => new THREE.Vector3(p.x + s * v[0], p.y + v[1], p.z + v[2]));
    hang(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.012, 8), red), "spine"); const e = pts[pts.length - 1]; for (let k = 0; k < 5; k++) { const a = e.clone().add(new THREE.Vector3((k - 2) * 0.009, -0.05 - 0.012 * (k % 2), (k % 3 - 1) * 0.01)); hang(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(e, a), 2, 0.003, 5), red), "spine"); }
    const rg2 = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 24), brass); rg2.position.copy(p); rg2.rotation.y = Math.PI / 2; hang(rg2, "spine"); }
  root.bones = bones;
  root.pose = (p) => {
    const X = (b: string, a = 0) => { bones[b].rotation.x = a; };
    bones.neck1.rotation.set(p.neck1 ?? 0, (p.turn ?? 0) * 0.35, 0); bones.neck2.rotation.set(p.neck2 ?? 0, (p.turn ?? 0) * 0.35, 0); bones.head.rotation.set(p.head ?? 0, (p.turn ?? 0) * 0.3, p.tilt ?? 0);
    X("jaw", (p.jaw ?? 0) * 0.42); X("tail", -(p.tail ?? 0)); X("spine", p.spine ?? 0);
    bones.pelvis.position.y = restAt.pelvis[1] + (p.lift ?? 0); bones.pelvis.rotation.x = p.pitch ?? 0;
    for (const s of ["L", "R"]) { const f = (s === "L" ? p.fL : p.fR) ?? [0, 0, 0, 0], h = (s === "L" ? p.hL : p.hR) ?? [0, 0, 0, 0]; ["Up", "Lo", "Can", "Hoof"].forEach((n, i) => { X("f" + n + s, f[i] ?? 0); X("h" + n + s, h[i] ?? 0); }); const z = s === "L" ? -1 : 1; bones["ear" + s].rotation.set(-(p.ears ?? 0) * 0.5, z * (p.ears ?? 0) * 0.8, -z * (p.ears ?? 0) * 0.35); }
    const an = p.anger ?? 0, open = 1 - (p.blink ?? 0), t = p.tongue ?? 0;
    for (const e of eyes) { const a = Math.max(0, an), c = (1 - open) * 1.35; e.lid.rotation.set(-0.72 + 0.5 * a + c + Math.max(0, -an) * -0.55, 0, e.s * (a * 0.42 + Math.max(0, -an) * 0.12)); e.low.rotation.set(0.95 - 0.3 * a + 0.2 * Math.max(0, -an), 0, 0); e.brow.rotation.z = Math.PI / 2 + e.s * (a * 0.5 - Math.max(0, -an) * 0.3); e.brow.scale.setScalar(1 - 0.45 * Math.max(0, -an)); e.brow.position.y = 0.047 - 0.011 * a + 0.012 * Math.max(0, -an); e.pupil.scale.set(0.85, 0.32, 0.12).multiplyScalar(p.pupil ?? 1); e.mat.emissiveIntensity = 0.45 + (p.glow ?? 0) * 2.2; e.halo.material.opacity = (p.glow ?? 0) * 0.85; }
    tongue.position.z = tz + t * 0.13; tongue.scale.set(0.022 + 0.008 * t, 0.009 + 0.003 * t, 0.09 - 0.022 * t); tongue.rotation.x = t * 0.55; tongue.position.y = 1.35 - 1.4 - t * 0.035;
  };
  const z = look.size ?? 1; rig.scale.set(z * (look.stout ?? 1), z, z);
  root.pose({}); return root;
}
export const DEER = {
  stand: { anger: 0.25, ears: 0 } as DeerPose,
  stalk: { neck1: 0.62, neck2: 0.22, head: -0.62, anger: 1, ears: 1, glow: 0.35, fL: [-0.4, 0.55, 0.3, -0.3], fR: [0.22, -0.02, 0, 0], hL: [0.3, -0.35, 0.3, 0], hR: [-0.18, 0.2, -0.1, 0], lift: -0.02 } as DeerPose,
  charge: { neck1: 0.5, neck2: 0.25, head: 0.12, anger: 1, ears: 1.2, jaw: 0.55, glow: 0.5, lift: 0.14, pitch: -0.06, tail: 1.1, fL: [-1.0, 0.35, 0.25, 0.4], fR: [-0.6, 0.9, 0.9, 0.6], hL: [0.75, -0.35, 0.35, 0.5], hR: [0.5, -0.1, 0.45, 0.7] } as DeerPose,
  /** the puppy bow: chest down, rump up, nose at the snow */
  lick: { pitch: 0.36, neck1: 0.7, neck2: 0.49, head: -0.15, anger: -1, pupil: 1.7, ears: -0.6, jaw: 0.6, tongue: 1, tail: 1.1, fL: [-1.464, 0.12, 0.1, 0.884], fR: [-1.464, 0.12, 0.1, 0.884], hL: [-0.36, 0, 0, 0], hR: [-0.36, 0, 0, 0] } as DeerPose,
};
