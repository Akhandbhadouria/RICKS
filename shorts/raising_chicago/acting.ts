// raising_chicago · THE ACTING: who is where and their pose, as a PURE function of the frame (kit/film/acting.ts).
// Groups of actors live in time windows around their beats (opened 10-25 f before the camera arrives). Hands that touch the
// set (the wagon, the ladder, the levers) are computed from the same clock functions the set uses (layout.ts).
import { actingKit, type Actor, type Prop } from "../../kit/film/acting";
import { faceChange, ramp } from "../../kit/character/motion";
import { STEP_F } from "../../kit/character/motion";
import { toonDrop } from "../../kit/character/toon/build_toon";
import type { V3 } from "../../kit/character/skeleton";
import { OWNER, RIVAL_M, GENT, LADY, CARTER, crew, T_SURPRISED, T_HAPPY, T_SERIOUS, T_ANGRY, T_LAUGHING, T_CONFUSED, T_EXCITED, T_LOOK_UP, T_SAD } from "./cast";
import {
  PLACES, D_SCALE, SENT, FRAMES, LAND, RAISE, FRONT, TRENCH_Z, HOTEL, RIVAL_SPOT, SEWER, wordOf, camAt,
  fillAt, liftAt, screwsInAt, foundationAt, leverAt, whistleAt, wagonX, WAGON_Z, LATE_CREW,
} from "./layout";
export type { Actor, Prop };
const { D, camTurn, stance, walker, actor } = actingKit({ places: PLACES, dScale: D_SCALE, camAt });
const W = (x: number, y: number, z: number): V3 => [D(x), D(y), D(z)];
const on = (F: number, a: number, b: number) => F >= a && F < b;
/** a hand position (world D, drawn toonDrop() lower) as a prop anchor in world metres */
const handM = (h: V3): V3 => [h[0] * D_SCALE, (h[1] - toonDrop() + 0.1) * D_SCALE, h[2] * D_SCALE];
const PI = Math.PI;

export function castAt(F: number): { actors: Actor[]; props: Prop[] } {
  const A: Actor[] = [], props: Prop[] = [];
  const sq = wordOf(1, "squirt"), planks = wordOf(0, "planks");

  // ---------- 0-2 the mud street: you, the gentleman on the planks, the carter pushing his wagon ----------
  if (on(F, 0, SENT[2] + 12)) {
    const p = W(1.6, LAND, 1.2), pl = ramp(F, planks - 8, planks + 4) * (1 - ramp(F, planks + 30, planks + 42));
    const face = faceChange(faceChange(faceChange(T_CONFUSED, T_HAPPY, ramp(F, planks - 4, planks + 4)), T_SURPRISED, ramp(F, wordOf(1, "sink") - 3, wordOf(1, "sink") + 3)), T_SAD, ramp(F, wordOf(1, "cracks"), wordOf(1, "cracks") + 10));
    A.push(actor("owner", stance({ p, turn: camTurn(F, p) * 0.7, f: F, face, handR: [0.45, 0.35 + 0.4 * pl, 0.35 * pl + 0.1], seed: 1 }), OWNER.style, D(LAND)));
    // the gentleman walks the planks toward your door and stops where the wagon crosses — and gets splashed
    const g0 = planks + 6, steps = Math.max(2, Math.round((sq - 6 - g0) / STEP_F)), ga = W(0.15, LAND + 0.05, 9.6), gb = W(0.15, LAND + 0.05, WAGON_Z + 1.3);
    if (F < g0 + steps * STEP_F) A.push(actor("gent", walker(Math.max(F, g0), ga, gb, g0, steps, GENT.face), GENT.style, D(LAND + 0.05)));
    else { const up = ramp(F, sq - 2, sq + 4);
      A.push(actor("gent", stance({ p: gb, turn: camTurn(F, gb) * 0.5, f: F, face: faceChange(GENT.face, T_SURPRISED, up), handR: [0.4, 0.3 + 0.7 * up, 0.2], handL: [-0.4, 0.3 + 0.7 * up, 0.2], crouch: 0.08 * up, seed: 2 }), GENT.style, D(LAND + 0.05))); }
    // the carter pushes the wagon from behind (hands on its tailboard), then it sticks in the mud
    const end = sq + 60, cs = Math.max(2, Math.round(end / STEP_F) + 1), back = (F: number) => wagonX(F) - 1.95;
    const ca = W(back(0), LAND, WAGON_Z), cb = W(back(end), LAND, WAGON_Z);
    const base = F < cs * STEP_F ? walker(F, ca, cb, 0, cs, CARTER.face, undefined, 0) : stance({ p: cb, turn: PI / 2, f: F, face: T_ANGRY, seed: 3 });
    const tx = wagonX(F) - 1.42;
    A.push(actor("carter", { ...base, handR: W(tx, LAND + 0.78, WAGON_Z - 0.35), handL: W(tx, LAND + 0.78, WAGON_Z + 0.35), handsWorld: true }, CARTER.style, D(LAND)));
  }

  // ---------- 3 the sewer crew: three men with shovels riding up on the dirt they pile over the pipe ----------
  if (on(F, SENT[3] - 25, SENT[4] + 8)) for (let i = 0; i < 3; i++) {
    const y = LAND + fillAt(F), p = W(-9 + i * 2.4, y, SEWER.z + 1.5), dig = 0.5 + 0.5 * Math.sin(F * 0.18 + i * 1.7);
    const st = stance({ p, turn: PI - 0.25 + i * 0.25, f: F, face: T_SERIOUS, handR: [0.2, 0.05 + 0.25 * dig, 0.4], handL: [-0.05, 0.45 + 0.2 * dig, 0.35], crouch: 0.1 + 0.12 * dig, seed: 10 + i });
    A.push(actor(`digger${i}`, st, crew(i + 20).style, D(y)));
    const a = handM(st.handL), r = handM(st.handR); props.push({ kind: "shovel", a, b: [r[0] + (r[0] - a[0]) * 1.2, r[1] + (r[1] - a[1]) * 1.2, r[2] + (r[2] - a[2]) * 1.2] });
  }

  // ---------- 4-6 the raised street: the lady climbs down the ladder; the rival laughs; you decide ----------
  if (on(F, SENT[4] - 20, SENT[7] + 5)) {
    const hy = LAND + 1.02, lz = (h: number) => TRENCH_Z - 0.85 + h * Math.sin(0.25), ly = (h: number) => LAND + h * Math.cos(0.25);
    const climb = ramp(F, SENT[4] - 10, wordOf(4, "ladder") + 20) * 1.1, h = 2.0 - climb, p = W(1.4, ly(h), lz(h) - 0.32);
    const st = stance({ p, turn: 0, f: F, face: faceChange(T_LOOK_UP, T_SURPRISED, ramp(F, wordOf(4, "ladder") - 4, wordOf(4, "ladder") + 4)), seed: 4 });
    A.push(actor("lady", { ...st, handR: W(1.65, ly(h + 1.05), lz(h + 1.05)), handL: W(1.15, ly(h + 1.25), lz(h + 1.25)), handsWorld: true }, LADY.style, D(ly(h))));
    void hy;
  }
  const rivalOn = on(F, SENT[4] + 10, SENT[7]) || on(F, SENT[15] - 20, SENT[17]);
  if (rivalOn) {
    const p = W(RIVAL_SPOT.x, LAND + RAISE, RIVAL_SPOT.z), late = F > SENT[10], jaw = ramp(F, wordOf(15, "underneath") - 4, wordOf(15, "underneath") + 6);
    const laugh = ramp(F, wordOf(5, "laughs") - 4, wordOf(5, "laughs") + 4);
    const face = late ? faceChange(T_LAUGHING, T_SURPRISED, jaw) : faceChange(T_HAPPY, T_LAUGHING, laugh);
    A.push(actor("rival", { ...stance({ p, turn: camTurn(F, p) * 0.6 + (late ? 0.5 : 0), f: F, face, handR: late ? [0.3, 0.2, 0.15] : [0.55, 0.55 * laugh + 0.3, 0.45], handL: [-0.35, 0.45, 0.25], seed: 5 }), gripR: late ? undefined : "point" }, RIVAL_M.style, D(LAND + RAISE)));
  }

  // ---------- 4-16 you, on the raised street at the trench's edge: the decision, then the whistle; on the bridge at the end ----------
  if (on(F, SENT[4] - 20, SENT[17])) {
    const bridge = F >= SENT[15] - 12, p = bridge ? W(0.5, LAND + RAISE, FRONT + 1.4) : W(-1.0, LAND + RAISE, 1.4);
    let face = T_SAD;
    face = faceChange(face, T_ANGRY, ramp(F, wordOf(5, "laughs"), wordOf(5, "laughs") + 8));
    face = faceChange(face, T_EXCITED, ramp(F, wordOf(6, "lift") - 4, wordOf(6, "lift") + 4));
    face = faceChange(face, T_SERIOUS, ramp(F, SENT[7], SENT[7] + 10));
    face = faceChange(face, T_SURPRISED, ramp(F, wordOf(13, "crack") - 3, wordOf(13, "crack") + 3) * (1 - ramp(F, wordOf(13, "crack") + 20, wordOf(13, "crack") + 30)));
    face = faceChange(face, T_HAPPY, ramp(F, SENT[14], SENT[14] + 10));
    const blow = whistleAt(F) ? 1 : 0, fist = ramp(F, wordOf(6, "lift") - 4, wordOf(6, "lift") + 4) * (1 - ramp(F, SENT[7], SENT[7] + 10));
    const handR: V3 = blow ? [0.06, 0.78, 0.3] : bridge ? [0.35, 0.3, 0.2] : [0.4, 0.3 + 0.55 * fist, 0.3 * fist + 0.1];
    A.push(actor("owner", { ...stance({ p, turn: camTurn(F, p) * 0.8, f: F, face, handR, handL: bridge ? [-0.55, 0.55, 0.3] : [-0.4, 0.3, 0.1], seed: 1 }), gripR: fist > 0.5 ? "fist" : undefined, gripL: bridge ? "open" : undefined }, OWNER.style, D(LAND + RAISE)));
  }

  // ---------- 7-15 the screw crews in the trench: dig, set the screws, then turn on every whistle ----------
  if (on(F, SENT[7] - 10, SENT[16])) {
    const sIn = screwsInAt(F), lift = liftAt(F), crack = wordOf(13, "crack");
    for (let i = 0; i < 14; i += 2) {   // one man at every other screw: room to work, and for the camera
      if (foundationAt(F) > 0.95) break;
      const sx = HOTEL.x - 6.5 + i, sz = FRONT + 0.38, p = W(sx, LAND, sz + 1.3);
      let face = T_SERIOUS;
      if (i === 6) face = faceChange(face, T_ANGRY, ramp(F, wordOf(8, "man") - 4, wordOf(8, "man") + 4) * (1 - ramp(F, SENT[10], SENT[10] + 10)));
      if (i === LATE_CREW) face = faceChange(face, T_CONFUSED, ramp(F, wordOf(13, "late") - 4, wordOf(13, "late") + 4));
      face = faceChange(face, T_SURPRISED, ramp(F, crack - 2, crack + 3) * (1 - ramp(F, crack + 22, crack + 30)));
      if (sIn < 0.5) {   // digging before the screws go in
        const dig = 0.5 + 0.5 * Math.sin(F * 0.2 + i * 1.3);
        const st = stance({ p, turn: PI, f: F, face, handR: [0.2, 0.05 + 0.25 * dig, 0.4], handL: [-0.05, 0.45 + 0.2 * dig, 0.35], crouch: 0.15 * dig, seed: 30 + i });
        A.push(actor(`crew${i}`, st, crew(i).style, D(LAND)));
        if (i % 4 === 0) { const a = handM(st.handL), r = handM(st.handR); props.push({ kind: "shovel", a, b: [r[0] + (r[0] - a[0]) * 1.2, r[1] + (r[1] - a[1]) * 1.2, r[2] + (r[2] - a[2]) * 1.2] }); }
        continue;
      }
      // both hands on the lever (it points at the worker at rest and swings ±45° on each push)
      const strain = i === 6 && F > wordOf(8, "man") - 4 && F < SENT[10] ? 0.03 * Math.sin(F * 1.7) : 0;
      const sw = leverAt(F, i) + strain, dx = Math.sin(sw), dz = Math.cos(sw), hy = LAND + 0.82 + liftAt(F);
      const st = stance({ p, turn: PI, f: F, face, crouch: 0.12, lean: [0, -0.1], seed: 30 + i });
      A.push(actor(`crew${i}`, { ...st, handR: W(sx + dx * 0.72 - dz * 0.06, hy, sz + dz * 0.72 + dx * 0.06), handL: W(sx + dx * 0.52 + dz * 0.06, hy, sz + dz * 0.52 - dx * 0.06), handsWorld: true }, crew(i).style, D(LAND)));
    }
  }

  // ---------- 12-16 the guests on the balcony, sipping coffee as the hotel goes up ----------
  if (on(F, SENT[12] - 15, SENT[16] + 10)) {
    const fy = LAND + liftAt(F) + 0.45 + (HOTEL.h - 0.9) / HOTEL.floors + 0.07;
    for (const [k, who, x] of [[0, LADY, -4.2], [1, GENT, -2.8]] as const) {
      const p = W(HOTEL.x + x, fy, FRONT + 0.55), sip = Math.max(0, Math.sin(F * 0.05 + k * 2.2)) ** 3;
      const st = stance({ p, turn: camTurn(F, p) * 0.7 + (k ? -0.25 : 0.25), f: F, face: faceChange(T_HAPPY, { ...T_HAPPY, eyes: "line" }, sip), handR: [0.18, 0.45 + 0.35 * sip, 0.3], handL: [-0.12, 0.35, 0.3], seed: 50 + k });
      A.push(actor(k ? "gent" : "lady", st, who.style, D(fy)));
      props.push({ kind: "cup", a: handM(st.handR) });
    }
  }
  return { actors: A, props };
}
void [T_EXCITED, FRAMES];
