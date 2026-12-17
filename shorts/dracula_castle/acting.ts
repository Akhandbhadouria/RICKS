// dracula_castle · THE ACTING (pure functions of the frame). The hero (the traveller) and the Count (standing: at the gate, in
// the guest-room doorway, at the river bank). The Count's two impossible poses — head first down the wall, asleep in the box —
// are drawn by sets.ts (a toon turned over), so here he is only on his feet.
import { actingKit, beats, type Actor, type Prop } from "../../kit/film/acting";
import { faceChange, ramp } from "../../kit/character/motion";
import type { Face } from "../../kit/character/skeleton";
import { HERO, COUNT, T_SURPRISED, T_SERIOUS, T_HAPPY, T_LOOK_UP } from "./cast";
import { T_CONFUSED, T_ANGRY } from "../../kit/character/toon/faces";
import {
  D_SCALE, SENT, FRAMES, camAt, wordOf, AT_GATE, IN_ROOM, AT_WINDOW, IN_GALLERY, IN_CHAPEL, COUNT_DOOR, COUNT_ROOMDOOR, BANK, GALLERY, ROOM, WINDOW,
  DROP, SPLASH, heroFall, heroInRiver, heroOnRope, type V3,
} from "./layout";
export type { Actor, Prop };
const { D, camTurn, towards, stance, walker, actor } = actingKit({ places: { w: [0, 0, 0] }, dScale: D_SCALE, camAt });
const W = wordOf, fc = (a: Face, b: Face, k: number) => faceChange(a, b, Math.min(1, Math.max(0, k)));
const DP = (p: V3): V3 => [D(p[0]), D(p[1]), D(p[2])];
const look = (a: V3, b: V3) => towards([a[0], a[2]], [b[0], b[2]]);
const F_FEAR: Face = { eyes: "O", lid: 0, pupil: 0.45, mouth: "dopen", mouthOpen: 0.8, brows: { ang: 0.4, height: 0.05 } };
const F_COUNT_SMILE: Face = { eyes: "ref", lid: 0.45, pupil: 0.55, mouth: "teeth", mouthScale: 1.05, brows: { ang: -0.3, height: -0.01 } };

// beats: who is on stage when
const BEAT_S: Record<string, [number, number]> = { gate: [0, 2], room: [2, 3], win: [3, 5], room2: [5, 9], chapel: [9, 12], win2: [12, 15], rope: [15, 16], river: [16, 19] };
const GROUPS = Object.keys(BEAT_S).map((k) => ({ beats: [k], on: [Math.max(0, SENT[BEAT_S[k][0]] - 4), (BEAT_S[k][1] < SENT.length ? SENT[BEAT_S[k][1]] : FRAMES) + 4] as [number, number] }));
export const { beat, liveBeats } = beats([...SENT, FRAMES + 3], BEAT_S, GROUPS);

function hero(id: string, F: number): Actor {
  const HS = { ...HERO.style, sweat: id === "win2" || id === "chapel" };
  switch (id) {
    case "gate": { const p = DP(AT_GATE), seeCount = ramp(F, W(1, "vampire") - 10, W(1, "vampire"));
      const st = stance({ p, turn: camTurn(F, p) * (1 - seeCount) + Math.PI * seeCount * 0 + look(AT_GATE, COUNT_DOOR) * seeCount, f: F, face: fc(fc(T_LOOK_UP, T_CONFUSED, ramp(F, W(0, "wolves") - 4, W(0, "wolves") + 6)), T_SERIOUS, seeCount), head: { tilt: 0.25 * (1 - seeCount), dy: 0 } });
      return actor("you", st, HS, p[1]); }
    case "room": { // locks the door (night); morning: tries the gallery doors one by one
      if (F < W(2, "morning") - 6) { const p = DP([ROOM.x[0] + 0.7, ROOM.y, 10]); const st = stance({ p, turn: -Math.PI / 2, f: F, face: T_SERIOUS, handR: [0.3, 0.45, 0.45], handL: [-0.3, 0.3, 0.2] }); return actor("you", st, HS, p[1]); }
      const doors = GALLERY.doors, k = Math.max(0, Math.min(doors.length - 1, Math.floor((F - W(2, "morning")) / 14))), z = doors[doors.length - 1 - k];
      const p = DP([IN_GALLERY[0], IN_GALLERY[1], z + 0.4]), pull = Math.abs(Math.sin((F - W(2, "morning")) * 0.45));
      const st = stance({ p, turn: Math.PI / 2, f: F, face: fc(T_SERIOUS, T_CONFUSED, ramp(F, W(2, "locked") - 6, W(2, "locked") + 4)), handR: [0.3, 0.45, 0.4 - 0.12 * pull], lean: [-0.08 * pull, 0] });
      return actor("you", st, HS, p[1]); }
    case "win": { // leans out of the window, then freezes at what is on the wall
      const p = DP(AT_WINDOW), fr = ramp(F, W(3, "freeze") - 4, W(3, "freeze") + 3);
      const st = stance({ p, turn: 0, f: F, face: fc(T_SERIOUS, F_FEAR, fr), lean: [0, 0.25], head: { tilt: -0.5, dy: 0 }, handR: [0.35, 0.35, 0.45], handL: [-0.35, 0.35, 0.45], crouch: 0.05 });
      return actor("you", st, HS, p[1]); }
    case "room2": { // hangs garlic, holds out the cross; backs off from the doorway; tears the sheets at dawn
      if (F < SENT[8] - 4) { const p = DP([IN_ROOM[0] + 0.6, IN_ROOM[1], IN_ROOM[2] + 0.4]), cower = ramp(F, W(5, "stops") - 6, W(5, "stops") + 4);
        const st = stance({ p, turn: look(IN_ROOM, COUNT_ROOMDOOR), f: F, face: fc(T_SERIOUS, F_FEAR, cower), handR: [0.25, 0.7 * cower + 0.3, 0.55], lean: [0.1 * cower, 0] });
        return actor("you", { ...st, gripR: "fist" }, HS, p[1]); }
      const p = DP(IN_ROOM), tear = Math.sin(F * 0.6);
      const st = stance({ p, turn: camTurn(F, p) * 0.6, f: F, face: fc(T_ANGRY, T_SERIOUS, 0.5), crouch: 0.3, handR: [0.25 + 0.12 * tear, 0.25, 0.45], handL: [-0.25 - 0.12 * tear, 0.25, 0.45] });
      return actor("you", { ...st, gripR: "fist", gripL: "fist" }, HS, p[1]); }
    case "chapel": { // creeps in, reaches for the key; the eyes open: he jolts back
      const p = DP(IN_CHAPEL), reach = ramp(F, W(10, "reach") - 6, W(10, "reach") + 6), jolt = ramp(F, W(10, "open") - 2, W(10, "open") + 4);
      const st = stance({ p, turn: Math.PI, f: F, face: fc(fc(T_SERIOUS, T_SERIOUS, 0), F_FEAR, jolt), crouch: 0.25 * reach * (1 - jolt), lean: [0, 0.3 * reach * (1 - jolt) - 0.2 * jolt], handR: [0.2, 0.2 + 0.5 * jolt, 0.4 + 0.3 * reach * (1 - jolt)], handL: [-0.3, 0.25 + 0.5 * jolt, 0.2] });
      return actor("you", st, HS, p[1]); }
    case "win2": { const p = DP(AT_WINDOW), st = stance({ p, turn: 0, f: F, face: F_FEAR, lean: [0, 0.2], head: { tilt: -0.5, dy: 0 }, handR: [0.35, 0.4, 0.45], handL: [-0.35, 0.4, 0.45] }); return actor("you", st, HS, p[1]); }
    case "rope": { // climbs down the sheet rope hand over hand, then lets go
      if (F < DROP) { const r = heroOnRope(F), c = Math.sin(F * 0.5), p = DP([r[0], r[1] - 0.73, r[2]]);
        const st = stance({ p, turn: Math.PI, f: F, face: F_FEAR, handR: [0.12, 0.9 + 0.15 * c, 0.3], handL: [-0.12, 0.75 - 0.15 * c, 0.3] });
        return actor("you", { ...st, gripR: "fist", gripL: "fist" }, HS, p[1]); }
      const q = heroFall(F), p = DP([q[0], q[1] - 0.7, q[2]]);
      const st = stance({ p, turn: Math.PI * 0.9, f: F, face: F_FEAR, handR: [0.4, 1.0, 0.1], handL: [-0.4, 1.0, 0.1] }); return actor("you", st, HS, p[1]); }
    default: { // in the river, carried away; at sunrise, he smiles
      const q = heroInRiver(Math.max(F, SPLASH)), p = DP([q[0], -0.75, q[2]]), sun = ramp(F, W(18, "sunrise") - 4, W(18, "sunrise") + 12);
      const st = stance({ p, turn: Math.PI / 2 + 0.3 * Math.sin(F * 0.05), f: F, face: fc(F_FEAR, T_HAPPY, sun), handR: [0.45, 0.6, 0.2], handL: [-0.45, 0.6, 0.2] });
      return { ...actor("you", st, HS, p[1]), float: true }; }
  }
}
function count(F: number): Actor | null {
  const CS = COUNT.style;
  if (F >= SENT[1] - 6 && F < SENT[2] + 4) { const p = DP(COUNT_DOOR), beck = Math.sin(F * 0.2);
    const st = stance({ p, turn: look(COUNT_DOOR, AT_GATE), f: F, face: F_COUNT_SMILE, handR: [0.4, 0.55 + 0.15 * beck, 0.35] }); return actor("count", st, CS, p[1]); }
  if (F >= W(5, "stops") - 24 && F < SENT[8] + 4) { const p = DP(COUNT_ROOMDOOR);
    const st = stance({ p, turn: Math.PI / 2, f: F, face: fc(T_SERIOUS, F_COUNT_SMILE, ramp(F, W(6, "smiles") - 4, W(6, "smiles") + 6)), handR: [0.35, 0.3, 0.3], handL: [-0.35, 0.3, 0.3] }); return actor("count", st, CS, p[1]); }
  if (F >= W(16, "Count") - 20 && F < SENT[17] + 30) { const p = DP([BANK[0], BANK[1] + 0.35, BANK[2] - 0.4]), reach = ramp(F, W(16, "edge") - 8, W(16, "edge") + 4);
    const st = stance({ p, turn: 0, f: F, face: fc(F_COUNT_SMILE, T_ANGRY, reach), handR: [0.35, 0.4 + 0.4 * reach, 0.3 + 0.3 * reach], handL: [-0.35, 0.4 + 0.35 * reach, 0.3 + 0.3 * reach], lean: [0, 0.12 * reach] });
    return actor("count", { ...st, face: { ...st.face, flush: 0.6 * reach } }, CS, p[1]); }
  return null;
}
export function castAt(F: number): { actors: Actor[]; props: Prop[] } {
  const A: Actor[] = []; const live = liveBeats(F), s = live[live.length - 1];
  if (s) A.push(hero(s.id, F));
  const c = count(F); if (c) A.push(c);
  return { actors: A, props: [] };
}
void walker; void T_SURPRISED;
