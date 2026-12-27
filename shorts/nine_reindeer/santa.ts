// Santa's own pieces on top of the bean from cast.json: drooping hat with fur and pompom, long beard, fur trim, belt, boots, green mittens.
// Same mesh builder, paint and ink line as the bean, so he belongs to the cast. Call dressSanta after BeanStage.frame, every frame.
import * as T from "three";
import type { Bean } from "../../kit/character/bean/actor"; import type { Move } from "../../kit/character/bean/moves";
import { Mesh, add3, ap, mix3, mul, roll, rot, tilt, unit, sub3, cross, type M3, type V } from "../../kit/character/bean/mesh"; import { CLOTH, LOCKS, SLOT, torso } from "../../kit/character/bean/look";
const line = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
/** the same small turn toward the lens as the bean's head (actor.ts) */
const lensTurn = (yaw: number, lens: number) => { const d = Math.atan2(Math.sin(lens - yaw), Math.cos(lens - yaw)), a = Math.abs(d), s = (p: number, q: number) => { const t = Math.min(1, Math.max(0, (a - p) / (q - p))); return t * t * (3 - 2 * t); }; return Math.sign(d) * 0.55 * s(0.7, 1.45) * (1 - s(1.75, 2.9)); };
export function dressSanta(bean: Bean, cam: T.Camera) {
  const u = bean.root.userData as { move: Move; head: V; hips: V; joints: Record<string, V[]> }, mv = u.move, w = bean.spec.look?.build ?? 0.36, e = bean.root.worldToLocal(cam.getWorldPosition(new T.Vector3()));
  const A = rot(mv.turn), cheat = lensTurn(mv.turn + mv.head.turn, Math.atan2(e.x - u.hips[0], e.z - u.hips[2])), B = mul(A, roll(mv.bank), tilt(mv.lean)), H = mul(A, rot(mv.head.turn + cheat), roll(mv.head.tilt), tilt(-mv.head.nod));
  const m = new Mesh(), at = (v: V): V => add3(ap(H, v), u.head), body = (v: V): V => add3(ap(B, v), u.hips);
  const tube = (P: V[], r: number[], kind: number, slot: number) => { const ang = line(0, 2 * Math.PI, 25); m.add(P.map((p, i) => { const d = unit(sub3(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])), x = unit(cross(d, [0, 0, 1])), z = cross(x, d); return ang.map((a): V => at(add3(add3(p, x, Math.sin(a) * r[i]), z, Math.cos(a) * r[i]))); }), kind, slot); };
  // hat: rises, folds over to his left and hangs
  const sway = mv.hair * 0.12, path = (t: number): V => { const a: V = [0, 0.24, -0.02], b: V = [0.02, 0.98, -0.06], c: V = [0.62 + sway, 0.86, -0.04], d: V = [0.74 + sway, 0.3, 0.02], q = (p: V, s: V) => mix3(p, s, t); return q(q(q(a, b), q(b, c)), q(q(b, c), q(c, d))); };
  const T0 = line(0, 1, 20); tube(T0.map(path), T0.map((t) => 0.615 * (1 - t) ** 0.8 * (1 - 0.12 * t) + 0.055), CLOTH, SLOT.hat); m.ball(at(add3(path(1), [0, -0.06, 0])), 0.125, CLOTH, SLOT.band, H, 17, 13);
  m.shape(at([0, 0, 0]), [0.62, 0.64, 0.63, 0.57, 0.45, 0.2], [0.2, 0.28, 0.4, 0.54, 0.66, 0.74], CLOTH, SLOT.hat, H, 41);   // the crown covers every curl
  for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * Math.PI; m.ball(at([Math.sin(a) * 0.61, 0.225, Math.cos(a) * 0.6]), [0.145, 0.105, 0.1], CLOTH, SLOT.band, mul(H, rot(a)), 15, 11); }
  // beard: a long pointed bib of locks hanging from the jaw, over the coat
  for (const [x, y, z, sx, sy, r] of [[-0.3, -0.42, 0.24, 0.13, 0.2, -0.35], [0.3, -0.42, 0.24, 0.13, 0.2, 0.35], [-0.17, -0.54, 0.32, 0.14, 0.24, -0.16], [0.17, -0.54, 0.32, 0.14, 0.24, 0.16], [0, -0.62, 0.36, 0.15, 0.3, 0]] as number[][]) m.ball(at([x, y, z]), [sx, sy, 0.1], LOCKS, SLOT.hair, mul(H, roll(r)), 19, 13);
  for (const d of [-1, 1]) m.ball(at([d * 0.115, -0.135, 0.485]), [0.125, 0.045, 0.05], LOCKS, SLOT.hair, mul(H, rot(d * 0.24), roll(-d * 0.3)), 17, 11);
  // coat: belt and buckle, fur down the front and round the hem
  const on = (a: number, y: number, off = 0): V => { const r = torso(y) * w * 1.0 + off; return body([r * Math.sin(a), y, r * Math.cos(a) * 0.84]); };
  m.shape(u.hips, [torso(0.36) * w + 0.02, torso(0.36) * w + 0.03, torso(0.47) * w + 0.03, torso(0.47) * w + 0.02], [0.35, 0.36, 0.47, 0.48], CLOTH, SLOT.bag, B, 41, 0.86);
  m.ball(on(0, 0.415, 0.035), [0.1, 0.085, 0.025], CLOTH, SLOT.metal, B, 5, 5);
  for (const y of [0.24, 0.12, 0.56, 0.68, 0.8, 0.92]) m.ball(on(0, y, 0.005), [0.07, 0.075, 0.035], CLOTH, SLOT.band, B, 13, 9);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * Math.PI, r = w * 1.075 + 0.075; m.ball(body([r * Math.sin(a), -0.31, r * Math.cos(a) * 0.86]), [0.125, 0.075, 0.07], CLOTH, SLOT.band, mul(B, rot(a)), 13, 9); }
  // boots with fur tops, mittens
  [0, 1].forEach((i) => { const a = u.joints.ankle[i], k = u.joints.knee[i], h = u.joints.hp[i], j = mix3(a, k, 0.55); m.leg(a, k, h, SLOT.shoes, 0.088, CLOTH, 0, 0.26); m.ball(j, [0.115, 0.05, 0.115], CLOTH, SLOT.band, B, 15, 9);
    const f = u.joints.ankle[i], turn = mv.feet[i].heading; m.ball(add3(f, ap(rot(turn), [0, 0.015, 0.11])), [0.095, 0.07, 0.17], CLOTH, SLOT.shoes, rot(turn), 15, 11);
    m.ball(u.joints.hand[i], 0.108, CLOTH, SLOT.accent, B, 15, 11); });
  bean.root.children.filter((o) => o.name === "santa").forEach((o) => { (o as T.Mesh).geometry.dispose(); bean.root.remove(o); });
  const v = new Float32Array(m.v), all = new T.InterleavedBuffer(v, 11), q = (n: number, o: number) => new T.InterleavedBufferAttribute(all, n, o), split: [number[], number[]] = [[], []];
  for (let i = 0; i < m.i.length; i += 3) split[v[m.i[i] * 11 + 9] === 3 ? 1 : 0].push(m.i[i], m.i[i + 1], m.i[i + 2]);
  split.forEach((ix, k) => { const g = new T.BufferGeometry(); g.setAttribute("position", q(3, 0)); g.setAttribute("normal", q(3, 3)); g.setAttribute("paint", q(3, 6)); g.setAttribute("kind", q(1, 9)); g.setAttribute("seed", q(1, 10)); g.setIndex(ix); const o = new T.Mesh(g, k ? bean.ink : bean.body); o.name = "santa"; o.frustumCulled = false; o.castShadow = !k; o.userData.isInk = !!k; bean.root.add(o); });
}
export type { M3 };
