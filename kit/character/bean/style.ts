// What a short needs to put a bean on stage: the cast, faces, and the bridge from the kit's Pose3 (kit/film/acting.ts) to a Move.
import type { Face, Pose3, V3 } from "../skeleton";
import type { BeanFace } from "./actor"; import type { BeanMood } from "./material";
import { dew, pip, ren, spec, type BeanSpec } from "./mesh";
import { design, MAIN, ROLES } from "./casting";
import { LIMB, Performer, type FootState, type Move } from "./moves";
/** an actor style for kit/film/Short.tsx. air = [dawn, storm] 0..1 light colours; default: taken from the film's hour */
export interface BeanStyle { bean: BeanSpec; air?: readonly [number, number] }
export const isBean = (s: unknown): s is BeanStyle => !!(s as BeanStyle)?.bean;
/** LEAD: the channel's main character (kit/character/lead/lead.ts, drawn by BeanStage). Ren, Dew and Pip only when asked for by name. More: beanStyle({ style, skin, body, clothes, hair, hat, ratio }) */
export const REN: BeanStyle = { bean: ren }, DEW: BeanStyle = { bean: dew }, PIP: BeanStyle = { bean: pip }, LEAD: BeanStyle = { bean: MAIN };
export const beanStyle = (o: Partial<BeanSpec>, air?: BeanStyle["air"]): BeanStyle => ({ bean: spec(o), air });
/** hand height at rest and in the default stance (right, up, front from the hips, D) */
export const REST: V3 = [0.496, 0.06, 0.1];

const M = (mood: BeanMood, look?: [number, number], o: Partial<Face> = {}): Face => ({ eyes: "ref", mouth: "line", ...o, look, mood });
/** faces: same Face objects as the kit's, so faceChange(), blinks and the emotion sounds work */
export const B_NEUTRAL = M("neutral"), B_SMILE = M("smile", undefined, { mouth: "dsmile" }), B_LAUGH = M("laugh", undefined, { eyes: "arc", mouth: "laugh", mouthOpen: 0.7 }), B_SURPRISED = M("surprised", undefined, { eyes: "O", mouth: "dopen", mouthOpen: 0.7 }), B_LOOK_UP = M("surprised", [0, -0.8], { mouth: "dopen", mouthOpen: 0.5 }),
  B_SAD = M("sad", undefined, { mouth: "dfrown", brows: { ang: 0.38, height: 0 } }), B_ANGRY = M("angry", undefined, { mouth: "dfrown", brows: { ang: -0.5, height: 0 } }), B_FURIOUS = M("angry", undefined, { mouth: "dfrown", brows: { ang: -0.5, height: 0 }, flush: 1 }), B_DETERMINED = M("determined", undefined, { brows: { ang: -0.22, height: 0 } }), B_SQUINT = M("squint", undefined, { eyes: "chevron", mouth: "o" });
/** the mood a kit face stands for, when it does not name one */
export function moodOf(f: Face): BeanMood {
  if (f.mood) return f.mood as BeanMood; const a = f.brows?.ang ?? 0, m = f.mouth;
  if (m === "laugh" || f.eyes === "arc") return "laugh"; if (f.eyes === "chevron") return "squint"; if (m === "teeth") return "angry";
  if (m === "dfrown") return a < -0.3 ? "angry" : a > 0.15 ? "sad" : "neutral"; if (m === "dopen" || m === "o" || f.eyes === "O" || f.eyes === "big") return "surprised"; if (m === "wavy") return "sad";
  if (m === "dsmile" || m === "smile" || m === "smirk") return "smile"; return a < -0.15 ? "determined" : "neutral";
}
export function faceOf(f: Face): BeanFace {
  let mood = moodOf(f); const open = f.mouthOpen ?? 0.7;
  if (f.mood && f.mouth === "teeth") mood = "angry"; else if (f.mood && f.mouth === "dopen" && mood !== "sad") mood = "surprised";   // the emotion sounds change the mouth (kit/sound/vox_sync.ts)
  const talk = f.mouth === "talk" ? Math.min(1, (f.talk?.h ?? 0.12) / 0.16) : mood === "laugh" ? Math.min(1, open * 0.75) : mood === "sad" && f.mouth === "dopen" ? open : mood === "surprised" ? Math.min(1, Math.max(0, open - 0.6)) : 0;
  return { mood, blink: f.blink ?? 0, talk, flush: f.flush ?? 0, look: f.look ? [f.look[0], -f.look[1]] : [0, 0] };
}

export type BeanPose3 = Pose3 & { nod?: number; /** the full movement state, when the pose comes from a Performer */ move?: Move };
/** Move -> Pose3, so checks, props, sounds and the camera read it like any other pose. floor(x, z) = ground height, D */
export function toPose(m: Move, face: Face, floor: (x: number, z: number) => number = () => 0): BeanPose3 {
  const up = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]], y0 = floor(m.hips[0], m.hips[2]), feet = m.feet.map((f) => { const y = floor(f.p[0], f.p[2]); return { ...f, p: up(f.p, y), heel: up(f.heel, y), toe: up(f.toe, y) }; }) as [FootState, FootState];
  const move: Move = { ...m, hips: up(m.hips, y0), hands: m.hands.map((h) => up(h, y0)) as [V3, V3], feet }, s = Math.sin(m.turn), c = Math.cos(m.turn);
  return { hips: move.hips, turn: m.turn, lean: [m.lean * s - m.bank * c, m.lean * c + m.bank * s], head: { turn: m.head.turn, tilt: m.head.tilt }, nod: m.head.nod, footR: { p: feet[0].p, heading: feet[0].heading, toe: feet[0].pitch }, footL: { p: feet[1].p, heading: feet[1].heading, toe: feet[1].pitch }, handR: move.hands[0], handL: move.hands[1], face, move };
}
/** any Pose3 -> Move. Poses written for the older toon rig (hips 1.21 D up) stand up to the bean's longer legs */
export function toMove(p: BeanPose3): Move {
  const s = Math.sin(p.turn), c = Math.cos(p.turn), [lx, lz] = p.lean ?? [0, 0], lean = lx * s + lz * c, bank = -lx * c + lz * s, m = p.move, head = { turn: p.head?.turn ?? 0, tilt: p.head?.tilt ?? 0, nod: p.nod ?? 0 };
  if (m) return { ...m, hips: p.hips, turn: p.turn, lean, bank, hands: [p.handR, p.handL], head };
  const low = Math.min(p.footR.p[1], p.footL.p[1]) - 0.034, h = p.hips[1] - low, w = Math.min(1, Math.max(0, (h - 0.75) / 0.4)), hips: V3 = [p.hips[0], p.hips[1] + (LIMB.stand - 1.21) * w * w * (3 - 2 * w), p.hips[2]];
  const foot = (f: Pose3["footR"], k: number): FootState => { const a = f.heading + LIMB.splay * k, t = f.toe ?? 0, q: V3 = [f.p[0], f.p[1] + LIMB.ankle - 0.034, f.p[2]], air = q[1] - low > LIMB.ankle + 0.02; return { p: q, heading: f.heading, pitch: t, heel: [q[0], q[1] - LIMB.ankle, q[2]], toe: [q[0] + Math.sin(a) * LIMB.ball * Math.cos(t), q[1] - LIMB.ankle - Math.sin(t) * LIMB.ball, q[2] + Math.cos(a) * LIMB.ball * Math.cos(t)], plant: air ? null : 0, on: air ? null : "flat", load: air ? 0 : 1 }; };
  return { hips, turn: p.turn, lean, bank, feet: [foot(p.footR, -1), foot(p.footL, 1)], hands: [p.handR, p.handL], head, hair: 0, hem: 0, air: 0 };
}

/** longest comfortable walking step, D (0.78 m at D_SCALE 0.56) */
export const MAX_STRIDE = 1.4;
const walks = new Map<string, Performer>();
/** a planted walk or run from a to b (world D) for actingKit: same clock as the older walker, one step per stepF frames */
export function beanWalk(f: number, a: V3, b: V3, f0: number, steps: number, stepF: number, face: Face, faceTurn?: number, running = false, wave = 0): BeanPose3 {
  const dx = b[0] - a[0], dz = b[2] - a[2], L2 = dx * dx + dz * dz; running ||= Math.sqrt(L2) / Math.max(1, steps) > MAX_STRIDE;   // a longer step than the legs can walk is run
  const key = JSON.stringify([a, b, f0, steps, faceTurn, running]); let w = walks.get(key);
  if (!w) { if (walks.size > 200) walks.clear(); w = new Performer([a[0], a[2]], Math.atan2(dx, dz)).go(f0 / 30, (f0 + steps * stepF) / 30, [b[0], b[2]], { run: running, steps, face: faceTurn }); walks.set(key, w); }
  const m = w.at(f / 30); if (wave > 0) { const s = Math.sin(m.turn), c = Math.cos(m.turn), k = Math.min(1, wave), r = -0.72 - 0.12 * Math.sin(f * 16 / 30), q: V3 = [m.hips[0] - c * r + s * 0.32, m.hips[1] + 1.12, m.hips[2] + s * r + c * 0.32]; m.hands = [m.hands[0], m.hands[1].map((v, i) => v + (q[i] - v) * k) as V3]; }
  return toPose(m, face, (x, z) => a[1] + (b[1] - a[1]) * (L2 ? Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[2]) * dz) / L2)) : 0));
}
/** a Performer's pose at frame f as a kit pose; floor = ground height (D) */
export const perform = (p: Performer, f: number, face: Face, floor = 0): BeanPose3 => toPose(p.at(f / 30), face, () => floor);

const redrawn = new Map<string, BeanStyle>();
/** a bean for a character written for the older toon rig (new shorts copied from a finished one). A starting point: run scripts/cast_short.ts and use the people of cast.json */
export function beanFromToon(s: { skinColor?: string; outfit?: unknown; seed?: number }, id = ""): BeanStyle {
  const key = `${id}/${String(s.outfit ?? "")}/${s.seed ?? 0}`; let b = redrawn.get(key);
  if (!b) { const word = id.toLowerCase().replace(/[^a-z]/g, ""), role = Object.keys(ROLES).find((r) => r === word || ROLES[r].words.split("|").includes(word)); redrawn.set(key, b = { bean: { ...design(key, { role}).bean, name: id } }); }
  return b;
}
