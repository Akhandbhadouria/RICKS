// flat_tires · SEA WATER as light really treats it (references/environment.md §3): depth attenuation (red dies first, so shallows are turquoise and depth is blue), screen-space refraction of the bed,
// Fresnel, a planar reflection bent by the ripples, foam as lace that tears open, contact foam at the edge. Computed in the shader: no tile, no texture. Every number is a function of the frame.
import * as THREE from "three"; import { Reflector } from "three/examples/jsm/objects/Reflector.js";
const NOISE = /* glsl */ `
  float wh(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float wn(vec2 p){ vec2 i = floor(p), f = p - i; f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(wh(i), wh(i + vec2(1, 0)), f.x), mix(wh(i + vec2(0, 1)), wh(i + vec2(1, 1)), f.x), f.y); }
  // sharp little crests, wide troughs; every octave runs its own way and fades before it is smaller than a pixel
  float wavelets(vec2 p, float t, float px){ float s = 0.; float fr = .8, a = .115; mat2 R = mat2(.80, .60, -.60, .80); vec2 q = p; for (int i = 0; i < 6; i++) { float k = smoothstep(.55, .14, px * fr); if (k > .01) { float n = 1. - abs(2. * wn(q * fr * vec2(.72, 1.25) + vec2(.13 * t, -t * (.35 + .22 * float(i))) + float(i) * 7.3) - 1.); s += a * k * n * n; } fr *= 2.03; a *= .47; q = R * q; } return s; }
  vec2 lace(vec2 p){ vec2 b = floor(p), f = p - b; float d1 = 9., d2 = 9.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), o = vec2(wh(b + g), wh(b + g + 19.7)), r = g + o - f; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } return vec2(sqrt(d1), sqrt(d2) - sqrt(d1)); }`;
export class Sea {
  private mirror = new Reflector(new THREE.PlaneGeometry(), { textureWidth: 432, textureHeight: 768, clipBias: 0.003, multisample: 0 }); private back = new THREE.WebGLRenderTarget(720, 1280, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(720, 1280) }); private wet: THREE.Mesh[] = []; private done = -1; private F = 0;
  private U = { wT: { value: 0 }, planes: { value: new THREE.Vector2() }, behind: { value: this.back.texture }, bed: { value: this.back.depthTexture }, mirrorTex: { value: this.mirror.getRenderTarget().texture }, mirrorM: (this.mirror.material as THREE.ShaderMaterial).uniforms.textureMatrix };
  constructor() { this.mirror.rotation.x = -Math.PI / 2; }
  /** a mesh of water: attributes `foam` (0..1) and `thick` (metres of water straight down). `flat`: lies level, so the world is mirrored in it; a jet takes its reflections from the sky alone */
  material(flat: boolean) {
    const m = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.06, metalness: 0, ior: 1.33, side: flat ? THREE.FrontSide : THREE.DoubleSide, envMapIntensity: flat ? 0.25 : 1.3 });
    m.customProgramCacheKey = () => `flat_tires-sea-${flat}`; m.onBeforeCompile = (s) => { Object.assign(s.uniforms, this.U);
      s.vertexShader = "attribute float foam; attribute float thick; varying float vFoam; varying float vThick; varying vec3 vWp; varying vec4 vScr;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vFoam = foam; vThick = thick; vWp = position;").replace("#include <project_vertex>", "#include <project_vertex>\n vScr = gl_Position;");
      s.fragmentShader = `varying float vFoam; varying float vThick; varying vec3 vWp; varying vec4 vScr; uniform float wT; uniform vec2 planes; uniform sampler2D behind, bed, mirrorTex; uniform mat4 mirrorM; uniform mat3 normalMatrix;\n${NOISE}
        float depthAt(vec2 uv){ return planes.x * planes.y / (planes.y - texture2D(bed, uv).x * (planes.y - planes.x)); }\n` + s.fragmentShader.replace("#include <map_fragment>", `
        vec2 wp = ${flat ? "vWp.xz" : "vec2(vWp.x * 1.3 - wT * 3.2, vWp.y * 1.5 + vWp.z * .9)"}; float px = length(fwidth(wp)) * .7, e = max(.012, px * .8), calm = ${flat ? "mix(.30, 1., smoothstep(.02, .55, vThick))" : "1.1"};
        float h0 = wavelets(wp, wT, px); vec2 slope = calm * vec2(h0 - wavelets(wp + vec2(e, 0.), wT, px), h0 - wavelets(wp + vec2(0., e), wT, px)) / e; float lost = smoothstep(.02, .5, px);
        vec2 suv = vScr.xy / vScr.w * .5 + .5; float straight = max(0., depthAt(suv) - vScr.w); vec2 ruv = clamp(suv + slope * .10 * min(1., straight) / max(1., .35 * vScr.w), .001, .999); if (depthAt(ruv) < vScr.w) ruv = suv; float way = max(depthAt(ruv) - vScr.w, 0.); ${flat ? "way = max(way, vThick);" : "way = .30;"}
        ${flat ? "if (vThick + .035 * (wn(vWp.xz * 5.) - .5) + .012 * (wn(vWp.xz * 23.) - .5) < .004) discard;" : ""}
        // foam: a net of bubbles that tears open where there is little of it
        vec2 fp = wp + .30 * vec2(wn(wp * 1.7 + wT * .2), wn(wp * 1.7 + 9. - wT * .17)) + .07 * vec2(wn(wp * 7.), wn(wp * 7. + 5.)); vec2 l1 = lace(fp * 6.4 + vec2(0., -wT * .16)), l2 = lace(fp * 17. + 4.); float net = max(.9 * (1. - smoothstep(.0, .34, l1.y)), .8 * (1. - smoothstep(.02, .30, l2.y))), clot = .6 * wn(fp * 2.3 + 3.) + .4 * wn(fp * 7.1);
        float fo = clamp(vFoam + ${flat ? ".50 * smoothstep(.085, .0, vThick) + .30 * smoothstep(.16, .02, straight) * step(.25, vThick)" : "0."}, 0., 1.), white = smoothstep(1.02 - fo, 1.42 - fo, .58 * net + .62 * clot) ; white = max(white, smoothstep(.72, 1.05, fo) * (.72 + .28 * net)); white *= mix(1., .75, lost);
        vec3 T = exp(-way * vec3(1.05, .27, .20)) * exp(-way * .16); diffuseColor.rgb = mix(vec3(.018, .118, .150) * (1. - T) , vec3(.88, .92, .92) * (.80 + .20 * clot), white);`)
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(mix(.07, .26, lost), .85, white);")
        .replace("#include <normal_fragment_maps>", `normal = normalize(normal + normalMatrix * ${flat ? "vec3(slope.x, 0., slope.y)" : "vec3(slope.x, slope.y, slope.y) * .6"});`)
        .replace("#include <opaque_fragment>", `
        float grazing = 1. - clamp(abs(dot(normal, normalize(vViewPosition))), 0., 1.), fres = min(.78, .02 + .98 * pow(grazing, 5.)) * (1. - white); vec3 through = texture2D(behind, ruv).rgb;
        outgoingLight += through * T * (1. - fres) * (1. - white);
        ${flat ? "vec4 mp = mirrorM * vec4(vWp.x, -vWp.z, 0., 1.); vec2 muv = mp.xy / mp.w + vec2(slope.x * .16, -abs(slope.y) * .10 - .05 * lost * wn(vWp.xz * vec2(.05, .4))); vec3 refl = .5 * (texture2D(mirrorTex, clamp(muv, .002, .998)).rgb + texture2D(mirrorTex, clamp(muv + vec2(.002, .006), .002, .998)).rgb); outgoingLight += refl * fres;" : ""}
        #include <opaque_fragment>`); }; return m; }
  /** registers a mesh made with `material`: before the colour pass the world without water is drawn once, for what lies under it and what is mirrored in it */
  add(mesh: THREE.Mesh) { this.wet.push(mesh); const mine = mesh.material; mesh.onBeforeRender = (gl, scene, cam, geo, mat, group) => { if (scene.overrideMaterial || mat !== mine || this.done === this.F) return; this.done = this.F; const c = cam as THREE.PerspectiveCamera; this.U.planes.value.set(c.near, c.far); const rt = gl.getRenderTarget(), sh = gl.shadowMap.autoUpdate, seen = this.wet.map((w) => w.visible); this.wet.forEach((w) => { w.visible = false; }); gl.shadowMap.autoUpdate = false;
    try { (this.mirror.onBeforeRender as (...a: unknown[]) => void)(gl, scene, cam, geo, this.mirror.material, group); gl.setRenderTarget(this.back); gl.clear(); gl.render(scene, cam); } finally { gl.setRenderTarget(rt); gl.shadowMap.autoUpdate = sh; this.wet.forEach((w, i) => { w.visible = seen[i]; }); } }; }
  update(F: number, level: number) { this.F = F; this.done = -1; this.U.wT.value = F / 30; this.mirror.position.y = level; this.mirror.updateMatrixWorld(); }
}
