// nine_reindeer · THE ACTING: the hero, Santa and the herder as PURE functions of the frame. Everything the nine do is in herd.ts; hats, props in hands: sets.ts.
import type { Actor, Prop } from "../../kit/film/acting";
import { Performer, LIMB, type FootState, type Move } from "../../kit/character/bean/moves";
import { perform, toPose } from "../../kit/character/bean/style";
import { local, type Face, type Pose3 } from "../../kit/character/skeleton";
import { faceChange, ramp } from "../../kit/character/motion";
import { HERO, SANTA, HERDER, B_ANGRY, B_DETERMINED, B_LAUGH, B_LOOK_UP, B_NEUTRAL, B_SAD, B_SMILE, B_SQUINT, B_SURPRISED } from "./cast";
import { CAMP, CLIMB_TOP, D_SCALE, DRIFT, E, HIDE, PINE, RUN, SANTA_AT, SENT, SIGN, leanAt, lerp, smooth, wordOf, type V3 } from "./layout";
import { heroHome } from "./herd";
export type { Actor, Prop };
const D = (m: number) => m / D_SCALE, D2 = (p: readonly number[]): [number, number] => [D(p[0]), D(p[1])], S = (f: number) => f / 30;
/** a body that is not standing: hips in metres; feet and hands as (right, up, front) from the hips in D */
function body(o: { hips: V3; turn: number; lean?: number; bank?: number; feet: [V3, V3]; hands: [V3, V3]; toe?: number; head?: { turn?: number; tilt?: number; nod?: number }; face: Face }): Pose3 {
  const hips: V3 = [D(o.hips[0]), D(o.hips[1]), D(o.hips[2])], foot = (q: V3): FootState => { const p = local(hips, o.turn, ...q) as V3; return { p, heading: o.turn, pitch: o.toe ?? 0, heel: p, toe: p, plant: null, on: null, load: 0 }; };
  const m: Move = { hips, turn: o.turn, lean: o.lean ?? 0, bank: o.bank ?? 0, feet: [foot(o.feet[0]), foot(o.feet[1])], hands: [local(hips, o.turn, ...o.hands[0]) as V3, local(hips, o.turn, ...o.hands[1]) as V3], head: { turn: 0, tilt: 0, nod: 0, ...o.head }, hair: 0, hem: 0, air: 0 };
  return toPose(m, o.face) as Pose3;
}
const blink = (F: number, f: Face): Face => ({ ...f, blink: Math.max(f.blink ?? 0, (F + 40) % 83 < 4 ? 1 : 0) }), look = (f: Face, x: number, y: number): Face => ({ ...f, look: [x, y] }), shake = (F: number, k = 1) => 0.012 * k * Math.sin(F * 2.6);

// the runs and the standing scenes, each one Performer (feet never slide)
const theft = new Performer(D2(RUN.a), 0.12).look(S(E.spotted) - 0.1, 0.55, 0.12).turn(S(E.run0) - 0.25, S(E.run0) + 0.12, Math.PI / 2).go(S(E.run0) + 0.12, S(E.run1), D2(RUN.b), { run: true, steps: Math.round((E.run1 - E.run0) / 5.2), face: Math.PI / 2 }).look(S(E.run0) + 0.2, 0, 0)
  .hand({ side: 1, t0: -1, t1: S(E.run0), local: (t) => [0.6, 1.02 + 0.04 * Math.sin(t * 3), 0.5] });
const flee = new Performer(D2(DRIFT), Math.PI / 2).go(S(E.out) + 0.15, S(E.shatter), D2([60.6, 2.2]), { run: true, steps: Math.max(6, Math.round((E.shatter - E.out) / 5.4)) });
const santa = new Performer(D2(SANTA_AT), 0.06, 2).hand({ side: 1, t0: S(E.santa) - 1, t1: S(SENT[10]) + 6, local: (t) => [0.86 + 0.13 * Math.sin(t * 9), 1.34, 0.28] }).hand({ side: -1, t0: -1, t1: 99, local: () => [-0.62, 0.5, 0.42] });
const awe = new Performer(D2([PINE[0] + 0.9, PINE[1] + 1.35]), 0.3).look(S(E.race) + 0.1, 0.5, 0).look(S(E.race) + 0.9, -0.6, 0).look(S(E.race) + 1.6, 0.2, 0);
const sign = new Performer(D2(SIGN), Math.PI).turn(S(E.brakes) - 0.4, S(E.brakes) + 0.25, 0.75).hand({ side: 1, t0: S(E.drop) - 1, t1: S(E.signed) + 0.1, local: () => [0.13, -0.02, 0.34] }).hand({ side: -1, t0: S(E.drop) - 1, t1: S(E.signed) + 0.1, local: () => [-0.13, -0.02, 0.34] })
  .hand({ side: 1, t0: S(E.brakes) + 0.2, t1: S(E.lick) + 5, local: () => [0.4, 0.3, 0.42] });
const home = new Performer(D2([heroHome(0), 5]), Math.PI / 2).go(S(E.walk0), S(E.home), D2([heroHome(1e6), 5]), { steps: Math.max(8, Math.round((E.home - E.walk0) / 8.5)), face: Math.PI / 2 }).turn(S(E.home) + 0.05, S(E.home) + 0.6, Math.PI * 1.5 + 0.5).hand({ side: 1, t0: S(E.home) + 0.35, t1: 999, local: () => [0.24, 1.0, 0.86] });
const herder = new Performer(D2([CAMP[0] + 0.15, CAMP[1] + 3.1]), -0.3, 4).hand({ side: 1, t0: -1, t1: 999, local: (t) => [0.7, 0.85 + 0.05 * Math.sin(t * 4), 0.5] });

/** where he hangs on the pine: a point of the tree (height along the trunk, metres out along the bough, toward +x), after the lean */
export const onTree = (F: number, up: number, out: number, z = 0): V3 => { const a = leanAt(F); return [PINE[0] - Math.sin(a) * up + Math.cos(a) * out, Math.cos(a) * up + Math.sin(a) * out, PINE[1] + z]; };
function hero(F: number): Pose3 {
  const f = (a: Face, b: Face, at: number, d = 6) => faceChange(a, b, ramp(F, at, at + d)), scared = look(B_SURPRISED, 0, 0);
  if (F < E.run1 + 4) return perform(theft, F, blink(F, F < E.run0 ? f(look(B_SMILE, -0.2, 0), look(B_SURPRISED, 0.7, 0), E.spotted) : scared)) as Pose3;
  if (F < SENT[4] - 14) { // behind the trunk: sits low against it with the cocoa
    const k = smooth(E.run1, E.sit + 10, F), sip = smooth(wordOf(2, "hot") - 4, wordOf(2, "cocoa"), F) * (1 - smooth(wordOf(2, "warm"), wordOf(2, "warm") + 10, F)), y = lerp(0.757, 0.3, k), x = lerp(RUN.b[0], HIDE[0], k), z = lerp(RUN.b[1], HIDE[1], k), g = 0.25;
    return body({ hips: [x, y, z], turn: lerp(Math.PI / 2, g, k), lean: -0.1 * k, feet: [[0.25, 0.041 - D(y), 0.72 * k], [-0.25, 0.041 - D(y), 0.6 * k]], hands: [[lerp(0.32, 0.22, sip), lerp(0.62, 0.98, sip) + shake(F, 0.6), lerp(0.46, 0.6, sip)], [-0.2, lerp(0.55, 0.95, sip) + shake(F, 0.6), 0.5]], head: { nod: 0.16 * sip, turn: lerp(0, 0.5, smooth(SENT[3], SENT[3] + 10, F)) }, face: blink(F, sip > 0.5 ? B_SQUINT : f(B_SMILE, look(B_SURPRISED, 0.6, 0), SENT[3])) }); }
  if (F < E.out + 5) { // the drift: neck-deep, cheeks full; the eyes follow what is above
    const d = smooth(E.bury - 6, E.bury + 12, F), up = smooth(E.click[0] - 12, E.click[0], F), pop = smooth(E.out - 5, E.out + 5, F), y = lerp(lerp(0.9, -0.55, d), 0.757, pop), hold = F < wordOf(4, "hold") - 4 ? B_DETERMINED : F < E.click[0] - 10 ? B_SQUINT : B_SURPRISED;
    return body({ hips: [DRIFT[0], y, DRIFT[1]], turn: 0.12 + (Math.PI / 2 - 0.12) * pop, feet: [[0.2, -1.31, 0], [-0.2, -1.31, 0]], hands: [[0.42, lerp(1.7, 0.9, d), 0.3], [-0.42, lerp(1.7, 0.9, d), 0.3]], head: { nod: 0.14 * up, tilt: shake(F, up) }, face: look(hold, F > SENT[6] ? -0.7 : 0.25 * up, -0.75 * up) }); }
  if (F < E.shatter + 2) return perform(flee, F, scared) as Pose3;
  if (F < E.eight - 6) { // in the water: falls through, comes up, swims for it
    const fall = smooth(E.shatter, E.shatter + 9, F), sw = smooth(E.shatter + 12, wordOf(8, "floats"), F), x = lerp(60.6, 62.2, sw) + 2.5 * smooth(wordOf(8, "floats"), E.santa + 20, F), y = lerp(lerp(0.757, -0.95, fall), -0.52, sw) + 0.03 * Math.sin(F * 0.25), a = F * 0.3, arm = (o: number): V3 => [0.42, 0.75 + 0.42 * Math.sin(a + o), 0.45 + 0.42 * Math.cos(a + o)], L = arm(0), R = arm(Math.PI);
    return body({ hips: [x, y, 2.3], turn: lerp(Math.PI / 2, 1.05, sw), lean: 0.42 * sw, feet: [[0.2, -1.2, -0.3 - 0.2 * Math.sin(a)], [-0.2, -1.2, -0.3 + 0.2 * Math.sin(a)]], hands: fall < 1 && sw < 0.2 ? [[0.75, 1.75, 0.1], [-0.75, 1.75, 0.1]] : [L, [-R[0], R[1], R[2]]], head: { nod: 0.2 * sw, tilt: 0.05 * Math.sin(a) }, face: F % 40 < 20 ? B_SURPRISED : look(B_SAD, -0.5, 0) }); }
  if (F < E.climb) return perform(awe, F, look(B_SURPRISED, 0.5 * Math.sin(F * 0.1), 0)) as Pose3;
  if (F < E.ask - 26) { // up the trunk, then on the branch
    const c = Math.min(1, (F - E.climb) / Math.max(1, E.perch + 6 - E.climb)), sit = smooth(E.perch + 4, E.perch + 20, F), y = lerp(0.8, CLIMB_TOP - 0.32, c), a = F * 0.5, cold = smooth(E.hours, E.hours + 8, F), ram = smooth(E.ram - 4, E.ram + 2, F), T = leanAt(F), hx = PINE[0] + lerp(0.12, 0.95 - Math.sin(T) * 4.4, sit) + 0.05 * ram * Math.sin(F * 1.9), hz = PINE[1] + lerp(0.62, 0.12, sit), hy = lerp(y, CLIMB_TOP + 0.13 + 0.95 * Math.sin(T), sit);
    const climbing: Pose3 = body({ hips: [hx, hy, hz], turn: Math.PI + 0.35, lean: 0.08, feet: [[0.3, -0.95 + 0.25 * Math.sin(a), 0.42], [-0.3, -0.95 - 0.25 * Math.sin(a), 0.42]], hands: [[0.3, 1.42 - 0.22 * Math.sin(a), 0.5], [-0.3, 1.42 + 0.22 * Math.sin(a), 0.5]], head: { turn: -0.9 }, face: B_SURPRISED });
    if (sit < 0.35) return climbing;
    const face = F < E.hours ? blink(F, B_SMILE) : F < E.proud ? f(look(B_NEUTRAL, 0, 0.7), look(B_SAD, 0, 0.6), wordOf(13, "Nothing")) : F < E.ram - 4 ? look(B_SURPRISED, 0.3, 0.6) : look(B_SURPRISED, 0, 0.5);
    return body({ hips: [hx, hy, hz], turn: 0.42, lean: 0.12 * cold + 0.2 * ram, bank: 0.2 * ram * Math.sin(F * 0.6), feet: [[0.22, -0.68, 0.72], [-0.22, -0.68 + 0.06 * Math.sin(F * 0.2), 0.72]], hands: ram > 0.5 ? [[0.62, 1.5, 0.1], [-0.55, 1.35, -0.2]] : [[lerp(0.46, 0.2, cold), lerp(0.3, 0.62, cold) + shake(F, cold), lerp(0.2, 0.42, cold)], [lerp(-0.46, -0.2, cold), lerp(0.3, 0.58, cold) - shake(F, cold), lerp(0.2, 0.42, cold)]], head: { nod: -0.14, tilt: shake(F, 2 * cold) }, face }); }
  if (F < E.drop) { // hanging from the branch of the leaning pine; the flask; then he looks at us
    const g = onTree(F, CLIMB_TOP + 0.1, 0.95, 0.12), sway = 0.12 * Math.sin(F * 0.13), fl = smooth(SENT[17] + 10, E.cocoa - 8, F), idea = smooth(wordOf(19, "all") - 2, wordOf(19, "cocoa") + 2, F), hips: V3 = [g[0] + 0.18 * sway, g[1] - 1.62 * D_SCALE, g[2] + 0.05];
    return body({ hips, turn: 0.32, bank: sway, feet: [[0.16, -1.24, 0.12 + sway], [-0.2, -1.16, -0.1 - sway]], hands: [[0.24, 1.7, 0.05], [lerp(-0.24, -0.78, fl), lerp(1.68, 1.2, fl), lerp(0.05, 0.4, fl)]], head: { turn: 0.5 * fl * (1 - idea), nod: fl ? 0 : -0.05 }, face: F < E.cocoa ? look(B_SAD, 0.2 * Math.sin(F * 0.12), 0.35) : f(look(B_NEUTRAL, 0.7, 0.2), look(B_SMILE, 0, 0), wordOf(19, "all")) }); }
  if (F < E.dawn + 12) return perform(sign, F, F < E.brakes ? B_DETERMINED : f(B_SURPRISED, B_LAUGH, E.lick)) as Pose3;
  return perform(home, F, blink(F, F < E.nine - 4 ? B_SMILE : f(B_SMILE, look(B_SURPRISED, 0, 0), E.nine - 4))) as Pose3;
}
/** what is in his hand: the carrot until the forest, the cocoa, the empty flask, the carrot again */
export const holding = (F: number): { kind: "carrot" | "flask"; tip: number; left?: boolean } | null => F < E.run1 + 4 ? { kind: "carrot", tip: -0.25 } : F < SENT[4] - 14 ? { kind: "flask", tip: F > wordOf(2, "hot") && F < wordOf(2, "warm") ? -0.75 : 0.12 } : F > SENT[17] + 6 && F < E.drop ? { kind: "flask", tip: 2.75, left: true } : F > E.brakes && F < E.dawn + 12 ? { kind: "flask", tip: 0.1 } : F >= E.home - 40 ? { kind: "carrot", tip: -0.1 } : null;
const free = (F: number) => F > SENT[4] - 16 && F < E.out + 6 || F > E.shatter && F < E.eight || F >= E.climb && F < E.drop || F > E.run1 + 2 && F < SENT[4];
export function castAt(F: number): { actors: Actor[]; props: Prop[] } {
  const A: Actor[] = [{ id: "hero", pose: hero(F), style: HERO.style, ground: 0, shadow: free(F) ? 0 : 1 }];
  if (F > E.shatter && F < E.race + 20) A.push({ id: "santa", pose: perform(santa, F, F < SENT[10] ? (F > E.relax ? { ...B_LAUGH, mouthOpen: 0.45 + 0.45 * Math.abs(Math.sin(F * 0.45)) } : { ...B_LAUGH, mouthOpen: 0.1 }) : B_SURPRISED) as Pose3, style: SANTA.style, ground: 0 });
  if (F > E.salt - 30 && F < E.cocoa + 16) A.push({ id: "herder", pose: perform(herder, F, blink(F, B_SMILE)) as Pose3, style: HERDER.style, ground: 0 });
  return { actors: A, props: [] };
}
void LIMB; void B_ANGRY; void B_LOOK_UP;
