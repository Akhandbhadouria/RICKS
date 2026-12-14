// leaning_tower · THE ACTING: who is where and their pose, as a PURE function of the frame (kit/film/acting.ts).
// Each character lives in time windows around the sentences the camera shows them in (it may "move" while off camera).
// Reactions land 2-6 frames after the action they react to; every gesture has anticipation, strike and settle.
import { actingKit, type Actor, type Prop } from "../../kit/film/acting";
import { faceChange, ramp } from "../../kit/character/motion";
import { TOON } from "../../kit/character/toon/build_toon";
import type { Face, V3 as V3D } from "../../kit/character/skeleton";
import { ENGINEER, MAYOR, TOURISTS, SURE, T_SURPRISED as SHOCK, T_ANGRY as ANGRY, T_CONFUSED as CONFUSED, T_HAPPY as HAPPY,
  T_LOOK_UP as LOOK_UP, T_LAUGHING as LAUGH, T_EXCITED as EXCITED, T_SERIOUS as SERIOUS } from "./cast";
import { PLACES, D_SCALE, SENT, FRAMES, MARK, LAND, wordOf as w, camAt, walkAt, WALK, type V3 } from "./layout";
export type { Actor, Prop };
const { D, dl, towards, camTurn, stance, walker, actor } = actingKit({ places: PLACES, dScale: D_SCALE, camAt });
const S = D_SCALE, G = D(LAND);
const wd = (m: V3): V3D => [D(m[0]), D(m[1]), D(m[2])];
const inW = (F: number, a: number, b: number) => F >= a && F <= b;
/** a prop in a toon hand (world D hand → world metres; the toon draws hands TOON.drop lower than the pose) */
const inHand = (h: V3D, kind: string, b?: V3D): Prop => ({ kind, a: [h[0] * S, (h[1] - TOON.drop) * S, h[2] * S], b: b ? [b[0] * S, (b[1] - TOON.drop) * S, b[2] * S] : undefined });
const add = (a: V3D, b: V3D): V3D => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** the mouth moving while a line is said (one shape per ~5 frames) */
const speak = (f: Face, F: number, a: number, b: number): Face => inW(F, a, b) ? { ...f, mouth: "dopen", mouthOpen: 0.35 + 0.55 * Math.abs(Math.sin((F - a) * 0.62)) } : f;
const face2 = (p: V3D, q: V3) => towards([p[0], p[2]], [D(q[0]), D(q[2])]);

export function castAt(F: number): { actors: Actor[]; props: Prop[] } {
  const A: Actor[] = [], props: Prop[] = [];
  const drills = w(10, "drills"), END = FRAMES;

  // ── THE ENGINEER ──────────────────────────────────────────────────────────────────────────────────────────────────
  if (F <= SENT[2] + 20) {                                     // 0-1 the hook: he digs at the tower's foot, facing the lens
    const p = wd(MARK.hook), dg = w(0, "digging"), ho = w(0, "hole"), turn = camTurn(F, p) * 0.7;
    const up = 1 - ramp(F, dg - 7, dg + 1) + ramp(F, dg + 12, dg + 22) - ramp(F, ho + 8, ho + 16);   // raise, drive, lift, drive
    const st = stance({ p, turn, f: F, crouch: 0.18 * (1 - up), lean: [0, 0.12 * (1 - up)], face: faceChange(SURE, { ...SURE, mouth: "line" }, ramp(F, dg - 6, dg)),
      handR: [0.18, 0.42 + 0.3 * up, 0.42], handL: [-0.02, 0.12 + 0.24 * up, 0.5] });
    A.push(actor("eng", { ...st, gripR: "fist", gripL: "fist" }, ENGINEER.style, G));
    props.push(inHand(st.handR, "shovel", add(st.handR, dl(turn, -0.15, -1.0 + 0.7 * up, 0.75))));
  } else if (inW(F, SENT[3] - 30, SENT[4] - 10)) {            // 3 he is handed the job (the plans) by the mayor
    const p = wd(MARK.meet), hand = w(3, "hands"), got = ramp(F, w(3, "engineer") - 4, w(3, "engineer") + 4);
    const st = stance({ p, turn: face2(p, MARK.mayorMeet) * 0.55 + camTurn(F, p) * 0.45, f: F, face: faceChange(T_NEUTRAL_(), SURE, got), handR: [0.4, 0.35 + 0.35 * got, 0.25 + 0.2 * got] });
    A.push(actor("eng", { ...st, gripR: got > 0.5 ? "fist" : "open" }, ENGINEER.style, G)); if (got > 0.5) props.push(inHand(st.handR, "plans"));
    void hand;
  } else if (inW(F, SENT[4] - 30, SENT[6] - 8)) {             // 4-5 at the lead pile, pointing it out
    const p = wd(MARK.lead), pi = w(4, "piles"), pt = ramp(F, pi - 6, pi + 4) * (1 - ramp(F, w(4, "seesaw") + 6, w(4, "seesaw") + 16));
    const st = stance({ p, turn: camTurn(F, p) * 0.5 + face2(p, [MARK.lead[0] + 4, LAND, MARK.lead[2] - 7]) * 0.5, f: F, face: faceChange(SURE, HAPPY, ramp(F, w(4, "seesaw") - 4, w(4, "seesaw") + 4)),
      handR: [0.5, 0.32 + 0.55 * pt, 0.12 + 0.4 * pt] });
    A.push(actor("eng", { ...st, gripR: pt > 0.5 ? "point" : "open" }, ENGINEER.style, G));
  } else if (inW(F, SENT[6] - 8, SENT[8] - 30)) {             // 6 the freeze: confident at the pipes
    const p = wd(MARK.freeze), th = ramp(F, w(6, "cables") - 4, w(6, "cables") + 4) * (1 - ramp(F, w(7, "tips"), w(7, "tips") + 6));
    const st = stance({ p, turn: camTurn(F, p) * 0.6, f: F, face: faceChange(faceChange(SURE, HAPPY, th), SHOCK, ramp(F, w(7, "tips") + 4, w(7, "tips") + 10)), handR: [0.42, 0.4 + 0.5 * th, 0.25] });
    A.push(actor("eng", { ...st, gripR: th > 0.5 ? "point" : "open" }, ENGINEER.style, G));
  } else if (F < drills - 6) {                                 // 8-10 on the low side with the drill; then walks right past it
    const p0 = wd(MARK.low), gr = ramp(F, w(8, "grabs") - 4, w(8, "grabs") + 4);
    if (F < WALK.f0) {
      const st = stance({ p: p0, turn: camTurn(F, p0) * 0.7, f: F, face: faceChange(SERIOUS, SURE, ramp(F, w(8, "dig") - 4, w(8, "dig") + 4)), handR: [0.35, 0.2 + 0.4 * gr, 0.3 * gr + 0.05] });
      A.push(actor("eng", { ...st, gripR: "fist", nod: inW(F, w(8, "dig"), w(8, "dig") + 10) ? 0.4 : 0 }, ENGINEER.style, G));
      if (gr > 0.2) props.push(inHand(st.handR, "drill", add(st.handR, dl(st.turn, 0, -0.1, 1))));
    } else {
      const wk = walker(F, wd(WALK.from), wd(WALK.to), WALK.f0, WALK.steps, SURE); A.push(actor("eng", wk, ENGINEER.style, G));
      props.push(inHand(wk.handR, "drill", add(wk.handR, dl(wk.turn, 0, -0.2, 1)))); void walkAt;
    }
  } else {                                                     // 10-16 at the north rig, running it; stops it on "stops"
    const p = wd(MARK.rig), stop = ramp(F, w(16, "stops") - 3, w(16, "stops") + 5), rig = wd([MARK.rig[0] + 2.2, LAND + 1.1, MARK.rig[2] - 1.4]);
    const st = stance({ p, turn: camTurn(F, p) * 0.5 + face2(p, [MARK.rig[0] + 2.4, LAND, MARK.rig[2] - 1.2]) * 0.5, f: F, face: faceChange(SURE, HAPPY, stop) });
    const lever = add(rig, [0, D(0.08 * stop), 0]);
    A.push(actor("eng", { ...st, handR: stop > 0.9 ? st.handR : lever, handsWorld: stop <= 0.9, gripR: "fist" } as never, ENGINEER.style, G));
  }

  // ── THE MAYOR (the doubter) ───────────────────────────────────────────────────────────────────────────────────────
  if (inW(F, SENT[3] - 30, SENT[4] - 10)) {                   // 3 hands over the plans
    const p = wd(MARK.mayorMeet), g = ramp(F, w(3, "hands") - 6, w(3, "hands") + 4) * (1 - ramp(F, w(3, "engineer") + 2, w(3, "engineer") + 12));
    const st = stance({ p, turn: face2(p, MARK.meet) * 0.6 + camTurn(F, p) * 0.4, f: F, face: SERIOUS, handR: [0.35, 0.35 + 0.45 * g, 0.2 + 0.4 * g], w: -1 });
    A.push(actor("mayor", { ...st, gripR: "fist" }, MAYOR.style, G)); if (F < w(3, "engineer")) props.push(inHand(st.handR, "plans"));
  } else if (inW(F, SENT[4] - 30, SENT[6] - 8)) {             // 5 sneers at the ugly pile, arms folded
    const p = wd(MARK.mayorLead), u = w(5, "ugly");
    A.push(actor("mayor", stance({ p, turn: camTurn(F, p) * 0.6 + face2(p, [MARK.lead[0] + 3, LAND, MARK.lead[2] - 8]) * 0.4, f: F,
      face: faceChange(SERIOUS, { ...ANGRY, mouth: "wavy" }, ramp(F, u - 6, u + 2)), handR: [0.18, 0.62, 0.3], handL: [-0.18, 0.58, 0.32], head: { tilt: 0.12 * ramp(F, u - 4, u + 4), dy: 0 } }), MAYOR.style, G));
  } else if (inW(F, SENT[7] - 25, SENT[8] - 20)) {            // 7 with the crowd as it lurches
    const p = wd([MARK.square[0] - 2.2, LAND, MARK.square[2] - 0.6]), t = w(7, "tips") + 12;
    A.push(actor("mayor", stance({ p, turn: face2(p, PLACES.tower as unknown as V3) * 0.6 + camTurn(F, p) * 0.4, f: F, face: faceChange(LOOK_UP, SHOCK, ramp(F, t + 2, t + 6)),
      handR: [0.4, 0.6 + 0.5 * ramp(F, t + 3, t + 8), 0.3], handL: [-0.4, 0.6 + 0.5 * ramp(F, t + 3, t + 8), 0.3] }), MAYOR.style, G));
  } else if (inW(F, SENT[8] - 20, drills)) {                   // 9-10 "Under a falling tower?" then watches him walk away
    const p = wd(MARK.mayorLow), q0 = SENT[9], q1 = w(9, "tower") + 10;
    const f0 = faceChange(SERIOUS, SHOCK, ramp(F, w(8, "dig") + 2, w(8, "dig") + 7));
    A.push(actor("mayor", { ...stance({ p, turn: F > WALK.f0 ? face2(p, MARK.low) : camTurn(F, p) * 0.7, f: F, face: speak(f0, F, q0, q1),
      handR: [0.45, 0.4 + 0.45 * ramp(F, q0 - 4, q0 + 4), 0.3], handL: [-0.45, 0.4 + 0.45 * ramp(F, q0 - 4, q0 + 4), 0.3] }), gripR: "open", gripL: "open", fx: inW(F, q0, q1 + 10) ? "pop" : null }, MAYOR.style, G));
  } else if (inW(F, drills - 10, SENT[16] - 10)) {             // 11-15 at the north lawn: puzzled, then amazed
    const p = wd(MARK.mayorNorth), fi = w(11, "fine");
    const fc = faceChange(faceChange(CONFUSED, LOOK_UP, ramp(F, w(12, "see") - 4, w(12, "see") + 6)), SHOCK, ramp(F, w(15, "straighter") - 4, w(15, "straighter") + 4));
    A.push(actor("mayor", { ...stance({ p, turn: camTurn(F, p) * 0.6 + face2(p, PLACES.tower as unknown as V3) * 0.4, f: F, face: fc, handR: [0.3, 0.5 + 0.3 * ramp(F, fi - 10, fi), 0.35] }),
      gripR: "open", fx: inW(F, fi - 4, fi + 22) ? "question" : null }, MAYOR.style, G));
  }

  // ── THE TOURISTS (the stakes under the tower, the crowd's gasp, and the payoff) ──────────────────────────────────────
  const spots: V3[] = [[MARK.square[0] + 0.5, LAND, MARK.square[2] + 1.2], [MARK.square[0] + 2.4, LAND, MARK.square[2] - 0.4], [MARK.square[0] - 0.9, LAND, MARK.square[2] - 1.6]];
  const stakes = inW(F, SENT[2] - 30, SENT[3] + 20), gasp = inW(F, SENT[7] - 25, SENT[8] - 20), end = inW(F, SENT[16] - 40, END);
  if (stakes || gasp) TOURISTS.forEach((t, i) => {
    const p = wd(spots[i]), ev = stakes ? w(2, "nudge") + 4 + i * 2 : w(7, "tips") + 13 + i * 2, look = face2(p, PLACES.tower as unknown as V3);
    const scared = ramp(F, ev, ev + 5);
    A.push(actor(`tour${i}`, { ...stance({ p, turn: look * (0.6 + 0.3 * scared) + camTurn(F, p) * (0.4 - 0.3 * scared), f: F, seed: 3 + i, face: faceChange(i === 0 ? HAPPY : LOOK_UP, SHOCK, scared),
      handR: [0.4, 0.3 + 0.7 * scared, 0.25], handL: [-0.4, 0.3 + 0.7 * scared, 0.25], crouch: 0.08 * scared }), gripR: "open", gripL: "open" }, t.style, G));
    if (i === 1 && stakes && !scared) props.push(inHand(add(p, [0, D(1.25), 0]), "camera"));
  });
  if (inW(F, drills - 10, SENT[12])) {                         // one tourist joins the mayor on the north lawn (the question)
    const p = wd(MARK.touristNorth); A.push(actor("tour1", stance({ p, turn: camTurn(F, p) * 0.6, f: F, seed: 4, face: faceChange(LOOK_UP, CONFUSED, ramp(F, w(11, "why") - 4, w(11, "why") + 4)) }), TOURISTS[1].style, G));
  }
  if (end) {                                                   // 16 back in the square: the "holding it up" pose and a photographer
    const tw = w(16, "tourists"), hold = ramp(F, w(16, "holding") - 8, w(16, "holding") + 2);
    const p0 = wd(MARK.pose), arrive = ramp(F, tw - 26, tw - 6);
    A.push(actor("tour0", { ...stance({ p: p0, turn: camTurn(F, p0), f: F, seed: 3, face: faceChange(HAPPY, EXCITED, hold), lean: [-0.06 * hold, 0],
      // facing the lens, her RIGHT hand is on the tower's side of the screen: it goes up and out, palm "on" the tower
      handR: [0.5 + 0.3 * hold, 0.4 + 0.85 * hold, 0.15], handL: [-0.35, 0.4 + 0.2 * hold, 0.25] }), gripL: "open", gripR: "open" }, TOURISTS[0].style, G));
    const p1 = wd([MARK.pose[0] + 3.4, LAND, MARK.pose[2] + 2.6]);
    const st1 = stance({ p: p1, turn: face2(p1, MARK.pose), f: F, seed: 4, face: LAUGH, handR: [0.12, 0.78, 0.32], handL: [-0.12, 0.78, 0.32] });
    A.push(actor("tour1", st1, TOURISTS[1].style, G)); props.push(inHand(add(p1, add(dl(st1.turn, 0, 1.2, 0.3), [0, D(0.0), 0])), "camera")); void arrive;
    const p2 = wd([MARK.pose[0] - 2.6, LAND, MARK.pose[2] + 1.4]);
    A.push(actor("tour2", stance({ p: p2, turn: camTurn(F, p2) * 0.5 + face2(p2, PLACES.tower as unknown as V3) * 0.5, f: F, seed: 5, face: HAPPY }), TOURISTS[2].style, G));
  }
  return { actors: A, props };
}
function T_NEUTRAL_(): Face { return { ...SURE, mouth: "line" }; }
