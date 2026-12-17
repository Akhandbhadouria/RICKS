// hammock_hideout · THE ACTING: who is where and their pose, as a PURE function of the frame (kit/film/acting.ts).
// HERO ("you"), GF (your girlfriend), DAD (her dad: a flashlight in one hand, a glass of lemonade in the other, all film long).
// Everyone is always somewhere on the one map; moves between places happen while the camera looks elsewhere (checked on stills).
// Natural acting (user note 2026-12-16): weight shifts, breathing, head turns toward what they react to, anger that flushes the
// face red (Face.flush) and hunches the body, laughs that rock the whole body (withVox body 2 in Film.tsx).
import { actingKit, type Actor, type Prop } from "../../kit/film/acting";
import { faceChange, ramp, mix, mix3 } from "../../kit/character/motion";
import { local, type Face, type Pose3, type V3 as V3D } from "../../kit/character/skeleton";
import { toonDrop, type ToonPose } from "../../kit/character/toon/build_toon";
import { HERO, GF, DAD, STARE, ANNOYED, SMUG, ASLEEP, T_NEUTRAL, T_HAPPY as HAPPY, T_SURPRISED as SHOCK, T_LAUGHING as LAUGH, T_ANGRY as ANGRY, T_LOOK_UP as LOOK_UP, T_CONFUSED as CONFUSED } from "./cast";
import {
  PLACES, D_SCALE, LAND, SENT, wordOf as w, camAt, BENCH, CHAIR, SWITCH, ROOF, HAMMOCK, PLAT, BRIDGE, LADDER, deckAt, bridgePt, swung,
  DAD_CROSS, TO_TREE, HOPS, TO_ROOF, ladderAt, type V3,
} from "./layout";
export type { Actor, Prop };
const K = actingKit({ places: PLACES, dScale: D_SCALE, camAt });
const { D, dl, towards, camTurn, stance, walker, actor, shift } = K;
const S = D_SCALE, DROP = toonDrop(), PI = Math.PI;
const inW = (F: number, a: number, b: number) => F >= a && F < b;
/** yard metres (y above the ground) → world D */
const P = (x: number, y: number, z: number): V3D => [D(x), D(LAND + y), D(z)];
const smoothTurn = (from: number, to: number, k: number) => from + (((to - from + PI * 3) % (PI * 2)) - PI) * k;
const inHand = (h: V3D, kind: string, b?: V3D): Prop => ({ kind, a: [h[0] * S, (h[1] - DROP) * S, h[2] * S], b: b ? [b[0] * S, (b[1] - DROP) * S, b[2] * S] : undefined });
const speak = (f: Face, F: number, a: number, b: number): Face => inW(F, a, b) ? { ...f, mouth: "dopen", mouthOpen: 0.55 + 0.6 * Math.abs(Math.sin((F - a) * 0.55)) } : f;
const flushed = (f: Face, k: number): Face => (k > 0.02 ? { ...f, flush: Math.min(1, k) } : f);
const facing = (p: V3D, x: number, z: number) => towards([p[0], p[2]], [D(x), D(z)]);

function blendPose(a: ToonPose, b: ToonPose, k: number): ToonPose {
  if (k <= 0) return a; if (k >= 1) return b;
  const ft = (x: Pose3["footR"], y: Pose3["footR"]) => ({ p: mix3(x.p, y.p, k), heading: smoothTurn(x.heading, y.heading, k), toe: mix(x.toe ?? 0, y.toe ?? 0, k) });
  const opt = (x?: V3D, y?: V3D) => (x && y ? mix3(x, y, k) : (k < 0.5 ? x : y));
  const ln = (x?: [number, number], y?: [number, number]): [number, number] => { const p = x ?? [0, 0], q = y ?? [0, 0]; return [mix(p[0], q[0], k), mix(p[1], q[1], k)]; };
  const h = k < 0.5 ? a : b;
  return { ...h, hips: mix3(a.hips, b.hips, k), turn: smoothTurn(a.turn, b.turn, k), lean: ln(a.lean, b.lean), footR: ft(a.footR, b.footR), footL: ft(a.footL, b.footL),
    handR: mix3(a.handR, b.handR, k), handL: mix3(a.handL, b.handL, k), elbowPoleR: opt(a.elbowPoleR, b.elbowPoleR), elbowPoleL: opt(a.elbowPoleL, b.elbowPoleL),
    kneePoleR: opt(a.kneePoleR, b.kneePoleR), kneePoleL: opt(a.kneePoleL, b.kneePoleL), nod: mix(a.nod ?? 0, b.nod ?? 0, k), face: faceChange(a.face, b.face, k) };
}
/** sitting (feet on the floor point p, a seat `seat` D high); hands relative to the hips (right, up, front) */
function sit(p: V3D, turn: number, f: number, face: Face, seat = 0, handR: V3D = [0.42, 0.12, 0.35], handL: V3D = [-0.42, 0.12, 0.35], seed = 1, lean: [number, number] = [0, 0], head?: Pose3["head"]): ToonPose {
  const base = stance({ p, turn, f, face, seed, head }), low = seat < 0.3, breathe = 0.012 * Math.sin(f * 0.11 + seed);
  const hips = local([p[0], p[1] + (low ? 0.5 : seat + 0.32) + breathe, p[2]], turn, 0, 0, -0.05), floor: V3D = [p[0], p[1] + 0.034, p[2]];
  const ft = (side: number) => ({ p: local(floor, turn, side * 0.17, 0, low ? 0.88 : 0.42), heading: turn, toe: 0 });
  return { ...base, lean, hips, footR: ft(1), footL: ft(-1), kneePoleR: dl(turn, 0.25, low ? 1 : 0.2, 1), kneePoleL: dl(turn, -0.25, low ? 1 : 0.2, 1),
    handR: local(hips, turn, ...handR), handL: local(hips, turn, ...handL) };
}
/** lying on the back, hips at c (world D), head toward −z, face to the sky; hands relative to the hips (x, up, z) */
function lie(c: V3D, f: number, face: Face, seed: number, hR: V3D = [0.3, 0.24, -0.4], hL: V3D = [-0.3, 0.24, -0.4], breath = 1, headTurn = 0, nod = 1.3): ToonPose {
  const base = stance({ p: [c[0], c[1] - 1.21, c[2]], turn: 0, f, face, seed }), b = 0.02 * breath * Math.sin(f * 0.09 + seed);
  const hips: V3D = [c[0], c[1] + b, c[2]], add = (o: V3D): V3D => [hips[0] + o[0], hips[1] + o[1] + b, hips[2] + o[2]];
  const ft = (side: number) => ({ p: [c[0] + side * 0.16, c[1] - 0.12, c[2] + 1.55] as V3D, heading: 0, toe: 0 });
  return { ...base, hips, turn: 0, lean: [0, -1.3], nod, footR: ft(1), footL: ft(-1), kneePoleR: [0.2, 1, 0.3], kneePoleL: [-0.2, 1, 0.3],
    handR: add(hR), handL: add(hL), elbowPoleR: [1, 0.4, 0], elbowPoleL: [-1, 0.4, 0], head: { tilt: 0, dy: 0, turn: headTurn } };
}
/** a hop from floor a to floor b (world D) between f0 and f1, arc h D high */
function hop(F: number, a: V3D, b: V3D, f0: number, f1: number, face: Face, turn: number, h = 0.7): ToonPose {
  const k = ramp(F, f0, f1), e = k * k * (3 - 2 * k), p: V3D = [mix(a[0], b[0], e), mix(a[1], b[1], k * k), mix(a[2], b[2], e)];
  const st = stance({ p, turn, f: F, face, handR: [0.55, 0.85, 0.1], handL: [-0.55, 0.85, 0.1], crouch: 0.18 * Math.sin(PI * k) });
  return shift(st, h * Math.sin(PI * k)) as ToonPose;
}
/** a toon pose moved by (dx, dy, dz) D */
const moved = (p: ToonPose, dx: number, dy: number, dz: number): ToonPose => {
  const m = (v: V3D): V3D => [v[0] + dx, v[1] + dy, v[2] + dz];
  return { ...p, hips: m(p.hips), handR: m(p.handR), handL: m(p.handL), footR: { ...p.footR, p: m(p.footR.p) }, footL: { ...p.footL, p: m(p.footL.p) } };
};
/** a two-leg walk through m (world D floor points), steps split by length */
function walk2(F: number, a: V3D, m: V3D, b: V3D, f0: number, steps: number, face: Face, endTurn?: number): ToonPose {
  const d1 = Math.hypot(m[0] - a[0], m[2] - a[2]), d2 = Math.hypot(b[0] - m[0], b[2] - m[2]), s1 = Math.max(2, Math.round((steps * d1) / (d1 + d2))), s2 = Math.max(2, steps - s1);
  const fm = f0 + s1 * 10.6;
  return (F < fm ? walker(F, a, m, f0, s1, face) : walker(F, m, b, fm, s2, face, endTurn)) as ToonPose;
}
const walkEnd = (f0: number, steps: number) => f0 + steps * 10.6;

// ---------------- the props ----------------
/** dad's flashlight (pointing along his forearm toward `at`) and its beam when it is on */
const flashlight = (props: Prop[], hand: V3D, at: V3D, beam: boolean) => {
  props.push(inHand(hand, "flashlight", at));
  if (beam) props.push(inHand(hand, "beam", at));
};
const lemonade = (props: Prop[], hand: V3D) => props.push(inHand([hand[0], hand[1] + 0.06, hand[2]], "lemonade"));

// ---------------- the spots ----------------
const HERO_BENCH = P(BENCH.x + 0.42, 0, BENCH.z - 0.05), GF_BENCH = P(BENCH.x - 0.42, 0, BENCH.z - 0.05);
const DAD_CHAIR = P(CHAIR[0], CHAIR[1], CHAIR[2] + 0.35);
/** sitting on the hammock's side, facing −x (legs over the edge), the hammock swung under them */
const HAM_SEAT = (z: number): V3D => P(HAMMOCK.x + 0.55, 0, z);
const HERO_HAM = 5.95, GF_HAM = 6.95;
const hammockSit = (F: number, z: number, face: Face, seed: number, hR?: V3D, hL?: V3D, head?: Pose3["head"]): ToonPose => {
  const [x, y] = swung(F, 0.2, 0.86), base = sit(HAM_SEAT(z), PI / 2, F, face, D(0.86) - 0.32, hR, hL, seed, [0, 0], head);
  return moved(base, D(x - (HAMMOCK.x + 0.2)), D(y - 0.86), 0);
};
const roofEdge = (z: number): V3D => P(12.33, ROOF - 0.5, z);
const roofTop = (x: number, z: number): V3D => P(x, ROOF, z);

// ---------------- HERO ----------------
const H_STEPS = 11, H_WALK0 = SENT[2] + 6, H_WALKEND = walkEnd(H_WALK0, H_STEPS);
const H_CROSS0 = w(6, "garage") - 23, H_CROSSEND = walkEnd(H_CROSS0, 5);
function hero(F: number, props: Prop[]): { pose: ToonPose; ground: number } {
  // 0-2: on the bench; a glance back at the porch; then round the garage to the hammock
  if (F < H_WALK0 + 2) {
    const look = ramp(F, w(0, "porch") - 8, w(0, "porch") + 6) * (1 - ramp(F, SENT[1] + 40, SENT[1] + 56));
    const face = faceChange(faceChange(HAPPY, ANNOYED, look), { ...ANNOYED, eyes: "line" }, ramp(F, w(1, "flashlight") - 2, w(1, "flashlight") + 4) * (1 - ramp(F, SENT[2] - 10, SENT[2])));
    const s = sit(HERO_BENCH, 0, F, face, D(BENCH.h) - 0.32, [0.36, 0.12, 0.32], [-0.38, 0.12, 0.3], 3, [0, 0], { turn: -2.2 * look, tilt: 0.05 });
    return { pose: blendPose(s, walker(F, HERO_BENCH, P(17.4, 0, 2.4), H_WALK0, 4, HAPPY) as ToonPose, ramp(F, H_WALK0 - 6, H_WALK0 + 2)), ground: D(LAND) };
  }
  if (F < H_WALKEND + 6) {
    const wk = walk2(F, P(BENCH.x + 0.42, 0, BENCH.z + 0.5), P(17.4, 0, 2.4), P(HAMMOCK.x + 0.95, 0, HERO_HAM), H_WALK0, H_STEPS, HAPPY, PI / 2);
    return { pose: blendPose(wk, hammockSit(F, HERO_HAM, HAPPY, 3), ramp(F, H_WALKEND - 2, H_WALKEND + 6)), ground: D(LAND) };
  }
  // 3: in the hammock, the floodlight hits them
  if (F < TO_TREE) {
    const fl = w(3, "floodlight"), hit = ramp(F, fl + 1, fl + 5), shade = ramp(F, fl + 4, fl + 12);
    const face = faceChange(faceChange(SMUG, SHOCK, hit), { ...ANNOYED, eyes: "line", mouth: "dfrown" }, ramp(F, fl + 16, fl + 26));
    return { pose: hammockSit(F, HERO_HAM, face, 3, mix3([0.4, 0.12, 0.3], [0.12, 1.02, 0.28], shade), [-0.4, 0.12, 0.32], { turn: -0.3 * hit, tilt: 0 }), ground: D(LAND) };
  }
  // 4-6: up in the oak: hammering the platform; dad's head pops up; he strings the rope; they run across to the roof
  if (F < H_CROSS0) {
    const pop = w(5, "after"), hammer = inW(F, SENT[4], w(4, "oak") + 10) ? Math.abs(Math.sin((F - SENT[4]) * 0.32)) : 0;
    const p = P(2.35, PLAT.h, 8.55), seeDad = ramp(F, pop - 4, pop + 2);
    const throwK = ramp(F, w(6, "string") - 6, w(6, "rope") + 4);
    const face = faceChange(faceChange(faceChange(HAPPY, SHOCK, seeDad), ANNOYED, ramp(F, SENT[6] - 4, SENT[6] + 8)), { ...SMUG, brows: { ang: -0.2, height: 0 } }, throwK);
    let st = stance({ p, turn: mix(camTurn(F, p), facing(p, LADDER.x, LADDER.z), seeDad), f: F, face, seed: 3, crouch: 0.32 * (1 - seeDad),
      handR: [0.3, 0.55 + 0.45 * hammer, 0.45], handL: [-0.3, 0.3, 0.42], head: { tilt: 0.1 * seeDad } }) as ToonPose;
    if (F >= SENT[6] - 6) {
      const q = P(2.75, PLAT.h, 8.95), tb = facing(q, BRIDGE.b[0], BRIDGE.b[1]);
      const st2 = stance({ p: q, turn: tb, f: F, face, seed: 3, handR: [0.4, 0.55 + 0.55 * Math.sin(PI * throwK), 0.5 + 0.3 * throwK], handL: [-0.3, 0.4, 0.4] }) as ToonPose;
      st = blendPose(st, st2, ramp(F, SENT[6] - 6, SENT[6] + 4));
    }
    if (inW(F, SENT[4] - 4, w(4, "oak") + 12)) props.push(inHand(st.handR, "hammer", local(st.handR, st.turn, 0, 0.3, 0.6)));
    return { pose: st, ground: D(LAND + PLAT.h) };
  }
  if (F < H_CROSSEND + 4) {
    const a = P(BRIDGE.a[0], BRIDGE.h, BRIDGE.a[1]), b = P(BRIDGE.b[0] + 0.9, BRIDGE.h, BRIDGE.b[1] - 0.3);
    const wk = walker(F, a, b, H_CROSS0, 5, { ...SHOCK, mouth: "dfrown" }) as ToonPose, t = ramp(F, H_CROSS0, H_CROSSEND);
    return { pose: shift(wk, D(deckAt(F, Math.min(1, t * 1.1)) - BRIDGE.h)) as ToonPose, ground: D(LAND + BRIDGE.h) };
  }
  // 7-8: on the roof, watching dad cross with his lemonade; 9-10 slumped on the roof's edge, then the plan
  const SIT_AT = w(8, "grins") + 4;
  if (F < SIT_AT) {
    const p = roofTop(9.9, 6.2), drink = ramp(F, w(7, "lemonade") - 2, w(7, "lemonade") + 6);
    const face = faceChange(faceChange(SHOCK, { ...SHOCK, mouth: "dopen", mouthOpen: 1 }, drink), ANNOYED, ramp(F, SENT[8] - 2, SENT[8] + 8));
    const st = stance({ p, turn: facing(p, 6.6, 7.4), f: F, face, seed: 3, handR: [0.35, 0.95 * drink, 0.2], handL: [-0.4, 0.3, 0.15], head: { tilt: -0.08 } }) as ToonPose;
    return { pose: blendPose(walker(F, P(BRIDGE.b[0] + 0.9, ROOF, BRIDGE.b[1] - 0.3), p, H_CROSSEND, 2, HAPPY) as ToonPose, st, ramp(F, H_CROSSEND + 6, walkEnd(H_CROSSEND, 2))), ground: D(LAND + ROOF) };
  }
  if (F < HOPS.hero - 8) {
    const plan = ramp(F, w(10, "running") - 6, w(10, "him") + 4), z = 5.4;
    const face = faceChange(faceChange({ ...ANNOYED, mouth: "dfrown", lid: 0.6 }, CONFUSED, ramp(F, SENT[10] - 6, SENT[10] + 4)), SMUG, plan);
    const sp = sit(roofEdge(z), PI / 2, F, face, D(0.5), [0.3, 0.05, 0.25], [-0.3, 0.05, 0.25], 3, [0.08 * (1 - plan), 0], { turn: 0.5 * plan, tilt: -0.25 * plan + 0.12 * (1 - plan) });
    const wk = walker(F, roofTop(9.9, 6.2), roofTop(11.95, z), SIT_AT, 3, ANNOYED, PI / 2) as ToonPose;
    return { pose: blendPose(wk, sp, ramp(F, SIT_AT + 30, SIT_AT + 40)), ground: D(LAND + ROOF) };
  }
  // 13-16: down off the roof, the hammock offered, the pushes, the "shh"
  const land = P(13.35, 0, 5.3), spot = P(HAMMOCK.x - 0.95, 0, 7.55);
  if (F < HOPS.hero + 16) {
    const up = stance({ p: roofTop(12.25, 5.4), turn: PI / 2, f: F, face: SMUG, seed: 3 }) as ToonPose;
    return { pose: F < HOPS.hero ? blendPose(sit(roofEdge(5.4), PI / 2, F, SMUG, D(0.5)), up, ramp(F, HOPS.hero - 8, HOPS.hero)) : hop(F, roofTop(12.25, 5.4), land, HOPS.hero, HOPS.hero + 16, SMUG, PI / 2, 0.5), ground: D(LAND) };
  }
  if (F < TO_ROOF) {
    const offer = w(13, "offer"), push = [w(15, "push"), w(15, "another"), w(15, "another", 1)];
    let pk = 0; for (const f0 of push) pk = Math.max(pk, Math.sin(PI * ramp(F, f0 - 6, f0 + 10)));
    const shh = ramp(F, w(16, "snoring") + 4, w(16, "snoring") + 12);
    const face = faceChange(faceChange(SMUG, { ...HAPPY, eyes: "line" }, ramp(F, SENT[15], SENT[15] + 8)), { ...SMUG, mouth: "line", lid: 0.8 }, shh);
    const turn = mix(-PI / 2 + 0.0, PI / 2, ramp(F, offer - 10, offer)) ;
    const st = stance({ p: spot, turn: mix(turn, PI / 2 - 0.9, shh), f: F, face, seed: 3,
      handR: mix3(mix3([0.45, 0.4 + 0.25 * ramp(F, offer - 4, offer + 6) * (1 - ramp(F, SENT[14], SENT[14] + 10)), 0.35], [0.22, 0.45, 0.62 + 0.25 * pk], ramp(F, SENT[15] - 10, SENT[15])), [0.05, 1.25, 0.32], shh),
      handL: mix3([-0.3, 0.4, 0.3], [-0.22, 0.45, 0.62 + 0.25 * pk], ramp(F, SENT[15] - 10, SENT[15]) * (1 - shh)), lean: [0.12 * pk, 0] }) as ToonPose;
    const wk = walker(F, land, spot, HOPS.hero + 16, 2, SMUG, PI / 2) as ToonPose;
    return { pose: { ...blendPose(wk, st, ramp(F, HOPS.hero + 30, HOPS.hero + 38)), gripR: shh > 0.5 ? "point" : "open" }, ground: D(LAND) };
  }
  // 17: lying on the warm garage roof under the stars
  return { pose: lie(roofTop(10.35, 4.9), F, { ...HAPPY, look: [0, 0.6] } as Face, 3, [0.32, 0.22, -0.4], [-0.5, 0.05, 0.2], 1, 0.15, 1.2), ground: D(LAND + ROOF) };
}

// ---------------- GF ----------------
const G_WALK0 = H_WALK0 + 8, G_WALKEND = walkEnd(G_WALK0, H_STEPS), G_CROSS0 = H_CROSS0 + 8, G_CROSSEND = walkEnd(G_CROSS0, 5);
function gf(F: number): { pose: ToonPose; ground: number } {
  if (F < G_WALK0 + 2) {
    const look = ramp(F, w(0, "porch") - 4, w(0, "porch") + 10) * (1 - ramp(F, SENT[1] + 44, SENT[1] + 60));
    const face = faceChange(faceChange(HAPPY, { ...ANNOYED, mouth: "dfrown" }, look), { ...ANNOYED, eyes: "line" }, ramp(F, w(1, "flashlight") - 2, w(1, "flashlight") + 4) * (1 - ramp(F, SENT[2] - 10, SENT[2])));
    const s = sit(GF_BENCH, 0, F, face, D(BENCH.h) - 0.32, [0.38, 0.12, 0.3], [-0.34, 0.1, 0.32], 5, [0, 0], { turn: -2.0 * look, tilt: -0.06 });
    return { pose: blendPose(s, walker(F, GF_BENCH, P(17.9, 0, 2.9), G_WALK0, 4, HAPPY) as ToonPose, ramp(F, G_WALK0 - 6, G_WALK0 + 2)), ground: D(LAND) };
  }
  if (F < G_WALKEND + 6) {
    const wk = walk2(F, P(BENCH.x - 0.42, 0, BENCH.z + 0.5), P(17.9, 0, 2.9), P(HAMMOCK.x + 0.95, 0, GF_HAM), G_WALK0, H_STEPS, HAPPY, PI / 2);
    return { pose: blendPose(wk, hammockSit(F, GF_HAM, HAPPY, 5), ramp(F, G_WALKEND - 2, G_WALKEND + 6)), ground: D(LAND) };
  }
  if (F < TO_TREE) {
    const fl = w(3, "floodlight"), hit = ramp(F, fl + 2, fl + 6), shade = ramp(F, fl + 5, fl + 14);
    const face = faceChange(faceChange({ ...HAPPY, eyes: "arc" }, SHOCK, hit), { ...ANNOYED, eyes: "line" }, ramp(F, fl + 18, fl + 28));
    return { pose: hammockSit(F, GF_HAM, face, 5, [0.4, 0.12, 0.32], mix3([-0.4, 0.12, 0.3], [-0.14, 1.0, 0.28], shade), { turn: 0.3 * hit, tilt: 0 }), ground: D(LAND) };
  }
  if (F < G_CROSS0) {
    const pop = w(5, "after"), seeDad = ramp(F, pop - 2, pop + 4);
    const face = faceChange(faceChange({ ...HAPPY, eyes: "arc" }, SHOCK, seeDad), ANNOYED, ramp(F, SENT[6] - 2, SENT[6] + 10));
    const s = sit(P(0.75, PLAT.h, 9.6), towards([D(0.75), D(9.6)], [D(5), D(4)]), F, face, 0, [0.35, 0.1, 0.4], [-0.35, 0.1, 0.4], 5, [0, 0], { turn: -0.9 * seeDad });
    const up = stance({ p: P(2.25, PLAT.h, 9.35), turn: facing(P(2.25, PLAT.h, 9.35), BRIDGE.b[0], BRIDGE.b[1]), f: F, face, seed: 5 }) as ToonPose;
    return { pose: blendPose(s, up, ramp(F, G_CROSS0 - 18, G_CROSS0 - 4)), ground: D(LAND + PLAT.h) };
  }
  if (F < G_CROSSEND + 4) {
    const a = P(BRIDGE.a[0] - 0.1, BRIDGE.h, BRIDGE.a[1] + 0.3), b = P(BRIDGE.b[0] + 1.6, BRIDGE.h, BRIDGE.b[1] + 0.3);
    const wk = walker(F, a, b, G_CROSS0, 5, SHOCK) as ToonPose, t = ramp(F, G_CROSS0, G_CROSSEND);
    return { pose: shift(wk, D(deckAt(F, Math.min(1, t * 1.1)) - BRIDGE.h)) as ToonPose, ground: D(LAND + BRIDGE.h) };
  }
  const SIT_AT = w(8, "grins") + 4;
  if (F < SIT_AT) {
    const p = roofTop(10.6, 7.1), drink = ramp(F, w(7, "lemonade") - 2, w(7, "lemonade") + 6);
    const face = faceChange(faceChange(SHOCK, { ...SHOCK, mouth: "dopen", mouthOpen: 1 }, drink), { ...ANNOYED, mouth: "dfrown" }, ramp(F, SENT[8], SENT[8] + 10));
    const st = stance({ p, turn: facing(p, 6.6, 7.6), f: F, face, seed: 5, handR: [0.3, 0.9 * drink, 0.25], handL: [-0.2, 0.9 * drink, 0.25] }) as ToonPose;
    return { pose: blendPose(walker(F, P(BRIDGE.b[0] + 1.6, ROOF, BRIDGE.b[1] + 0.3), p, G_CROSSEND, 2, HAPPY) as ToonPose, st, ramp(F, G_CROSSEND + 6, walkEnd(G_CROSSEND, 2))), ground: D(LAND + ROOF) };
  }
  if (F < HOPS.gf - 8) {
    const face = faceChange({ ...ANNOYED, mouth: "dfrown", lid: 0.62 }, CONFUSED, ramp(F, w(10, "him"), w(10, "him") + 10));
    const sp = sit(roofEdge(6.25), PI / 2, F, face, D(0.5), [0.32, 0.05, 0.25], [-0.25, 0.25, 0.3], 5, [0.1, 0], { turn: -0.55 * ramp(F, w(10, "him"), w(10, "him") + 10), tilt: 0.15 });
    const wk = walker(F, roofTop(10.6, 7.1), roofTop(11.95, 6.25), SIT_AT + 4, 3, ANNOYED, PI / 2) as ToonPose;
    return { pose: blendPose(wk, sp, ramp(F, SIT_AT + 34, SIT_AT + 44)), ground: D(LAND + ROOF) };
  }
  const land = P(13.4, 0, 6.6), spot = P(14.4, 0, 8.5);
  if (F < HOPS.gf + 16) {
    const up = stance({ p: roofTop(12.25, 6.25), turn: PI / 2, f: F, face: CONFUSED, seed: 5 }) as ToonPose;
    return { pose: F < HOPS.gf ? blendPose(sit(roofEdge(6.25), PI / 2, F, CONFUSED, D(0.5)), up, ramp(F, HOPS.gf - 8, HOPS.gf)) : hop(F, roofTop(12.25, 6.25), land, HOPS.gf, HOPS.gf + 16, SHOCK, PI / 2, 0.5), ground: D(LAND) };
  }
  if (F < TO_ROOF) {
    const giggle = ramp(F, w(16, "snoring") + 2, w(16, "snoring") + 6) * (1 - ramp(F, w(16, "hand") - 4, w(16, "hand") + 4));
    const face = faceChange(faceChange(CONFUSED, HAPPY, ramp(F, SENT[14] + 30, SENT[14] + 40)), LAUGH, giggle);
    const st = stance({ p: spot, turn: facing(spot, HAMMOCK.x, 6.2), f: F, face, seed: 5, handR: mix3([0.35, 0.35, 0.2], [0.08, 1.15, 0.3], giggle), handL: [-0.3, 0.5 + 0.2 * giggle, 0.3] }) as ToonPose;
    return { pose: blendPose(walker(F, land, spot, HOPS.gf + 16, 2, CONFUSED) as ToonPose, st, ramp(F, HOPS.gf + 30, HOPS.gf + 38)), ground: D(LAND) };
  }
  return { pose: lie(roofTop(9.5, 4.9), F, { ...HAPPY, eyes: "arc" } as Face, 5, [0.5, 0.05, 0.2], [-0.3, 0.22, -0.4], 1, -0.15, 1.2), ground: D(LAND + ROOF) };
}

// ---------------- DAD ----------------
const DAD_STEPS = Math.max(4, Math.round((DAD_CROSS.f1 - DAD_CROSS.f0) / 10.6));
function dad(F: number, props: Prop[]): { pose: ToonPose; ground: number } {
  const benchAt = P(BENCH.x, 0.8, BENCH.z);
  // 0-2: in the porch chair, the flashlight on the couple, sipping lemonade
  if (F < SENT[3] - 30) {
    const sip = Math.sin(PI * ramp(F, w(1, "lemonade") - 4, w(1, "lemonade") + 26)), turn = facing(DAD_CHAIR, BENCH.x, BENCH.z);
    const face = faceChange(STARE, { ...STARE, lid: 0.75, mouth: "line" }, ramp(F, w(1, "watched") - 4, w(1, "watched") + 6));
    const s = sit(DAD_CHAIR, turn, F, face, D(0.46), [0.3, 0.45, 0.5], mix3([-0.32, 0.25, 0.3], [-0.12, 0.95, 0.22], sip), 9, [0, -0.04], { turn: 0, tilt: 0.04 * Math.sin(F * 0.03) });
    flashlight(props, s.handR, benchAt, true); lemonade(props, s.handL);
    return { pose: { ...s, gripR: "fist" }, ground: D(LAND + CHAIR[1]) };
  }
  // 3: at the switch: a slow angry flush, the slap on the switch
  if (F < SENT[5] - 25) {
    const flip = w(3, "flips"), p = P(0.75, 0.45, -5.4), hit = Math.sin(PI * ramp(F, flip - 6, flip + 6));
    const anger = ramp(F, flip - 12, flip + 8) * (1 - 0.6 * ramp(F, w(3, "noon"), w(3, "noon") + 40));
    // side-on to the wall, his face to the camera: the left hand slaps the switch, the right keeps the lemonade
    const sw: V3D = [D(SWITCH[0]), D(LAND + SWITCH[1]) + DROP + 0.04 * hit, D(SWITCH[2] + 0.06 + 0.05 * hit)];
    const st0 = stance({ p, turn: PI / 2 + 0.35, f: F, face: flushed(faceChange(STARE, ANGRY, ramp(F, flip - 10, flip)), anger), seed: 9,
      handR: [0.36, 0.45, 0.25], handL: [-0.36, 0.45, 0.25], lean: [0, 0] }) as ToonPose;
    const reach = ramp(F, flip - 12, flip - 4) * (1 - ramp(F, flip + 30, flip + 42));
    const st = { ...st0, handL: mix3(st0.handL, sw, reach), lean: [0.05 * anger, -0.06 * anger] as [number, number] };
    lemonade(props, st.handR);
    return { pose: { ...st, gripL: "open" }, ground: D(LAND + 0.45) };
  }
  // 5: drags the ladder up against the oak and climbs; his head over the platform's edge on "after"
  const climbEnd = w(5, "after") + 2;
  if (F < climbEnd + 30) {
    const lad = ladderAt(F), base = P(LADDER.x, 0, LADDER.z - 0.55), angry = flushed(ANGRY, 0.85);
    if (F < w(5, "ladder") + 6) {
      const st = stance({ p: base, turn: 0, f: F, face: angry, seed: 9, handR: [0.3, 0.55 + 0.6 * lad, 0.5], handL: [-0.3, 0.55 + 0.6 * lad, 0.5], lean: [0, 0.12 * (1 - lad)], crouch: 0.15 * (1 - lad) }) as ToonPose;
      return { pose: { ...st, gripR: "fist", gripL: "fist" }, ground: D(LAND) };
    }
    // the climb: feet from the ground to 1.75 m up the ladder's lean; then one big step onto the platform
    const k = ramp(F, w(5, "ladder") + 6, climbEnd), fy = 1.75 * k, fz = LADDER.z - 0.12 + (LADDER.top - LADDER.z) * (fy / PLAT.h);
    const at = P(LADDER.x, fy, fz), rung = Math.sin(F * 0.55);
    const st = stance({ p: at, turn: 0, f: F, face: angry, seed: 9 }) as ToonPose;
    let pose: ToonPose = { ...st, lean: [0, 0.1], handR: local(at, 0, 0.2, 2.0 + 0.12 * rung, 0.62), handL: local(at, 0, -0.2, 2.0 - 0.12 * rung, 0.62), gripR: "fist", gripL: "fist" };
    if (F >= climbEnd) pose = blendPose(pose, stance({ p: P(1.4, PLAT.h, 8.45), turn: facing(P(1.4, PLAT.h, 8.45), 2.75, 8.95), f: F, face: flushed(ANGRY, 0.7), seed: 9, handL: [-0.36, 0.45, 0.25] }) as ToonPose, ramp(F, climbEnd + 6, climbEnd + 26));
    return { pose, ground: D(LAND + (F >= climbEnd + 16 ? PLAT.h : 0)) };
  }
  // 6: on the platform, glaring while the boy strings the rope; lemonade back in hand
  if (F < DAD_CROSS.f0) {
    const p = P(1.4, PLAT.h, 8.45), cool = ramp(F, w(6, "roof") - 10, w(6, "roof") + 10);
    const st = stance({ p, turn: facing(p, 2.75, 8.95) * (1 - cool) + facing(p, BRIDGE.b[0], BRIDGE.b[1]) * cool, f: F, face: flushed(faceChange(ANGRY, SMUG, cool), 0.7 * (1 - cool)), seed: 9, handR: [0.35, 0.35, 0.3], handL: [-0.36, 0.45, 0.25] }) as ToonPose;
    lemonade(props, st.handL); props.push(inHand(st.handR, "flashlight", local(st.handR, st.turn, 0, -0.2, 0.6)));
    return { pose: { ...st, gripR: "fist" }, ground: D(LAND + PLAT.h) };
  }
  // 7: across the rope bridge, flashlight in one hand, lemonade in the other, not a drop spilled
  if (F < DAD_CROSS.f1 + 10) {
    const a = P(BRIDGE.a[0], BRIDGE.h, BRIDGE.a[1]), b = P(BRIDGE.b[0] + 0.7, BRIDGE.h, BRIDGE.b[1] - 0.2);
    const wk0 = walker(F, a, b, DAD_CROSS.f0, DAD_STEPS, { ...SMUG, lid: 0.8 }, undefined, 0.05) as ToonPose, t = ramp(F, DAD_CROSS.f0, DAD_CROSS.f1);
    const wk = shift({ ...wk0, handR: local(wk0.hips, wk0.turn, 0.42, 0.35, 0.4), handL: local(wk0.hips, wk0.turn, -0.42, 0.45, 0.32) }, D(deckAt(F, t) - BRIDGE.h)) as ToonPose;
    flashlight(props, wk.handR, local(wk.handR, wk.turn, 0, -0.25, 1), true); lemonade(props, wk.handL);
    return { pose: { ...wk, gripR: "fist" }, ground: D(LAND + BRIDGE.h) };
  }
  // 8: "Nice knots, son": a thumbs-up and a big laugh; 9-12: sipping behind the couple at the roof's edge
  if (F < HOPS.dad - 8) {
    const grin = w(8, "grins"), p0 = roofTop(BRIDGE.b[0] + 0.9, BRIDGE.b[1] - 0.4), move = ramp(F, SENT[9] - 10, SENT[9] + 6);
    const talk = speak(faceChange(SMUG, HAPPY, ramp(F, SENT[8] - 4, SENT[8] + 2)), F, SENT[8], w(8, "son") + 6);
    const face = faceChange(talk, LAUGH, ramp(F, grin - 2, grin + 4) * (1 - ramp(F, SENT[9] - 8, SENT[9] + 2)));
    const sip = Math.sin(PI * ramp(F, SENT[10] - 10, SENT[10] + 30)) + Math.sin(PI * ramp(F, SENT[12] - 20, SENT[12] + 20));
    const thumb = ramp(F, w(8, "knots") - 4, w(8, "knots") + 4) * (1 - ramp(F, grin + 10, grin + 18));
    const p = p0, turn = mix(facing(p0, 9.8, 4.0), facing(p0, 12.3, 5.8), move);
    let st = stance({ p, turn, f: F, face, seed: 9, handR: mix3([0.35, 0.35, 0.25], [0.3, 1.0, 0.45], thumb), handL: mix3([-0.36, 0.45, 0.25], [-0.15, 1.0, 0.2], sip) }) as ToonPose;
    lemonade(props, st.handL); if (thumb < 0.5) props.push(inHand(st.handR, "flashlight", local(st.handR, st.turn, 0, -0.2, 0.6)));
    return { pose: { ...st, gripR: thumb > 0.5 ? "point" : "fist" }, ground: D(LAND + ROOF) };
  }
  // 13: hops down after them (lemonade first); 14: "not tired" — and lies down anyway; 15-17: rocked to sleep
  const land = P(13.45, 0, 6.15), spot = P(HAMMOCK.x - 0.95, 0, 6.6), hop0 = HOPS.dad;
  if (F < hop0 + 16) {
    const up = walker(F, roofTop(BRIDGE.b[0] + 0.9, BRIDGE.b[1] - 0.4), roofTop(12.2, 5.9), hop0 - 46, 4, CONFUSED, PI / 2) as ToonPose;
    const pose = F < hop0 ? up : hop(F, roofTop(12.2, 5.9), land, hop0, hop0 + 16, { ...SHOCK, mouth: "dopen" }, PI / 2, 0.45);
    lemonade(props, pose.handL);
    return { pose, ground: D(LAND) };
  }
  const lieAt = w(14, "lies"), down = ramp(F, lieAt - 2, lieAt + 22);
  const [sx, sy] = swung(F, 0.05, 0.9), hips = P(sx, sy, 6.75);
  const snore = ramp(F, SENT[16] - 30, SENT[16]);
  const no = ramp(F, w(14, "not") - 6, w(14, "tired") + 6) * (1 - ramp(F, w(14, "but"), w(14, "but") + 6)), wave = Math.sin(F * 0.7) * no;
  const sface = faceChange(faceChange(CONFUSED, { ...SMUG, lid: 0.85 }, ramp(F, SENT[14] - 10, SENT[14])), { ...STARE, mouth: "dopen", mouthOpen: 0.4 }, no);
  const st = stance({ p: spot, turn: mix(PI / 2 + 0.25, facing(spot, 13.9, 4.4), no > 0 ? 1 : ramp(F, SENT[14] - 20, SENT[14])) , f: F, face: speak(sface, F, SENT[14], w(14, "tired") + 8), seed: 9, handR: [0.5 + 0.15 * wave, 0.6 + 0.35 * no, 0.35], handL: [-0.36, 0.45, 0.25] }) as ToonPose;
  const tug = Math.sin(PI * ramp(F, w(14, "test") - 4, w(14, "knots") + 10));
  const lface = faceChange(faceChange({ ...SMUG, lid: 0.85 }, { ...T_NEUTRAL, eyes: "line" }, ramp(F, SENT[15] + 30, SENT[16] - 20)), ASLEEP, snore);
  const breath = 1 + 1.5 * snore, mouth = snore > 0.5 ? { ...lface, mouthOpen: 0.25 + 0.35 * Math.max(0, Math.sin(F * 0.08)) } : lface;
  const ly = lie(hips, F, mouth, 9, [0.38 + 0.2 * tug, 0.2 + 0.5 * tug, -0.35 - 0.6 * tug], [-0.1, 0.3, -0.25], breath, -1.25, 0.55);
  const pose = F < lieAt - 2 ? blendPose(walker(F, land, spot, hop0 + 16, 3, CONFUSED, PI / 2 + 0.25) as ToonPose, st, ramp(F, walkEnd(hop0 + 16, 3) - 6, walkEnd(hop0 + 16, 3) + 2)) : blendPose(st, ly, down);
  lemonade(props, pose.handL);
  return { pose: { ...pose, gripR: "open" }, ground: D(LAND) };
}

export function castAt(F: number): { actors: Actor[]; props: Prop[] } {
  const props: Prop[] = [];
  const h = hero(F, props), g = gf(F), d = dad(F, props);
  return { actors: [actor("hero", h.pose, HERO, h.ground), actor("gf", g.pose, F >= TO_ROOF ? { ...GF, skirt: undefined } : GF, g.ground), actor("dad", d.pose, DAD, d.ground)], props };
}
export type { V3 };
