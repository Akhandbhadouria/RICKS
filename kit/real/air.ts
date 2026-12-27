// KIT · REAL AIR: a photographic sky with high thin cloud, the light it throws on metal (environment map) and soft lit vapour (steam, powder snow, dust).
import * as THREE from "three"; import { PBR_NOISE } from "./pbr";
export type SkyLook = { top: string; mid: string; low: string; ground: string; cloud: number; sun: [number, number, number]; glow: string };
export const ALPINE: SkyLook = { top: "#0b4fb8", mid: "#2f86e0", low: "#a9d0ee", ground: "#dfe8f4", cloud: 0.85, sun: [0.2, 0.5, 0.84], glow: "#ffe0b0" };
const SKY = /* glsl */ `varying vec3 vD; uniform vec3 uT, uM, uL, uG, uS, uW; uniform float uC, uTime, uDim; ${PBR_NOISE}
  float f5(vec3 p){ return .5 * vn3(p) + .25 * vn3(p * 2.1 + 3.) + .125 * vn3(p * 4.3 + 7.) + .0625 * vn3(p * 8.7 + 1.) + .03125 * vn3(p * 17.5 + 5.); }
  void main(){ vec3 d = normalize(vD); float h = d.y; vec3 c = mix(uL, uM, smoothstep(0., .26, h)); c = mix(c, uT, smoothstep(.18, .85, h));
    if (h > .0) { vec2 uv = d.xz / (h + .34); uv = mat2(.80, .60, -.60, .80) * uv; uv.x += uTime; vec2 q = vec2(uv.x * .55, uv.y * 1.7); float w = f5(vec3(q * 1.1, 2.)); 
      float fil = f5(vec3(q.x * 1.3 + 2.2 * w, q.y * 2.8 + 3.0 * w, 5.)), veil = f5(vec3(uv * .42 + 9., 1.)); float a = smoothstep(.48, .92, .60 * fil + .48 * veil) * smoothstep(.015, .16, h); a = pow(a, 1.15);
      c = mix(c, mix(vec3(.80, .88, 1.), vec3(1.12, 1.08, 1.02), smoothstep(.45, .75, fil)), clamp(a * uC, 0., .92)); }
    float s = max(dot(d, uS), 0.); c += uW * (.10 * pow(s, 5.) + .35 * pow(s, 60.)); if (h < 0.) c = mix(uL, uG, smoothstep(0., -.12, h)); gl_FragColor = vec4(c * uDim, 1.); }`;
export class RealSky {
  dome: THREE.Mesh; env: THREE.Texture | null = null; u: Record<string, { value: unknown }>; dir: THREE.Vector3; private mat: THREE.ShaderMaterial;
  constructor(public scene: THREE.Object3D, public look: SkyLook = ALPINE) { this.dir = new THREE.Vector3(...look.sun).normalize(); const C = (h: string) => ({ value: new THREE.Color(h) }); this.u = { uT: C(look.top), uM: C(look.mid), uL: C(look.low), uG: C(look.ground), uW: C(look.glow), uS: { value: this.dir }, uC: { value: look.cloud }, uTime: { value: 0 }, uDim: { value: 1 } };
    this.mat = new THREE.ShaderMaterial({ uniforms: this.u as never, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z = gl_Position.w; }", fragmentShader: SKY });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(800, 48, 32), this.mat); this.dome.frustumCulled = false; this.dome.renderOrder = -5; this.dome.userData.noInk = this.dome.userData.vqSkip = this.dome.userData.realSky = true; scene.add(this.dome); }
  /** sky + bright ground as the light on every reflecting surface */
  bake(gl: THREE.WebGLRenderer) { const s = new THREE.Scene(), d = new THREE.Mesh(this.dome.geometry, this.mat); s.add(d); const sun = new THREE.Mesh(new THREE.SphereGeometry(26, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff0d0").multiplyScalar(14) })); sun.position.copy(this.dir).multiplyScalar(500); s.add(sun); const pm = new THREE.PMREMGenerator(gl); this.env = pm.fromScene(s, 0.004, 0.1, 2000).texture; pm.dispose(); return this.env; }
  update(F: number, cam: THREE.Camera, dim = 1) { this.dome.position.copy(cam.position); this.u.uTime.value = F * 0.00035; this.u.uDim.value = dim; }
}
// ---- vapour --------------------------------------------------------------------------------------------------------------------------------
export type Puff = { x: number; y: number; z: number; /** radius, m */ r: number; /** density 0..1 */ a: number; /** stable id: its shape */ id: number; /** 0 fresh and tight .. 1 old and torn */ age: number; /** 1 white steam or snow, 0 black smoke */ tone?: number };
/** soft clouds: each puff is a lit, eroded ball of noise, drawn back to front. Same frame, same picture */
export class Vapour {
  mesh: THREE.InstancedMesh; private A: THREE.InstancedBufferAttribute; private u: Record<string, { value: unknown }>;
  constructor(root: THREE.Object3D, public max = 700, o: { lit?: string; shade?: string } = {}) { const g = new THREE.PlaneGeometry(2, 2); this.A = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); g.setAttribute("puff", this.A);
    this.u = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uS: { value: new THREE.Vector3(...ALPINE.sun).normalize() }, uLit: { value: new THREE.Color(o.lit ?? "#fff3e2").multiplyScalar(2.0) }, uSh: { value: new THREE.Color(o.shade ?? "#86a9e0").multiplyScalar(0.95) }, uDim: { value: 1 } };
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: this.u as never, vertexShader: `attribute vec4 puff; varying vec2 q; varying vec4 vP; varying vec3 vR, vU, vF; \n#include <fog_pars_vertex>\n void main(){ q = position.xy; vP = puff; vec4 c = modelViewMatrix * instanceMatrix * vec4(0., 0., 0., 1.); float r = length(instanceMatrix[0].xyz); vec4 mvPosition = c + vec4(q * r, r * .35, 0.); vR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); vU = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); vF = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]); gl_Position = projectionMatrix * mvPosition; \n#include <fog_vertex>\n }`,
      fragmentShader: `varying vec2 q; varying vec4 vP; varying vec3 vR, vU, vF; uniform vec3 uS, uLit, uSh; uniform float uDim; \n#include <common>\n#include <fog_pars_fragment>\n ${PBR_NOISE}
        float den(vec3 p){ return .5 * vn3(p) + .27 * vn3(p * 2.2 + 3.) + .15 * vn3(p * 4.6 + 7.) + .08 * vn3(p * 9.7 + 2.); }
        void main(){ float r2 = dot(q, q); if (r2 > 1.) discard; float z = sqrt(1. - r2); vec3 o = vec3(q, z), s = vec3(vP.y * 13.7, vP.y * 7.3, vP.y * 3.1), p = o * mix(1.5, 2.1, vP.z) + s; float n = den(p), n2 = den(p + .22 * vec3(dot(uS, vR), dot(uS, vU), dot(uS, vF)));
          float body = 1. - sqrt(r2), a = smoothstep(.0, .62, body * 1.5 + (n - .5) * mix(1.9, 2.9, vP.z) - .22 - .20 * vP.z) * vP.x; if (a < .004) discard;
          vec3 N = normalize(vR * q.x + vU * q.y + vF * z); float l = clamp(.5 + .5 * dot(N, uS) + 2.4 * (n - n2), 0., 1.); vec3 c = mix(uSh, uLit, smoothstep(.34, .98, l)) * mix(.62, 1.06, smoothstep(.32, .62, n)) * mix(vec3(.055, .05, .05), vec3(1.), vP.w); gl_FragColor = vec4(c * uDim, a); \n#include <fog_fragment>\n }` });
    this.mesh = new THREE.InstancedMesh(g, m, max); this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; this.mesh.userData.noInk = this.mesh.userData.vqSkip = true; root.add(this.mesh); }
  sun(d: THREE.Vector3, dim = 1) { (this.u.uS.value as THREE.Vector3).copy(d); this.u.uDim.value = dim; }
  draw(list: Puff[], cam: THREE.Camera) { const c = cam.position, L = list.filter((p) => p.a > 0.004 && p.r > 0.005).map((p) => ({ p, d: (p.x - c.x) ** 2 + (p.y - c.y) ** 2 + (p.z - c.z) ** 2 })).sort((a, b) => b.d - a.d || a.p.id - b.p.id).slice(-this.max), M = new THREE.Matrix4(); L.forEach(({ p, d }, i) => { this.mesh.setMatrixAt(i, M.makeScale(p.r, p.r, p.r).setPosition(p.x, p.y, p.z)); const near = Math.min(1, Math.max(0, (Math.sqrt(d) - 0.4 * p.r) / (0.9 + p.r))); this.A.setXYZW(i, p.a * near, p.id % 97, p.age, p.tone ?? 1); }); this.mesh.count = L.length; this.mesh.instanceMatrix.needsUpdate = true; this.A.needsUpdate = true; }
}
