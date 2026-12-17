// kit/sound · THE BODY FOLLOWS ITS OWN VOICE. Each vocal cue carries its clip's loudness envelope (30 fps); while the
// cue plays, the actor who makes the sound moves with it, so the mouth and the shoulders hit on every "ha", the chest rises on the
// gasp and sinks with the sigh, and the head jabs on the grunt. Nothing is keyed by hand: the same numbers drive the sound and the move.
//   withVox(castAt, cues)  → a castAt whose actors breathe, laugh and grunt in time with their cues
import type { Face } from "../character/skeleton";
import type { Cue } from "./emotion_sfx";

type V3 = [number, number, number];
type Pose = { hips: V3; handR: V3; handL: V3; nod?: number; face?: Face; [k: string]: unknown };
type Actor = { id: string; pose: Pose; [k: string]: unknown };
const sm = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
const q = (x: number, s = 0.2) => Math.round(x / s) * s;

/** the envelope of cue c at frame F (0 outside it), lightly smoothed */
export const envAt = (c: Pick<Cue, "at" | "env" | "max">, F: number) => {
  const k = F - c.at, n = Math.min(c.env.length, Math.round(c.max * 30)); if (k < 0 || k >= n) return 0;
  const at = (i: number) => c.env[Math.max(0, Math.min(n - 1, i))] ?? 0, fade = Math.min(1, (n - k) / 4);
  return ((at(k - 1) + 2 * at(k) + at(k + 1)) / 4) * fade;
};
/** bursts only (the "ha" pulses): the envelope minus its slow average */
const burst = (c: Cue, F: number) => Math.max(0, envAt(c, F) - (envAt(c, F - 3) + envAt(c, F) + envAt(c, F + 3)) / 3);

/** body v2 (2026-12-16, opt-in: withVox(cast, cues, { body: 2 })): the whole body acts the sound, not just the head.
 *  laugh: the torso rocks back and sways side to side, the hands come to the belly and bounce on every "ha", the head tips back;
 *  angry: the head flushes red (Face.flush) with the grunt, the torso leans in, the shoulders hunch, the fists shake;
 *  shock: a jolt back with the hands flying up; sad: the shoulders fall and the hands hang. */
function body2(a: Actor, cs: Cue[], F: number): Actor {
  const p = a.pose; let back = 0, side = 0, hy = 0, hin = 0, flush = 0, shake = 0;
  for (const c of cs) {
    const e = envAt(c, F), b = burst(c, F), k = F - c.at;
    if (c.emo === "laugh" || c.emo === "happy") { back += 0.16 * e; side += 0.07 * e * Math.sin(k * 0.45); hy += 0.06 * b + 0.02 * e; hin += 0.5 * e; }
    else if (c.emo === "angry") { const hold = F >= c.at && F < c.at + c.max * 30 + 30 ? Math.max(e, 0.75 * (1 - sm((k - c.max * 30) / 30))) : 0; flush = Math.max(flush, hold); back -= 0.12 * hold; hy += 0.05 * hold; shake += 0.025 * b + 0.012 * hold; }
    else if (c.emo === "shock") { back += 0.1 * e; hy += 0.12 * e; }
    else if (c.emo === "sad") { const q2 = sm((k / (c.max * 30)) * 1.3); back -= 0.06 * q2; hy -= 0.05 * q2; }
  }
  if (!back && !side && !hy && !hin && !flush && !shake) return a;
  const g = (p.turn as number) ?? 0, fx = Math.sin(g), fz = Math.cos(g), rx = -Math.cos(g), rz = Math.sin(g);
  const [lx, lz] = (p.lean as [number, number] | undefined) ?? [0, 0];
  const lean: [number, number] = [lx - fx * back + rx * side, lz - fz * back + rz * side];
  const hips = p.hips, toward = (h: V3, s: number): V3 => {
    // hands drift to the belly (laugh) or bunch at the hips (angry), plus their own bounce and shake
    const bx = hips[0] + fx * 0.16 + rx * 0.06 * s, bz = hips[2] + fz * 0.16 + rz * 0.06 * s, by = hips[1] + 0.32;
    const t = Math.min(0.85, hin), j = shake * Math.sin(F * 2.1 + s);
    return [h[0] + (bx - h[0]) * t + rx * j, h[1] + (by - h[1]) * t + hy, h[2] + (bz - h[2]) * t + rz * j]; };
  const face = flush > 0.02 && p.face ? { ...p.face, flush: Math.max(p.face.flush ?? 0, Math.min(1, flush)) } : p.face;
  return { ...a, pose: { ...p, lean, handR: toward(p.handR, 1), handL: toward(p.handL, -1), face, nod: (p.nod ?? 0) + (flush > 0.3 ? 0.05 * Math.sin(F * 1.7) * shake * 20 : 0) } };
}

function drive(a: Actor, cs: Cue[], F: number): Actor {
  let dy = 0, nod = 0, face = a.pose.face ? { ...a.pose.face } : undefined;
  for (const c of cs) {
    const e = envAt(c, F); if (e <= 0.02 && !(c.emo === "sad" && F >= c.at && F < c.at + c.max * 30 + 12)) continue;
    const b = burst(c, F);
    if (c.emo === "laugh" || c.emo === "happy") {
      dy += 0.03 * e + 0.05 * b; nod += 0.16 * e;
      if (face && (face.mouth === "laugh" || face.mouth === "dsmile" || face.mouth === "smile")) {
        face.mouthOpen = q(0.5 + 1.1 * e); face.mouthScale = q((face.mouthScale ?? 1) * (1 + 0.18 * e), 0.05);
        if (face.mouth === "laugh" && e < 0.3) face.mouth = "dsmile"; else if (face.mouth === "dsmile" && e > 0.55 && c.emo === "laugh") face.mouth = "laugh"; }
    } else if (c.emo === "shock") {
      dy += 0.05 * e; nod += 0.12 * e;
      if (face && e > 0.25) { face.mouth = "dopen"; face.mouthOpen = q(0.5 + 0.6 * e); }
    } else if (c.emo === "sad") {
      const p = (F - c.at) / (c.max * 30); dy -= 0.055 * sm(p * 1.3) * (1 - sm((p - 1.2) * 2)); nod -= 0.16 * sm(p * 1.3);
      if (face && e > 0.35) { face.mouth = "dopen"; face.mouthOpen = q(0.3 + 0.3 * e); }
    } else if (c.emo === "angry") {
      dy -= 0.03 * e; nod -= 0.12 * e + 0.08 * b;
      if (face && e > 0.4) face.mouth = "teeth";
    }
  }
  if (!dy && !nod && face === a.pose.face) return a;
  const p = a.pose, up = (v: V3): V3 => [v[0], v[1] + dy, v[2]];
  return { ...a, pose: { ...p, hips: up(p.hips), handR: up(p.handR), handL: up(p.handL), nod: (p.nod ?? 0) + nod, face } };
}

/** wraps a film's castAt; any cast type (toon actors are driven; an actor without hips/hands, e.g. a card, is left alone) */
export function withVox<T extends { actors: readonly unknown[] }>(cast: (F: number) => T, cues: Cue[], opts: { body?: 1 | 2 } = {}) {
  const by = new Map<string, Cue[]>(); for (const c of cues) { const l = by.get(c.actor) ?? []; l.push(c); by.set(c.actor, l); }
  return (F: number): T => { const r = cast(F); if (!cues.length) return r; return { ...r, actors: (r.actors as Actor[]).map((a) => { if (!Array.isArray(a.pose?.hips) || !Array.isArray(a.pose?.handR)) return a; const cs = (by.get(a.id) ?? []).filter((c) => F >= c.at - 2 && F < c.at + c.max * 30 + 40); return cs.length ? (opts.body === 2 ? drive(body2(a, cs, F), cs, F) : drive(a, cs, F)) : a; }) }; };
}
