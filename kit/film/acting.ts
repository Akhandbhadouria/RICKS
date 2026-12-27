// KIT · ACTING TOOLS for a short on one connected world (the benchmark's way of acting):
//   - positions are written in metres local to a PLACE and turned into world D (the characters' group is scaled by dScale);
//   - stance(): a resting body (weight on one leg, breathing, blinks, crouch); walker(): planted-feet walk from a to b;
//   - camTurn(): the heading that faces the camera at that frame (cards always read);
//   - beats(): characters are not tied to shots — each BEAT (a stretch of narration) has its actors, and each GROUP of beats
//     is on stage during a window wide enough for the camera to arrive and leave (see liveBeats).
//   const A = actingKit({ places: PLACES, dScale: D_SCALE, camAt });  A.stance({ p: A.at("shed", 0, 0, 0.4), turn: A.camTurn(F, p), f: F, face })
import { local, type Pose3, type V3, type Face } from "../character/skeleton";
import { idle, ricWalk } from "../character/toon/ric/motion";
import { stepWalk, blinkAt, mix, ramp, STEP_F } from "../character/motion";
import { beanWalk, REST, type BeanStyle } from "../character/bean/style";
import { LIMB } from "../character/bean/moves";
import type { Style3 } from "../character/build";
import type { ToonStyle, ToonPose } from "../character/toon/build_toon";

/** a character on stage: its pose (world D), style, the floor height under it (D) and contact-shadow strength; float = rides the sea waves */
export type Actor = { id: string; pose: Pose3 | ToonPose; style: CharStyle; ground: number; shadow?: number; float?: boolean };
/** a bean style (the default characters since 2026-12-26, kit/character/bean), a toon style (kit/character/toon, earlier shorts) or a card style (kit/character/build, the Alcatraz cast) */
export type CharStyle = BeanStyle | ToonStyle | Style3;
/** a prop in a hand (world metres): a = where it is held, b = where it points (two-handed props) */
export type Prop = { kind: string; a: V3; b?: V3 };
export type St = { p: V3; turn: number; face: Face; handR?: V3; handL?: V3; handRAt?: V3; handLAt?: V3; lean?: [number, number]; head?: Pose3["head"]; w?: 1 | -1; f: number; seed?: number; crouch?: number };
type Cam = (F: number) => { pos: number[] };

export function actingKit(o: { places: Record<string, readonly number[]>; dScale: number; camAt: Cam; /** "bean" = the default characters; "ric" and "legacy" keep earlier shorts as they were */ motion?: "bean" | "ric" | "legacy" }) {
  const D = (m: number) => m / o.dScale;
  /** place-local metres → world D */
  const at = (p: string, x: number, y: number, z: number): V3 => [D(o.places[p][0] + x), D(o.places[p][1] + y), D(o.places[p][2] + z)];
  const dl = (turn: number, r: number, u: number, f: number): V3 => local([0, 0, 0], turn, r, u, f);
  /** heading (turn) that faces from a to b in the x/z plane */
  const towards = (a: [number, number], b: [number, number]) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  const camTurn = (F: number, p: V3) => { const c = o.camAt(F).pos; return towards([p[0], p[2]], [D(c[0]), D(c[2])]); };
  const shift = (p: Pose3, dy: number): Pose3 => ({ ...p, hips: [p.hips[0], p.hips[1] + dy, p.hips[2]], handR: [p.handR[0], p.handR[1] + dy, p.handR[2]], handL: [p.handL[0], p.handL[1] + dy, p.handL[2]],
    footR: { ...p.footR, p: [p.footR.p[0], p.footR.p[1] + dy, p.footR.p[2]] }, footL: { ...p.footL, p: [p.footL.p[0], p.footL.p[1] + dy, p.footL.p[2]] } });
  const blinks = (f: number, seed: number) => blinkAt(f, [((seed * 37) % 60) + 10, ((seed * 37) % 60) + 95, ((seed * 37) % 60) + 180, ((seed * 37) % 60) + 265].map((x) => x + 270 * Math.floor(f / 270)));

  /** a resting stance on the floor at world D point `p` (y = floor), weight on one leg; hands relative to the hips (right, up, front) or absolute */
  function stance(s: St): Pose3 {
    if (o.motion === "bean") {
      const life = idle(s.f, s.seed ?? 0), g = s.turn, hips = local(s.p, g, life.sway + 0.07 * (s.w ?? 0), LIMB.stand + life.breath - (s.crouch ?? 0), 0), foot = (side: number) => ({ p: local(s.p, g, side * 0.194, LIMB.ankle, 0), heading: g }), rest = (side: 1 | -1): V3 => [side * REST[0], REST[1] - 0.036 + life.hand(side), REST[2]];
      const hand = (side: 1 | -1, at?: V3, rel?: V3) => at ?? local(hips, g, ...(rel ?? rest(side))), ft = (side: 1 | -1) => ({ ...foot(side), toe: 0 });
      const lean = (s.lean ?? [0, 0]) as [number, number], c = Math.cos(g), n = Math.sin(g), feet = ([1, -1] as const).map((side) => { const q = foot(side).p, a = g - LIMB.splay * side; return { p: q, heading: g, pitch: 0, heel: [q[0], q[1] - LIMB.ankle, q[2]] as V3, toe: [q[0] + Math.sin(a) * LIMB.ball, q[1] - LIMB.ankle, q[2] + Math.cos(a) * LIMB.ball] as V3, plant: 0, on: "flat" as const, load: 1 }; });
      const head = { tilt: life.roll, ...s.head }, handR = hand(1, s.handRAt, s.handR), handL = hand(-1, s.handLAt, s.handL);
      return { hips, turn: g, lean, head, footR: ft(1), footL: ft(-1), handR, handL, face: { ...s.face, blink: Math.max(s.face.blink ?? 0, blinks(s.f, s.seed ?? 1)) },
        move: { hips, turn: g, lean: lean[0] * n + lean[1] * c, bank: -lean[0] * c + lean[1] * n, feet, hands: [handR, handL], head: { turn: 0, tilt: head.tilt, nod: 0 }, hair: 0, hem: 0, air: 0 } } as Pose3;
    }
    if (o.motion === "ric") {
      const life = idle(s.f, s.seed ?? 0);
      const g = s.turn;
      const hips = local(s.p, g, life.sway + 0.07 * (s.w ?? 0), 1.21 + life.breath - (s.crouch ?? 0), 0);
      const foot = (side: number) => ({ p: local(s.p, g, side * 0.194, 0.034, -side * 0.056), heading: g });
      return {
        hips, turn: g, lean: s.lean, head: { tilt: life.roll, ...s.head },
        footR: foot(1), footL: foot(-1),
        handR: s.handRAt ?? local(hips, g, ...(s.handR ?? [0.496, life.hand(1), 0.094] as V3)),
        handL: s.handLAt ?? local(hips, g, ...(s.handL ?? [-0.496, life.hand(-1), 0.094] as V3)),
        face: { ...s.face, blink: Math.max(s.face.blink ?? 0, blinks(s.f, s.seed ?? 1)) },
      };
    }
    const g = s.turn, w = s.w ?? 1, breathe = 0.012 * Math.sin(s.f * 0.11 + (s.seed ?? 0)), y0 = s.p[1];
    const c = local([s.p[0], y0 + 1.21 - (s.crouch ?? 0) + breathe, s.p[2]], g, 0.1 * w, 0, 0), floor: V3 = [s.p[0], y0 + 0.034, s.p[2]];
    const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.6 * w }, free = { p: local(floor, g, -0.38 * w, 0.0, 0.22), heading: g + 0.55 * w, toe: 0.3 };
    const kA = dl(g, 0.9 * w, 0, 0.45), kB = dl(g, -0.25 * w, 0, 1);
    return { hips: c, turn: g, lean: s.lean, head: { ...(s.head ?? {}), dy: (s.head?.dy ?? 0) + breathe }, footR: w > 0 ? support : free, footL: w > 0 ? free : support, kneePoleR: w > 0 ? kA : kB, kneePoleL: w > 0 ? kB : kA,
      handR: s.handRAt ?? local(c, g, ...(s.handR ?? [0.5, 0.32, 0.1])), handL: s.handLAt ?? local(c, g, ...(s.handL ?? [-0.5, 0.32, 0.1])),
      elbowPoleR: dl(g, 1, -0.2, -0.3), elbowPoleL: dl(g, -1, -0.2, -0.3), face: { ...s.face, blink: Math.max(s.face.blink ?? 0, blinks(s.f, s.seed ?? 1)) } };
  }
  /** walking from a to b (world D, same floor y) starting at f0; arms swing against the legs */
  function walker(f: number, a: V3, b: V3, f0: number, steps: number, face: Face, faceTurn?: number, swing = o.motion === "ric" ? 0.48 : 0.28, running = false, wave = 0): Pose3 {
    if (o.motion === "bean") return beanWalk(f, a, b, f0, steps, STEP_F, { ...face, blink: Math.max(face.blink ?? 0, blinks(f, 1)) }, faceTurn, running, wave);
    if (o.motion === "ric") return ricWalk(f, a, b, f0, steps, face, faceTurn, swing, running, wave);
    const hd = towards([a[0], a[2]], [b[0], b[2]]), L = (Math.hypot(b[0] - a[0], b[2] - a[2]) - 0.14) / (steps - 1);
    const w = stepWalk({ f0, origin: [a[0], a[2]], heading: hd, L, width: 0.17, steps, height: a[1] + 1.21, drop: 0.12 }, f);
    const ft = (p: { p: V3; heading: number; toe?: number }) => ({ ...p, p: [p.p[0], p.p[1] + a[1], p.p[2]] as V3 });
    const turn = faceTurn === undefined ? hd : mix(hd, faceTurn, ramp(f, f0 + steps * 10.6 - 4, f0 + steps * 10.6 + 10)), sw = swing * w.forwardR;
    return { hips: w.hips, turn, lean: [0.05 * w.env * Math.sin(hd), 0.05 * w.env * Math.cos(hd)], footR: ft(w.footR), footL: ft(w.footL),
      handR: local(w.hips, turn, 0.5, 0.3, 0.12 - sw), handL: local(w.hips, turn, -0.5, 0.3, 0.12 + sw),
      elbowPoleR: dl(turn, 1, -0.3, -0.4), elbowPoleL: dl(turn, -1, -0.3, -0.4), kneePoleR: dl(turn, 0.2, 0, 1), kneePoleL: dl(turn, -0.2, 0, 1), head: { tilt: 0, dy: 0 }, face };
  }

  const actor = (id: string, pose: Pose3 | ToonPose, style: CharStyle, ground: number, shadow?: number, float?: boolean): Actor => ({ id, pose, style, ground, shadow, float });
  /** world D → metres */
  const toM = (v: V3): V3 => [v[0] * o.dScale, v[1] * o.dScale, v[2] * o.dScale];
  return { D, at, dl, towards, camTurn, shift, blinks, stance, walker, actor, toM };
}

/** the beat clock: BEAT_S maps a beat id to [first sentence, sentence after the last]; each beat starts 3 frames before its first word.
 *  GROUPS: beats that share a stage, and the window [on0, on1] they are visible in (open it ~20-40 f before the camera arrives). */
export function beats(SENT: number[], BEAT_S: Record<string, [number, number]>, GROUPS: { beats: string[]; on: [number, number] }[]) {
  const beat = (id: string) => { const [a, b] = BEAT_S[id]; return { id, f0: Math.max(0, SENT[a] - 3), f1: SENT[b] - 3 }; };
  /** the beats live at frame F: per visible group, the beat whose time it is (the first before it starts, the last after it ends) */
  const liveBeats = (F: number) => GROUPS.filter((g) => F >= g.on[0] && F <= g.on[1]).map((g) => { const bs = g.beats.map(beat); return bs.find((b) => F < b.f1) ?? bs[bs.length - 1]; });
  return { beat, liveBeats };
}
export { ramp };
