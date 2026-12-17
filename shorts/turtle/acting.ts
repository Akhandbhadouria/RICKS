// turtle · THE ACTING: who is where and their pose, as a PURE function of the frame (kit/film/acting.ts).
// The pilot stands inside the Turtle (on its floor, model y 1.15) and rides with it: every point is model-local → world (tw).
import { actingKit, beats, type Actor, type Prop } from "../../kit/film/acting";
import { faceChange, ramp } from "../../kit/character/motion";
import type { V3 } from "../../kit/character/skeleton";
import { PILOT, FRIEND, SAILOR1, SAILOR2, OFFICER, T_SURPRISED, T_HAPPY, T_SERIOUS, T_EXCITED, T_LAUGHING, T_CONFUSED, T_SAD, T_LOOK_UP } from "./cast";
import { PLACES, D_SCALE, SENT, FRAMES, wordOf, camAt, tw, screwAngle, cranking, PIER, DECK_Y, SHIP_SIDE_Z, LAUGH, turtleAt } from "./layout";
export type { Actor, Prop };
const { D, towards, camTurn, stance, actor } = actingKit({ places: PLACES, dScale: D_SCALE, camAt });
const W = (p: V3): V3 => [D(p[0]), D(p[1]), D(p[2])];
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

const BEAT_S: Record<string, [number, number]> = { pilot: [0, 18], pier: [0, 4], deck: [10, 12] };
const GROUPS = [{ beats: ["pilot"], on: [0, FRAMES] as [number, number] }, { beats: ["pier"], on: [0, SENT[3] + 30] as [number, number] },
  { beats: ["deck"], on: [SENT[9] + 60, SENT[12] - 10] as [number, number] }];
export const { beat, liveBeats } = beats([...SENT, FRAMES + 3], BEAT_S, GROUPS);

/** the pilot's face through the story */
const pilotFace = (F: number) => {
  let f = faceChange(T_SERIOUS, T_HAPPY, ramp(F, wordOf(0, "submarine") - 6, wordOf(0, "submarine") + 4));
  f = faceChange(f, T_SURPRISED, ramp(F, wordOf(2, "floats") - 4, wordOf(2, "floats") + 4) * (1 - ramp(F, SENT[3], SENT[3] + 10)));
  f = faceChange(f, T_SURPRISED, ramp(F, wordOf(3, "sink") - 4, wordOf(3, "sink") + 4) * (1 - ramp(F, SENT[4], SENT[4] + 10)));
  f = faceChange(f, T_HAPPY, ramp(F, wordOf(4, "rise") - 4, wordOf(4, "rise") + 4) * (1 - ramp(F, SENT[5], SENT[5] + 8)));
  f = faceChange(f, T_CONFUSED, ramp(F, SENT[5], SENT[5] + 8) * (1 - ramp(F, SENT[6], SENT[6] + 8)));
  f = faceChange(f, T_EXCITED, ramp(F, wordOf(6, "corkscrew") - 6, wordOf(6, "corkscrew") + 4) * (1 - ramp(F, SENT[7], SENT[7] + 6)));
  f = faceChange(f, T_SAD, ramp(F, wordOf(7, "dark") - 4, wordOf(7, "dark") + 4) * (1 - ramp(F, wordOf(8, "foxfire") - 4, wordOf(8, "foxfire") + 4)));
  f = faceChange(f, T_EXCITED, ramp(F, wordOf(8, "foxfire") - 4, wordOf(8, "foxfire") + 4) * (1 - ramp(F, SENT[9], SENT[9] + 10)));
  f = faceChange(f, T_SURPRISED, ramp(F, wordOf(9, "thirty") - 4, wordOf(9, "thirty") + 4) * (1 - ramp(F, wordOf(9, "cruise"), wordOf(9, "cruise") + 10)));
  f = faceChange(f, T_EXCITED, ramp(F, wordOf(12, "gone") - 4, wordOf(12, "gone") + 4) * (1 - ramp(F, SENT[13], SENT[13] + 10)));
  f = faceChange(f, T_CONFUSED, ramp(F, wordOf(13, "fish") - 4, wordOf(13, "fish") + 4) * (1 - ramp(F, SENT[14], SENT[14] + 6)));
  f = faceChange(f, T_HAPPY, ramp(F, SENT[14] - 2, SENT[14] + 6) * (1 - ramp(F, SENT[15] + 10, SENT[15] + 20)));
  f = faceChange(f, T_SURPRISED, ramp(F, wordOf(16, "metal") - 4, wordOf(16, "metal") + 3) * (1 - ramp(F, wordOf(17, "go"), wordOf(17, "go") + 8)));
  f = faceChange(f, T_EXCITED, ramp(F, wordOf(17, "go"), wordOf(17, "go") + 8));
  return f;
};

export function castAt(F: number): { actors: Actor[]; props: Prop[] } {
  const A: Actor[] = [], props: Prop[] = [];
  for (const s of liveBeats(F)) switch (s.id) {
    case "pilot": {
      const floor = tw(F, -0.05, 0.45, 0.02), p = W(floor), t = turtleAt(F);
      // he faces the bow (+z); in the cutaway beats he turns his face toward the camera
      const look = camTurn(F, p), turn = mix(0, look, 0.55 * ramp(F, 0, 1) * (F < SENT[1] || (F > SENT[14] - 10 && F < SENT[15]) || (F > wordOf(16, "sergeant") - 10 && F < wordOf(16, "cranked")) ? 1 : 0.35));
      const a = screwAngle(F), crank = cranking(F);
      const hc = (dy: number, dz: number): V3 => W(tw(F, 0.5, 1.25 + dy, -0.12 + dz));
      let handRAt: V3 | undefined, handLAt: V3 | undefined, handR: V3 | undefined = [0.35, 0.35, 0.3], handL: V3 | undefined = [-0.35, 0.35, 0.3];
      if (crank) { handRAt = hc(0.1 * Math.sin(a), -0.1 * Math.cos(a)); handLAt = hc(0.1 * Math.sin(a) + 0.03, -0.1 * Math.cos(a) - 0.06); }
      const valve = wordOf(3, "valve"), pump = wordOf(4, "pump"), drill = wordOf(12, "drill"), go = wordOf(17, "go");
      if (F > valve - 8 && F < wordOf(3, "sink") + 10) { handRAt = W(tw(F, 0.2, 0.95 + 0.03 * Math.sin(F * 0.5), -0.38)); handR = undefined; }
      if (F > drill - 8 && F < wordOf(12, "keg")) { handRAt = W(tw(F, 0.14, 1.95, 0.0)); handLAt = undefined; }
      if (F > wordOf(12, "hang") - 6 && F < wordOf(12, "clock")) { handRAt = W(tw(F, -0.25, 1.55, 0.15)); }
      if (F > go - 10 && F < go + 6) { handRAt = W(tw(F, -0.3, 1.5, 0.2)); }
      const cheer = ramp(F, SENT[14] - 4, SENT[14] + 4) * (1 - ramp(F, SENT[15] - 8, SENT[15] + 2));
      if (cheer > 0.01) { handRAt = undefined; handLAt = undefined; handR = [0.3, 1.0 * cheer + 0.3, 0.2]; handL = [-0.3, 1.0 * cheer + 0.3, 0.2]; }
      const st = stance({ p, turn, f: F, face: pilotFace(F), seed: 5, handRAt, handLAt, handR, handL, head: { tilt: F > wordOf(8, "compass") - 6 && F < SENT[9] ? 0.2 : 0, dy: 0 } });
      // the foot pump (s4): the free foot stamps the pedal
      if (F > pump - 6 && F < wordOf(4, "rise") + 6) { const k = Math.max(0, Math.sin((F - pump) * 0.45)); st.footL = { ...st.footL, p: [st.footL.p[0], st.footL.p[1] + D(0.16 * k), st.footL.p[2]] }; }
      A.push(actor("pilot", { ...st, gripR: crank ? "fist" : "open", gripL: crank ? "fist" : "open" }, PILOT.style, p[1], 0));
      void t; break; }
    case "pier": {
      const p = W([-0.6, PIER.y, 12.8]), navy = wordOf(1, "navy"), shrug = ramp(F, navy - 6, navy + 4) * (1 - ramp(F, SENT[2] + 10, SENT[2] + 20));
      const st = stance({ p, turn: mix(towards([p[0], p[2]], [D(-3.5), D(12)]), camTurn(F, p), 0.5 * shrug + 0.2), f: F, face: faceChange(T_SERIOUS, T_SAD, shrug), seed: 17,
        handR: [0.55 + 0.1 * shrug, 0.3 + 0.55 * shrug, 0.2], handL: [-0.55 - 0.1 * shrug, 0.3 + 0.55 * shrug, 0.2] });
      A.push(actor("friend", { ...st, gripR: "open", gripL: "open" }, FRIEND.style, p[1])); break; }
    case "deck": {
      const laugh = ramp(F, LAUGH[0], LAUGH[0] + 6), shake = 0.03 * Math.sin(F * 0.9) * laugh;
      const crew: [string, typeof SAILOR1, number, number][] = [["sailor1", SAILOR1, 22.5, 23], ["officer", OFFICER, 24.6, 37], ["sailor2", SAILOR2, 26.8, 29]];
      for (const [id, who, x, seed] of crew) {
        const p = W([x, DECK_Y, SHIP_SIDE_Z + 1.0]), tr = turtleAt(F), toT = towards([p[0], p[2]], [D(tr[0]), D(tr[2])]);
        const point = id === "officer" ? laugh : 0;
        const st = stance({ p, turn: mix(toT, camTurn(F, p), 0.35), f: F, face: faceChange(T_SERIOUS, T_LAUGHING, laugh), seed, lean: [0, 0.08 * laugh],
          handR: [0.35, 0.3 + 0.75 * point + shake, 0.25 + 0.35 * point], handL: [-0.4, 0.15 + shake, 0.15 + 0.2 * laugh] });
        A.push(actor(id, { ...st, gripR: point ? "point" : "open", gripL: "open" }, who.style, p[1])); }
      break; }
  }
  return { actors: A, props };
}
void T_LOOK_UP;
