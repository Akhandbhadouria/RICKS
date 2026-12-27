// One bean on the stage: Move (moves.ts) + face -> meshes. Rebuilt per frame like the reference; materials live as long as the actor.
import * as T from "three";
import { AIR, MOODS, beanMaterial, inkMaterial, type BeanMood } from "./material";
import { add3, ap, buildBean, mix3, mul, mul3, roll, rot, sub3, tilt, unit, type BeanSpec, type V } from "./mesh";
import { LIMB, type Move } from "./moves";
export interface BeanFace { mood: BeanMood; blink?: number; talk?: number; look?: [number, number]; /** fury: red rises from the chin, 0..1 */ flush?: number }
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a: V) => Math.hypot(...a);
/** sag of a parabola with chord c and arc length L, so a soft limb keeps its length however it bends */
function sag(c: number, L: number) { if (L <= c * 1.0005) return 0; let a = 0, b = L; for (let i = 0; i < 30; i++) { const s = (a + b) / 2, r = Math.sqrt(16 * s * s + c * c), l = 0.5 * r + (s > 1e-6 ? c * c / (8 * s) * Math.log((4 * s + r) / c) : c / 2); if (l < L) a = s; else b = s; } return (a + b) / 2; }
const LEG = LIMB.thigh + LIMB.shin, ARM = 0.965;
/** displaced midpoint of a limb: bends toward `pole`, square to the chord */
function bow(a: V, b: V, L: number, pole: V): V { const d = sub3(b, a), c = Math.max(0.05, len(d)), u = mul3(d, 1 / c), p = unit(add3(pole, u, -dot(pole, u))); return add3(mix3(a, b, 0.5), p, sag(c, L)); }
/** a bean's features sit on the front of a ball, so in true profile the face is gone: turn the head up to 0.55 rad toward the lens there. Zero from the front and from behind, smooth between */
function lensTurn(yaw: number, lens: number) { const d = Math.atan2(Math.sin(lens - yaw), Math.cos(lens - yaw)), a = Math.abs(d), s = (p: number, q: number) => { const t = Math.min(1, Math.max(0, (a - p) / (q - p))); return t * t * (3 - 2 * t); }; return Math.sign(d) * 0.55 * s(0.7, 1.45) * (1 - s(1.75, 2.9)); }
export class Bean {
  root = new T.Group(); spec: BeanSpec; air: readonly [number, number]; body: T.ShaderMaterial; ink = inkMaterial(); private parts: T.Mesh[] = [];
  constructor(spec: BeanSpec, air: readonly [number, number] = AIR.noon) { this.spec = spec; this.air = air; this.body = beanMaterial(spec); this.root.name = "bean_" + spec.name; this.root.userData.vqSkip = true; }
  /** eye = camera position in the actor's units (D) */
  set(m: Move, f: BeanFace, eye: V) {
    const A = rot(m.turn), cheat = lensTurn(m.turn + m.head.turn, Math.atan2(eye[0] - m.hips[0], eye[2] - m.hips[2])), B = mul(A, roll(m.bank), tilt(m.lean)), H = mul(A, rot(m.head.turn + cheat), roll(m.head.tilt), tilt(-m.head.nod)), hip = m.hips as V, body = (x: number, y: number, z: number) => add3(ap(B, [x, y, z]), hip), fw = ap(A, [0, 0, 1]);
    const joints = { hp: [] as V[], knee: [] as V[], ankle: [] as V[], sh: [] as V[], elbow: [] as V[], hand: [] as V[] };
    const feet = m.feet.map((q, i) => { const d = i ? 1 : -1, y = q.heading + LIMB.splay * d, c = Math.cos(q.pitch), s = Math.sin(q.pitch), th = body(d * 0.144, 0.06, 0), reach = sub3(q.p as V, th), far = len(reach), ankle = q.plant === null && far > LEG * 0.995 ? add3(th, reach, LEG * 0.995 / far) : q.p as V, toe = add3(ankle, [Math.sin(y) * c * 0.222, -s * 0.222, Math.cos(y) * c * 0.222]), knee = bow(th, ankle, LEG, add3(add3(fw, ap(A, [0.3 * d, 0, 0])), [0, 0.35, 0])); joints.hp.push(th); joints.knee.push(knee); joints.ankle.push(ankle); return { ankle, toe, knee }; });
    const elbows: V[] = [], hands = m.hands.map((h, i) => { const d = i ? 1 : -1, sh = body((this.spec.look?.build ?? 0.36) * 0.92 * d, 0.872, 0.034), v = sub3(h as V, sh), l = len(v), max = ARM * 1.06, p = l > max ? add3(sh, v, max / l) : h as V, up = Math.min(1, Math.max(0, (p[1] - sh[1] + 0.35) / 0.7)); elbows.push(bow(sh, p, Math.max(ARM, Math.min(l, max) * 1.004), ap(B, [d * (0.62 + 0.25 * up), -0.25 - 0.5 * up, -0.72 + 0.35 * up]))); joints.sh.push(sh); joints.hand.push(p); return p; }); joints.elbow = elbows;
    const { mesh, head } = buildBean(this.spec, { hip, B, H, feet, hands, elbows, eye, hair: m.hair, hem: m.hem });
    for (const p of this.parts) { p.geometry.dispose(); this.root.remove(p); }
    const v = new Float32Array(mesh.v), all = new T.InterleavedBuffer(v, 11), at = (n: number, o: number) => new T.InterleavedBufferAttribute(all, n, o), split: [number[], number[]] = [[], []];
    for (let i = 0; i < mesh.i.length; i += 3) split[v[mesh.i[i] * 11 + 9] === 3 ? 1 : 0].push(mesh.i[i], mesh.i[i + 1], mesh.i[i + 2]);
    this.parts = split.map((ix, k) => { const g = new T.BufferGeometry(); g.setAttribute("position", at(3, 0)); g.setAttribute("normal", at(3, 3)); g.setAttribute("paint", at(3, 6)); g.setAttribute("kind", at(1, 9)); g.setAttribute("seed", at(1, 10)); g.setIndex(ix); const o = new T.Mesh(g, k ? this.ink : this.body); o.frustumCulled = false; o.castShadow = !k; o.userData.isInk = !!k; this.root.add(o); return o; });
    // natural hair (strands.ts): its own mesh, same material; the undercoat throws the shadow
    if (mesh.hair && mesh.hair.out.n) { const h = mesh.hair.out, hb = new T.InterleavedBuffer(h.v.subarray(0, h.n), 11), g = new T.BufferGeometry(); (["position", "normal", "paint", "kind", "seed"] as const).forEach((q, i) => g.setAttribute(q, new T.InterleavedBufferAttribute(hb, i < 3 ? 3 : 1, [0, 3, 6, 9, 10][i]))); g.setIndex(new T.BufferAttribute(new Uint32Array(h.i), 1)); const o = new T.Mesh(g, this.body); o.name = "hair"; o.frustumCulled = false; this.root.add(o); this.parts.push(o); }
    const u = this.body.uniforms; u.mood.value = MOODS.indexOf(f.mood); u.shut.value = f.blink ?? 0; u.talk.value = f.talk ?? 0; u.flush.value = f.flush ?? 0; u.look.value.set(...(f.look ?? [0, 0])); u.dawn.value = this.air[0]; u.storm.value = this.air[1];
    const W = (a: V) => new T.Vector3(...a); this.root.userData = { vqSkip: true, joints, hips: hip, head, move: m, soles: feet.map((q, i) => ({ side: i ? "L" : "R", heel: W(add3(q.ankle, [0, -0.041, 0])), toe: W(add3(q.toe, [0, -0.041, 0])), plant: m.feet[i].plant, on: m.feet[i].on })) }; return this.root;
  }
  /** take light, fog and tone curve from the scene: call before rendering. dir = direction TO the key light (default: the scene's shadow light).
   *  aces: the picture goes through three's ACES curve afterwards (the post chain); default: read from the renderer */
  light(gl: T.WebGLRenderer, s: T.Scene, dir?: T.Vector3, aces = gl.toneMapping === T.ACESFilmicToneMapping) {
    const u = this.body.uniforms, key = dir ? undefined : s.children.find((o) => o instanceof T.DirectionalLight && o.castShadow) as T.DirectionalLight | undefined; if (dir) u.light.value.copy(dir).normalize(); else if (key) u.light.value.subVectors(key.getWorldPosition(new T.Vector3()), key.target.getWorldPosition(new T.Vector3())).normalize();
    for (const m of [this.body, this.ink]) { m.uniforms.tone.value = aces ? 1 : 0; m.uniforms.expo.value = gl.toneMappingExposure; }
    if (s.fog instanceof T.Fog) { const c = s.fog.color.clone().convertLinearToSRGB(); u.fogC.value.set(c.r, c.g, c.b); u.fogR.value.set(s.fog.near, s.fog.far); }
  }
  dispose() { for (const p of this.parts) p.geometry.dispose(); this.body.dispose(); this.ink.dispose(); }
}
