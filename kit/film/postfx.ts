// KIT · POST EFFECTS (merged 2026-12-15 from the tent_hideout R&D, iter17): a three.js EffectComposer chain used by kit/film/Short.tsx
// when a FilmSpec has quality "vq1" (the default). render → ambient occlusion (GTAO) → bloom → depth of field → tone map → glow → grade.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";

export type Grade = {
  sat: number; vib: number; contrast: number; lift: [number, number, number]; gain: [number, number, number];
  shadowTint: [number, number, number]; hiTint: [number, number, number]; split: number;
  vignette: number; vigColor: [number, number, number]; gamma: number;
};
export type FX = {
  ao?: { radius: number; distanceFalloff: number; thickness: number; scale: number; blend: number; /** round 3: keep opaque character shaders (v5) in the AO pass */ charShaders?: boolean };
  bloom?: { strength: number; radius: number; threshold: number };
  dof?: { aperture: number; maxblur: number; /** blur only what is BEHIND the focus (characters and foreground stay sharp) */ bgOnly?: boolean };
  /** soft diffusion glow in display space (after tone mapping): gentle halation on bright areas */ glow?: { strength: number; radius: number; threshold: number };
  grade?: Grade;
  toneMapping?: THREE.ToneMapping; exposure?: number;
};

const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uSat: { value: 1 }, uVib: { value: 0 }, uCon: { value: 0 }, uLift: { value: new THREE.Vector3() }, uGain: { value: new THREE.Vector3(1, 1, 1) },
    uSh: { value: new THREE.Vector3() }, uHi: { value: new THREE.Vector3() }, uSplit: { value: 0 }, uVig: { value: 0 }, uVigC: { value: new THREE.Vector3() }, uGamma: { value: 1 }, uAspect: { value: 9 / 16 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uSat, uVib, uCon, uSplit, uVig, uGamma, uAspect; uniform vec3 uLift, uGain, uSh, uHi, uVigC; varying vec2 vUv;
    void main(){ vec4 t = texture2D(tDiffuse, vUv); vec3 c = t.rgb;
      c = uLift + c * (uGain - uLift); c = pow(max(c, 0.0), vec3(1.0 / uGamma));
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      // split tone: cool in the shadows, warm in the highlights
      float sh = 1.0 - smoothstep(0.0, 0.55, l), hi = smoothstep(0.45, 1.0, l);
      c += uSplit * (uSh * sh + uHi * hi);
      // S-curve contrast
      c = mix(c, c * c * (3.0 - 2.0 * c), uCon);
      l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), s = mx - mn;
      c = mix(vec3(l), c, uSat + uVib * (1.0 - s));
      // vignette (elliptical, coloured)
      vec2 d = (vUv - 0.5) * vec2(1.0, 1.0 / uAspect) * vec2(1.0, uAspect); float r = length((vUv - 0.5) * vec2(1.15, 0.95));
      float v = smoothstep(0.32, 0.78, r) * uVig; c = mix(c, uVigC, v);
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), t.a); }`,
};

/** One invalid pixel (NaN / infinity from a material) grows into a big black square in the bloom and blur: fill it from its good neighbours first.
 *  Every valid pixel passes through unchanged. */
const GuardShader = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
    bool ok(vec4 c){ return !any(isnan(c)) && !any(isinf(c)) && all(lessThan(abs(c), vec4(6.0e4))); }
    void main(){ ivec2 p = ivec2(gl_FragCoord.xy), hi = textureSize(tDiffuse, 0) - 1; vec4 c = texelFetch(tDiffuse, p, 0);
      if (!ok(c)) { vec4 s = vec4(0.0); float n = 0.0; for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec4 q = texelFetch(tDiffuse, clamp(p + ivec2(x, y), ivec2(0), hi), 0); if (ok(q)) { s += q; n += 1.0; } } c = n > 0.0 ? s / n : vec4(0.0, 0.0, 0.0, 1.0); }
      gl_FragColor = c; }`,
};

export class PostChain {
  composer: EffectComposer; ao?: GTAOPass; bloom?: UnrealBloomPass; dof?: BokehPass; grade?: ShaderPass;
  constructor(public gl: THREE.WebGLRenderer, public scene: THREE.Scene, public cam: THREE.PerspectiveCamera, w: number, h: number, public fx: FX) {
    const pr = gl.getPixelRatio();
    const rt = new THREE.WebGLRenderTarget(w * pr, h * pr, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(gl, rt); this.composer.setPixelRatio(pr); this.composer.setSize(w, h);
    this.composer.addPass(new RenderPass(scene, cam)); this.composer.addPass(new ShaderPass(GuardShader));
    if (fx.ao) { const a = new GTAOPass(scene, cam, w * pr, h * pr); a.output = GTAOPass.OUTPUT.Default; a.blendIntensity = fx.ao.blend;
      a.updateGtaoMaterial({ radius: fx.ao.radius, distanceExponent: 1, thickness: fx.ao.thickness, scale: fx.ao.scale, samples: 16, distanceFallOff: fx.ao.distanceFalloff, screenSpaceRadius: false });
      a.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
      // the AO depth/normal pass must not see the inverted-hull ink (BackSide), transparent things or sprites: they came out as solid ghosts
      const cache = new Map<THREE.Object3D, boolean>();
      // round 3: v5 characters are drawn with opaque custom shaders: they must stay in the AO pass (else the ground's AO is painted on them)
      const chars = new Set<THREE.Object3D>();
      a.overrideVisibility = () => { chars.clear(); scene.traverse((o) => { if (o.userData.vqSkip) o.traverse((c) => chars.add(c)); });
        scene.traverse((o) => { cache.set(o, o.visible); const m = (o as THREE.Mesh).material as THREE.Material | undefined;
        const shader = !!m && !Array.isArray(m) && (m as THREE.ShaderMaterial).isShaderMaterial && !(fx.ao!.charShaders && chars.has(o));
        if ((o as THREE.Points).isPoints || (o as THREE.Line).isLine || (o as THREE.Sprite).isSprite || o.userData.isInk || (m && !Array.isArray(m) && (shader || m.transparent || m.side === THREE.BackSide || !m.depthWrite))) o.visible = false; }); };
      a.restoreVisibility = () => { scene.traverse((o) => { const v = cache.get(o); if (v !== undefined) o.visible = v; }); cache.clear(); };
      // DoubleSide: open shells (the robe skirt) are drawn two-sided; with FrontSide only, the legs showed through it
      (a as unknown as { normalMaterial: THREE.Material }).normalMaterial.side = THREE.DoubleSide;
      this.ao = a; this.composer.addPass(a); }
    if (fx.bloom) { this.bloom = new UnrealBloomPass(new THREE.Vector2(w * pr, h * pr), fx.bloom.strength, fx.bloom.radius, fx.bloom.threshold); this.composer.addPass(this.bloom); }
    if (fx.dof) { this.dof = new BokehPass(scene, cam, { focus: 10, aperture: fx.dof.aperture, maxblur: fx.dof.maxblur });
      if (fx.dof.bgOnly) { const mm = (this.dof as unknown as { materialBokeh: THREE.ShaderMaterial }).materialBokeh; mm.fragmentShader = mm.fragmentShader.replace("float factor = ( focus + viewZ );", "float factor = min( focus + viewZ, 0.0 );"); mm.needsUpdate = true; }
      this.composer.addPass(this.dof); }
    this.composer.addPass(new OutputPass());
    if (fx.glow) this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(w * pr, h * pr), fx.glow.strength, fx.glow.radius, fx.glow.threshold));
    if (fx.grade) { const g = new ShaderPass(GradeShader), G = fx.grade, u = g.uniforms;
      u.uSat.value = G.sat; u.uVib.value = G.vib; u.uCon.value = G.contrast; u.uLift.value.set(...G.lift); u.uGain.value.set(...G.gain); u.uSh.value.set(...G.shadowTint); u.uHi.value.set(...G.hiTint);
      u.uSplit.value = G.split; u.uVig.value = G.vignette; u.uVigC.value.set(...G.vigColor); u.uGamma.value = G.gamma; u.uAspect.value = w / h; this.grade = g; this.composer.addPass(g); }
  }
  render(focus: number) {
    if (this.dof) (this.dof.uniforms as Record<string, { value: number }>).focus.value = focus;
    this.composer.render();
  }
}
