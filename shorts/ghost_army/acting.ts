// ghost_army · THE ACTING: who is where and their pose, as a PURE function of the frame (kit/film/acting.ts).
// Each beat has its actors and a window (open 20-40 f before the camera arrives, close after it leaves).
import { actingKit, beats, type Actor, type Prop } from "../../kit/film/acting";
import { faceChange, ramp, talk } from "../../kit/character/motion";
import type { Face } from "../../kit/character/skeleton";
import { HERO, GI2, GI3, GI4, OPER1, OPER2, ACTOR1, ACTOR2, SPY, OBSERVER, GENERAL, FARMER1, FARMER2,
  T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SERIOUS, T_THINKING, T_EXCITED, T_LAUGHING, T_CONFUSED } from "./cast";
import {
  PLACES, D_SCALE, SENT, FRAMES, WORDS, wordOf, camAt, LAND, HERO_AT, PUMP_AT, OBSERVER_AT, TRUCK_HERO, PLAYER_AT, TENT_AT, CAFE_AT, ACTOR_A, GENERAL_AT, FARMERS_AT, LIFTERS, LIFT_TANK, LIFT_H,
  dozerAt, liftK, planeAt, type V3,
} from "./layout";
export type { Actor, Prop };
const { D, towards, camTurn, stance, actor } = actingKit({ places: PLACES, dScale: D_SCALE, camAt });
const W = (p: readonly number[]): V3 => [D(p[0]), D(p[1]), D(p[2])];
const PI = Math.PI;
const hips = (p: V3, up: number) => p[1] + D(up);
/** a toon pose with exact world hand contacts */
const exact = <T extends object>(p: T) => ({ ...p, handsWorld: true });

const BEAT_S: Record<string, [number, number]> = {
  pump: [0, 3], obs1: [1, 3], dozer: [3, 4], obs4: [4, 5], truck: [5, 7], obs7: [7, 8], radio: [8, 9], cafe: [9, 11], wave: [11, 14], obs14: [14, 15], road: [15, 18],
};
const GROUPS = [
  { beats: ["pump"], on: [0, SENT[2] + 8] as [number, number] },
  { beats: ["obs1"], on: [SENT[1] - 20, SENT[2] + 6] as [number, number] },
  { beats: ["dozer"], on: [SENT[3] - 30, SENT[4] + 14] as [number, number] },
  { beats: ["obs4"], on: [SENT[4] + 4, SENT[4] + 52] as [number, number] },
  { beats: ["truck"], on: [SENT[5] - 30, SENT[7] + 10] as [number, number] },
  { beats: ["obs7"], on: [SENT[7] - 20, SENT[7] + 50] as [number, number] },
  { beats: ["radio"], on: [SENT[7] + 30, SENT[9] + 24] as [number, number] },
  { beats: ["cafe"], on: [SENT[9] - 10, SENT[11] + 18] as [number, number] },
  { beats: ["wave"], on: [SENT[11] - 10, SENT[14] + 6] as [number, number] },
  { beats: ["obs14"], on: [SENT[14] - 14, SENT[15] + 10] as [number, number] },
  { beats: ["road"], on: [SENT[15] - 24, SENT[18] + 30] as [number, number] },
];
export const { beat, liveBeats } = beats([...SENT, FRAMES + 3], BEAT_S, GROUPS);

const wordsOf = (s: number) => WORDS.filter((w) => w.s === s);
/** mouth open on every spoken syllable of sentence s (the toon face blends between a closed and an open smile) */
const talking = (F: number, s: number, closed: Face, open: Face) => { const t = talk(F, wordsOf(s)); return t.talking && t.shape !== "M" && t.shape !== "closed" ? open : closed; };

export function castAt(F: number): { actors: Actor[]; props: Prop[] } {
  const A: Actor[] = [], props: Prop[] = [];
  const ground = D(LAND);
  for (const s of liveBeats(F)) switch (s.id) {
    // 0-2 the hero pumps up his balloon; looks across the river on "enemy", up at the plane on "sky"
    case "pump": { const p = W(HERO_AT), pump = W(PUMP_AT), army = wordOf(0, "army"), sky = wordOf(2, "sky"), pumping = F < wordOf(0, "tank") + 4;
      const bob = pumping ? 0.22 * Math.max(0, Math.sin(F * 0.55)) : 0, hy = D(LAND + 0.9 + bob + 0.25);
      const face = faceChange(faceChange(faceChange(T_SERIOUS, T_EXCITED, ramp(F, army - 4, army + 4)), T_THINKING, ramp(F, SENT[1] + 10, SENT[1] + 22)), T_LOOK_UP, ramp(F, sky - 8, sky));
      const look = ramp(F, SENT[1] + 6, SENT[1] + 20) * (1 - ramp(F, SENT[2] - 8, SENT[2] + 4));
      const st = stance({ p, turn: towards([p[0], p[2]], [pump[0], pump[2]]) + 0.4 * look, f: F, face, seed: 1, crouch: pumping ? D(0.06) + D(bob * 0.3) : 0,
        head: { tilt: F > sky - 8 ? -0.35 : 0, dy: 0 },
        handRAt: pumping ? [pump[0] - D(0.18), hy, pump[2]] : undefined, handLAt: pumping ? [pump[0] + D(0.18), hy, pump[2]] : undefined,
        handR: [0.4, 0.15 + 0.6 * ramp(F, army - 2, army + 6) * (F < SENT[1] + 10 ? 1 : 0), 0.15] });
      A.push(actor("hero", exact({ ...st, gripR: pumping ? "fist" : "open", gripL: pumping ? "fist" : "open" }), HERO.style, ground)); break; }
    // the enemy observer behind his sandbags: binoculars (s1), a hand to his ear at night (s4), listening at the set (s7), shock (s14)
    case "obs1": case "obs4": case "obs7": case "obs14": { const p = W(OBSERVER_AT), turn = PI + 0.15;
      const face = s.id === "obs1" ? T_SERIOUS : s.id === "obs4" ? T_THINKING : s.id === "obs7" ? T_CONFUSED : T_SURPRISED;
      const st = stance({ p, turn, f: F, face, seed: 7, head: { tilt: s.id === "obs4" ? 0.2 : 0, dy: 0 },
        handR: s.id === "obs1" ? [0.12, 0.95, 0.42] : s.id === "obs14" ? [0.45, 1.0, 0.45] : [0.42, 1.12, 0.05],
        handL: s.id === "obs1" ? [-0.12, 0.95, 0.42] : s.id === "obs7" ? [-0.38, 0.4, 0.35] : [-0.5, 0.3, 0.1] });
      A.push(actor("obs", { ...st, gripR: s.id === "obs14" ? "point" : "open" }, OBSERVER.style, ground));
      if (s.id === "obs1") { const hr = st.handR, hl = st.handL; props.push({ kind: "binoculars", a: [(hr[0] + hl[0]) / 2 * D_SCALE, (hr[1] + hl[1]) / 2 * D_SCALE + 0.08, (hr[2] + hl[2]) / 2 * D_SCALE], b: [D_SCALE * hr[0], D_SCALE * hr[1], D_SCALE * hr[2] - 3] }); }
      break; }
    // 3 the driver stands at the dozer's controls, riding round the tank
    case "dozer": { const d = dozerAt(F), c = Math.cos(d.heading), sn = Math.sin(d.heading), lx = 0, lz = -1.15, deck = 0.98;
      const p: V3 = [D(d.p[0] + lx * c + lz * sn), D(LAND + deck), D(d.p[2] - lx * sn + lz * c)];
      const nowhere = wordOf(3, "nowhere"), face = faceChange(T_SERIOUS, T_HAPPY, ramp(F, nowhere - 6, nowhere + 4));
      const st = stance({ p, turn: d.heading, f: F, face, seed: 3, handR: [0.28, 0.25, 0.45], handL: [-0.28, 0.25, 0.45] });
      A.push(actor("driver", { ...st, gripR: "fist", gripL: "fist" }, GI2.style, p[1])); break; }
    // 5-6 at the truck: a hand on the record, then a proud point at the speakers
    case "truck": { const p = W(TRUCK_HERO), pl = W(PLAYER_AT), play = wordOf(5, "play"), sold = wordOf(5, "soldiers");
      const face = faceChange(faceChange(T_SERIOUS, T_EXCITED, ramp(F, play, play + 6)), T_LAUGHING, ramp(F, sold - 4, sold + 4) * (1 - ramp(F, SENT[6] + 20, SENT[6] + 30)));
      const onDisc = F < sold - 10;
      const st = stance({ p, turn: onDisc ? towards([p[0], p[2]], [pl[0], pl[2]]) : camTurn(F, p) * 0.7 + towards([p[0], p[2]], [pl[0], pl[2]]) * 0.3, f: F, face, seed: 5,
        handRAt: onDisc ? [pl[0] + D(0.1), D(LAND + 1.13), pl[2]] : undefined, handR: [0.35, 1.25, 0.35], handL: [-0.45, 0.35, 0.1] });
      A.push(actor("trucker", exact({ ...st, gripR: onDisc ? "open" : "point" }), HERO.style, ground)); break; }
    // 8 the radio operators: one taps the key, one talks into the handset pretending to be a whole division
    case "radio": { const t = TENT_AT, tap = F > wordOf(8, "tapping") - 30 ? 0.012 * Math.max(0, Math.sin(F * 1.7)) : 0;
      const p1 = W([t[0] + 0.35, LAND, t[2] - 0.3]), p2 = W([t[0] - 0.85, LAND, t[2] - 0.3]);
      const st1 = stance({ p: p1, turn: 0.15, f: F, face: T_SERIOUS, seed: 9, handRAt: W([t[0] + 0.42, LAND + 0.9 + tap, t[2] + 0.17]), handL: [-0.35, 0.4, 0.35] });
      A.push(actor("op1", exact({ ...st1, gripR: "point" }), OPER1.style, ground));
      const div = wordOf(8, "division"), st2 = stance({ p: p2, turn: -0.1, f: F, face: faceChange(T_SERIOUS, T_EXCITED, ramp(F, div - 4, div + 4)), seed: 11, handR: [0.18, 1.12, 0.28], handL: [-0.4, 1.15, 0.0] });
      A.push(actor("op2", { ...st2, gripR: "fist" }, OPER2.style, ground)); break; }
    // 9-10 the café: two actors brag with tank-sized arms; the spy at the next table writes it all down
    case "cafe": { const c = CAFE_AT, brag = wordOf(9, "brag"), tanks = wordOf(9, "tanks"), wide = ramp(F, tanks - 6, tanks + 4) * (1 - ramp(F, SENT[10] + 10, SENT[10] + 20));
      const pa = W(ACTOR_A), pb = W([c[0] - 0.1, LAND, c[2] + 1.6]), ps = W([c[0] + 2.0, LAND, c[2] + 1.0]);
      const st1 = stance({ p: pa, turn: 0.35, f: F, face: faceChange(T_HAPPY, T_LAUGHING, ramp(F, brag - 4, brag + 4)), seed: 13, handR: [0.55 + 0.4 * wide, 0.5 + 0.45 * wide, 0.25], handL: [-0.55 - 0.4 * wide, 0.5 + 0.45 * wide, 0.25] });
      A.push(actor("actor1", { ...st1, gripR: "open", gripL: "open" }, ACTOR1.style, ground));
      const st2 = stance({ p: pb, turn: -0.3, f: F, face: T_LAUGHING, seed: 15, handR: [0.3, 0.55, 0.35], handL: [-0.45, 0.3, 0.1] });
      A.push(actor("actor2", st2, ACTOR2.style, ground)); props.push({ kind: "cup", a: [st2.handR[0] * D_SCALE, (st2.handR[1]) * D_SCALE - 0.1, st2.handR[2] * D_SCALE] });
      const exist = wordOf(9, "exist"), sly = ramp(F, exist - 6, exist + 4);
      const sts = stance({ p: ps, turn: towards([ps[0], ps[2]], [pa[0], pa[2]]) * (1 - sly) + camTurn(F, ps) * sly, f: F, face: faceChange(T_THINKING, T_SERIOUS, sly), seed: 17, handR: [0.25, 0.45, 0.4], handL: [-0.15, 0.4, 0.42] });
      A.push(actor("spy", { ...sts, gripR: "fist", gripL: "open" }, SPY.style, ground)); props.push({ kind: "book", a: [sts.handL[0] * D_SCALE, sts.handL[1] * D_SCALE - 0.08, sts.handL[2] * D_SCALE] });
      break; }
    // 11-13 the hero by his balloon waves at the spy plane, grinning
    case "wave": { const p = W(HERO_AT), pl = planeAt(F), mag = wordOf(13, "magician's"), seenF = wordOf(12, "seen");
      const up = pl.on ? 1 : 0, wv = ramp(F, seenF, seenF + 8), face = faceChange(faceChange(T_THINKING, T_LOOK_UP, wv), T_LAUGHING, ramp(F, mag - 6, mag + 2));
      const turn = F < mag - 8 && up ? towards([p[0], p[2]], [D(pl.p[0]), D(pl.p[2])]) : camTurn(F, p) * 0.85;
      const st = stance({ p, turn, f: F, face, seed: 1, head: { tilt: F < mag - 8 ? -0.4 * wv : 0, dy: 0 }, handR: [0.45 + 0.12 * Math.sin(F * 0.5) * wv, 0.4 + 0.9 * wv, 0.15], handL: [-0.45, 0.3, 0.1] });
      A.push(actor("waver", { ...st, gripR: "open" }, HERO.style, ground)); break; }
    // 15-17 the road: the fake general salutes, the farmers stare, four GIs lift a whole tank; the hero says "We're very strong"
    case "road": { const gp = W(GENERAL_AT), lift = wordOf(15, "lift"), lk = liftK(F), we = wordOf(16, "we're");
      const stg = stance({ p: gp, turn: 0.2, f: F, face: T_SERIOUS, seed: 19, handR: [0.12, 1.42, 0.3], handL: [-0.45, 0.3, 0.05], lean: [0, -0.04] });
      A.push(actor("general", { ...stg, gripR: "open" }, GENERAL.style, ground));
      const shock = ramp(F, lift + 4, lift + 10);
      FARMERS_AT && [[-0.7, FARMER1], [0.7, FARMER2]].forEach(([dx, who], i) => { const fp = W([FARMERS_AT[0] + (dx as number), LAND, FARMERS_AT[2]]), lt = W(LIFT_TANK);
        const st = stance({ p: fp, turn: towards([fp[0], fp[2]], [lt[0], lt[2]]), f: F, face: faceChange(T_CONFUSED, T_SURPRISED, shock), seed: 21 + i, head: { tilt: -0.15 * shock, dy: 0 },
          handR: [0.4, 0.3 + 0.75 * shock * (i ? 1 : 0), 0.3 + 0.1 * shock], handL: [-0.4, 0.3 + 0.75 * shock * (i ? 0 : 1), 0.3] });
        A.push(actor(i ? "farmer2" : "farmer1", { ...st, gripR: "open", gripL: "open" }, (who as typeof FARMER1).style, ground)); });
      const who = [HERO, GI2, GI3, GI4];
      LIFTERS.forEach((q, i) => { const p = W(q), lt = LIFT_TANK, hx = lt[0] + (q[0] < lt[0] ? -1.7 : 1.7), hz = lt[2] + (q[2] > lt[2] ? 1.45 : -1.45), hy = LAND + 0.5 + LIFT_H * lk;
        const hero = i === 0, toCam = hero ? ramp(F, we - 10, we) : 0;
        const face = hero ? faceChange(faceChange(T_SERIOUS, T_EXCITED, lk), talking(F, 16, T_HAPPY, T_EXCITED), ramp(F, we - 4, we)) : faceChange(T_SERIOUS, T_HAPPY, lk);
        const turn = towards([p[0], p[2]], [D(lt[0]), D(lt[2])]) * (1 - toCam) + camTurn(F, p) * toCam;
        const st = stance({ p, turn, f: F, face, seed: 23 + i, crouch: D(0.12) * (1 - lk), head: { tilt: hero ? 0.1 * toCam : -0.2 * lk, dy: 0 },
          handRAt: toCam > 0.5 ? undefined : W([hx - 0.25, hy, hz]), handLAt: W([hx + 0.25, hy, hz]), handR: [0.55, 1.1, 0.1] });
        A.push(actor("lift" + i, exact({ ...st, gripR: toCam > 0.5 ? "fist" : "open", gripL: "open" }), who[i].style, ground)); });
      break; }
  }
  return { actors: A, props };
}
void hips;
