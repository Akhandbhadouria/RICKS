// KIT · DIRECTING: the benchmark's camera vocabulary as functions that return camera keys (kit/camera_path.ts).
// Each key looks AT a subject point (world metres: a face, a hand on an object, the middle of a set) from a direction and
// distance, on a frame — the frame of the word that names that subject. The path between keys is the spline's job.
//
//   yaw: where the camera stands around the subject, in radians (0 = on the subject's +z side, looking toward −z;
//        π/2 = on its +x side). Keep consecutive keys on the same side unless you want an orbit.
//   import { shot } from "../../kit/film/direct";
//   CAM_KEYS = [ shot.closeUp(0, face, { yaw: 0.35 }), shot.wide(wordOf(0, "shed"), shedMid, { yaw: 0.4 }), ... ]
//
// THE RULES THE BENCHMARK FOLLOWS (shorts/alcatraz):
//  1. One key per thing the narration names, on that word's frame (wordOf). Reactions: a key 6-10 f after the action.
//  2. Hook: open on a close-up of the hero's face (closeUp), pull back to show where they are by the end of the sentence.
//  3. "This is a X." / a reveal: pull back (wide or crane) so the whole X is in frame on "X".
//  4. Action: medium or over-the-shoulder on the hands and the object; never behind a head in a small room (go high, in a corner).
//  5. Change of place: no cut — fly. Rise (crane) out of a small set, travel high, sink into the next one through its open side.
//     Declare flights faster than ~2 m/f as sweeps. A whip pan between beats may reach ~7 °/f.
//  6. A moving subject: follow keys every ~25 f computed from the SAME function that moves it (see swimAt in the benchmark).
//  7. The 9:16 frame is only ~29° wide at fov 50: aim at the subject, not near it. Fov 44-62; 0.5° handheld roll at most.
//  8. Ending: crane/aerial pull-back over the whole world; the last word lands on the widest view.
// LEARNED ON azure_outage (2026-12-15, approved):
//  9. A character working on an object (a robot, a bolt): stand them BESIDE it (≈0.45 m to one side), never in front, and aim
//     close-ups at a two-shot point between face and object from the other side, so the head never hides the subject.
// 10. Over-the-shoulder keys (shot.overShoulder) keep the hero in frame during machine shots; pick the `side` away from posts
//     and rails (a camera within 0.5 m of a post shows a wall, inside it a black frame).
// 11. A shot of the town/clock/insert with nobody in it is fine, but declare it in checks.ts `allowEmpty` with the reason.
import { pathAt, type CamKey } from "../camera_path";

type V3 = [number, number, number];
type Opt = { yaw?: number; dist?: number; h?: number; fov?: number; lookUp?: number };
const key = (f: number, at: V3, yaw: number, dist: number, h: number, fov: number, lookUp = 0): CamKey =>
  ({ f, pos: [at[0] + Math.sin(yaw) * dist, at[1] + h, at[2] + Math.cos(yaw) * dist], target: [at[0], at[1] + lookUp, at[2]], fov });

export const shot = {
  /** head and chest, the face high in frame (sized for the toon head, ~0.67 m at D_SCALE 0.6): the hook, a reaction, a punchline */
  closeUp: (f: number, at: V3, o: Opt = {}) => key(f, at, o.yaw ?? 0.3, o.dist ?? 2.5, o.h ?? 0, o.fov ?? 46, o.lookUp ?? -0.25),
  /** a character head to feet with some room: dialogue, a gesture */
  medium: (f: number, at: V3, o: Opt = {}) => key(f, at, o.yaw ?? 0.35, o.dist ?? 3.6, o.h ?? 0.4, o.fov ?? 52, o.lookUp),
  /** a whole set: "this is a ...", establishing a place */
  wide: (f: number, at: V3, o: Opt = {}) => key(f, at, o.yaw ?? 0.45, o.dist ?? 9, o.h ?? 3, o.fov ?? 56, o.lookUp),
  /** low, looking up at someone on a wall, a tower, a hero moment */
  lowAngle: (f: number, at: V3, o: Opt = {}) => key(f, at, o.yaw ?? 0.2, o.dist ?? 5, o.h ?? -2.5, o.fov ?? 54, o.lookUp),
  /** high over a set, looking down into it (small rooms, crowds, the way in or out of a place) */
  crane: (f: number, at: V3, o: Opt = {}) => key(f, at, o.yaw ?? 0.6, o.dist ?? 8, o.h ?? 10, o.fov ?? 58, o.lookUp),
  /** the world from the air: flights, the ending */
  aerial: (f: number, at: V3, o: Opt = {}) => key(f, at, o.yaw ?? 0.5, o.dist ?? 110, o.h ?? 45, o.fov ?? 50, o.lookUp),
  /** over a shoulder: camera behind and above `from` (a character), looking at `to` (what they act on) */
  overShoulder: (f: number, from: V3, to: V3, o: { side?: number; back?: number; h?: number; fov?: number } = {}): CamKey => {
    const dx = to[0] - from[0], dz = to[2] - from[2], l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, side = o.side ?? 0.7, back = o.back ?? 1.6;
    return { f, pos: [from[0] - ux * back + uz * side, from[1] + (o.h ?? 0.5), from[2] - uz * back - ux * side], target: to, fov: o.fov ?? 52 };
  },
  /** a key exactly as given (place-local helpers in a short usually wrap this) */
  at: (f: number, pos: V3, target: V3, fov = 54): CamKey => ({ f, pos, target, fov }),
};

/** keys that follow a moving subject every `step` frames from f0 to f1 (subject(f) = its world point), at a fixed offset */
export const follow = (f0: number, f1: number, subject: (f: number) => V3, offset: V3, fov = 52, step = 25): CamKey[] => {
  const out: CamKey[] = [];
  for (let f = f0; f <= f1; f += step) { const p = subject(f); out.push({ f, pos: [p[0] + offset[0], p[1] + offset[1], p[2] + offset[2]], target: p, fov }); }
  return out;
};
/** the keys sorted and with duplicates (same frame) removed: the last one given wins */
export const tidy = (keys: CamKey[]) => { const m = new Map<number, CamKey>(); keys.forEach((k) => m.set(Math.round(k.f), { ...k, f: Math.round(k.f) })); return [...m.values()].sort((a, b) => a.f - b.f); };

/** the benchmark camera: the spline through the keys plus a slow handheld drift (bigger when high, ~1 cm on the ground)
 *  and ±0.5° roll. This is what a short's camAt is. */
export const filmCamera = (keys: CamKey[], fps = 30) => (F: number) => {
  const c = pathAt(keys, F), t = F / fps, h = 0.012 + 0.08 * Math.min(1, Math.max(0, (c.pos[1] - 4) / 30));
  c.pos[0] += h * Math.sin(t * 1.3); c.pos[1] += h * 0.6 * Math.sin(t * 1.7 + 1);
  return { ...c, roll: 0.5 * Math.sin(t * 0.9) };
};
/** the narration clock from a short's timing.ts: the frame a word is said (first match in sentence s), with an error if missing */
export const clock = (WORDS: { t: string; s: number; f0: number }[]) => {
  const n = (x: string) => x.toLowerCase().replace(/[^a-z0-9']/g, "");
  return { wordOf: (s: number, text: string, nth = 0) => { const ws = WORDS.filter((x) => x.s === s && n(x.t) === n(text)); const w = ws[Math.min(nth, ws.length - 1)];
      if (!w) throw new Error(`word "${text}" not in sentence ${s}`); return w.f0; },
    wordF: (s: number, i = 0) => { const w = WORDS.filter((x) => x.s === s); return w[Math.min(i, w.length - 1)].f0; } };
};
