// tent_hideout · THE ACTING: who is where and their pose, as a PURE function of the frame (kit/film/acting.ts).
// Three people: HERO ("you"), GF (your girlfriend), FRIEND (her best friend). Each lives in windows around the sentences the
// camera shows them in; every action has anticipation, strike, settle; switches between kinds of pose blend over 6-10 frames.
import { actingKit, type Actor, type Prop } from "../../kit/film/acting";
import { faceChange, ramp, mix, mix3 } from "../../kit/character/motion";
import { local, type Face, type Pose3, type V3 as V3D } from "../../kit/character/skeleton";
import { TOON, type ToonPose } from "../../kit/character/toon/build_toon";
import { HERO, GF, FRIEND, ANNOYED, OBLIVIOUS, SWEATY, YELL, T_NEUTRAL, T_SURPRISED as SHOCK, T_HAPPY as HAPPY, T_LAUGHING as LAUGH, T_ANGRY as ANGRY,
  T_EXCITED as EXCITED, T_LOOK_UP as LOOK_UP, T_SERIOUS as SERIOUS } from "./cast";
import { PLACES, D_SCALE, FRAMES, MARK, PIT, HATCH, PIPE, LANTERN, CUT_TREES, TREE, MOUTH, TENT, ZIP_A, ZIP_B, T, P, moundTop, moundAt, onLine, zipK, WALK1, WALK3, FRIEND_POOL, wordOf as w, type V3 } from "./layout";
import { camAt } from "./camera";
export type { Actor, Prop };
const K = actingKit({ places: PLACES, dScale: D_SCALE, camAt });
const { D, dl, towards, camTurn, stance, walker, actor, shift } = K;
const S = D_SCALE;
const inW = (F: number, a: number, b: number) => F >= a && F < b;
const smoothTurn = (from: number, to: number, k: number) => from + (((to - from + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * k;
/** place-local metres → world D */
const cp = (v: V3): V3D => K.at("camp", v[0], v[1], v[2]);
const tp = (v: V3): V3D => K.at("tree", v[0], v[1], v[2]);
const kp = (v: V3): V3D => K.at("cliff", v[0], v[1], v[2]);
const wD = (m: V3): V3D => [D(m[0]), D(m[1]), D(m[2])];
const add = (a: V3D, b: V3D): V3D => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const face2 = (p: V3D, q: V3D) => towards([p[0], p[2]], [q[0], q[2]]);
/** a prop in a toon hand (world D hand → world metres; the toon draws hands TOON.drop lower than the pose unless handsWorld) */
const inHand = (h: V3D, kind: string, b?: V3D): Prop => ({ kind, a: [h[0] * S, (h[1] - TOON.drop) * S, h[2] * S], b: b ? [b[0] * S, (b[1] - TOON.drop) * S, b[2] * S] : undefined });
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
/** sitting: on the floor (seat 0) or on a seat `seat` D high; hands relative to the hips (right, up, front) */
function sit(p: V3D, turn: number, f: number, face: Face, seat = 0, handR: V3D = [0.42, 0.12, 0.35], handL: V3D = [-0.42, 0.12, 0.35], seed = 1): ToonPose {
  const base = stance({ p, turn, f, face, seed }), low = seat < 0.3, breathe = 0.01 * Math.sin(f * 0.11 + seed);
  const hips = local([p[0], p[1] + (low ? 0.5 : seat + 0.32) + breathe, p[2]], turn, 0, 0, -0.05), floor: V3D = [p[0], p[1] + 0.034, p[2]];
  const ft = (side: number) => ({ p: local(floor, turn, side * 0.17, 0, low ? 0.88 : 0.42), heading: turn, toe: 0 });
  return { ...base, hips, footR: ft(1), footL: ft(-1), kneePoleR: dl(turn, 0.25, low ? 1 : 0.2, 1), kneePoleL: dl(turn, -0.25, low ? 1 : 0.2, 1),
    handR: local(hips, turn, ...handR), handL: local(hips, turn, ...handL) };
}
/** hanging from the zip line by both hands at world point h (metres), facing along the line, legs swinging */
function hang(h: V3, turn: number, f: number, face: Face, swing = 0): ToonPose {
  const hw = wD(h), hR = local(hw, turn, 0.1, 0, 0), hL = local(hw, turn, -0.1, 0, 0), hips = local([hw[0], hw[1] - 1.42, hw[2]], turn, 0, 0, -0.06 + 0.05 * swing);
  const foot = (side: number) => ({ p: local(hips, turn, side * 0.16, -0.92, 0.32 + 0.12 * Math.sin(f * 0.3 + side)), heading: turn, toe: 0.5 });
  return { hips, turn, lean: [0, -0.08 + 0.1 * swing], head: { tilt: 0, dy: 0 }, footR: foot(1), footL: foot(-1), kneePoleR: dl(turn, 0.2, 0, 1), kneePoleL: dl(turn, -0.2, 0, 1),
    handR: hR, handL: hL, elbowPoleR: dl(turn, 1, 0, -0.2), elbowPoleL: dl(turn, -1, 0, -0.2), face, handsWorld: true, gripR: "fist", gripL: "fist" };
}
/** a hop from a to b (floor points, world D) between f0 and f1, with an arc */
function hop(F: number, a: V3D, b: V3D, f0: number, f1: number, face: Face, turn: number): ToonPose {
  const k = ramp(F, f0, f1), p = mix3(a, b, k), st = stance({ p, turn, f: F, face, handR: [0.5, 0.75, 0.1], handL: [-0.5, 0.75, 0.1], crouch: 0.12 * Math.sin(Math.PI * k) });
  return shift(st, 0.9 * Math.sin(Math.PI * k)) as ToonPose;
}
/** a walk over the camp ground and the cabin's mound (the mound lifts the body as she crosses it) */
function moundWalk(F: number, a: V3, b: V3, f0: number, steps: number, face: Face): ToonPose {
  const wk = walker(F, cp(a), cp(b), f0, steps, face) as ToonPose, x = wk.hips[0] * S - PLACES.camp[0], z = wk.hips[2] * S - PLACES.camp[2];
  return shift(wk, D(moundAt(x, z))) as ToonPose;
}

// ---------- the places people stand (world D) ----------
const doorIn = cp(MARK.sneak[1]), dirC = Math.atan2(PLACES.cliff[0] - PLACES.tree[0], PLACES.cliff[2] - PLACES.tree[2]);
const plat = (fwd: number, side: number): V3D => tp([Math.sin(dirC) * fwd + Math.cos(dirC) * side, TREE.platY + 0.07, Math.cos(dirC) * fwd - Math.sin(dirC) * side]);
const room = (x: number, z: number): V3D => kp([x, MOUTH.y0, z]);
const BENCH_Z = -2.5, seatD = D(0.54);
const tentDoorTurn = -0.3 + Math.PI;

// =====================================================================================================================
function hero(F: number, props: Prop[]): Actor | null {
  const g = (p: V3D) => p[1];
  if (F < 98) {                                                                       // 0 · in the tent, annoyed each time she pokes in
    const p = cp(MARK.inTentHero), poke = Math.max(ramp(F, 4, 10) - ramp(F, 30, 38), ramp(F, 58, 64) - ramp(F, 86, 94));
    return actor("hero", sit(p, -0.3 + 0.35 * poke, F, faceChange(SERIOUS, ANNOYED, poke), 0, [0.35, 0.15, 0.3], [-0.4, 0.15, 0.3], 3), HERO, g(p));
  }
  if (F < w(0, "dig") - 2) return actor("hero", walker(F, cp(MARK.inTentHero), cp(MARK.dig), 98, 2, SERIOUS), HERO, g(cp(MARK.dig)));
  if (F < T.tentDown + 4) {                                                            // digging: raise, drive, lift, throw
    const p = cp(MARK.dig), turn = Math.PI + 0.15, ph = ((F - w(0, "dig")) / 22) % 1, up = ph < 0.35 ? ramp(ph, 0, 0.35) : 1 - ramp(ph, 0.4, 0.62);
    const st = stance({ p, turn, f: F, crouch: 0.2 * (1 - up), lean: [0, 0.14 * (1 - up)], face: faceChange(SERIOUS, HAPPY, ramp(F, w(0, "rock,"), w(0, "rock,") + 8)),
      handR: [0.18, 0.42 + 0.32 * up, 0.42], handL: [-0.02, 0.12 + 0.26 * up, 0.5] });
    props.push(inHand(st.handR, "shovel", add(st.handR, dl(turn, -0.15, -1.0 + 0.75 * up, 0.75))));
    return actor("hero", { ...st, gripR: "fist", gripL: "fist" } as ToonPose, HERO, g(p));
  }
  if (F < T.tentDown + 16) return actor("hero", hop(F, cp(MARK.dig), cp(MARK.heroPit), T.tentDown + 4, T.tentDown + 16, SHOCK, Math.PI + 0.3), HERO, g(cp(MARK.heroPit)));
  if (F < w(2, "So,") + 2) {                                                            // 1 · in the pit by the tent; she lands on top of them
    const p = cp(MARK.heroPit), hit = ramp(F, T.fall + 16, T.fall + 20);
    return actor("hero", stance({ p, turn: camTurn(F, p) * 0.5, f: F, crouch: 0.45 * hit, face: faceChange(HAPPY, SHOCK, hit), handR: [0.45, 0.4 + 0.5 * hit, 0.2], handL: [-0.45, 0.4 + 0.5 * hit, 0.2], seed: 3 }), HERO, g(p));
  }
  if (F < T.logs[0] - 2) {                                                              // 2 · cutting the trees down: axe swings
    const p = cp(MARK.chop), tr = cp(CUT_TREES[0].at), turn = face2(p, tr), ph = ((F - w(2, "cut") + 14) / 14) % 1, up = ph < 0.6 ? ramp(ph, 0, 0.6) : 1 - ramp(ph, 0.62, 0.8);
    const st = stance({ p, turn, f: F, lean: [0, 0.1 * (1 - up)], face: faceChange(SERIOUS, EXCITED, ramp(F, T.treesDown - 4, T.treesDown + 4)), handR: [0.12, 0.45 + 0.55 * up, 0.35 - 0.1 * up], handL: [0.0, 0.35 + 0.5 * up, 0.4 - 0.1 * up] });
    props.push(inHand(st.handR, "axe", add(st.handR, dl(turn, 0.1, 0.9 * up - 0.2, 0.7 - 0.5 * up))));
    return actor("hero", { ...st, gripR: "fist", gripL: "fist" } as ToonPose, HERO, g(p));
  }
  if (F < T.dirt[0]) {                                                                  // laying the logs: pushes each one over the hole
    const p = cp(MARK.logs), ph = ((F - T.logs[0]) / 10) % 1;
    return actor("hero", stance({ p, turn: -Math.PI / 2 + 0.2, f: F, crouch: 0.25, lean: [0, 0.22], face: SERIOUS, handR: [0.25, 0.2, 0.55 + 0.15 * Math.sin(ph * Math.PI)], handL: [-0.25, 0.2, 0.55 + 0.15 * Math.sin(ph * Math.PI)] }), HERO, g(p));
  }
  if (F < w(3, "Now,")) {                                                               // dirt and moss on top: shovelling; proud on "cabin"
    const p = cp(MARK.shovel), turn = face2(p, cp([0, 0, 0])), ph = ((F - T.dirt[0]) / 18) % 1, up = ph < 0.4 ? ramp(ph, 0, 0.4) : 1 - ramp(ph, 0.45, 0.7), proud = ramp(F, w(2, "cabin") - 6, w(2, "cabin") + 4);
    const st = stance({ p, turn: mix(turn, camTurn(F, p), proud * 0.6), f: F, crouch: 0.15 * (1 - up) * (1 - proud), face: faceChange(SERIOUS, HAPPY, proud), handR: [0.18, 0.42 + 0.3 * up, 0.42], handL: [-0.02, 0.12 + 0.24 * up, 0.5] });
    props.push(inHand(st.handR, "shovel", add(st.handR, dl(st.turn ?? turn, -0.15, -1.0 + 0.7 * up * (1 - proud) + proud * 0.9, 0.75 - proud * 0.4))));
    return actor("hero", { ...st, gripR: "fist", gripL: "fist" } as ToonPose, HERO, g(p));
  }
  if (inW(F, w(4, "But") - 6, w(6, "she") + 10)) {                                      // 4-5 · inside: sitting; pushes the pipe up; hangs the lantern
    const pIn = cp(MARK.heroIn), sitP = sit(pIn, 0.6, F, faceChange(SWEATY, SERIOUS, ramp(F, w(5, "So,") - 6, w(5, "So,"))), 0, undefined, undefined, 3);
    const pp = cp(MARK.push), up = ramp(F, w(5, "push") - 2, w(5, "moss") + 2), pipeH: V3D = cp([PIPE.x, -1.35 + 0.95 * up, PIPE.z]);
    const pushP = { ...stance({ p: pp, turn: face2(pp, cp([PIPE.x, 0, PIPE.z])), f: F, face: faceChange(SERIOUS, HAPPY, ramp(F, w(5, "air"), w(5, "air") + 6)), handRAt: add(pipeH, [0.07, 0, 0]), handLAt: add(pipeH, [-0.07, -0.25, 0]), seed: 3 }), handsWorld: true, gripR: "fist", gripL: "fist" } as ToonPose;
    const pl = cp([0.85, -PIT.depth, -0.05]), lan = cp(add(LANTERN as V3D, [0, 0.02, 0]) as V3), hung = ramp(F, w(5, "lantern") + 6, w(5, "lantern") + 14);
    const lanP = { ...stance({ p: pl, turn: face2(pl, lan) * (1 - hung) + camTurn(F, pl) * hung, f: F, face: faceChange(HAPPY, LAUGH, hung), handRAt: mix3(add(lan, [0, 0.1, 0]), local(pl, 0, 0.5, 1.3, 0.2), hung), seed: 3 }), handsWorld: hung < 0.5, gripR: "fist" } as ToonPose;
    let pose = blendPose(sitP, pushP, ramp(F, w(5, "you") - 4, w(5, "push")));
    pose = blendPose(pose, lanP, ramp(F, w(5, "hang") - 10, w(5, "hang")));
    return actor("hero", pose, HERO, g(pIn));
  }
  if (inW(F, T.hatchGone[0] - 12, w(8, "spots") - 8)) {                                // 7 · at the tree's door, showing it off
    const p = cp(MARK.heroDoor), sh = ramp(F, w(7, "secret") - 6, w(7, "secret") + 4);
    const st = stance({ p, turn: mix(face2(p, cp([8, 0, -7])), camTurn(F, p), 0.55), f: F, face: faceChange(SERIOUS, HAPPY, sh), handR: [0.5, 0.35 + 0.45 * sh, 0.2 + 0.25 * sh], seed: 3 });
    return actor("hero", { ...st, gripR: sh > 0.5 ? "open" : undefined } as ToonPose, HERO, g(p));
  }
  if (inW(F, w(8, "spots") - 8, w(8, "tree.") + 14)) {                                 // 8 · sneaking in (tiptoe, crouched)
    const wk = walker(F, cp(MARK.heroDoor), doorIn, w(8, "spots") - 6, 4, { ...T_NEUTRAL, look: [0.8, 0] }) as ToonPose;
    return actor("hero", shift(wk, -0.1) as ToonPose, HERO, g(doorIn));
  }
  return heroHigh(F);
}
/** the hero from the climb on: platform, zip, the room, the reel, the bench */
function heroHigh(F: number): Actor | null {
  if (inW(F, w(9, "climb") + 14, T.zip[0])) {                                          // 9 · up through the platform; strings the line
    const p = plat(1.95, 0.55), rise = ramp(F, w(9, "climb") + 14, w(9, "trunk,") + 4), thr = ramp(F, w(9, "string") - 4, w(9, "string") + 4) * (1 - ramp(F, w(9, "cliff,") + 2, w(9, "cliff,") + 10));
    const st = stance({ p, turn: mix(dirC, camTurn(F, p), 0.35 * (1 - thr)), f: F, face: faceChange(HAPPY, EXCITED, thr), handR: [0.35, 0.4 + 0.7 * thr, 0.2 + 0.5 * thr], seed: 3 });
    return actor("hero", shift({ ...st, gripR: thr > 0.5 ? "point" : undefined } as ToonPose, -D(1.4) * (1 - rise)) as ToonPose, HERO, p[1]);
  }
  if (inW(F, T.zip[0], T.zip[1] + 6)) {                                                // the zip: from the platform, through the water, into the room
    const k = zipK(F), st = plat(1.95, 0.55), hp = hang(onLine(k), dirC, F, faceChange(EXCITED, LAUGH, ramp(F, T.zip[0] + 20, T.zip[0] + 30)), Math.sin(F * 0.2));
    const pre = stance({ p: st, turn: dirC, f: F, face: EXCITED, handR: [0.12, 1.1, 0.15], handL: [-0.12, 1.1, 0.15], seed: 3 });
    return actor("hero", blendPose(pre as ToonPose, hp, ramp(F, T.zip[0] - 2, T.zip[0] + 6)), HERO, D(onLine(k)[1] - 3));
  }
  if (inW(F, T.zip[1] + 6, w(11, "sit") - 4)) {                                        // 10 · in the room: reels the rope in, hand over hand
    const p = room(1.3, -0.6), r = inW(F, T.reel[0] - 4, T.reel[1] + 6) ? 1 : 0, ph = Math.sin((F - T.reel[0]) * 0.45);
    const st = stance({ p, turn: dirC + Math.PI, f: F, crouch: 0.08 * r, face: faceChange(LAUGH, HAPPY, ramp(F, T.reel[1], T.reel[1] + 8)),
      handR: [0.12, 0.55 + 0.25 * ph * r, 0.45 - 0.15 * ph * r], handL: [-0.12, 0.55 - 0.25 * ph * r, 0.45 + 0.15 * ph * r], seed: 3 });
    const land = hang(onLine(zipK(T.zip[1] + 6)), dirC, F, LAUGH);
    return actor("hero", blendPose(land, { ...st, gripR: "fist", gripL: "fist" } as ToonPose, ramp(F, T.zip[1] + 6, T.zip[1] + 14)), HERO, p[1]);
  }
  if (F >= w(11, "sit") - 4) {                                                         // 11-12 · on the bench, the sunrise, the drone
    const p = room(0.55, BENCH_Z), d = ramp(F, w(11, "drone") - 6, w(11, "drone") + 4), crash = ramp(F, w(11, "crashes"), w(11, "crashes") + 6), calm = ramp(F, w(12, "Now,") - 6, w(12, "Now,") + 6);
    const fc = faceChange(faceChange(faceChange(HAPPY, LOOK_UP, d), SHOCK, crash), LAUGH, ramp(F, w(11, "waterfall."), w(11, "waterfall.") + 8));
    const sp = sit(p, 0, F, faceChange(fc, OBLIVIOUS, calm), seatD, [0.3, 0.15, 0.3], [-0.38, 0.25 + 0.15 * calm, 0.05], 3);
    const prev = stance({ p: room(1.3, -0.6), turn: dirC + Math.PI, f: F, face: HAPPY, seed: 3 });
    return actor("hero", { ...blendPose(prev as ToonPose, sp, ramp(F, w(11, "sit") - 4, w(11, "sit") + 8)), head: { tilt: -0.12 * calm, dy: 0 } } as ToonPose, HERO, p[1]);
  }
  return null;
}

// =====================================================================================================================
function gf(F: number, props: Prop[]): Actor | null {
  const g = (p: V3D) => p[1];
  if (F < 98) {                                                                       // 0 · in the tent
    const p = cp(MARK.inTentGf), poke = Math.max(ramp(F, 6, 12) - ramp(F, 30, 38), ramp(F, 60, 66) - ramp(F, 86, 94));
    return actor("gf", sit(p, -0.3 - 0.3 * poke, F, faceChange(T_NEUTRAL, ANNOYED, poke), 0, [0.4, 0.2, 0.3], [-0.35, 0.15, 0.35], 5), GF, g(p));
  }
  if (F < 98 + 4 * 10.6 + 2) return actor("gf", walker(F, cp(MARK.inTentGf), cp(MARK.gfWatch), 98, 4, T_NEUTRAL), GF, g(cp(MARK.gfWatch)));
  if (F < T.tentDown + 6) { const p = cp(MARK.gfWatch);
    return actor("gf", stance({ p, turn: face2(p, cp([0, 0, 0])) * 0.6 + camTurn(F, p) * 0.4, f: F, face: faceChange(T_NEUTRAL, SHOCK, ramp(F, T.tentUp, T.tentUp + 6)), seed: 5 }), GF, g(p)); }
  if (F < T.tentDown + 18) return actor("gf", hop(F, cp(MARK.gfWatch), cp(MARK.gfPit), T.tentDown + 6, T.tentDown + 18, EXCITED, Math.PI), GF, g(cp(MARK.gfPit)));
  if (F < w(2, "trap") - 10) {                                                          // 1-2 · in the pit; she lands on them; under the roof
    const p = cp(MARK.gfPit), hit = ramp(F, T.fall + 16, T.fall + 20) * (1 - ramp(F, w(2, "So,"), w(2, "So,") + 10));
    return actor("gf", stance({ p, turn: camTurn(F, p) * 0.5, f: F, crouch: 0.45 * hit, face: faceChange(HAPPY, SHOCK, hit), handR: [0.45, 0.4 + 0.5 * hit, 0.2], handL: [-0.45, 0.4 + 0.5 * hit, 0.2], seed: 5 }), GF, g(p));
  }
  if (F < w(3, "Now,")) {                                                               // she pops up through the trap door and waves
    const p = cp([HATCH.x + 0.1, moundTop + 0.55 - 1.5, HATCH.z + 0.25]), up = ramp(F, w(2, "trap") - 4, w(2, "trap") + 6) * (1 - ramp(F, w(3, "Now,") - 12, w(3, "Now,") - 2)), wave = Math.sin((F - w(2, "trap")) * 0.5);
    const st = stance({ p, turn: camTurn(F, p), f: F, face: HAPPY, handR: [0.45, 0.9 + 0.1 * wave, 0.2 + 0.1 * wave], seed: 5 });
    return actor("gf", shift({ ...st, gripR: "open" } as ToonPose, -D(1.3) * (1 - up)) as ToonPose, GF, g(p));
  }
  if (inW(F, w(4, "But") - 6, w(6, "she") + 10)) {                                      // 4-5 · inside, sweating, fanning herself; relieved by the air and the light
    const p = cp(MARK.gfIn), fan = 1 - ramp(F, w(5, "air") - 4, w(5, "air") + 6), ph = Math.sin(F * 0.8);
    const fc = faceChange(faceChange(SWEATY, HAPPY, ramp(F, w(5, "air"), w(5, "air") + 8)), LAUGH, ramp(F, w(5, "lantern") + 4, w(5, "lantern") + 12));
    const st = sit(p, 0.9, F, fc, 0, [0.22 + 0.06 * ph * fan, 0.62 * fan + 0.12, 0.35 + 0.04 * ph * fan], [-0.42, 0.12, 0.3], 5);
    return actor("gf", { ...st, gripR: fan > 0.5 ? "open" : undefined } as ToonPose, GF, g(p));
  }
  if (inW(F, T.hatchGone[0] - 12, w(7, "tree") - 4)) {                                  // 7 · mossing over the trap door with the shovel
    const p = cp([HATCH.x + 1.55, moundTop, HATCH.z + 0.4]), turn = face2(p, cp([HATCH.x, 0, HATCH.z])), ph = ((F - T.hatchGone[0]) / 16) % 1, up = ph < 0.4 ? ramp(ph, 0, 0.4) : 1 - ramp(ph, 0.45, 0.7);
    const st = stance({ p, turn, f: F, crouch: 0.15 * (1 - up), face: SERIOUS, handR: [0.18, 0.42 + 0.3 * up, 0.42], handL: [-0.02, 0.12 + 0.24 * up, 0.5], seed: 5 });
    props.push(inHand(st.handR, "shovel", add(st.handR, dl(turn, -0.15, -1.0 + 0.7 * up, 0.75))));
    return actor("gf", { ...st, gripR: "fist", gripL: "fist" } as ToonPose, GF, g(p));
  }
  if (inW(F, w(7, "tree") - 4, w(8, "spots") - 8)) { const p = cp(MARK.gfDoor), sh = ramp(F, w(7, "door.") - 4, w(7, "door.") + 4);
    return actor("gf", stance({ p, turn: mix(face2(p, cp([8, 0, -7])), camTurn(F, p), 0.5), f: F, face: faceChange(T_NEUTRAL, LAUGH, sh), handL: [-0.45, 0.4 + 0.4 * sh, 0.25], seed: 5 }), GF, g(p)); }
  if (inW(F, w(8, "spots") - 8, w(8, "tree.") + 20)) {
    const wk = walker(F, cp(MARK.gfDoor), doorIn, w(8, "spots"), 4, { ...T_NEUTRAL, look: [-0.8, 0] }) as ToonPose;
    return actor("gf", shift(wk, -0.1) as ToonPose, GF, g(doorIn));
  }
  // 9-12 · the platform, the zip (8 frames behind him), the room, the bench (her head on his shoulder at the end)
  if (inW(F, w(9, "climb") + 20, T.zip[0] + 8)) { const p = plat(1.8, -0.65), rise = ramp(F, w(9, "climb") + 20, w(9, "trunk,") + 10);
    const st = stance({ p, turn: mix(dirC, camTurn(F, p), 0.4), f: F, face: faceChange(T_NEUTRAL, EXCITED, ramp(F, w(9, "zip") - 6, w(9, "zip") + 4)), handR: [0.45, 0.4, 0.2], seed: 5 });
    return actor("gf", shift(st, -D(1.4) * (1 - rise)) as ToonPose, GF, p[1]); }
  if (inW(F, T.zip[0] + 8, T.zip[1] + 14)) { const k = zipK(F, 8), pre = stance({ p: plat(1.8, -0.65), turn: dirC, f: F, face: EXCITED, handR: [0.12, 1.1, 0.15], handL: [-0.12, 1.1, 0.15], seed: 5 });
    return actor("gf", blendPose(pre as ToonPose, hang(onLine(k), dirC, F, faceChange(EXCITED, LAUGH, ramp(F, T.zip[0] + 30, T.zip[0] + 40)), Math.sin(F * 0.2 + 1)), ramp(F, T.zip[0] + 6, T.zip[0] + 14)), GF, D(onLine(k)[1] - 3)); }
  if (inW(F, T.zip[1] + 14, w(11, "sit") - 4)) { const p = room(0.1, -0.9), land = hang(onLine(zipK(T.zip[1] + 14, 8)), dirC, F, LAUGH);
    const st = stance({ p, turn: mix(dirC + Math.PI, camTurn(F, p), 0.4), f: F, face: faceChange(LAUGH, HAPPY, ramp(F, T.reel[1], T.reel[1] + 8)), handR: [0.4, 0.75, 0.3], handL: [-0.4, 0.75, 0.3], seed: 5 });
    return actor("gf", blendPose(land, { ...st, gripR: "open", gripL: "open" } as ToonPose, ramp(F, T.zip[1] + 14, T.zip[1] + 22)), GF, p[1]); }
  if (F >= w(11, "sit") - 4) {
    const p = room(-0.55, BENCH_Z), d = ramp(F, w(11, "drone") - 4, w(11, "drone") + 6), crash = ramp(F, w(11, "crashes") + 2, w(11, "crashes") + 8), calm = ramp(F, w(12, "Now,") - 6, w(12, "Now,") + 6);
    const fc = faceChange(faceChange(faceChange(HAPPY, LOOK_UP, d), SHOCK, crash), LAUGH, ramp(F, w(11, "waterfall.") + 2, w(11, "waterfall.") + 10));
    const sp = sit(p, 0, F, faceChange(fc, OBLIVIOUS, calm), seatD, [0.38, 0.25 + 0.15 * calm, 0.05], [-0.3, 0.15, 0.3], 5);
    const prev = stance({ p: room(0.1, -0.9), turn: dirC + Math.PI, f: F, face: HAPPY, seed: 5 });
    return actor("gf", { ...blendPose(prev as ToonPose, sp, ramp(F, w(11, "sit") - 2, w(11, "sit") + 10)), head: { tilt: 0.22 * calm, dy: 0 } } as ToonPose, GF, p[1]);
  }
  return null;
}

// =====================================================================================================================
function friend(F: number): Actor | null {
  const g = (p: V3D) => p[1];
  if (F < w(0, "dig") - 4) {                                                            // 0 · the hook: she pokes her head into their tent, again and again
    const p = cp(MARK.friendHook), poke = Math.max(1 - ramp(F, 26, 36), ramp(F, 52, 62) - ramp(F, 84, 94)), back = ramp(F, 96, 110);
    const st = stance({ p, turn: mix(tentDoorTurn, camTurn(F, p), 0.35 * (1 - poke) + 0.5 * back), f: F, lean: [0, 0.42 * poke], crouch: 0.12 * poke,
      face: faceChange(EXCITED, HAPPY, 1 - poke), handR: [0.42, 0.55 + 0.4 * (1 - poke) * back, 0.25], handL: [-0.4, 0.25, 0.2], seed: 7 });
    return actor("friend", { ...st, gripR: "open", fx: poke > 0.5 && (F < 30 || inW(F, 60, 84)) ? "pop" : null } as ToonPose, FRIEND, g(p));
  }
  if (inW(F, w(1, "But") - 2, w(2, "So,") + 2)) {                                       // 1 · walks right over the branches and drops in on top of them
    const [a, b] = MARK.friendWalk, f0 = WALK1.f0;
    if (F < T.fall) return actor("friend", walker(F, cp(a), cp(b), f0, 7, OBLIVIOUS), FRIEND, g(cp(b)));
    const k = ramp(F, T.fall, T.fall + 18), land = cp([0.62, -PIT.depth + 0.62, 0.72]), top = cp(b);
    if (k < 1) { const st = stance({ p: mix3(top, land, k), turn: Math.PI * 0.2, f: F, face: SHOCK, handR: [0.5, 1.0, 0.1], handL: [-0.5, 1.0, 0.1], seed: 7 });
      return actor("friend", { ...st, fx: "pop" } as ToonPose, FRIEND, g(cp([0.6, -PIT.depth, 0.7]))); }
    return actor("friend", sit(land, camTurn(F, land), F, faceChange(SHOCK, LAUGH, ramp(F, T.fall + 22, T.fall + 30)), 0, [0.5, 0.5, 0.2], [-0.5, 0.45, 0.2], 7), FRIEND, g(cp([0.6, -PIT.depth, 0.7])));
  }
  if (inW(F, w(3, "Now,") - 4, w(4, "But") + 4)) {                                      // 3 · walks right over the cabin, humming, no idea
    const [a, b] = MARK.overMound, f0 = WALK3.f0;
    return actor("friend", moundWalk(F, a, b, f0, 7, faceChange(HAPPY, OBLIVIOUS, ramp(F, w(3, "no") - 8, w(3, "no")))), FRIEND, D(moundTop) + cp(a)[1]);
  }
  if (inW(F, w(6, "But") - 10, w(7, "So,") + 10)) {                                     // 6 · trips over the pipe, then yells down it
    const a: V3 = [-0.9, 0, -1.5], b: V3 = [1.4, 0, -1.5], f0 = w(6, "But") - 10, tr = w(6, "trips") + 4;
    if (F < tr) return actor("friend", moundWalk(F, a, b, f0, 3, OBLIVIOUS), FRIEND, cp(b)[1] + D(moundTop));
    const pY = moundTop, stand = cp([PIPE.x, pY, PIPE.z + 0.62]), trip = ramp(F, tr, tr + 8) * (1 - ramp(F, tr + 14, tr + 26)), yell = ramp(F, w(6, "yells,") - 6, w(6, "yells,"));
    const st = stance({ p: mix3(cp([b[0], pY, b[2]]), stand, ramp(F, tr, tr + 20)), turn: mix(Math.PI / 2, Math.PI, ramp(F, tr + 14, tr + 26)), f: F, crouch: 0.1 * trip + 0.15 * yell,
      lean: [0, 0.5 * trip + 0.32 * yell], face: speak(faceChange(faceChange(OBLIVIOUS, SHOCK, ramp(F, tr, tr + 4)), YELL, yell), F, w(6, "What"), w(6, "doing?") + 10),
      handR: [0.5 - 0.3 * yell, 0.85 * trip + 0.55 * yell, 0.35 + 0.15 * yell], handL: [-0.5 + 0.3 * yell, 0.85 * trip + 0.55 * yell, 0.35 + 0.15 * yell], seed: 7 });
    return actor("friend", { ...st, gripR: "open", gripL: "open", fx: inW(F, w(6, "What"), w(6, "doing?") + 8) ? "pop" : null } as ToonPose, FRIEND, cp(b)[1] + D(moundTop));
  }
  if (inW(F, w(8, "But") - 12, w(9, "So,") + 6)) {                                      // 8 · spots them from behind the rock, points
    const p = cp(MARK.spy), sp = ramp(F, w(8, "spots") - 4, w(8, "spots") + 4), pt = ramp(F, w(8, "sneaking"), w(8, "sneaking") + 8);
    const st = stance({ p, turn: face2(p, doorIn), f: F, lean: [0.12, 0.1], face: faceChange(faceChange(T_NEUTRAL, SHOCK, sp), ANGRY, ramp(F, w(8, "tree."), w(8, "tree.") + 8)),
      handR: [0.45, 0.35 + 0.6 * pt, 0.2 + 0.45 * pt], seed: 7 });
    return actor("friend", { ...st, gripR: pt > 0.5 ? "point" : undefined, fx: inW(F, w(8, "spots"), w(8, "spots") + 20) ? "question" : null } as ToonPose, FRIEND, g(p));
  }
  if (F >= w(10, "rope") - 6) {                                                       // 10-12 · at the pool's edge: too late; then her drone, and its crash
    const p = kp(FRIEND_POOL), mad = ramp(F, w(10, "can't") - 4, w(10, "can't") + 4) * (1 - ramp(F, T.drone[0] - 10, T.drone[0])), fly = ramp(F, T.drone[0] - 8, T.drone[0]);
    const crash = ramp(F, w(11, "crashes"), w(11, "crashes") + 6), sad = ramp(F, w(11, "waterfall.") + 4, w(11, "waterfall.") + 14);
    const fc = faceChange(faceChange(faceChange(faceChange(T_NEUTRAL, ANGRY, mad), EXCITED, fly), SHOCK, crash), { ...ANGRY, mouth: "dfrown" }, sad);
    const st = stance({ p, turn: mix(face2(p, kp([0, MOUTH.y0, 0])), camTurn(F, p), 0.3), f: F, face: fc, lean: [0, -0.1 * mad],
      handR: [0.35 - 0.2 * fly + 0.15 * mad, 0.3 + 0.5 * mad + 0.25 * fly + 0.6 * crash, 0.2 + 0.25 * fly], handL: [-0.35 + 0.2 * fly - 0.15 * mad, 0.3 + 0.5 * mad + 0.25 * fly + 0.6 * crash, 0.2 + 0.25 * fly], seed: 7 });
    const arrive = walker(F, kp([FRIEND_POOL[0] + 3.2, 0, FRIEND_POOL[2] + 2.4]), p, w(10, "rope") - 6, 3, T_NEUTRAL) as ToonPose;
    const pose = blendPose(arrive, { ...st, gripR: "fist", gripL: "fist", fx: mad > 0.5 || crash > 0.5 ? "pop" : null } as ToonPose, ramp(F, w(10, "rope") + 26, w(10, "rope") + 32));
    return actor("friend", pose, FRIEND, p[1]);
  }
  return null;
}

export function castAt(F: number): { actors: Actor[]; props: Prop[] } {
  const props: Prop[] = [];
  const actors = [hero(F, props), gf(F, props), friend(F)].filter((a): a is Actor => !!a);
  void [FRAMES, TENT, ZIP_A, ZIP_B, P];
  return { actors, props };
}
