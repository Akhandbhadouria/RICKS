// killer_reindeer · THE ACTING: who is where and their pose, as a PURE function of the frame (kit/film/acting.ts).
// Each BEAT (a stretch of narration) has its actors; each GROUP of beats is on stage in a window wide enough for the camera
// to arrive and leave (open it 20-40 f before the camera gets there).
import { actingKit, beats, type Actor, type Prop } from "../../kit/film/acting";
import { faceChange, ramp } from "../../kit/character/motion";
import { BAKER, T_SURPRISED as SHOCK, T_HAPPY as GRIN, T_LOOK_UP as LOOK_UP, T_SAD as SAD } from "./cast";
import { toonDrop } from "../../kit/character/toon/build_toon";
import { PLACES, D_SCALE, TOWER, BAKERY, SENT, FRAMES, wordOf, camAt, WALK } from "./layout";
export type { Actor, Prop };
const { D, at, camTurn, towards, stance, walker, actor } = actingKit({ motion: "ric", places: PLACES, dScale: D_SCALE, camAt });
const BS = BAKER.style;

const BEAT_S: Record<string, [number, number]> = { lot: [0, 2], walk: [2, 3], tower: [3, 5], top: [5, 6] };
const GROUPS = [{ beats: ["lot"], on: [0, SENT[2] + 10] as [number, number] }, { beats: ["walk", "tower"], on: [SENT[2] - 10, SENT[4] + 20] as [number, number] }, { beats: ["top"], on: [SENT[5] - 3, FRAMES] as [number, number] }];
export const { beat, liveBeats } = beats([...SENT, FRAMES + 3], BEAT_S, GROUPS);

export function castAt(F: number): { actors: Actor[]; props: Prop[] } {
  const A: Actor[] = [], props: Prop[] = [];
  for (const s of liveBeats(F)) switch (s.id) {
    case "lot": { const p = at("lot", 0, 0, 1.4), gone = wordOf(0, "gone");
      A.push(actor("tom", stance({ p, turn: camTurn(F, p) * 0.6, f: F, face: faceChange(faceChange(BAKER.face, SHOCK, ramp(F, gone - 6, gone + 2)), SAD, ramp(F, SENT[1] + 20, SENT[1] + 32)),
        handR: [0.3, 0.9 * ramp(F, gone, gone + 6), 0.25], handL: [-0.3, 0.9 * ramp(F, gone, gone + 6), 0.25] }), BS, D(PLACES.lot[1]))); break; }
    case "walk": case "tower": { const end = WALK.f1, w0 = WALK.from, w1 = WALK.to;
      if (F < end) { A.push(actor("tom", walker(F, [D(w0[0]), D(w0[1]), D(w0[2])], [D(w1[0]), D(w1[1]), D(w1[2])], WALK.f0, WALK.steps, BAKER.face), BS, D(w0[1]))); break; }
      const p: [number, number, number] = [D(w1[0]), D(w1[1]), D(w1[2])], tw = at("tower", 0, 0, 0);
      A.push(actor("tom", stance({ p, turn: towards([p[0], p[2]], [tw[0], tw[2]]), f: F, face: faceChange(LOOK_UP, SHOCK, ramp(F, wordOf(3, "roof") - 4, wordOf(3, "roof") + 3)), head: { tilt: -0.25, dy: 0 } }), BS, p[1])); break; }
    case "top": { const p = at("tower", 0.6, TOWER.h + 0.4, BAKERY.d / 2 + 0.7), warm = wordOf(5, "warm");
      const st = stance({ p, turn: camTurn(F, p), f: F, face: faceChange(SHOCK, GRIN, ramp(F, warm - 4, warm + 4)), handR: [0.35, 0.55, 0.3] });
      A.push(actor("tom", { ...st, gripR: "open" }, BS, p[1]));
      // the loaf sits in his right hand: the toon rig draws the hands toonDrop() lower than the pose says (v3: 0.05 D)
      props.push({ kind: "bread", a: [st.handR[0] * D_SCALE, (st.handR[1] - toonDrop() + 0.12) * D_SCALE, st.handR[2] * D_SCALE] }); break; }
  }
  return { actors: A, props };
}
