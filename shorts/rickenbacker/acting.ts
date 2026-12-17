// rickenbacker · THE ACTING: who is where and their pose, as a PURE function of the frame (kit/film/acting.ts).
// Set A: eight men on three rafts (PRODUCTION.md). Each man sits backs to the tube; his beats change his face, hands, head
// and lean on the narration's words. Angry faces flush red (natural-acting rule); every switch blends over 6-12 frames.
import { actingKit, type Actor, type Prop } from "../../kit/film/acting";
import { faceChange, mix, mix3 } from "../../kit/character/motion";
import { local, type Face, type V3 as V3D } from "../../kit/character/skeleton";
import { toonDrop, type ToonPose } from "../../kit/character/toon/build_toon";
import { EDDIE, ADAMSON, CHERRY, WHITTAKER, DEANGELIS, REYNOLDS, BARTEK, KACZ, OFFICER, EDDIE_YOUNG, EDDIE_THIN, ADELAIDE, VILLAGER1, VILLAGER2, VILLAGER3, MISSIONARY, MACARTHUR, T_NEUTRAL, T_SAD, T_SERIOUS, T_LOOK_UP, T_SURPRISED, T_HAPPY, T_THINKING, T_CONFUSED } from "./cast";
import { T_ANGRY } from "../../kit/character/toon/faces";
import { PLACES, D_SCALE, camAt, SENT, wordOf, EV, EVB, FLARES, SEATS, seatAt, seatOf, seaH, raftAt, raftById, planeAt, planeAAt, HATCH_A, HATCH_B, FIELD_SPOTS, FIELD_H, EVD, carAt, spadAt, BED, JUG0, RADIO, MEM_H, EVE, HOME, ISLE, BEACH, MAC_SPOT, rescueAt, type V3 } from "./layout";
import * as THREE from "three";
export type { Actor, Prop };
const K = actingKit({ places: PLACES, dScale: D_SCALE, camAt });
const { D, dl, stance, actor, towards, walker } = K;
const S = D_SCALE, DROP = toonDrop();
const ease = (k: number) => k * k * (3 - 2 * k);
const ramp = (F: number, a: number, b: number) => Math.max(0, Math.min(1, (F - a) / (b - a)));
const win = (F: number, a: number, b: number, e = 8) => ramp(F, a - e, a) * (1 - ramp(F, b, b + e));
const W = (m: V3): V3D => [D(m[0]), D(m[1]), D(m[2])];
/** a prop in a toon hand (world D → metres; the toon draws hands toonDrop() lower than the pose) */
const inHand = (h: V3D, kind: string, b?: V3D): Prop => ({ kind, a: [h[0] * S, (h[1] - DROP) * S, h[2] * S], b: b ? [b[0] * S, (b[1] - DROP) * S, b[2] * S] : undefined });
const shout = (f: Face, F: number, k: number): Face => k > 0 ? { ...f, mouth: "dopen", mouthOpen: k * (0.7 + 0.6 * Math.abs(Math.sin(F * 0.6))) } : f;
const STYLE: Record<string, typeof EDDIE> = { eddie: EDDIE, adamson: ADAMSON, cherry: CHERRY, whittaker: WHITTAKER, deangelis: DEANGELIS, reynolds: REYNOLDS, bartek: BARTEK, kacz: KACZ };
const ORDER = ["eddie", "adamson", "bartek", "cherry", "whittaker", "reynolds", "deangelis", "kacz"];

/** sitting on a floor, legs out in front; hands relative to the hips (right, up, front) */
function sit(p: V3D, turn: number, f: number, face: Face, handR: V3D, handL: V3D, seed: number, lean: [number, number], hipsUp = 0.44): ToonPose {
  const base = stance({ p, turn, f, face, seed }), breathe = 0.012 * Math.sin(f * 0.11 + seed);
  const hips = local([p[0], p[1] + hipsUp + breathe, p[2]], turn, 0, 0, -0.05), floor: V3D = [p[0], p[1] + 0.034, p[2]];
  const ft = (side: number) => ({ p: local(floor, turn, side * 0.17, 0, 0.82), heading: turn, toe: 0 });
  return { ...base, lean, hips, footR: ft(1), footL: ft(-1), kneePoleR: dl(turn, 0.25, 1, 1), kneePoleL: dl(turn, -0.25, 1, 1),
    handR: local(hips, turn, ...handR), handL: local(hips, turn, ...handL) } as ToonPose;
}
/** in the water beside a raft, arms up on the tube (the scramble aboard, the capsize) */
function swim(p: V3D, turn: number, f: number, face: Face, seed: number): ToonPose {
  const st = stance({ p, turn, f, face, seed, handR: [0.3, 1.25, 0.35], handL: [-0.3, 1.25, 0.35] }) as ToonPose;
  return { ...st, footR: { ...st.footR, p: [st.footR.p[0], st.footR.p[1] + 0.2 * Math.sin(f * 0.3 + seed), st.footR.p[2]] } };
}
/** the pose blend between two poses of different kinds (never a snap) */
function blend(a: ToonPose, b: ToonPose, k: number): ToonPose {
  if (k <= 0) return a; if (k >= 1) return b;
  const ft = (x: ToonPose["footR"], y: ToonPose["footR"]) => ({ p: mix3(x.p, y.p, k), heading: mix(x.heading, y.heading, k), toe: mix(x.toe ?? 0, y.toe ?? 0, k) });
  return { ...(k < 0.5 ? a : b), hips: mix3(a.hips, b.hips, k), turn: mix(a.turn, b.turn, k), lean: [mix(a.lean?.[0] ?? 0, b.lean?.[0] ?? 0, k), mix(a.lean?.[1] ?? 0, b.lean?.[1] ?? 0, k)],
    footR: ft(a.footR, b.footR), footL: ft(a.footL, b.footL), handR: mix3(a.handR, b.handR, k), handL: mix3(a.handL, b.handL, k), face: faceChange(a.face, b.face, k) };
}

/** whether a man is on stage at F (the hook's flash-forward, then from the ditching on; Kaczmarczyk until he sinks) */
const ENDS: Record<string, number> = { cherry: EVE.others + 24, whittaker: EVE.missionary + 40, reynolds: EVE.missionary + 40, deangelis: EVE.missionary + 40, eddie: EVE.samoa + 25, adamson: EVE.samoa + 25, bartek: EVE.samoa + 25, kacz: EV.lower + 75 };
const onStage = (id: string, F: number) => (F < SENT[2] + 10 || F >= EV.aboard - 30) && F < (ENDS[id] ?? 1e9);

function man(id: string, F: number, props: Prop[]): Actor | null {
  if (!onStage(id, F)) return null;
  const idx = ORDER.indexOf(id), [rid, si] = seatOf(id, F), seat = seatAt(rid, SEATS[rid][si], F), p = W(seat.p), t = F / 30, seed = 3 + idx * 5;
  let turn = seat.turn, face: Face = STYLE[id].face, handR: V3D = [0.34, 0.1, 0.46], handL: V3D = [-0.4, 0.2, 0.1];
  let lean: [number, number] = [0, 0.06 + 0.03 * Math.sin(t * 0.3 + seed)], head = { turn: 0.25 * Math.sin(t * 0.21 + seed), tilt: 0.05 };
  let grip: { R: "open" | "fist" | "point"; L: "open" | "fist" | "point" } = { R: "open", L: "open" }, hipsUp = 0.44;
  const toward = (other: string) => { const [r2, i2] = seatOf(other, F), o = seatAt(r2, SEATS[r2][i2], F); return towards([p[0], p[2]], [D(o.p[0]), D(o.p[2])]); };
  void toward;

  // --- everyone: the heat (38-40) burns faces; night (41) hunches them; the pray (64, 88) bows heads; the days (90-98) slump them
  const heat = win(F, SENT[38], SENT[41], 12), hunch = win(F, SENT[41], EV.night1[1], 12), pray = Math.max(win(F, EV.pray - 10, SENT[65] - 20, 12), win(F, EV.lower - 10, SENT[89] + 10, 10));
  const tired = ramp(F, SENT[85], SENT[92]) * (1 - 0.3 * ramp(F, SENT[99], SENT[100])), starved = ramp(F, SENT[97], SENT[98] + 30);
  if (heat > 0) { face = faceChange(face, { ...T_SAD, lid: 0.62, flush: 0.45 }, heat); handR = mix3(handR, [0.12, 1.42, 0.32], heat); grip.R = "open"; }
  if (hunch > 0) { face = faceChange(face, T_SAD, hunch); lean = [0, mix(lean[1], 0.22, hunch)]; handL = mix3(handL, [-0.45, 0.35, -0.05], hunch); }
  if (tired > 0) { face = faceChange(face, { ...T_SAD, lid: 0.55 }, tired); lean = [0, mix(lean[1], 0.18, tired)]; head = { ...head, tilt: mix(head.tilt, 0.22, tired) }; }
  if (starved > 0) { face = faceChange(face, { ...T_SAD, lid: 0.7 }, starved); }

  // --- the scramble aboard (24): each man climbs in out of the water, one after another
  const inK = F < SENT[1] + 20 ? 1 : ramp(F, EV.aboard + idx * 9, EV.aboard + idx * 9 + 26);

  switch (id) {
    case "eddie": {
      const sad = win(F, wordOf(26, "water") - 4, SENT[27] + 30); face = faceChange(face, T_SAD, sad); handR = mix3(handR, [0.28, 0.42, 0.4], sad); handL = mix3(handL, [-0.28, 0.42, 0.4], sad);
      // 30-35 the orange held up, the knife, the slices
      const hold = win(F, wordOf(30, "oranges") - 6, wordOf(35, "day") + 20), cutting = win(F, wordOf(34, "knife") - 4, wordOf(35, "day"));
      if (hold > 0) { handL = mix3(handL, [-0.22, 0.78, 0.42], hold); face = faceChange(face, T_THINKING, win(F, wordOf(33, "split") - 6, wordOf(34, "knife"))); props.push(inHand(local(local([p[0], p[1] + 0.44, p[2]], turn, 0, 0, -0.05), turn, -0.22, 0.78, 0.42), "orange")); }
      if (cutting > 0) { const saw = 0.06 * Math.sin(F * 0.9) * ramp(F, wordOf(35, "One"), wordOf(35, "One") + 6); handR = mix3(handR, [0.08, 0.82 + saw, 0.44], cutting); props.push(inHand(local(local([p[0], p[1] + 0.44, p[2]], turn, 0, 0, -0.05), turn, 0.08, 0.82 + saw, 0.44), "knife")); }
      // 45-52 the plane: he looks up, points, fires the flare gun again and again, then stares at it, empty
      const look = win(F, wordOf(45, "sound") - 4, SENT[53] - 10), point = win(F, wordOf(47, "plane"), EV.flare1 - 8), fire = win(F, EV.flare1 - 10, wordOf(52, "empty") - 6), empty = win(F, wordOf(52, "empty") - 6, SENT[53] + 10);
      if (look > 0) { const pa = planeAt(F); face = faceChange(face, T_LOOK_UP, look); turn = mix(turn, towards([p[0], p[2]], [D(pa[0]), D(pa[2])]), 0.5 * look); head = { turn: 0, tilt: mix(head.tilt, -0.45, look) }; }
      if (point > 0) { handR = mix3(handR, [0.35, 1.55, 0.6], point); grip.R = "point"; }
      if (fire > 0) { const kick = FLARES.reduce((a, f0) => a + (F >= f0 && F < f0 + 8 ? 1 - (F - f0) / 8 : 0), 0); handR = mix3(handR, [0.22, 1.75 + 0.1 * kick, 0.25 - 0.08 * kick], fire); grip.R = "fist";
        props.push(inHand(local(local([p[0], p[1] + 0.44, p[2]], turn, 0, 0, -0.05), turn, 0.22, 1.75 + 0.1 * kick, 0.25), "flaregun", W([seat.p[0], 40, seat.p[2] - 8]))); }
      if (empty > 0) { face = faceChange(face, T_SAD, empty); handR = mix3(handR, [0.18, 0.9, 0.5], empty); grip.R = "fist"; head = { turn: 0, tilt: 0.25 };
        props.push(inHand(local(local([p[0], p[1] + 0.44, p[2]], turn, 0, 0, -0.05), turn, 0.18, 0.9, 0.5), "flaregun")); }
      // 53-61 mean: he leans in at Reynolds and yells until his face is red, shaking a fist
      const mean = win(F, EV.mean - 6, wordOf(61, "sea") + 10), yell = win(F, EV.yell - 4, SENT[60]);
      if (mean > 0) { face = faceChange(face, { ...T_ANGRY, flush: 0.35 + 0.65 * ramp(F, EV.yell, EV.red + 6) * (1 - ramp(F, SENT[60] + 20, SENT[61] + 30)) }, mean);
        face = shout(face, F, yell); turn = mix(turn, toward("reynolds"), 0.55 * yell); lean = [0, mix(lean[1], 0.28, yell)];
        handR = mix3(handR, [0.3, 1.0 + 0.08 * Math.sin(F * 0.8), 0.55], yell); grip.R = "fist"; }
      // 63 the last orange gone: empty palms
      const gone = win(F, EV.orangeGone - 6, SENT[64]); handR = mix3(handR, [0.26, 0.5, 0.42], gone); handL = mix3(handL, [-0.26, 0.5, 0.42], gone); face = faceChange(face, T_SAD, gone);
      // 65-70 the gull on his head: he freezes, eyes up; the slow hand; the grab; then the bird in his hands
      const frozen = win(F, EV.gullLand - 2, EV.grab + 10, 4);
      if (frozen > 0) { face = faceChange(face, { ...T_LOOK_UP, mouth: "line", mouthOpen: 0 }, frozen); head = { turn: 0, tilt: mix(head.tilt, 0.02, frozen) }; lean = [0, mix(lean[1], 0.02, frozen)]; }
      const rise = ramp(F, wordOf(70, "lifts"), EV.grab), hold2 = win(F, EV.grab, SENT[72]);
      if (rise > 0 && F < EV.grab + 10) { handR = mix3(handR, [0.18 + 0.08 * rise, 1.0 + 0.72 * rise * rise, 0.15 - 0.05 * rise], Math.min(1, rise * 3)); grip.R = F >= EV.grab ? "fist" : "open"; }
      if (hold2 > 0) { const lower = ramp(F, EV.grab + 8, EV.grab + 26); handR = mix3([0.26, 1.72, 0.1], [0.12, 0.8, 0.5], lower); handL = mix3(handL, [-0.12, 0.75, 0.45], lower); grip.R = "fist";
        face = faceChange(face, T_SURPRISED, win(F, EV.grab, EV.grab + 30)); props.push(inHand(local(local([p[0], p[1] + 0.44, p[2]], turn, 0, 0, -0.05), turn, ...mix3([0.24, 1.85, 0.1], [0.02, 0.85, 0.5], lower)), "gull")); }
      if (F >= EV.gullLand && F < EV.grab) { const hd = local(local([p[0], p[1] + 0.44, p[2]], turn, 0, 0, -0.05), turn, 0, 1.68, 0.0); props.push({ kind: "gull", a: [hd[0] * S, hd[1] * S, hd[2] * S] }); }
      // 79-81 the rain: shirt held up, then he drinks
      const rainK = win(F, wordOf(80, "soak") - 6, wordOf(81, "drink") + 30);
      if (rainK > 0) { handR = mix3(handR, [0.3, 1.9, 0.3], rainK); handL = mix3(handL, [-0.3, 1.9, 0.3], rainK); head = { turn: 0, tilt: mix(head.tilt, -0.5, rainK) }; face = faceChange(face, { ...T_HAPPY, lid: 0.6 }, rainK); }
      // 103 brave? his face
      face = faceChange(face, T_SERIOUS, win(F, SENT[99], SENT[105]));
      break;
    }
    case "reynolds": {
      // 55-59 the man who wants to give up: slumps; then glares back, red
      const give = win(F, SENT[55], wordOf(59, "make"), 10), glare = win(F, wordOf(59, "make"), SENT[62], 8);
      if (give > 0) { face = faceChange(face, { ...T_SAD, lid: 0.7 }, give); lean = [0, mix(lean[1], 0.32, give)]; head = { turn: 0, tilt: mix(head.tilt, 0.35, give) }; }
      if (glare > 0) { face = faceChange(face, { ...T_ANGRY, flush: 0.7 }, glare); turn = mix(turn, toward("eddie"), 0.6 * glare); lean = [0, mix(lean[1], 0.12, glare)]; }
      // 106 too weak to lift his head
      const weak = ramp(F, EV.weakR - 10, EV.weakR + 20); if (weak > 0) { face = faceChange(face, { ...T_SAD, lid: 0.95 }, weak); lean = [0, mix(lean[1], -0.35, weak)]; head = { turn: 0.4, tilt: mix(head.tilt, -0.1, weak) }; }
      break;
    }
    case "bartek": {
      const bible = win(F, EV.bible - 6, SENT[65] - 10); if (bible > 0) { handR = mix3(handR, [0.12, 0.85, 0.42], bible); handL = mix3(handL, [-0.12, 0.85, 0.42], bible);
        props.push(inHand(local(local([p[0], p[1] + 0.44, p[2]], turn, 0, 0, -0.05), turn, 0, 0.85, 0.45), "book")); }
      const line = win(F, EV.hook - 6, SENT[79]); if (line > 0) { handR = mix3(handR, [0.3, 0.75, 0.55], line); grip.R = "fist";
        if (F >= EV.fish1 + 14) props.push(inHand(local(local([p[0], p[1] + 0.44, p[2]], turn, 0, 0, -0.05), turn, 0.3, 0.75, 0.55), "fish")); }
      const drink = win(F, wordOf(80, "soak") - 6, wordOf(81, "drink") + 30); if (drink > 0) { handR = mix3(handR, [0.1, 1.55, 0.25], drink); handL = mix3(handL, [-0.1, 1.55, 0.25], drink); head = { turn: 0, tilt: mix(head.tilt, -0.55, drink) };
        face = faceChange(face, { ...T_SURPRISED, lid: 0.5 }, drink); props.push(inHand(local(local([p[0], p[1] + 0.44, p[2]], turn, 0, 0, -0.05), turn, 0, 1.6, 0.25), "shirt")); }
      break;
    }
    case "kacz": {
      const weak = ramp(F, EV.weak, EV.weak + 30), dead = ramp(F, EV.dies - 4, EV.dies + 8);
      if (weak > 0) { face = faceChange(face, { ...T_SAD, lid: mix(0.7, 1, dead), mouth: "line" }, weak); lean = [0, mix(lean[1], -0.45, weak)]; head = { turn: 0.5, tilt: mix(head.tilt, -0.1, weak) }; handR = mix3(handR, [0.3, 0.15, 0.1], weak); }
      break;
    }
    case "cherry": {
      // 99-100 the choice, then he paddles off alone (arms pull a stroke every 26 frames)
      face = faceChange(face, T_SERIOUS, win(F, SENT[99], SENT[103]));
      const row = ramp(F, EV.loose, EV.loose + 10); if (row > 0) { const s = Math.sin(F * 0.24); handR = mix3(handR, [0.45, 0.6 + 0.15 * s, 0.4 + 0.3 * s], row); handL = mix3(handL, [-0.45, 0.6 + 0.15 * s, 0.4 + 0.3 * s], row); grip.R = grip.L = "fist"; }
      break;
    }
  }
  // 107-110: Whittaker sees the smudge and points; he and De Angelis paddle for the island
  if (id === "whittaker") { const k = win(F, EVE.smudge - 6, EVE.island + 24); if (k > 0) { face = faceChange(face, T_SURPRISED, k); turn = mix(turn, towards([p[0], p[2]], [D(ISLE.x), D(ISLE.z)]), 0.7 * k); handR = mix3(handR, [0.3, 1.3, 0.6], k); grip.R = "point"; } }
  if (id === "whittaker" || id === "deangelis") { const row = win(F, EVE.paddle - 8, EVE.sand, 8); if (row > 0) { const s = Math.sin(F * 0.26 + (id === "whittaker" ? 0 : 1.5)); face = faceChange(face, T_SERIOUS, row);
    handR = mix3(handR, [0.45, 0.55 + 0.15 * s, 0.45 + 0.3 * s], row); handL = mix3(handL, [-0.45, 0.55 + 0.15 * s, 0.45 + 0.3 * s], row); grip.R = grip.L = "fist"; } }
  // 112-114: Cherry waves both arms at the patrol plane, then points the way the others drifted
  if (id === "cherry") { const wv = win(F, EVE.spots - 10, EVE.others - 4), pt = win(F, EVE.others - 4, EVE.lands - 140); if (wv > 0) { const s = Math.sin(F * 0.5); face = faceChange(face, { ...T_HAPPY, mouthOpen: 1.4 }, wv);
      handR = mix3(handR, [0.45 + 0.15 * s, 1.7, 0.1], wv); handL = mix3(handL, [-0.45 - 0.15 * s, 1.7, 0.1], wv); head = { ...head, tilt: mix(head.tilt, -0.4, wv) }; }
    if (pt > 0) { handR = mix3(handR, [0.35, 1.2, 0.7], pt); grip.R = "point"; face = faceChange(face, T_SERIOUS, pt); } }
  // 115: the last raft looks up as the floatplane comes in
  if (id === "eddie" || id === "adamson" || id === "bartek") { const up = win(F, EVE.lands - 70, EVE.lands + 12); if (up > 0) { face = faceChange(face, T_LOOK_UP, up); head = { ...head, tilt: mix(head.tilt, -0.35, up) }; } }
  // 60 it works: the men glare at Eddie; 64/88 heads bowed
  if (id !== "eddie" && id !== "reynolds") { const g = win(F, EV.works - 4, SENT[62]); if (g > 0) { face = faceChange(face, { ...T_ANGRY, flush: 0.5 }, g); turn = mix(turn, toward("eddie"), 0.5 * g); } }
  if (pray > 0 && id !== "kacz") { head = { turn: 0, tilt: mix(head.tilt, 0.4, pray) }; face = faceChange(face, { ...T_NEUTRAL, lid: 1 }, pray); handR = mix3(handR, [0.05, 0.62, 0.42], pray); handL = mix3(handL, [-0.05, 0.62, 0.42], pray); }

  // 116-118 the rescue: Adamson is lifted into the cockpit, Eddie and Bartek strapped onto the wings; they ride the plane
  let pp = p;
  const toPlane = (l: V3): V3D => { const r = rescueAt(F), c = Math.cos(r.yaw), s = Math.sin(r.yaw); return W([r.pos[0] + c * l[0] + s * l[2], r.pos[1] + l[1], r.pos[2] - s * l[0] + c * l[2]]); };
  const ride: Record<string, [number, V3]> = { adamson: [EVE.inside - 6, [0, 1.85, 5.9]], eddie: [EVE.strap, [2.7, 1.78, 6.5]], bartek: [EVE.strap + 14, [-2.7, 1.78, 6.5]] };
  if (ride[id] && F >= ride[id][0]) { const [t0, l] = ride[id], k = ease(ramp(F, t0, t0 + 30)), tgt = toPlane(l);
    pp = [mix(p[0], tgt[0], k), mix(p[1], tgt[1], k) + D(0.9) * Math.sin(Math.PI * k), mix(p[2], tgt[2], k)]; turn = mix(turn, rescueAt(F).yaw, k);
    if (id !== "adamson") { handR = mix3(handR, [0.3, 0.2, 0.35], k); handL = mix3(handL, [-0.3, 0.2, 0.35], k); grip.R = grip.L = "fist"; face = faceChange(face, id === "eddie" ? T_SERIOUS : T_SURPRISED, k); } }
  let pose = sit(pp, turn, F, face, handR, handL, seed, lean, hipsUp);
  // in the water: the scramble aboard (24) and the capsize of the pilot's raft (83-84)
  const capsized = rid === "cherry" ? win(F, EV.flip + 4, EV.righted + 4, 10) : 0, water = Math.max(1 - inK, capsized);
  if (water > 0) { const r = raftAt(raftById(rid), F), out = 0.75, sx = seat.p[0] + (seat.p[0] - r.pos[0]) * out, sz = seat.p[2] + (seat.p[2] - r.pos[2]) * out;
    const wp: V3D = [D(sx), D(seaH(sx, sz, t) - 0.95), D(sz)]; pose = blend(pose, swim(wp, towards([wp[0], wp[2]], [D(r.pos[0]), D(r.pos[2])]), F, faceChange(face, T_SURPRISED, 0.6), seed), water); }
  // Kaczmarczyk is lowered over the side and sinks (88)
  if (id === "kacz" && F >= EV.lower) { const k = ramp(F, EV.lower, EV.lower + 70), r = raftAt(raftById(rid), F), sx = seat.p[0] + (seat.p[0] - r.pos[0]) * 2.2, sz = seat.p[2] + (seat.p[2] - r.pos[2]) * 2.2;
    const wp: V3D = [D(sx), D(seaH(sx, sz, t) - 0.6 - 2.4 * k), D(sz)]; pose = blend(pose, { ...sit(wp, turn, F, face, handR, handL, seed, [0, -0.5]) }, Math.min(1, k * 2)); }
  return actor(id, { ...pose, head, gripR: grip.R, gripL: grip.L }, STYLE[id].style, pose.footR.p[1]);
}

// ===== SET B, the airfield (lines 12-19) =====
const FIELD_ON: [number, number] = [SENT[12] - 30, SENT[20] - 5];
const STEP_M = 0.66, STEP_FR = 10.6;
/** walk from a to b (metres) starting at f0; returns the pose and the frame he arrives */
const walkTo = (F: number, a: V3, b: V3, f0: number, face: Face) => { const steps = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / STEP_M)); return { pose: walker(F, W(a), W(b), f0, steps, face) as ToonPose, f1: f0 + steps * STEP_FR }; };
const BOARD_ORDER = ["eddie", "adamson", "cherry", "whittaker", "reynolds", "bartek", "kacz"];
function fieldMan(id: string, F: number, props: Prop[]): Actor | null {
  if (F < FIELD_ON[0] || F >= FIELD_ON[1]) return null;
  const spot = FIELD_SPOTS[id], st = STYLE[id] ?? OFFICER, seed = 5 + ORDER.indexOf(id) * 3;
  const faceAt = (p: V3, q: V3) => towards([p[0], p[2]], [q[0], q[2]]);
  // line 18: three of the crew come out of the broken bomber's nose hatch and walk toward the spare; gone once the camera leaves (19)
  const out = ["cherry", "bartek", "adamson"].indexOf(id);
  if (out >= 0 && F >= EVB.switch - 20 && F < EVB.jolt - 10) {
    const q = planeAAt(EVB.stopA), c = Math.cos(q.yaw), s = Math.sin(q.yaw), h: V3 = [q.pos[0] + s * 19.2, FIELD_H, q.pos[2] + c * 19.2];
    const from: V3 = [h[0] + 2.2 + out * 1.3, FIELD_H, h[2] + 1.5 + out * 1.1], to: V3 = [HATCH_B[0] + 2 + out, FIELD_H, HATCH_B[2] - 3];
    const w = walkTo(F, from, to, EVB.switch - 20 + out * 6, T_SERIOUS); return actor(id, { ...w.pose, gripR: "open", gripL: "open" }, st.style, D(FIELD_H));
  }
  if (id === "deangelis") {
    // 15-16 by the nose, the octant raised to the sun; on "octant" he climbs in (two steps into the hatch)
    const up = ramp(F, EVB.octantUp, EVB.octantUp + 14) * (1 - ramp(F, EVB.octant + 4, EVB.octant + 14));
    if (F < EVB.octant + 14) { const p = W(spot), turn = towards([p[0], p[2]], [p[0] + 3, p[2] - 4]);
      const pose = stance({ p, turn, f: F, face: faceChange(T_THINKING, { ...T_LOOK_UP, lid: 0.4 }, up), seed, handR: mix3([0.45, 0.35, 0.2], [0.12, 1.25, 0.32], up), handL: mix3([-0.45, 0.35, 0.2], [-0.05, 1.05, 0.38], up), head: { tilt: -0.3 * up } }) as ToonPose;
      props.push(inHand(pose.handR, "octant")); return actor(id, { ...pose, gripR: "fist" }, st.style, p[1]); }
    if (F < EVB.octant + 40) { const w = walkTo(F, spot, HATCH_A, EVB.octant + 14, T_NEUTRAL); return actor(id, { ...w.pose }, st.style, D(FIELD_H)); }
    // 19 by the spare bomber's nose: the knocked octant in both hands, he frowns at it, then climbs in
    if (F >= EVB.switch + 10) { const p2: V3 = [HATCH_B[0] + 0.4, FIELD_H, HATCH_B[2] - 3.2], k = ramp(F, wordOf(19, "true") + 14, wordOf(19, "true") + 34);
      if (k <= 0) { const pp = W(p2), pose = stance({ p: pp, turn: Math.PI + 0.25, f: F, face: { ...T_CONFUSED, flush: 0 }, seed, handR: [0.16, 0.75, 0.45], handL: [-0.16, 0.75, 0.45], head: { tilt: 0.3 } }) as ToonPose;
        props.push(inHand(pose.handR, "octant")); return actor(id, { ...pose, gripR: "fist", gripL: "fist" }, st.style, pp[1]); }
      const w = walkTo(F, p2, HATCH_B, wordOf(19, "true") + 14, T_SERIOUS); return actor(id, w.pose, st.style, D(FIELD_H)); }
    return null;
  }
  if (id === "officer") {
    // 13 he hands over the envelope, then walks off east (gone while the camera is on the octant, 15-16)
    if (F > SENT[15] + 30) return null;
    const p = W(spot), e = W(FIELD_SPOTS.eddie), give = ramp(F, EVB.msg - 16, EVB.msg) * (1 - ramp(F, EVB.msg + 24, EVB.msg + 36));
    if (F > EVB.climbs + 20) { const w = walkTo(F, spot, [spot[0] + 14, FIELD_H, spot[2] + 5], EVB.climbs + 20, T_NEUTRAL); return actor(id, w.pose, st.style, D(FIELD_H)); }
    const pose = stance({ p, turn: towards([p[0], p[2]], [e[0], e[2]]), f: F, face: T_SERIOUS, seed, handR: mix3([0.45, 0.32, 0.1], [0.3, 0.75, 0.62], give) }) as ToonPose;
    if (F < EVB.msg + 6) props.push(inHand(pose.handR, "envelope"));
    return actor(id, { ...pose, gripR: "fist" }, st.style, p[1]);
  }
  // Eddie and the crew: stand by the nose (13), then walk to the hatch one after another on "climbs" (14) and climb in
  if (!spot) return null;
  const i = BOARD_ORDER.indexOf(id), f0 = EVB.climbs + 6 + i * 14, w = walkTo(F, spot, HATCH_A, f0, T_NEUTRAL);
  if (F >= w.f1 + 4) return null;
  if (F >= f0) { if (id === "eddie") props.push(inHand(w.pose.handL, "envelope")); return actor(id, { ...w.pose, gripR: "open", gripL: id === "eddie" ? "fist" : "open" }, st.style, D(FIELD_H)); }
  const p = W(spot), o = W(FIELD_SPOTS.officer);
  if (id === "eddie") { const take = ramp(F, EVB.msg - 2, EVB.msg + 10);
    const pose = stance({ p, turn: faceAt(p, o), f: F, face: faceChange(T_SERIOUS, { ...T_SERIOUS, lid: 0.3 }, take), seed, handR: mix3([0.45, 0.32, 0.1], [0.28, 0.72, 0.55], take * (1 - ramp(F, EVB.msg + 20, EVB.msg + 34))), handL: [-0.45, 0.32, 0.1] }) as ToonPose;
    if (F >= EVB.msg + 6) props.push(inHand(F < EVB.msg + 30 ? pose.handR : pose.handL, "envelope"));
    return actor(id, { ...pose, gripR: "fist", gripL: "fist" }, st.style, p[1]); }
  const pose = stance({ p, turn: faceAt(p, W(FIELD_SPOTS.eddie)) + 0.3 * Math.sin(seed), f: F, face: st.face, seed }) as ToonPose;
  return actor(id, pose, st.style, p[1]);
}

// ===== SET D, the memories (lines 2-11) =====
/** a point in a moving vehicle's frame (local x right, y up, z forward along its heading) → world metres; pitch/roll included */
const inVehicle = (q: { pos: number[]; yaw: number; pitch?: number; roll?: number }, l: V3): V3 => { const o = new THREE.Object3D(); o.position.set(q.pos[0], q.pos[1], q.pos[2]); o.rotateY(q.yaw); o.rotateX(-(q.pitch ?? 0)); o.rotateZ(q.roll ?? 0); o.updateMatrixWorld(true);
  const v = new THREE.Vector3(...l).applyMatrix4(o.matrixWorld); return [v.x, v.y, v.z]; };
function youngEddie(F: number, props: Prop[]): Actor | null {
  const carOn = F >= SENT[2] - 10 && F < EVD.swapped - 25, planeOn = F >= EVD.swapped - 25 && F < SENT[8] + 20;
  if (!carOn && !planeOn) return null;
  const q = carOn ? carAt(0, F) : spadAt(F), seatL: V3 = carOn ? [0, 0.62, 1.3] : [0, 1.05, 3.05], fl = inVehicle(q, seatL), p = W(fl);
  const grin = carOn ? faceChange(T_SERIOUS, T_HAPPY, ramp(F, EVD.fast - 6, EVD.fast + 6)) : faceChange(faceChange({ ...T_SERIOUS, lid: 0.45 }, T_HAPPY, ramp(F, EVD.medal - 6, EVD.medal + 6)), { ...T_HAPPY, mouthOpen: 1.4 }, ramp(F, EVD.dying - 8, EVD.dying + 4));
  const wave = planeOn ? ramp(F, EVD.dying - 4, EVD.dying + 6) * (1 - ramp(F, EVD.dying + 30, EVD.dying + 40)) : 0;
  const hR: V3 = mix3([0.3, 0.55, 0.5], [0.4, 1.5 + 0.08 * Math.sin(F * 0.6), 0.25], wave);
  const pose = sit(p, q.yaw, F, grin, hR, [-0.3, 0.55, 0.5], 7, [0, 0.12], 0.3);
  if (planeOn && F >= EVD.medal - 4 && F < SENT[8]) props.push({ kind: "medal", a: (() => { const c = local(pose.hips, q.yaw, -0.18, 0.85, 0.38); return [c[0] * S, c[1] * S, c[2] * S] as V3; })() });
  return actor("eddie_young", { ...pose, gripR: wave > 0.5 ? "open" : "fist", gripL: "fist", head: { turn: 0, tilt: -0.05 } }, EDDIE_YOUNG.style, p[1]);
}
function bedEddie(F: number, props: Prop[]): Actor | null {
  if (F < SENT[9] - 20 || F >= SENT[12] + 12) return null;
  const p = W([BED[0] - 0.55, MEM_H + 0.72, BED[2]]), turn = Math.PI / 2, grab = EVD.threw - 14, rel = EVD.threw + 6;
  let face: Face = { ...T_SAD, lid: 0.6 }, lean: [number, number] = [-0.32, 0], hR: V3 = [0.3, 0.3, 0.45], hL: V3 = [-0.3, 0.3, 0.45], headT = 0.35 * Math.sin(F * 0.02);
  // "dying": he turns to the radio, eyes wide, then furious (red) as he grabs the jug and throws
  const hear = ramp(F, EVD.dying2 - 6, EVD.dying2 + 4), mad = ramp(F, EVD.dying2 + 8, grab);
  face = faceChange(face, T_SURPRISED, hear * (1 - mad)); face = faceChange(face, { ...T_ANGRY, flush: 0.9 }, mad * (1 - ramp(F, EVD.hit + 6, EVD.well - 6)));
  headT = mix(headT, -0.9, hear);
  const reach = ramp(F, grab - 10, grab), wind = ramp(F, grab + 2, EVD.threw), fling = ramp(F, EVD.threw, rel);
  const jugW = W(JUG0);
  if (reach > 0 && F < rel + 10) { const toward: V3 = [0.75, 0.45, -0.05]; hR = mix3(hR, toward, reach * (1 - wind)); hR = mix3(hR, [0.1, 1.5, -0.35], wind * (1 - fling)); hR = mix3(hR, [0.4, 1.25, 0.65], fling); }
  if (F >= grab && F < rel) props.push(inHand(local(local([p[0], p[1] + 0.44, p[2]], turn, 0, 0, -0.05), turn, ...hR), "cup"));
  void jugW;
  // "well": sits up, a big grin, both fists up
  const well = ramp(F, EVD.well - 4, EVD.well + 8); if (well > 0) { face = faceChange(face, { ...T_HAPPY, mouthOpen: 1.3 }, well); lean = [mix(lean[0], 0.05, well), 0]; hR = mix3(hR, [0.4, 1.35, 0.2], well); hL = mix3(hL, [-0.4, 1.35, 0.2], well); headT = mix(headT, -0.4, well); }
  const pose = sit(p, turn, F, face, hR, hL, 5, lean, 0.3);
  return actor("eddie_bed", { ...pose, gripR: F >= grab && F < rel ? "fist" : well > 0.5 ? "fist" : "open", gripL: well > 0.5 ? "fist" : "open", head: { turn: headT, tilt: 0.05 } }, EDDIE.style, p[1]);
}

// ===== SET E, Adelaide (93-96, 126) =====
function adelaide(F: number, props: Prop[]): Actor | null {
  const on1 = F >= SENT[93] - 30 && F < SENT[97] - 10, on2 = F >= EVE.wife - 50 && F < EVE.cranky - 10;
  if (!on1 && !on2) return null;
  const chair = W([HOME.x + 1.0, FIELD_H, HOME.z - 0.62]), standAt = W([HOME.x + 1.0, FIELD_H, HOME.z - 0.25]);
  const stand = on2 ? 1 : ramp(F, EVE.adelaide - 8, EVE.adelaide + 10), phone = on2 ? 1 : ramp(F, EVE.convinces - 10, EVE.convinces + 2);
  let face: Face = faceChange({ ...T_SAD, lid: 0.45 }, { ...T_SERIOUS, lid: 0.35, brows: T_SERIOUS.brows }, stand);
  const talk = on2 ? 1 : win(F, EVE.convinces, SENT[97] - 12, 4); if (talk > 0) face = { ...face, mouth: "dopen", mouthOpen: talk * (0.4 + 0.5 * Math.abs(Math.sin(F * 0.55))) };
  const look = on1 ? (win(F, EVE.weeks - 6, EVE.time - 6) * 0.8 - win(F, EVE.time - 6, EVE.adelaide - 10) * 0.5) : 0;
  const seated = sit(chair, Math.PI, F, face, [0.25, 0.55, 0.55], [-0.25, 0.55, 0.55], 71, [0, 0.12], 0.8);
  const hR: V3D = mix3([0.45, 0.32, 0.1], [0.3, 1.55, 0.02], phone), st = stance({ p: standAt, turn: 0.15, f: F, face, seed: 71, handR: hR, handL: on2 ? [-0.5, 0.32, 0.1] : [-0.45, 0.3 + 0.2 * ramp(F, EVE.up - 6, EVE.up), 0.15] }) as ToonPose;
  const pose = blend(seated, st, stand);
  if (phone > 0.5) props.push(inHand(pose.handR, "handset"));
  return actor("adelaide", { ...pose, head: { turn: look, tilt: 0.1 * (1 - stand) }, gripR: phone > 0.5 ? "fist" : "open", gripL: "fist" }, ADELAIDE.style, D(FIELD_H));
}
// ===== SET F, the island: villagers come down to the raft; the missionary waits by the hut (111) =====
function islander(i: number, F: number): Actor | null {
  if (F < EVE.sand || F >= EVE.missionary + 40) return null;
  const sandY = 0.35, hut: V3 = [ISLE.x - 8, sandY, ISLE.z + 5.4], style = [VILLAGER1, VILLAGER2, VILLAGER3, MISSIONARY][i];
  if (i === 3) { const p = W(hut), pose = stance({ p, turn: towards([p[0], p[2]], [D(BEACH[0]), D(BEACH[2])]), f: F, face: T_SERIOUS, seed: 87 }) as ToonPose; return actor("missionary", pose, style.style, p[1]); }
  const to: V3 = [BEACH[0] - 2.5 + i * 1.6, sandY, BEACH[2] + 1.5 - i * 1.2], f0 = EVE.villagers - 50 + i * 10, steps = Math.max(2, Math.round(Math.hypot(to[0] - hut[0], to[2] - hut[2]) / 0.66));
  const pose = walker(F, W(hut), W(to), f0, steps, style.face, undefined) as ToonPose;
  return actor("villager" + (i + 1), { ...pose, gripR: "open", gripL: "open" }, style.style, D(sandY));
}
// ===== SET H, the Navy hospital (119-129): thinner, in the same white room =====
function thinEddie(F: number, props: Prop[]): Actor | null {
  if (F < EVE.samoa - 25 || F >= EVE.plane - 30) return null;
  const p = W([BED[0] - 0.55, MEM_H + 0.72, BED[2]]), turn = Math.PI / 2;
  let face: Face = { ...T_SAD, lid: 0.55 }, hR: V3D = [0.3, 0.3, 0.45], hL: V3D = [-0.3, 0.3, 0.45], headT = 0, tilt = 0.05;
  face = faceChange(face, { ...T_HAPPY, mouthOpen: 0.9 }, win(F, EVE.alive - 6, EVE.saved - 6));
  face = faceChange(face, T_THINKING, win(F, EVE.saved - 6, EVE.seagull - 10));
  const gl = win(F, EVE.seagull - 10, EVE.wife - 20); if (gl > 0) { face = faceChange(face, { ...T_HAPPY, mouthOpen: 0.6 }, gl); headT = mix(headT, 1.2, gl); }
  const cr = win(F, EVE.cranky - 10, EVE.home); if (cr > 0) { const laugh = ramp(F, wordOf(127, "refused") - 6, wordOf(127, "refused") + 4);
    face = faceChange(face, { ...T_ANGRY, flush: 0.8 * (1 - laugh) }, cr * (1 - laugh)); face = faceChange(face, { ...T_HAPPY, mouthOpen: 1.5 }, cr * laugh); hR = mix3(hR, [0.35, 0.9 + 0.08 * Math.sin(F * 0.7), 0.5], cr * (1 - laugh)); }
  const msg = win(F, EVE.message - 10, EVE.plane - 30); if (msg > 0) { hR = mix3(hR, [0.15, 0.75, 0.55], msg); face = faceChange(face, T_THINKING, msg); tilt = mix(tilt, 0.3, msg); }
  const pose = sit(p, turn, F, face, hR, hL, 5, [-0.3, 0], 0.3);
  if (msg > 0.3) props.push(inHand(pose.handR, "envelope"));
  return actor("eddie_thin", { ...pose, gripR: msg > 0.3 || cr > 0.5 ? "fist" : "open", head: { turn: headT, tilt } }, EDDIE_THIN.style, p[1]);
}
// ===== MacArthur (130-133): Eddie walks up and hands him the envelope; then the book =====
function macScene(F: number, props: Prop[]): Actor[] {
  if (F < EVE.plane - 30) return [];
  const mac = W(MAC_SPOT), from: V3 = [MAC_SPOT[0] + 4.2, FIELD_H, MAC_SPOT[2] + 2.6], to: V3 = [MAC_SPOT[0] + 1.25, FIELD_H, MAC_SPOT[2] + 0.5];
  const steps = Math.round(Math.hypot(to[0] - from[0], to[2] - from[2]) / 0.66), f0 = EVE.plane - 30, f1 = f0 + steps * 10.6;
  const give = win(F, EVE.hand - 14, EVE.never - 4), took = F >= EVE.hand + 2;
  let eddie: ToonPose;
  if (F < f1) eddie = walker(F, W(from), W(to), f0, steps, T_SERIOUS) as ToonPose;
  else { const turnE = mix(towards([D(to[0]), D(to[2])], [mac[0], mac[2]]), 0.2, ramp(F, EVE.never - 6, EVE.never + 6));
    const face = faceChange(T_SERIOUS, { ...T_HAPPY, mouth: "smirk", mouthOpen: 0.4, lid: 0.35 }, ramp(F, EVE.never - 4, EVE.never + 6));
    const book = ramp(F, EVE.book - 10, EVE.book);
    eddie = stance({ p: W(to), turn: turnE, f: F, face, seed: 5, handR: mix3([0.45, 0.32, 0.1], [0.25, 0.8, 0.6], give), handL: mix3([-0.45, 0.32, 0.1], [-0.15, 0.85, 0.45], book) }) as ToonPose;
    if (book > 0.4) props.push(inHand(eddie.handL, "book")); }
  if (!took && F >= f0) props.push(inHand(eddie.handR, "envelope"));
  const macPose = stance({ p: mac, turn: towards([mac[0], mac[2]], [D(to[0]), D(to[2])]), f: F, face: T_SERIOUS, seed: 91, handR: took ? [0.2, 0.75, 0.5] : mix3([0.45, 0.32, 0.1], [0.3, 0.75, 0.6], win(F, EVE.hand - 8, EVE.hand + 4)) }) as ToonPose;
  if (took) props.push(inHand(macPose.handR, "envelope"));
  return [actor("eddie_mac", { ...eddie, gripR: "fist", gripL: "fist" }, EDDIE_THIN.style, D(FIELD_H)), actor("macarthur", { ...macPose, gripR: "fist" }, MACARTHUR.style, mac[1])];
}

export function castAt(F: number): { actors: Actor[]; props: Prop[] } {
  const A: Actor[] = [], props: Prop[] = [];
  for (const id of ORDER) { const a = man(id, F, props); if (a) A.push(a); }
  for (const id of [...ORDER, "officer"]) { const a = fieldMan(id, F, props); if (a) A.push(a); }
  for (const a of [youngEddie(F, props), bedEddie(F, props), adelaide(F, props), thinEddie(F, props), islander(0, F), islander(1, F), islander(2, F), islander(3, F)]) if (a) A.push(a);
  A.push(...macScene(F, props));
  return { actors: A, props };
}
