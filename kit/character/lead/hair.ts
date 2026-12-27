// THE MAIN CHARACTER'S NATURAL HAIR (asked for by the owner on 2026-12-27): the same hairstyle, but made of single strands.
// Every lock (lead.ts, locks()) splits into narrow clumps, every clump into strands of their own thickness, length, direction and tone; the shader is matte
// with two soft highlights that run along the strands (Kajiya-Kay), and depth between the layers is painted in.
import * as T from "three";
type V = [number, number, number]; export type Lock = { p: V[]; w: number; th?: number; n?: number };
const { sin, cos, PI, min, max, abs, sqrt } = Math, sm = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, t: number) => a + (b - a) * t;
const random = (seed: number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export function naturalHair(locks: Lock[]) {
  const pos: number[] = [], nor: number[] = [], tan: number[] = [], col: number[] = [], vary: number[] = [], ix: number[] = [], r = random(2407), v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  /** one tube; out = direction away from the head at each point, tone = brightness, k = the strand's own number 0..1 */
  const tube = (P: T.Vector3[], out: T.Vector3[], rad: (t: number) => number, sides: number, th: number, tone: (t: number, up: number) => number, k: number) => { const base = pos.length / 3, N = P.length;
    P.forEach((p, i) => { const t = i / (N - 1), d = v().subVectors(P[min(N - 1, i + 1)], P[max(0, i - 1)]).normalize(), x = v().crossVectors(d, out[i]).normalize(), y = v().crossVectors(x, d).normalize(), R = rad(t);
      for (let j = 0; j < sides; j++) { const a = j / sides * 2 * PI, e = x.clone().multiplyScalar(cos(a) * R).addScaledVector(y, sin(a) * R * th), n = sides > 4 ? x.clone().multiplyScalar(cos(a) * th).addScaledVector(y, sin(a)).normalize() : out[i].clone().addScaledVector(x, cos(a) * 0.5).normalize(); pos.push(p.x + e.x, p.y + e.y, p.z + e.z); nor.push(n.x, n.y, n.z); tan.push(d.x, d.y, d.z); const g = tone(t, sin(a)); col.push(g, g, g); vary.push(k); } });
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < sides; j++) { const a = base + i * sides + j, b = base + i * sides + (j + 1) % sides; ix.push(a, b, a + sides, b, b + sides, a + sides); } };
  for (const L of locks) {
    const cv = new T.CatmullRomCurve3(L.p.map((q) => v(...q)), false, "centripetal"), th = (L.th ?? L.w * 0.5) / L.w, long = cv.getLength(), end = cv.getTangent(1), last = cv.getPoint(1);
    const at = (t: number) => { const p = t <= 1 ? cv.getPoint(t) : last.clone().addScaledVector(end, (t - 1) * long), d = cv.getTangent(min(1, t)), o = v(p.x, p.y - 0.05, p.z).normalize(); o.addScaledVector(d, -o.dot(d)).normalize(); return { p, o, x: v().crossVectors(d, o).normalize() }; };
    const w = (t: number) => L.w * (0.62 + 0.38 * sm(0, 0.35, t)) * Math.pow(max(0, 1 - Math.pow(min(1, t), 2.3)), 0.8);
    { const N = 20, q = Array.from({ length: N }, (_, i) => at(i / (N - 1) * 0.93)); tube(q.map((e) => e.p.clone().addScaledVector(e.o, -0.012)), q.map((e) => e.o), (t) => max(0.002, w(t * 0.93) * 0.8 * (1 - 0.94 * sm(0.74, 0.99, t))), 14, th * 0.9, () => 0.42, 0.5); }   // the dark inside of the lock
    // clumps: narrow bundles side by side over the lock, each with its own width, end, lift and bend
    const C = max(5, Math.round(L.w * 46)), clumps = Array.from({ length: C }, (_, i) => ({ a: (i + 0.5 + 0.5 * (r() - 0.5)) / C * 2 * PI, w: 0.7 + 0.7 * r(), end: 0.86 + 0.2 * r() * r() + 0.04 * r(), lift: (r() - 0.35) * 0.02, bend: (r() - 0.5) * 0.05, ph: r() * 6.28, tone: 0.82 + 0.36 * r() }));
    const n = Math.round(1250 * L.w); for (let s = 0; s < n; s++) {
      const c = clumps[Math.floor(r() * C)], g = (r() + r() - 1), fly = r() < 0.022 && last.z < 0.3, off = g * PI / C * 1.7 * c.w, deep = r(), stop = c.end * (0.84 + 0.18 * r()) + (fly ? 0.05 : 0), from = r() < 0.75 ? 0 : 0.35 * r(), ph = r() * 6.28, wob = 0.004 + 0.007 * r(), k = r(), thick = 0.0025 + 0.0031 * r() * r() + (r() < 0.12 ? 0.001 : 0), P: T.Vector3[] = [], O: T.Vector3[] = [], N = 11;
      for (let i = 0; i < N; i++) { const u = i / (N - 1), t = from + (stop - from) * u, q = at(t), pinch = 1 - 0.72 * sm(0.3, 1, u), a = c.a + off * pinch + 0.3 * t, W = w(min(0.985, t)) * (0.9 + 0.13 * deep) + 0.0015, ridge = 0.010 * (1 - (g * g)) * sm(0, 0.25, u) + c.lift * sm(0.1, 0.6, u) - 0.05 * (1 - sm(0, 0.16, t)), loose = fly ? 0.05 * u * u : 0;
        const e = v().addScaledVector(q.x, cos(a)).addScaledVector(q.o, sin(a)); P.push(q.p.addScaledVector(q.x, cos(a) * W + c.bend * u * u * 0.6 + wob * sin(u * 5 + ph)).addScaledVector(q.o, sin(a) * W * th + wob * cos(u * 4 + ph) * 0.7).addScaledVector(e, ridge + loose)); O.push(e.multiplyScalar(0.75).add(q.o.clone().multiplyScalar(0.5)).normalize()); }
      // depth: roots, the gaps between clumps and the lower layer are darker
      const shade = mix(0.5, 1, 1 - g * g) * mix(0.72, 1.05, deep) * c.tone * (0.78 + 0.44 * k); tube(P, O, (t) => thick * (0.75 + 0.25 * sm(0, 0.15, t)) * (1 - 0.8 * t * t * t), 3, 1, (t) => shade * mix(0.5, 1, sm(0, 0.35, t)), k); } }
  const G = new T.BufferGeometry(), set = (n: string, a: number[], s: number) => G.setAttribute(n, new T.Float32BufferAttribute(a, s)); set("position", pos, 3); set("normal", nor, 3); set("strand", tan, 3); set("color", col, 3); set("vary", vary, 1); G.setIndex(ix); return G;
}
/** matte black hair: no clearcoat, no mirror; roughness, tone and highlight differ from strand to strand */
export function hairMaterial(color = "#100e0f") {
  const m = new T.MeshPhysicalMaterial({ color, vertexColors: true, roughness: 0.95, specularIntensity: 0.12, envMapIntensity: 0.45, side: T.DoubleSide }); m.customProgramCacheKey = () => "naturalhair1";
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 strand; attribute float vary; varying vec3 vStrand; varying float vVary;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvStrand = normalize(normalMatrix * strand); vVary = vary;")
      // strands do not throw dots of shadow on each other: the lookup moves out of the hair; walls, hats and trees still shade it
      .replace("#include <shadowmap_vertex>", "#ifdef USE_SHADOWMAP\nworldPosition.xyz += mat3(modelMatrix) * normalize(position) * .16;\n#endif\n#include <shadowmap_vertex>");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vStrand; varying float vVary;")
      // three always turns the normal to the camera on two-sided faces; hair keeps the direction away from the head
      .replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.;")
      .replace("#include <lights_physical_pars_fragment>", `#include <lights_physical_pars_fragment>
      float lobe(vec3 t, vec3 h, float e){ float d = dot(t, h); return smoothstep(-1., 0., d) * pow(max(0., 1. - d * d), e * .5); }
      void RE_Direct_Hair( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
        vec3 L = directLight.direction, H = normalize(L + geometryViewDir), S = normalize(vStrand); float nl = dot(geometryNormal, L), wrap = smoothstep(-.35, 1., nl), k = vVary - .5;
        float around = sqrt(max(0., 1. - pow2(dot(S, L)))); reflectedLight.directDiffuse += directLight.color * material.diffuseColor * RECIPROCAL_PI * mix(wrap, around * wrap, .5) * 1.3;
        float a = lobe(normalize(S + geometryNormal * (.10 + .22 * k)), H, mix(26., 70., fract(vVary * 7.3))), b = lobe(normalize(S + geometryNormal * (-.16 + .3 * k)), H, 9.);
        reflectedLight.directSpecular += directLight.color * wrap * vColor.r * vColor.r * (a * vec3(.0270, .0268, .0280) * (.45 + 1.1 * fract(vVary * 3.7)) + b * vec3(.0105, .0101, .0104)); }
      #undef RE_Direct
      #define RE_Direct RE_Direct_Hair`);
  }; return m;
}
