// Alcatraz short · THE ACTING: who is where and their pose, as a PURE function of the frame.
// The film is one continuous camera over one world, so characters are not tied to shots: each BEAT (a stretch of narration) has
// its actors, and each GROUP of beats is on stage during a window wide enough for the camera to arrive and leave.
// Positions are written in metres local to a place, then turned into D (world space of the characters' group).
import { local, type V3 } from "../../kit/character/skeleton";
import { actingKit, beats, type Actor, type Prop } from "../../kit/film/acting";
import { faceChange, ramp, mix, mix3 } from "../../kit/character/motion";
import { PRISONER, SMUG, GRIN, EFFORT, SHOCK, SAD, GUARD, GUARD_SCARED, GUARD_STERN, CROWD } from "./cast";
import { PLACES, D_SCALE, LAND, CELL, SHED, BLOCK, YARD, DINING, SENT, wordOf, camAt, swimAt, type Place } from "./layout";

export type { Prop, Actor } from "../../kit/film/acting";
const A_ = actingKit({ places: PLACES, dScale: D_SCALE, camAt });
const { D, at, dl, towards, camTurn, stance, walker, actor } = A_;

const PR = PRISONER.style, GS = GUARD.style;

/** the beats: [first sentence, sentence after the last] → frames (3 frames before the first word, like a cut would have been) */
const BEAT_S: Record<string, [number, number]> = { shed: [0, 1], kick: [1, 2], cell: [2, 4], saw: [4, 5], steel: [5, 7], block: [7, 8], through: [8, 10], rush: [10, 11],
  gallery: [11, 13], knives: [13, 14], gas: [14, 15], wall: [15, 16], swim: [19, 20] };
/** groups of beats on one stage, and the window they are visible in */
const GROUPS: { beats: string[]; on: [number, number] }[] = [
  { beats: ["shed", "kick"], on: [0, 150] }, { beats: ["cell", "saw", "steel"], on: [138, 560] }, { beats: ["block", "through"], on: [440, 790] },
  { beats: ["rush"], on: [690, 850] }, { beats: ["gallery"], on: [800, 1030] }, { beats: ["knives", "gas"], on: [985, 1262] }, { beats: ["wall"], on: [1212, 1330] }, { beats: ["swim"], on: [1490, 1700] },
];
/** the beats live at frame F: for each visible group, the beat whose time it is (the first before it starts, the last after it ends) */
export const { beat, liveBeats } = beats(SENT, BEAT_S, GROUPS);

/** everyone on screen at frame F, and the props in their hands (world metres) */
export function castAt(F: number): { actors: Actor[]; props: Prop[] } {
  const A: Actor[] = [], props: Prop[] = [], toM = (v: V3): V3 => [v[0] * D_SCALE, v[1] * D_SCALE, v[2] * D_SCALE];
  for (const s of liveBeats(F)) (() => { switch (s.id) {
    case "shed": case "kick": {
      const p = at("shed", 0, 0, SHED.d / 2 - 0.62), turn = camTurn(F, p) * 0.5, kick = wordOf(1, "kicks");
      if (s.id === "shed") { A.push(actor("prisoner", stance({ p, turn, f: F, face: faceChange(PRISONER.face, SMUG, ramp(F, 30, 40)), handR: [0.18, 0.62, 0.34], handL: [-0.16, 0.56, 0.36], head: { tilt: 0.04 * Math.sin(F * 0.08) } }), PR, p[1])); return; }
      // the kick: knee up (anticipation), the foot shoots forward, it lands back; then a grin
      const up = ramp(F, kick - 9, kick), out = ramp(F, kick, kick + 4), back = ramp(F, kick + 10, kick + 22);
      const base = stance({ p, turn: 0, f: F, w: -1, face: faceChange(faceChange(SMUG, EFFORT, ramp(F, kick - 12, kick - 4)), GRIN, ramp(F, kick + 16, kick + 26)),
        handR: mix3([0.5, 0.32, 0.1], [0.7, 0.75, -0.1], up * (1 - back)), handL: mix3([-0.5, 0.32, 0.1], [-0.6, 0.6, 0.25], up * (1 - back)), lean: [0, -0.12 * out * (1 - back)] });
      const rest = base.footR.p, knee: V3 = [p[0] + 0.25, p[1] + 0.75, p[2] + 0.3], ext: V3 = [p[0] + 0.25, p[1] + 0.95, p[2] + 1.25];
      const fp = mix3(mix3(mix3(rest, knee, up), ext, out), rest, back);
      A.push(actor("prisoner", { ...base, footR: { p: fp, heading: 0, toe: 0.2 }, kneePoleR: dl(0, 0.1, 0.3, 1) }, PR, p[1])); return; }
    case "cell": {
      const p = at("cell", 0.25, 0, -0.35);
      A.push(actor("prisoner", stance({ p, turn: camTurn(F, p), f: F, face: PRISONER.face, handR: [0.35, 0.2, -0.3], handL: [-0.35, 0.2, -0.3], head: { tilt: 0.05 * Math.sin(F * 0.07) } }), PR, p[1])); return; }
    case "saw": {
      const p = at("cell", -0.25, 0, -CELL.half + 0.62), bar = at("cell", -0.12 + 0.1 * Math.sin(F * 0.9), 1.68, -CELL.half + 0.18);
      A.push(actor("prisoner", stance({ p, turn: Math.PI + 0.25, f: F, face: { ...EFFORT, blink: 0 }, handRAt: bar, handLAt: at("cell", 0.32, 1.72, -CELL.half + 0.2), lean: [0, -0.06] }), PR, p[1]));
      props.push({ kind: "blade", a: toM(bar) }); return; }
    case "steel": {
      const dig = wordOf(6, "digs"), p0 = at("cell", -0.05, 0, -CELL.half + 0.62), p1 = at("cell", CELL.hole[0] - 0.05, 0, -CELL.half + 0.7);
      if (F < dig - 22) { const shock = ramp(F, s.f0 + 14, s.f0 + 24);
        A.push(actor("prisoner", stance({ p: p0, turn: Math.PI + 0.25, f: F, face: faceChange(EFFORT, SHOCK, shock), handRAt: at("cell", -0.09, 1.62, -CELL.half + 0.22), handLAt: at("cell", 0.2, 1.66, -CELL.half + 0.22), lean: [0, 0.05 * shock] }), PR, p0[1])); }
      else if (F < dig) A.push(actor("prisoner", walker(F, p0, p1, dig - 22, 2, faceChange(SAD, SMUG, ramp(F, dig - 10, dig))), PR, p0[1]));
      else { const k = Math.sin((F - dig) * 0.7), hand = at("cell", CELL.hole[0] - 0.05 + 0.06 * k, CELL.hole[1] + 0.05 * Math.cos((F - dig) * 0.7), -CELL.half + 0.27 + 0.05 * k);
        A.push(actor("prisoner", stance({ p: p1, turn: Math.PI - 0.2, f: F, crouch: 0.32 * ramp(F, dig, dig + 8), face: { ...EFFORT, blink: 0 }, handRAt: hand, handL: [-0.45, 0.4, 0.3], lean: [0, -0.14] }), PR, p1[1]));
        props.push({ kind: "spoon", a: toM(hand) }); }
      return; }
    case "block": {
      const g0 = at("block", -6, 0, 5.2), g1 = at("block", 2, 0, 5.2);
      A.push(actor("guard", walker(F, g0, g1, s.f0, 10, GUARD_STERN), GS, D(LAND)));
      [[-6.9, 1.8], [3.1, 1.8], [-2.9, -1.8]].forEach(([x, z], i) => { const p = at("block", x, 0, z); A.push(actor(`c${i}`, stance({ p, turn: camTurn(F, p), f: F, seed: i + 2, face: CROWD[i].face,
        handRAt: at("block", x + 0.25, 1.3, z + Math.sign(z) * 0.32), handLAt: at("block", x - 0.25, 1.3, z + Math.sign(z) * 0.32) }), CROWD[i].style, D(LAND))); });
      return; }
    case "through": {
      const still = wordOf(8, "still"), q = ramp(F, s.f0, s.f0 + 22), p = at("block", 1.0, 0, mix(0.32, 0.7, q));
      A.push(actor("prisoner", stance({ p, turn: camTurn(F, p), f: F, crouch: 0.5 * (1 - q), face: faceChange(GRIN, SHOCK, ramp(F, still - 4, still + 6)), handR: [0.45, 0.5 + 0.3 * (1 - q), 0.3], handL: [-0.45, 0.45, 0.3] }), PR, D(LAND)));
      const n = at("block", 0.35, 0, 1.65);
      A.push(actor("neighbour", stance({ p: n, turn: camTurn(F, n) + 0.5, f: F, seed: 5, face: faceChange(CROWD[0].face, SHOCK, ramp(F, s.f0 + 6, s.f0 + 16)), handR: [0.18, 0.62, 0.34], handL: [-0.16, 0.56, 0.36] }), CROWD[0].style, D(LAND)));
      return; }
    case "rush": {
      const gp = at("yard", -1.3, 0, -6.2), scared = ramp(F, s.f0 + 30, s.f0 + 40);
      A.push(actor("guard", stance({ p: gp, turn: 0.4 - 0.5 * scared, f: F, face: faceChange(GUARD_STERN, GUARD_SCARED, scared), handR: mix3([0.5, 0.32, 0.1], [0.55, 1.4, 0.35], scared), handL: mix3([-0.5, 0.32, 0.1], [-0.55, 1.4, 0.35], scared), lean: [0, 0.08 * scared] }), GS, D(LAND)));
      const runners = [PRISONER, ...CROWD];
      runners.forEach((c, i) => { const x = -3.2 + i * 1.3 + 0.3 * Math.sin(i * 2.3), z0 = 5.2 - 1.0 * ((i * 3) % 4);
        const a = at("yard", x, 0, z0), b = at("yard", x * 0.6, 0, z0 - 6.2);
        A.push(actor(`r${i}`, walker(F, a, b, s.f0 + 2 + 3 * (i % 3), 7, { ...(i === 0 ? GRIN : c.face), blink: 0 }, undefined, 0.5), c.style, D(LAND))); });
      return; }
    case "gallery": {
      const G = BLOCK.gallery, a = at("block", -1.6, G.y, G.z - 0.4), b = at("block", 0.8, G.y, G.z - 0.4);
      const g = walker(F, a, b, s.f0 + 10, 6, GUARD_STERN, camTurn(F, b));
      const rR = local(g.hips, g.turn, 0.25, 0.55, 0.38), rL = local(g.hips, g.turn, -0.3, 0.95, 0.42);
      A.push(actor("guard", { ...g, handR: rR, handL: rL }, GS, D(LAND + G.y)));
      props.push({ kind: "rifle", a: toM(rR), b: toM(rL) });
      [[-1.2, -5.6, 1], [1.4, -5.2, 2]].forEach(([x, z, i]) => { const p = at("block", x, 0, z); A.push(actor(`c${i}`, stance({ p, turn: camTurn(F, p), f: F, seed: i, face: { ...CROWD[i].face, look: [0, -1] }, head: { tilt: -0.25 } }), CROWD[i].style, D(LAND))); });
      return; }
    case "knives": case "gas": {
      const raise = wordOf(13, "knife"), T = DINING.table, cast = [PRISONER, ...CROWD];
      cast.forEach((c, i) => { const x = -5 + i * 1.5, p = at("dining", x, 0, -0.78), up = ramp(F, raise - 6 + 2 * i, raise + 2 + 2 * i);
        const turn = camTurn(F, p), handR = mix3(at("dining", x + 0.25, T.y + 0.05, -0.42), at("dining", x + 0.35, 1.95, -0.6), up);
        A.push(actor(`d${i}`, stance({ p, turn, f: F, seed: i, face: faceChange(i === 0 ? SMUG : c.face, i === 0 ? GRIN : c.face, up), handRAt: handR, handLAt: at("dining", x - 0.25, T.y + 0.05, -0.42) }), c.style, D(LAND)));
        props.push({ kind: "knife", a: toM(handR) }); });
      { const g0 = beat("gas").f0, p = at("dining", 4.6, 0, -0.62), cyc = F < g0 ? 0 : ((F - g0) % 24) / 24, lift = Math.sin(Math.PI * Math.min(1, cyc * 1.4));
        const hand = at("dining", 4.4 + 0.25 * cyc, T.y + 0.06 + 0.45 * lift, 0.05 - 0.15 * lift);
        A.push(actor("guard", stance({ p, turn: camTurn(F, p), f: F, seed: 9, face: { ...GUARD_STERN, eyes: "moon", lid: 0.5 }, handRAt: hand, handL: [-0.3, 0.6, 0.35], head: { tilt: 0.1 } }), GS, D(LAND)));
        props.push({ kind: "spoon", a: toM(hand) }); }
      return; }
    case "wall": {
      const y = YARD.wallH + 0.18, a = at("yard", -5, y, YARD.wallZ), b = at("yard", 2.5, y, YARD.wallZ);
      A.push(actor("prisoner", walker(F, a, b, s.f0 + 2, 9, { ...GRIN, blink: 0 }, undefined, 0.5), PR, a[1])); return; }
    case "swim": {
      const [x, z] = swimAt(F), bob = 0.08 * Math.sin(F * 0.25);
      const hips = at("island", x, -0.45 + bob, z), turn = towards([hips[0], hips[2]], [hips[0] - D(14), hips[2] - D(40)]), ph = F * 0.32;
      const arm = (side: number, p: number): V3 => local(hips, turn, side * 0.5, 1.3 + 0.55 * Math.sin(p), 0.35 + 0.5 * Math.cos(p));
      A.push(actor("swimmer", { hips, turn, lean: [0, 0], head: { tilt: 0.08 * Math.sin(ph) }, footR: { p: [hips[0] + 0.3, hips[1] - 1.2, hips[2] - 0.2], heading: turn }, footL: { p: [hips[0] - 0.3, hips[1] - 1.1, hips[2] + 0.2], heading: turn },
        handR: arm(1, ph), handL: arm(-1, ph + Math.PI), elbowPoleR: dl(turn, 1, 0.2, -0.3), elbowPoleL: dl(turn, -1, 0.2, -0.3), kneePoleR: dl(turn, 0.2, 0, 1), kneePoleL: dl(turn, -0.2, 0, 1),
        face: faceChange(SHOCK, SAD, ramp(F, s.f0 + 40, s.f0 + 52)) }, PR, hips[1], 0, true));
      return; }
  } })();
  return { actors: A, props };
}
