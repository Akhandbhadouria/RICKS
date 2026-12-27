// KIT · REAL SURFACES. Physically based materials computed in the shader from object space: no image files, no UVs, no tile, sharp at any distance.
// Every kind answers the same questions a real surface does: what is it made of (colour, metal), how is it finished (roughness that VARIES, clear coat),
// what has happened to it (chipped and polished edges, scratches, rust runs, soot, road dirt) and what lies on it (snow on everything that faces the sky).
//   pbr("paint", { color: "#8d1f1a" })   pbr("timber", { axis: "z", snow: 0.4 })   pbr("steel")   pbr("rock")   pbr("snow")
// Edge wear needs no authoring: the curvature comes from the rounded edges the geometry really has, so MODEL THE BEVEL (Builder.box r > 0).
// Characters never use these: they stay drawn (kit/character/).
import * as THREE from "three";

export type PbrKind = "paint" | "iron" | "steel" | "blade" | "brass" | "rust" | "timber" | "stone" | "rock" | "snow" | "rope" | "rubber" | "glass" | "enamel" | "cloth";
export type PbrOpts = { color?: string; /** second colour: primer under paint, grey of old wood */ under?: string; /** wear 0..1 */ wear?: number; /** dirt that climbs from the ground, 0..1, up to `dirtY` m (world) */ dirt?: number; dirtY?: number;
  /** snow lying on what faces the sky, 0..1 */ snow?: number; /** direction of grain, brushing */ axis?: "x" | "y" | "z"; /** size of the pattern, 1 = life size */ scale?: number; rough?: number; metal?: number; side?: THREE.Side; clip?: THREE.Plane[]; flat?: boolean; seed?: number };

export const PBR_NOISE = /* glsl */ `
  float ph3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  vec3 ph33(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
  float vn3(vec3 p){ vec3 i = floor(p), f = p - i; f = f * f * f * (f * (f * 6. - 15.) + 10.);
    return mix(mix(mix(ph3(i), ph3(i + vec3(1,0,0)), f.x), mix(ph3(i + vec3(0,1,0)), ph3(i + vec3(1,1,0)), f.x), f.y), mix(mix(ph3(i + vec3(0,0,1)), ph3(i + vec3(1,0,1)), f.x), mix(ph3(i + vec3(0,1,1)), ph3(i + vec3(1,1,1)), f.x), f.y), f.z); }
  // one octave that fades to its mean before it gets smaller than a pixel: detail near, no shimmer far
  float oc(vec3 p, float f, float px){ float k = smoothstep(.75, .22, px * f); return k < .01 ? .5 : mix(.5, vn3(p * f), k); }
  float fb(vec3 p, float f, float px){ return .5 * oc(p, f, px) + .25 * oc(p + 7.1, f * 2.03, px) + .125 * oc(p + 3.7, f * 4.1, px) + .0625 * oc(p + 1.3, f * 8.3, px) + .0315 * oc(p + 9.2, f * 16.7, px); }
  float ridge(vec3 p, float f, float px){ float s = 0., a = .5, w = 1.; for (int i = 0; i < 6; i++) { float n = 1. - abs(2. * oc(p, f, px) - 1.); n *= n; s += a * n * w; w = clamp(n * 1.6, 0., 1.); f *= 2.07; a *= .5; p += 5.3; } return s; }
  // cells: x distance to the nearest centre, y to the border, z id
  vec3 cell(vec3 p){ vec3 b = floor(p), f = p - b; float d1 = 9., d2 = 9., id = 0.; for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec3 g = vec3(float(i), float(j), float(k)), o = ph33(b + g), r = g + o - f; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; id = ph3(b + g + 17.); } else if (d < d2) d2 = d; } return vec3(sqrt(d1), sqrt(d2) - sqrt(d1), id); }
`;
// each body sets: C colour, R roughness, M metal, H height in metres (relief), K clear coat. In: P object position (m), N object normal, W world position, U world normal, cv curvature (1/m), px metres per pixel
const BODY: Record<PbrKind, string> = {
  paint: `
    float big = fb(P, 1.3, px), mid = fb(P + 4., 9., px), fine = fb(P + 11., 60., px);
    C = uColor * mix(.80, 1.12, big) * mix(.93, 1.05, mid); R = .30 + .22 * mid + .10 * fine; M = 0.; K = 1.; H = .00025 * fine;
    float edge = smoothstep(9., 38., cv) * smoothstep(.52 - .22 * uWear, .62, .55 * mid + .45 * fb(P + 2., 28., px));
    float spot = smoothstep(.70 - .07 * uWear, .73 - .07 * uWear, .5 * fb(P + 21., 7., px) + .55 * oc(P + 3., 48., px)) * smoothstep(.50, .66, fb(P + 40., 1.3, px));
    float chip = clamp(edge * 1.2 + spot * uWear, 0., 1.), deep = smoothstep(.45, .95, chip);
    vec3 rustC = mix(vec3(.16, .055, .022), vec3(.36, .14, .05), fine); C = mix(C, uUnder, smoothstep(.1, .4, chip)); C = mix(C, mix(rustC, vec3(.30, .29, .28), edge), deep);
    R = mix(R, .62, smoothstep(.1, .5, chip)); M = mix(M, .75 * edge, deep); K *= 1. - smoothstep(.05, .3, chip); H -= .0011 * chip;
    // rust weeps down from the damage
    float run = smoothstep(.60, .78, fb(vec3(P.x * 17., P.y * .9, P.z * 17.), 1., px * 6.)) * smoothstep(.45, .7, fb(P + 31., 2.2, px)) * (1. - abs(N.y)); C = mix(C, C * vec3(.62, .42, .30), .55 * run * uWear); K *= 1. - .6 * run * uWear;`,
  iron: `
    float big = fb(P, 1.7, px), mid = fb(P + 5., 12., px), fine = fb(P + 9., 90., px); C = uColor * mix(.72, 1.22, big) * mix(.88, 1.1, mid); R = .46 + .24 * mid + .12 * fine; M = .55; K = 0.; H = .0007 * fine + .0004 * mid;
    float edge = smoothstep(9., 34., cv) * smoothstep(.36, .56, mid); C = mix(C, vec3(.34, .335, .33), .75 * edge * uWear); R = mix(R, .34, edge * uWear); M = mix(M, 1., edge);
    float ru = smoothstep(.56, .72, .6 * fb(P + 14., 3.1, px) + .4 * mid); C = mix(C, vec3(.17, .075, .035) * mix(.7, 1.4, fine), .75 * ru * uWear); R = mix(R, .88, ru * uWear); M *= 1. - .8 * ru * uWear;`,
  steel: `
    float mid = fb(P, 7., px), fine = fb(P + 3., 80., px), sc = oc(vec3(P.x * 6., P.y * 170., P.z * 170.), 1., px * 130.); C = uColor * mix(.82, 1.08, mid); R = uRough + .16 * mid + .10 * sc; M = 1.; K = 0.; H = .00012 * sc + .0001 * fine;
    float ru = smoothstep(.60, .74, fb(P + 8., 4., px)); C = mix(C, vec3(.22, .10, .05), .6 * ru * uWear); R = mix(R, .8, ru * uWear); M *= 1. - .7 * ru * uWear;`,
  blade: `
    float sc = oc(vec3(P.x * 3., P.y * 260., P.z * 3.), 1., px * 200.), mid = fb(P, 11., px); C = uColor * mix(.9, 1.04, mid); R = uRough + .09 * sc + .12 * mid * mid; M = 1.; K = 0.; H = .00005 * sc;`,
  brass: `
    float big = fb(P, 2.6, px), mid = fb(P + 6., 22., px); C = mix(uColor, uColor * vec3(.42, .36, .28), smoothstep(.45, .72, .6 * big + .4 * mid) * uWear); R = .20 + .30 * mid; M = 1.; K = 0.; H = .0002 * mid;`,
  rust: `
    float big = fb(P, 2.3, px), mid = fb(P + 5., 15., px), fine = fb(P + 9., 95., px); C = mix(vec3(.070, .036, .024), vec3(.215, .098, .050), .55 * mid + .5 * fine) * mix(.6, 1.2, big); R = .86; M = .15; K = 0.; H = .0011 * fine + .0008 * mid;`,
  timber: `
    vec3 q = uAxis == 0 ? P : uAxis == 1 ? P.yxz : P.zyx; float warp = fb(q * vec3(.55, 2., 2.) + 3., 1.6, px); vec3 g = vec3(q.x * 1.1, q.yz * 26. + warp * 9.);
    float gr = fb(g, 1., px * 26.), fi = oc(vec3(q.x * 9., q.yz * 230.), 1., px * 230.), crack = smoothstep(.70, .80, fb(vec3(q.x * 1.6, q.yz * 34. + warp * 6.) + 13., 1., px * 34.)), big = fb(P + 2., 1.1, px);
    C = mix(uColor, uUnder, clamp(.15 + .75 * big + .35 * (gr - .5), 0., 1.) * uWear) * mix(.62, 1.22, gr) * mix(.9, 1.08, fi); C *= 1. - .78 * crack; R = .80 + .14 * gr; M = 0.; K = 0.; H = .0030 * gr + .0006 * fi - .005 * crack;
    float ends = smoothstep(.7, .95, abs(uAxis == 0 ? N.x : uAxis == 1 ? N.y : N.z)); C *= 1. - .38 * ends;`,
  stone: `
    float mid = fb(P, 24., px), fine = fb(P + 4., 120., px); C = uColor * mix(.72, 1.25, mid) * mix(.85, 1.15, fine); R = .86 + .1 * fine; M = 0.; K = 0.; H = .0018 * mid + .0010 * fine;`,
  rock: `
    vec3 q = W * uScale; q += 2.6 * (vec3(vn3(q * .21), vn3(q * .23 + 4.), vn3(q * .19 + 9.)) - .5);
    float bed_ = fb(vec3(q.x * .16, q.y * 1.15 + q.x * .22, q.z * .16), 1., px * uScale), cr = ridge(q * vec3(1., .62, 1.), .42, px * uScale), sm_ = ridge(q + 8., 2.1, px * uScale), fine = fb(q, 6.5, px * uScale), big = vn3(q * .07 + 3.);
    H = (1.05 * cr + .55 * bed_ + .26 * sm_ + .10 * fine) / uScale; C = mix(uUnder, uColor, smoothstep(.28, .72, .5 * bed_ + .5 * fine)) * mix(.55, 1.28, smoothstep(.12, .75, cr)) * mix(.8, 1.15, sm_); C = mix(C, C * vec3(1.18, .97, .78), .55 * smoothstep(.5, .75, big)); R = .92; M = 0.; K = 0.;`,
  snow: `
    vec2 w = mat2(.86, .50, -.50, .86) * W.xz; float dune = fb(vec3(w.x * .55, W.y * .4, w.y * 1.9), 1., px * 1.6), rip = fb(vec3(w.x * 2.2, 0., w.y * 9.) + 5. * dune, 1., px * 8.), gr = fb(W, 38., px), lump = fb(W + 3., 2.4, px);
    H = .22 * dune + .030 * rip * smoothstep(.36, .62, lump) + .0026 * gr + .16 * lump; C = uColor * mix(.90, 1.02, smoothstep(.25, .7, dune)) * mix(.955, 1.02, gr); C = mix(C, C * vec3(.90, .95, 1.02), smoothstep(.60, .36, .6 * dune + .4 * rip)); R = .74 + .16 * gr; M = 0.; K = 0.;
    // a steep face is a cut through old snowfalls: layers, some hard and blue, some soft; crumbs and cracks between them
    float st = 1. - smoothstep(.30, .62, abs(U.y)); if (st > .01) { float wv = fb(vec3(W.x * .5, W.y * .5, W.z * .5) + 5., 1., px), ly = W.y * 3.6 + 1.7 * wv, bd = vn3(vec3(floor(ly) * 7.3, 1., 2.)), fr = fract(ly), lip = smoothstep(0., .16, fr) * smoothstep(1., .90, fr), cb = fb(W + 11., 4.2, px), ck = ridge(W * vec3(1., .7, 1.), .9, px);
      float hs = .085 * bd + .05 * lip + .15 * cb + .05 * fb(W, 17., px) - .10 * smoothstep(.62, .86, ck); H = mix(H, hs, st); vec3 cs_ = uColor * mix(vec3(.66, .79, .97), vec3(1.0), clamp(.25 + .55 * bd + .75 * (cb - .35), 0., 1.)) * mix(.72, 1., lip); C = mix(C, cs_, st); }
    // single crystals that catch the sun
    float cs = 210.; vec3 ci = floor(W * cs), rr = ph33(ci); float spk = step(.9945, rr.x) * smoothstep(.0052, .0018, px); GL = spk;`,
  rope: `
    float tw = fract((P.x + P.y + P.z) * 38. + atan(N.z, N.y) * .32); float st = sin(tw * 6.2832); C = uColor * (.72 + .30 * st) * mix(.8, 1.15, fb(P, 60., px)); R = .95; M = 0.; K = 0.; H = .0022 * st;`,
  rubber: `float mid = fb(P, 14., px); C = uColor * mix(.8, 1.3, mid); R = .78 + .15 * mid; M = 0.; K = 0.; H = .0003 * mid;`,
  glass: `float mid = fb(P, 6., px); C = uColor; R = .03 + .10 * smoothstep(.5, .8, mid); M = 0.; K = 1.; H = 0.;`,
  enamel: `float mid = fb(P, 16., px), edge = smoothstep(20., 60., cv) * smoothstep(.55, .66, fb(P + 3., 30., px)); C = uColor * mix(.95, 1.03, mid); R = .16 + .06 * mid; M = 0.; K = 1.; H = .00006 * mid; C = mix(C, vec3(.02, .02, .03), edge * uWear); K *= 1. - edge;`,
  cloth: `float mid = fb(P, 10., px), th = oc(P * vec3(1., 1., 1.), 420., px); C = uColor * mix(.8, 1.1, mid) * mix(.85, 1.1, th); R = .95; M = 0.; K = 0.; H = .0005 * th + .002 * mid;`,
};
const BASE: Partial<Record<PbrKind, PbrOpts>> = { paint: { color: "#8d1f1a", under: "#5a4a3c", wear: 0.5 }, iron: { color: "#1b1b1e", wear: 0.6 }, steel: { color: "#b9bcc0", rough: 0.24, wear: 0.35 }, blade: { color: "#d9dde2", rough: 0.12 }, brass: { color: "#c8963e", wear: 0.7 }, timber: { color: "#5b3f29", under: "#8a8078", wear: 0.8 }, stone: { color: "#7d7770" }, rock: { color: "#8b8680", under: "#4d4a4b" }, snow: { color: "#eef3fb" }, rope: { color: "#b8935c" }, rubber: { color: "#18181a" }, glass: { color: "#0d151c" }, enamel: { color: "#b3201c", wear: 0.7 }, cloth: { color: "#6b5a48" }, rust: {} };
const pool = new Map<string, THREE.MeshPhysicalMaterial>();
/** one shared material per kind and options */
export function pbr(kind: PbrKind, opts: PbrOpts = {}): THREE.MeshPhysicalMaterial {
  const o = { color: "#888888", under: "#55504a", wear: 0.5, dirt: 0, dirtY: 1.1, snow: 0, axis: "x", scale: 1, rough: 0.3, seed: 0, ...BASE[kind], ...opts } as Required<PbrOpts>, key = kind + JSON.stringify({ ...o, clip: undefined }), hit = !opts.clip && pool.get(key); if (hit) return hit;
  const coat = kind === "paint" || kind === "enamel" || kind === "glass", m = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 1, metalness: 1, side: o.side ?? THREE.FrontSide, flatShading: !!opts.flat }); if (coat) { m.clearcoat = 1; m.clearcoatRoughness = kind === "paint" ? 0.12 : 0.05; } if (kind === "glass") { m.envMapIntensity = 1.6; } if (opts.clip) m.clippingPlanes = opts.clip;
  const col = new THREE.Color(o.color), un = new THREE.Color(o.under), dry = kind === "snow" || kind === "rock"; m.userData.pbr = kind;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uColor: { value: col }, uUnder: { value: un }, uWear: { value: o.wear }, uDirt: { value: o.dirt }, uDirtY: { value: o.dirtY }, uSnow: { value: o.snow }, uAxis: { value: "xyz".indexOf(o.axis) }, uScale: { value: o.scale }, uRough: { value: o.rough }, uSeed: { value: o.seed } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uSeed; varying vec3 vOP; varying vec3 vON; varying vec3 vWP; varying vec3 vWN;").replace("#include <begin_vertex>", `#include <begin_vertex>
      vOP = position + uSeed * 3.7; vON = normal; { vec4 w_ = vec4(position, 1.); vec3 n_ = normal;
      #ifdef USE_INSTANCING
        vOP += vec3(instanceMatrix[3].x * 1.7, instanceMatrix[3].z * 2.3, instanceMatrix[3].y); w_ = instanceMatrix * w_; n_ = mat3(instanceMatrix) * n_;
      #endif
      vWP = (modelMatrix * w_).xyz; vWN = mat3(modelMatrix) * n_; }`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      uniform vec3 uColor, uUnder; uniform float uWear, uDirt, uDirtY, uSnow, uScale, uRough; uniform int uAxis; varying vec3 vOP; varying vec3 vON; varying vec3 vWP; varying vec3 vWN; ${PBR_NOISE}
      vec3 C = vec3(.5); float R = .6, M = 0., H = 0., K = 0., GL = 0., SN = 0.;
      vec3 bump_(vec3 n, vec3 vp, float h, float cap){ vec3 sx = dFdx(vp), sy = dFdy(vp); float hx = dFdx(h), hy = dFdy(h); vec3 r1 = cross(sy, n), r2 = cross(n, sx); float d = dot(sx, r1); vec3 g = sign(d) * (hx * r1 + hy * r2); float l = length(g), a = abs(d) + 1e-9; if (l > cap * a) g *= cap * a / l; return normalize(a * n - g); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      { vec3 P = vOP, N = normalize(vON), W = vWP, U = normalize(vWN); float px = max(length(fwidth(vWP)) * .7, 1e-5), cv = length(fwidth(N)) / max(length(fwidth(vOP)), 1e-5); if (!(cv < 400.)) cv = 0.;
        ${BODY[kind]}
        ${kind === "stone" || kind === "rock" ? "" : ""}
        #ifdef USE_COLOR
          C *= vColor;
        #endif
        if (uDirt > 0.) { float d_ = fb(W, 3.1, px), a_ = smoothstep(uDirtY, .05, W.y + 1.3 * (d_ - .5)) * uDirt * mix(.55, 1.1, fb(P + 6., 14., px)); C = mix(C, vec3(.115, .092, .075) * mix(.7, 1.3, d_), clamp(a_, 0., .92)); R = mix(R, .92, a_); K *= 1. - clamp(1.3 * a_, 0., 1.); M *= 1. - a_; }
        ${dry && kind === "snow" ? "" : `if (uSnow > 0.) { float n_ = fb(W + 40., ${kind === "rock" ? ".9 * uScale" : "2.7"}, px), f_ = fb(W, ${kind === "rock" ? "5. * uScale" : "26."}, px); float up = U.y; ${kind === "rock" ? "vec3 g_ = vec3(dFdx(H), dFdy(H), 0.); up += 1.15 * (bed_ - .5) + .85 * (cr - .42) + .3 * (fine - .5);" : ""}
          float s_ = smoothstep(${kind === "rock" ? "1.13 - .72 * uSnow, 1.21 - .72 * uSnow" : "1.05 - .75 * uSnow, 1.14 - .70 * uSnow"}, up * ${kind === "rock" ? "1." : ".62"} + ${kind === "rock" ? ".22" : ".58"} * n_ + .12 * f_); SN = s_; C = mix(C, vec3(.86, .905, .97) * mix(.93, 1.03, f_), s_); R = mix(R, .8, s_); M *= 1. - s_; K *= 1. - s_; H = mix(H, ${kind === "rock" ? "H * .10 + .05 * n_" : ".004 * f_ + .006 * n_"}, s_); }`}
        diffuseColor.rgb = max(C, vec3(.002)); }`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(R, .04, 1.);").replace("#include <metalnessmap_fragment>", "float metalnessFactor = clamp(M, 0., 1.);")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n  normal = bump_(normal, -vViewPosition, H, ${kind === "rock" ? "1.6" : kind === "snow" ? ".9" : ".55"});`)
      .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\n material.clearcoat *= clamp(K, 0., 1.);\n#endif")
      // light that enters snow comes out blue in the shade and warm at the lit edge; crystals glint
      .replace("#include <opaque_fragment>", `${kind === "snow" ? "{ float gz = pow(max(dot(normalize(vViewPosition), normal), 0.), 2.); outgoingLight += GL * (1. - gz) * vec3(1.6, 1.55, 1.45) * step(.62, dot(outgoingLight, vec3(.333))); }" : ""}\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => "pbr2|" + kind; if (!opts.clip) pool.set(key, m); return m;
}
/** a lamp's glass: bright, warm in the middle */
export const lampGlow = (color = "#ffe6b0", k = 3) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });
