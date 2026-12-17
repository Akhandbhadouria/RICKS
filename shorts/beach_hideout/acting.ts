// beach_hideout · THE ACTING: who is where and their pose, as a PURE function of the frame (kit/film/acting.ts).
// Three people: HERO ("you"), GF (your girlfriend), FRIEND (her best friend, always filming on a selfie stick).
// Each lives in the windows the camera shows them in; switches between kinds of pose blend over 6-10 frames.
import { actingKit, type Actor, type Prop } from "../../kit/film/acting";
import { faceChange, ramp, mix, mix3 } from "../../kit/character/motion";
import { local, type Face, type Pose3, type V3 as V3D } from "../../kit/character/skeleton";
import { toonDrop, type ToonPose } from "../../kit/character/toon/build_toon";
import { HERO, GF, FRIEND, ANNOYED, OBLIVIOUS, SMUG, T_NEUTRAL, T_HAPPY as HAPPY, T_SURPRISED as SHOCK, T_LAUGHING as LAUGH, T_EXCITED as EXCITED, T_SERIOUS as SERIOUS, T_CONFUSED as CONFUSED } from "./cast";
import {
  PLACES, D_SCALE, FRAMES, SENT, wordOf as w, camAt, sandH, SPOT, HERO_AT, GF_AT, VAULT, CAVE, HERO_CAVE, GF_CAVE, raftAt, raftTurn, flamAt, flamTurn,
  TOWER, barTop, SHORE_F, GULL, type V3,
} from "./layout";
export type { Actor, Prop };
const K = actingKit({ places: PLACES, dScale: D_SCALE, camAt });
const { D, dl, towards, camTurn, stance, walker, actor, shift } = K;
const S = D_SCALE, DROP = toonDrop();
const inW = (F: number, a: number, b: number) => F >= a && F < b;
const W = (m: V3): V3D => [D(m[0]), D(m[1]), D(m[2])];
const g = (p: V3D) => p[1];
const smoothTurn = (from: number, to: number, k: number) => from + (((to - from + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * k;
/** a prop in a toon hand (world D hand → world metres; the toon draws hands toonDrop() lower than the pose unless handsWorld) */
const inHand = (h: V3D, kind: string, b?: V3D): Prop => ({ kind, a: [h[0] * S, (h[1] - DROP) * S, h[2] * S], b: b ? [b[0] * S, (b[1] - DROP) * S, b[2] * S] : undefined });
const speak = (f: Face, F: number, a: number, b: number): Face => inW(F, a, b) ? { ...f, mouth: "dopen", mouthOpen: 0.6 + 0.7 * Math.abs(Math.sin((F - a) * 0.55)) } : f;

function blendPose(a: ToonPose, b: ToonPose, k: number): ToonPose {
  if (k <= 0) return a; if (k >= 1) return b;
  const ft = (x: Pose3["footR"], y: Pose3["footR"]) => ({ p: mix3(x.p, y.p, k), heading: smoothTurn(x.heading, y.heading, k), toe: mix(x.toe ?? 0, y.toe ?? 0, k) });
  const opt = (x?: V3D, y?: V3D) => (x && y ? mix3(x, y, k) : (k < 0.5 ? x : y));
  const ln = (x?: [number, number], y?: [number, number]): [number, number] => { const p = x ?? [0, 0], q = y ?? [0, 0]; return [mix(p[0], q[0], k), mix(p[1], q[1], k)]; };
  const h = k < 0.5 ? a : b;
  return { ...h, hips: mix3(a.hips, b.hips, k), turn: smoothTurn(a.turn, b.turn, k), lean: ln(a.lean, b.lean), footR: ft(a.footR, b.footR), footL: ft(a.footL, b.footL),
    handR: mix3(a.handR, b.handR, k), handL: mix3(a.handL, b.handL, k), elbowPoleR: opt(a.elbowPoleR, b.elbowPoleR), elbowPoleL: opt(a.elbowPoleL, b.elbowPoleL),
    kneePoleR: opt(a.kneePoleR, b.kneePoleR), kneePoleL: opt(a.kneePoleL, b.kneePoleL), face: faceChange(a.face, b.face, k) };
}
/** sitting on the ground (or on a seat `seat` D high); hands relative to the hips (right, up, front) */
function sit(p: V3D, turn: number, f: number, face: Face, seat = 0, handR: V3D = [0.42, 0.12, 0.35], handL: V3D = [-0.42, 0.12, 0.35], seed = 1, lean: [number, number] = [0, 0]): ToonPose {
  const base = stance({ p, turn, f, face, seed }), low = seat < 0.3, breathe = 0.01 * Math.sin(f * 0.11 + seed);
  const hips = local([p[0], p[1] + (low ? 0.5 : seat + 0.32) + breathe, p[2]], turn, 0, 0, -0.05), floor: V3D = [p[0], p[1] + 0.034, p[2]];
  const ft = (side: number) => ({ p: local(floor, turn, side * 0.17, 0, low ? 0.88 : 0.42), heading: turn, toe: 0 });
  return { ...base, lean, hips, footR: ft(1), footL: ft(-1), kneePoleR: dl(turn, 0.25, low ? 1 : 0.2, 1), kneePoleL: dl(turn, -0.25, low ? 1 : 0.2, 1),
    handR: local(hips, turn, ...handR), handL: local(hips, turn, ...handL) };
}
/** a hop from a to b (floor points, world D) between f0 and f1 with an arc `h` D high */
function hop(F: number, a: V3D, b: V3D, f0: number, f1: number, face: Face, turn: number, h = 0.9, hands?: { R: V3D; L: V3D }): ToonPose {
  const k = ramp(F, f0, f1), p = mix3(a, b, k), st = stance({ p, turn, f: F, face, handR: hands?.R ?? [0.5, 0.75, 0.1], handL: hands?.L ?? [-0.5, 0.75, 0.1], crouch: 0.12 * Math.sin(Math.PI * k) });
  return shift(st, h * Math.sin(Math.PI * k)) as ToonPose;
}
/** climbing a ladder (rails at world point `at` facing `turn`): feet on a rung, hands two rungs up, alternating */
function climb(F: number, at: V3D, turn: number, face: Face): ToonPose {
  const st = stance({ p: at, turn, f: F, face, seed: 7 }) as ToonPose, k = Math.sin(F * 0.5);
  return { ...st, handRAt: undefined, handR: local(at, turn, 0.2, 2.05 + 0.12 * k, 0.32), handL: local(at, turn, -0.2, 2.05 - 0.12 * k, 0.32), gripR: "fist", gripL: "fist" } as ToonPose;
}
/** her selfie stick: held up and forward from the right hand, the phone turned to her face */
const selfie = (st: Pose3, F: number, props: Prop[], up = 1) => {
  const tip = local(st.hips, st.turn, 0.35, 1.25 + 0.35 * up, 0.95);
  props.push(inHand(st.handR, F > GULL.hit ? "selfie_bare" : "selfie", tip));
};

// ---------- where they are ----------
const spotY = sandH(SPOT.x, SPOT.z);
const SP = (x: number, z: number): V3D => W([x, sandH(x, z), z]);
const caveFloor = sandH(CAVE.x, CAVE.z) - 0.05 + 0.03;
const CV = (p: V3): V3D => W([p[0], caveFloor, p[2]]);
/** raft-local metres (x right, z forward) → world D on the raft's deck */
const onRaft = (F: number, x: number, z: number): V3D => { const r = raftAt(F), t = raftTurn(F), c = Math.cos(t), s = Math.sin(t); return W([r[0] + c * x + s * z, r[1] + 0.16, r[2] - s * x + c * z]); };
const onFlam = (F: number): V3D => { const r = flamAt(F); return W([r[0], r[1] + 0.32, r[2] - 0.15]); };
const DECK = (x: number, z: number): V3D => W([TOWER.x + x, TOWER.deck, TOWER.z + z]);
const LADDER_X = TOWER.x - TOWER.w / 2 - 0.42, LADDER_Z = TOWER.z + 0.4;

// the windows
const SPOT_END = SENT[7] - 20, CAVE_ON = SENT[7] - 40, SWITCH = Math.round((w(10, "good") + w(11, "lash")) / 2), LAND_F = w(15, "sandbar");
const GF_UP: [number, number] = [LAND_F + 2, LAND_F + 30], HERO_UP: [number, number] = [LAND_F + 22, w(15, "pull") - 4];
const PULL: [number, number] = [w(15, "pull") - 4, SENT[16] + 16];

// =====================================================================================================================
function hero(F: number, props: Prop[]): Actor | null {
  // 0-6 · on the towel, then building the castle and pouring the moat
  if (F < SPOT_END) {
    const p = SP(HERO_AT[0], HERO_AT[2]), annoyed = Math.max(ramp(F, w(0, "comes") - 4, w(0, "comes") + 6) * (1 - ramp(F, SENT[2], SENT[2] + 10)), ramp(F, w(4, "sits") - 4, w(4, "sits") + 6));
    const apart = ramp(F, w(4, "sits") - 6, w(4, "sits") + 6), px: V3D = [p[0] + D(0.35) * apart, p[1], p[2]];
    const build = inW(F, w(3, "build") - 6, w(3, "heads") + 6), pat = build ? Math.abs(Math.sin((F - w(3, "build")) * 0.35)) : 0;
    let face = faceChange(HAPPY, ANNOYED, Math.min(1, annoyed)); face = faceChange(face, SHOCK, ramp(F, w(6, "over") - 2, w(6, "over") + 4) * (1 - ramp(F, SENT[7] - 30, SENT[7] - 20)));
    const turn = mix(0, camTurn(F, px), 0.35 + 0.4 * annoyed);
    const sat = sit(px, turn, F, face, 0, build ? [0.55, 0.25 + 0.35 * pat, 0.55] : [0.35, 0.12, 0.3], build ? [-0.55, 0.25 + 0.35 * (1 - pat), 0.55] : [-0.38, 0.12, 0.3], 3);
    // s5: he stands, tips a bucket of seawater into the moat (+x side), sits back down
    const pour = ramp(F, w(5, "fill") - 14, w(5, "fill") - 4) * (1 - ramp(F, w(5, "seawater") + 14, w(5, "seawater") + 24));
    if (pour > 0) {
      const sp = SP(HERO_AT[0] + 0.5, HERO_AT[2] + 0.4), tip = ramp(F, w(5, "fill"), w(5, "seawater"));
      const st = stance({ p: sp, turn: 1.1, f: F, face: SERIOUS, seed: 3, handR: [0.3, 0.75 + 0.2 * tip, 0.45], handL: [-0.1, 0.75 + 0.2 * tip, 0.45] }) as ToonPose;
      const pose = blendPose(sat, st, pour); if (pour > 0.6) props.push(inHand(st.handR, "bucket", local(st.hips, 1.1, 0, 1.0 - 0.8 * tip, 1.2)));
      return actor("hero", { ...pose, gripR: "fist", gripL: "fist" }, HERO, g(p));
    }
    return actor("hero", { ...sat, gripR: build ? "open" : "open" }, HERO, g(p));
  }
  // 7-10 · in the sand cave, then buried to the chin
  if (F >= CAVE_ON && F < SWITCH) {
    const p = CV(HERO_CAVE), fall = ramp(F, w(8, "caves") - 3, w(8, "caves") + 4);
    let face = faceChange(HAPPY, SMUG, ramp(F, w(7, "secret") - 4, w(7, "secret") + 4));
    face = faceChange(face, SHOCK, fall); face = faceChange(face, ANNOYED, ramp(F, SENT[9] + 10, SENT[9] + 20));
    face = faceChange(face, CONFUSED, ramp(F, w(10, "lose") - 4, w(10, "lose") + 4));
    const st = sit(p, -0.15 + 0.3 * ramp(F, SENT[10] - 6, SENT[10] + 4), F, face, 0, [0.38, 0.14, 0.3], [-0.38, 0.14, 0.3], 3, [0, 0.05 * fall]);
    return actor("hero", { ...st, gripR: "open", gripL: "open" }, HERO, g(p), fall > 0.5 ? 0 : undefined);
  }
  // 11-15 · lashing the raft, paddling out, landing on the sandbar, climbing the tower
  if (F >= SWITCH && F < HERO_UP[1]) {
    if (F >= HERO_UP[0]) {                                                                // up the ladder
      const k = ramp(F, HERO_UP[0], HERO_UP[1]), y = mix(barTop(F) + 0.05, TOWER.deck - 1.4, k);
      return actor("hero", climb(F, W([LADDER_X, y, LADDER_Z]), Math.PI / 2, SERIOUS), HERO, D(y));
    }
    const p = onRaft(F, 0.35, -0.3), t = raftTurn(F), paddling = inW(F, w(11, "paddle") - 6, LAND_F + 4);
    let face = faceChange(SERIOUS, HAPPY, ramp(F, w(11, "waves") - 6, w(11, "waves") + 4));
    face = faceChange(face, SHOCK, ramp(F, w(12, "flamingo") - 4, w(12, "flamingo") + 4) * (1 - ramp(F, SENT[13] - 4, SENT[13] + 6)));
    face = faceChange(face, SMUG, ramp(F, SENT[13] - 4, SENT[13] + 6));
    const look = inW(F, SENT[13] - 8, SENT[14] + 10) ? 0.6 : 0, stroke = Math.sin((F - w(11, "paddle")) * 0.16);
    const lash = inW(F, w(11, "lash") - 10, w(11, "paddle") - 6);
    const st = sit(p, t + look * smoothTurn(0, camTurn(F, p) - t, 1), F, face, 0,
      paddling ? [0.5 + 0.12 * stroke, 0.55 + 0.12 * stroke, 0.45] : lash ? [0.45, 0.2 + 0.2 * Math.abs(Math.sin(F * 0.4)), 0.5] : [0.38, 0.14, 0.3],
      paddling ? [0.05 + 0.12 * stroke, 0.85 + 0.12 * stroke, 0.4] : lash ? [-0.45, 0.2 + 0.2 * Math.abs(Math.cos(F * 0.4)), 0.5] : [-0.38, 0.14, 0.3], 3);
    if (paddling) props.push(inHand(st.handR, "paddle", [st.handR[0] + Math.cos(t) * 1.2 * (1 + 0.4 * stroke), st.handR[1] - 2.4, st.handR[2] - Math.sin(t) * 1.2 + Math.cos(t) * 0.6 * stroke]));
    return actor("hero", { ...st, gripR: paddling ? "fist" : "open", gripL: paddling ? "fist" : "open" }, HERO, g(p));
  }
  // 15-18 · on the deck: pulls the ladder up, then sits with her and watches the sun go down
  if (F >= HERO_UP[1]) {
    const pull = ramp(F, PULL[0], PULL[0] + 8) * (1 - ramp(F, PULL[1] - 10, PULL[1]));
    const sp = DECK(0.45, 0.85), seated = sit(sp, 0, F, faceChange(HAPPY, SMUG, ramp(F, w(16, "water") - 6, w(16, "water") + 4) * (1 - ramp(F, SENT[18] - 10, SENT[18]))), 0,
      [0.3, 0.14, 0.3], [-0.42, 0.55 * ramp(F, SENT[18], SENT[18] + 20), -0.2], 3, [0, 0.04]);
    if (pull > 0) {
      const pp = DECK(-1.2, 0.4), k = ramp(F, w(15, "ladder") - 4, w(15, "up") + 14);
      const st = stance({ p: pp, turn: -Math.PI / 2, f: F, face: faceChange(SERIOUS, HAPPY, k), seed: 3, lean: [0, 0.15 * (1 - k)], crouch: 0.2 * (1 - k),
        handR: [0.2, 0.2 + 0.9 * k, 0.5], handL: [-0.2, 0.2 + 0.9 * k, 0.5] }) as ToonPose;
      return actor("hero", { ...blendPose(seated, st, pull), gripR: "fist", gripL: "fist" }, HERO, g(pp));
    }
    return actor("hero", { ...seated, gripR: "open", gripL: "open" }, HERO, g(sp));
  }
  return null;
}

function gf(F: number): Actor | null {
  if (F < SPOT_END) {
    const p = SP(GF_AT[0], GF_AT[2]), annoyed = Math.max(ramp(F, w(0, "comes") - 2, w(0, "comes") + 8) * (1 - ramp(F, SENT[2], SENT[2] + 10)), ramp(F, w(4, "sits") - 2, w(4, "sits") + 8));
    const apart = ramp(F, w(4, "sits") - 6, w(4, "sits") + 6), px: V3D = [p[0] - D(0.35) * apart, p[1], p[2]];
    let face = faceChange(HAPPY, ANNOYED, Math.min(1, annoyed)); face = faceChange(face, SHOCK, ramp(F, w(6, "over"), w(6, "over") + 6) * (1 - ramp(F, SENT[7] - 30, SENT[7] - 20)));
    const lean: [number, number] = [0.08 * (1 - apart) * (1 - annoyed), 0];
    const st = sit(px, mix(0, camTurn(F, px), 0.3 + 0.4 * annoyed), F, face, 0, [0.38, 0.12, 0.3], [-0.38, 0.12, 0.3], 5, lean);
    return actor("gf", { ...st, gripR: "open", gripL: "open" }, GF, g(p));
  }
  if (F >= CAVE_ON && F < SWITCH) {
    const p = CV(GF_CAVE), fall = ramp(F, w(8, "caves") - 3, w(8, "caves") + 4);
    let face = faceChange(HAPPY, SHOCK, fall); face = faceChange(face, ANNOYED, ramp(F, SENT[9] + 14, SENT[9] + 24));
    const st = sit(p, 0.15, F, face, 0, [0.38, 0.14, 0.3], [-0.38, 0.14, 0.3], 5, [0.06 * (1 - fall), 0]);
    return actor("gf", { ...st, gripR: "open", gripL: "open" }, GF, g(p), fall > 0.5 ? 0 : undefined);
  }
  if (F >= SWITCH && F < GF_UP[1]) {
    if (F >= GF_UP[0]) { const k = ramp(F, GF_UP[0], GF_UP[1]), y = mix(barTop(F) + 0.05, TOWER.deck - 1.4, k); return actor("gf", climb(F, W([LADDER_X, y, LADDER_Z]), Math.PI / 2, HAPPY), GF, D(y)); }
    const p = onRaft(F, -0.4, 0.35), t = raftTurn(F);
    let face = faceChange(HAPPY, SHOCK, ramp(F, w(12, "flamingo") - 2, w(12, "flamingo") + 6) * (1 - ramp(F, SENT[13], SENT[13] + 10)));
    face = faceChange(face, HAPPY, ramp(F, SENT[14], SENT[14] + 10));
    const st = sit(p, t + 0.2, F, face, 0, [0.38, 0.14, 0.3], [-0.38, 0.14, 0.3], 5);
    return actor("gf", { ...st, gripR: "open", gripL: "open" }, GF, g(p));
  }
  if (F >= GF_UP[1]) {
    const p = DECK(-0.35, 0.85), lean: [number, number] = [0.12 * ramp(F, SENT[18], SENT[18] + 20), 0];
    const st = sit(p, 0, F, faceChange(HAPPY, { ...HAPPY, lid: 0.8 }, ramp(F, SENT[18], SENT[18] + 20)), 0, [0.42, 0.14, 0.3], [-0.38, 0.14, 0.3], 5, lean);
    return actor("gf", { ...st, gripR: "open", gripL: "open" }, GF, g(p));
  }
  return null;
}

function friend(F: number, props: Prop[]): Actor | null {
  const ARR = [w(0, "best") - 22, w(0, "comes") + 6] as const, FR = SP(-0.2, 7.9);
  // 0-6 · she walks in, films herself, walks through the wall, sits between them, walks out, vaults back over the moat
  if (F >= ARR[0] && F < SPOT_END) {
    let face = faceChange(EXCITED, OBLIVIOUS, ramp(F, SENT[1], SENT[1] + 10));
    if (F < ARR[1]) { const wk = walker(F, SP(-4.2, 9.6), FR, ARR[0], 3, EXCITED) as ToonPose; selfie(wk, F, props, 0.6); return actor("friend", { ...wk, gripR: "fist" }, FRIEND, g(FR)); }
    const IN0 = w(4, "walks") - 4, IN1 = w(4, "sits") - 4, SIT1 = SENT[5] + 6, OUT1 = SENT[5] + 6 + 3 * 10.6;
    const mid = SP(SPOT.x, SPOT.z - 0.05), A = SP(VAULT.a[0], VAULT.a[2]), B = SP(VAULT.b[0], VAULT.b[2]);
    if (F < IN0) { const st = stance({ p: FR, turn: mix(0.9, camTurn(F, FR), 0.6), f: F, face: speak(face, F, SENT[1] + 4, SENT[1] + 40), seed: 9, handR: [0.35, 0.95, 0.45], handL: [-0.4, 0.25, 0.2] }) as ToonPose;
      selfie(st, F, props); return actor("friend", { ...st, gripR: "fist" }, FRIEND, g(FR)); }
    if (F < IN1) { const wk = walker(F, FR, mid, IN0, Math.max(2, Math.round((IN1 - IN0) / 10.6)), OBLIVIOUS) as ToonPose; selfie(wk, F, props, 0.5); return actor("friend", { ...wk, gripR: "fist" }, FRIEND, g(mid)); }
    if (F < SIT1) { const st = sit(mid, 0, F, OBLIVIOUS, 0, [0.35, 0.75, 0.45], [-0.38, 0.12, 0.3], 9); const k = ramp(F, IN1, IN1 + 8);
      const stand = stance({ p: mid, turn: 0, f: F, face: OBLIVIOUS, seed: 9 }) as ToonPose; const pose = blendPose(stand, st, k); selfie(pose, F, props, 0.3); return actor("friend", { ...pose, gripR: "fist" }, FRIEND, g(mid)); }
    if (F < OUT1) { const wk = walker(F, mid, A, SIT1, 3, OBLIVIOUS) as ToonPose; selfie(wk, F, props, 0.5); return actor("friend", { ...wk, gripR: "fist" }, FRIEND, g(A)); }
    if (F < VAULT.f0) { const st = stance({ p: A, turn: mix(1.4, camTurn(F, A), 0.5), f: F, face: faceChange(OBLIVIOUS, EXCITED, ramp(F, VAULT.f0 - 16, VAULT.f0)), seed: 9, handR: [0.35, 0.95, 0.45], handL: [-0.4, 0.25, 0.2] }) as ToonPose;
      selfie(st, F, props); return actor("friend", { ...st, gripR: "fist" }, FRIEND, g(A)); }
    if (F < VAULT.f1) { const turn = towards([A[0], A[2]], [B[0], B[2]]), k = ramp(F, VAULT.f0, VAULT.f1);
      const st = hop(F, A, B, VAULT.f0, VAULT.f1, EXCITED, turn, D(2.6), { R: [0.25, 1.35, 0.25], L: [-0.15, 1.3, 0.25] });
      // the stick is her pole: planted ahead, she swings over it
      const plant = W([mix(VAULT.a[0], VAULT.b[0], 0.45), sandH(0, 7) + 0.0, mix(VAULT.a[2], VAULT.b[2], 0.45)]);
      props.push(inHand(st.handR, k < 0.6 ? "selfie" : "selfie", k < 0.6 ? [plant[0], plant[1] + DROP, plant[2]] : local(st.hips, turn, 0.3, 2.2, 0.9)));
      return actor("friend", { ...st, gripR: "fist", gripL: "fist" }, FRIEND, g(B)); }
    const st = stance({ p: B, turn: mix(-0.6, camTurn(F, B), 0.6), f: F, face: EXCITED, seed: 9, handR: [0.35, 0.95, 0.45], handL: [-0.55, 0.9, 0.1] }) as ToonPose;
    selfie(st, F, props); return actor("friend", { ...st, gripR: "fist", gripL: "open" }, FRIEND, g(B));
  }
  // 8-10 · she climbs the dune, sits on the cave's roof, drops with it, laughs and films them buried
  if (F >= CAVE_ON && F < SENT[11] + 20) {
    const top0 = caveFloor + 2.3 * 0.95 - 0.02, top1 = caveFloor + 2.3 * 1.15 * 0.42 * 0.95 - 0.02, fall = ramp(F, w(8, "caves") - 2, w(8, "caves") + 6);
    const SIT0 = w(8, "sits") - 4, base = W([CAVE.x + 0.1, mix(top0, top1, fall), CAVE.z - 0.3]);
    if (F < SIT0 - 30) return null;
    if (F < SIT0) { const a = W([CAVE.x - 2.6, sandH(CAVE.x - 2.6, CAVE.z + 1), CAVE.z + 1]); const st = hop(F, a, base, SIT0 - 30, SIT0, OBLIVIOUS, 0.9, D(0.8)); selfie(st, F, props, 0.5); return actor("friend", { ...st, gripR: "fist" }, FRIEND, g(base)); }
    const laughing = ramp(F, SENT[9] - 6, SENT[9] + 4) * (1 - ramp(F, SENT[10] + 10, SENT[10] + 24));
    const satP = sit(base, 0.4, F, faceChange(OBLIVIOUS, SHOCK, fall * (1 - laughing)), 0, [0.35, 0.75, 0.45], [-0.38, 0.12, 0.3], 9);
    const standP = stance({ p: base, turn: mix(0.4, camTurn(F, base), 0.5), f: F, face: speak(LAUGH, F, SENT[9], w(9, "laughs") + 6), seed: 9, lean: [0, 0.08 * laughing], handR: [0.35, 0.95, 0.45], handL: [-0.4, 0.4 + 0.1 * Math.sin(F * 0.9), 0.3] }) as ToonPose;
    const pose = blendPose(satP, standP, ramp(F, w(8, "caves") + 10, SENT[9] - 4)); selfie(pose, F, props, 0.4);
    return actor("friend", { ...pose, gripR: "fist" }, FRIEND, g(base));
  }
  // 12-16 · on the flamingo, paddling with one hand and filming with the other; 17 · stuck on shore, the seagull takes the phone
  if (F >= w(12, "follows") - 44 && F < SENT[17] - 10) {
    const p = onFlam(F), t = flamTurn(F), pad = Math.sin(F * 0.3);
    const face = faceChange(EXCITED, SHOCK, ramp(F, w(16, "rolls"), w(16, "rolls") + 8));
    const st = sit(p, t, F, face, 0, [0.35, 0.8, 0.45], [-0.55, -0.05 + 0.15 * pad, 0.3 + 0.2 * pad], 9);
    selfie(st, F, props, 0.3); return actor("friend", { ...st, gripR: "fist", gripL: "open" }, FRIEND, g(p));
  }
  if (F >= SENT[17] - 10) {
    const p = W(SHORE_F), hit = GULL.hit, lost = ramp(F, hit, hit + 6);
    let face = faceChange(ANNOYED, OBLIVIOUS, ramp(F, w(17, "seagull") - 20, w(17, "seagull") - 10)); face = faceChange(face, SHOCK, lost); face = faceChange(face, ANNOYED, ramp(F, hit + 30, hit + 40));
    const st = stance({ p, turn: mix(-0.5, camTurn(F, p), 0.6), f: F, face, seed: 9, handR: [0.35, 0.95 + 0.25 * lost, 0.45], handL: [-0.45, 0.3 + 0.7 * lost, 0.3 + 0.2 * lost] }) as ToonPose;
    selfie(st, F, props); return actor("friend", { ...st, gripR: "fist", gripL: lost > 0.5 ? "point" : "open" }, FRIEND, g(p));
  }
  return null;
}

export function castAt(F: number): { actors: Actor[]; props: Prop[] } {
  const props: Prop[] = [];
  const A = [hero(F, props), gf(F), friend(F, props)].filter((a): a is Actor => !!a);
  return { actors: A, props };
}
void spotY; void FRAMES; void T_NEUTRAL;
