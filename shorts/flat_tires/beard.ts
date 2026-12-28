// flat_tires · THE DRIVER'S BEARD AND THE EXTRAS ON HIS CLOTHES. The kit only paints a beard on the face; this film's driver has a long, bushy one (the owner, 2026-12-28).
// Made of the kit's own hair strands and drawn with his own material, only for the people named in LONG, only in this film. cast.ts loads it, so the cast sheet and the film get the same beard.
import * as T from "three"; import { Bean } from "../../kit/character/bean/actor"; import { CLOTH, LOCKS, SLOT } from "../../kit/character/bean/look"; import { HairBuffer, type HairStore } from "../../kit/character/bean/strands";
import { I3, Mesh, add3, ap, mul, roll, rot, tilt, type M3, type V } from "../../kit/character/bean/mesh";
const LONG = new Set(["driver"]), { sin, cos, PI, abs, sqrt, max, min } = Math, sm = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** the same turn toward the lens as the head itself (actor.ts) */
const lensTurn = (yaw: number, lens: number) => { const d = Math.atan2(sin(lens - yaw), cos(lens - yaw)), a = abs(d), s = (p: number, q: number) => sm(p, q, a); return Math.sign(d) * 0.55 * s(0.7, 1.45) * (1 - s(1.75, 2.9)); };
const ROWS = 15, COLS = 61, TIP = -0.70;
/** in head units: the roots lie on the jaw (below the mouth, up to the ears), the tips hang over the chest */
const GRID: V[][] = Array.from({ length: ROWS }, (_, i) => { const u = i / (ROWS - 1); return Array.from({ length: COLS }, (_, j): V => {
  const t = j / (COLS - 1) * 2 * PI, s = sin(t), c = cos(t), x = abs(s) * 0.5, front = sm(-0.15, 0.25, c), yT = mix(-0.40, mix(-0.335, -0.06, sm(0.17, 0.46, x)), front), r0 = sqrt(max(0.05, 1 - (yT / 0.49) ** 2));
  const root: V = [0.515 * r0 * s, yT, 0.505 * r0 * (c > 0 ? c : c * 0.2)], w = u < 0.45 ? mix(0.47, 0.44, u / 0.45) : 0.44 * (1 - ((u - 0.45) / 0.56) ** 1.7) + 0.02, k = sm(0, 0.4, u);
  const free: V = [w * s, mix(-0.24, TIP, u) + 0.06 * (1 - c) * (1 - u), 0.21 + 0.12 * sin(PI * min(1, u * 1.1)) + (c > 0 ? 0.24 : 0.16) * c * (0.35 + 0.65 * w / 0.47)];
  return [mix(root[0], free[0], k), mix(root[1], free[1], k), mix(root[2], free[2], k)]; }); }).reverse(); // tips first, like the kit's hair: the normals then point outward
const stores = new WeakMap<Bean, HairStore>(), P = Bean.prototype as Bean & { bearded?: boolean };
if (!P.bearded) { P.bearded = true; const set = P.set;
  P.set = function (this: Bean, m, f, eye) {
    const root = set.call(this, m, f, eye); if (!LONG.has(this.spec.name)) return root;
    const A = rot(m.turn), cheat = lensTurn(m.turn + m.head.turn, Math.atan2(eye[0] - m.hips[0], eye[2] - m.hips[2])), B = mul(A, roll(m.bank), tilt(m.lean)), H = mul(A, rot(m.head.turn + cheat), roll(m.head.tilt), tilt(-m.head.nod)), head = root.userData.head as V, g = this.spec.ratio / 1.05;
    // the lower half follows the chest, so a turned head does not push the beard into the body
    const at = (R: M3, S: M3, h: V) => GRID.map((r) => r.map((v): V => { const q: V = [v[0] * g, v[1], v[2]], k = 0.55 * sm(-0.4, TIP, v[1]), a = ap(R, q), b = ap(S, q); return add3([mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)], h); }));
    const flow = { root: ROWS - 1, tip: 0, over: 0.12, drift: 0.02, clumps: 24, dens: 1500, least: 0.4 }, build = (R: M3, S: M3, h: V, e: V, store: HairStore) => { const q = new Mesh(); q.cloth = true; q.hair = { eye: e, store, id: 900, out: new HairBuffer() }; q.add(at(R, S, h), LOCKS, SLOT.hair, { uv: GRID, flow }); return q; };
    let store = stores.get(this); if (!store) { stores.set(this, store = new Map()); build(I3, I3, [0, 2.9, 0], [0, 2.5, 9], store); } // drawn once in a fixed pose: every render tab gets the same strands
    const mesh = build(H, B, head, eye, store), J = root.userData.joints as Record<"hp" | "knee" | "ankle" | "sh" | "elbow" | "hand", V[]>, parts = (this as unknown as { parts: T.Mesh[] }).parts, ink = (this as unknown as { ink: T.Material }).ink;
    // sewn-on details of his work clothes: yellow bands and navy cuffs on the sleeves, bands on the trousers, boot shafts, a spanner in the belt
    for (const i of [0, 1]) { mesh.leg(J.sh[i], J.elbow[i], J.hand[i], SLOT.band, 0.054, CLOTH, 0.36, 0.45); mesh.leg(J.sh[i], J.elbow[i], J.hand[i], SLOT.accent, 0.050, CLOTH, 0.80, 0.90);
      mesh.leg(J.ankle[i], J.knee[i], J.hp[i], SLOT.band, 0.070, CLOTH, 0.30, 0.37); mesh.leg(J.ankle[i], J.knee[i], J.hp[i], SLOT.shoes, 0.072, CLOTH, 0.01, 0.15); }
    const w = this.spec.look!.build!, on = (x: number, y: number, z: number) => add3(ap(B, [x, y, z]), m.hips as V); mesh.rod(on(-w * 0.62, 0.10, w * 0.80), on(-w * 0.66, 0.40, w * 0.80), 0.017, CLOTH, SLOT.metal, 10); for (const d of [-1, 1]) mesh.ball(on(-w * 0.665 + d * 0.030, 0.425, w * 0.80), [0.017, 0.040, 0.02], CLOTH, SLOT.metal, B, 9, 7);
    const put = (v: Float32Array, ix: number[], mat: T.Material, shadow: boolean) => { const all = new T.InterleavedBuffer(v, 11), geo = new T.BufferGeometry(); (["position", "normal", "paint", "kind", "seed"] as const).forEach((n, i) => geo.setAttribute(n, new T.InterleavedBufferAttribute(all, i < 3 ? 3 : 1, [0, 3, 6, 9, 10][i]))); geo.setIndex(new T.BufferAttribute(new Uint32Array(ix), 1)); const o = new T.Mesh(geo, mat); o.name = "beard"; o.frustumCulled = false; o.castShadow = shadow; o.userData.isInk = mat === ink; root.add(o); parts.push(o); };
    const v = new Float32Array(mesh.v), split: [number[], number[]] = [[], []]; for (let i = 0; i < mesh.i.length; i += 3) split[v[mesh.i[i] * 11 + 9] === 3 ? 1 : 0].push(mesh.i[i], mesh.i[i + 1], mesh.i[i + 2]);
    put(v, split[0], this.body, true); put(v, split[1], ink, false); const h = mesh.hair!.out; put(h.v.slice(0, h.n), h.i, this.body, false); return root; }; }
