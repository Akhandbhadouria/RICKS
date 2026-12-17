// kit/sound · EMOTION SOUNDS FROM THE FACES. The cast already says, frame by frame, what every face shows; this
// reads it and writes the vocal cues, so a sound can never drift off its expression (the same rule as the kit's SFX: the sound is
// computed from the animation's own frames).
//   emotionOf(face)                       → "laugh" | "shock" | "angry" | "sad" | "happy" | null (the v5/v6 face vocabulary)
//   detect(castAt, f0, f1)                → per actor, the spans of each emotion (≥ 5 frames, short dips bridged)
//   cues(spans, o)                        → vocal cues: clip, start frame, length, level, pan (+ why, for the report)
// Timing rules (what "in sync" means here):
//   shock  the gasp's PEAK lands 1 frame after the face pops (eyes first, the breath with them)
//   laugh  the laugh starts on the face's first laughing frame and is cut (faded) when the face stops laughing
//   happy  a giggle 2 frames after the smile opens, never longer than the smile
//   sad    the sigh starts 4 frames after the face falls (the face goes first, the breath follows), the body sinks with it
//   angry  the grunt's onset on the frame the brows drop
// Levels (LU against the voice, the kit mixer's convention): laugh -14, shock -13, angry -15, sad -16, happy -17; +3 dB for a
// close-up (face ≥ 20 % of the frame), -5 dB for a small face (≤ 3 %), -3 dB more under a spoken word so the narration stays on
// top; nothing for a face that is off screen. Pan follows the face across the frame. At most 2 vocals at once; one per actor per 1 s.
import type { Face } from "../character/skeleton";
import type { CamKey } from "../camera_path";
import LIB from "./vox_lib.json";

export type Emo = "laugh" | "shock" | "angry" | "sad" | "happy";
export type Clip = { emotion: string; voice: string; n: number; file: string; dur: number; onset: number; peak: number; env: number[] };
export const VOX = LIB as Clip[];
type Pose = { hips: number[]; face?: Face };
type Actor = { id: string; pose: Pose };
type Cast = (F: number) => { actors: Actor[] };
type Cam = (F: number) => CamKey & { roll?: number };

const ang = (f: Face) => ((f as { brows?: { ang?: number } }).brows?.ang ?? 0);
export function emotionOf(f: Face | undefined): Emo | null {
  if (!f) return null; const m = f.mouth, a = ang(f), lid = f.lid ?? 0.3, open = f.mouthOpen ?? 0;
  if (m === "laugh" || (f.eyes === "arc" && (m === "dsmile" || m === "smile"))) return "laugh";
  if (f.eyes === "O" || (m === "dopen" && a >= 0.12 && lid < 0.12 && (f.look?.[1] ?? 0) > -0.6)) return "shock";
  if (a <= -0.3 && (m === "dfrown" || m === "teeth" || m === "line" || m === "wavy" || m === "dopen")) return "angry";
  if (m === "wavy" && lid >= 0.45) return "angry";   // disgust: a frustrated "ugh" 
  if (a >= 0.25 && (m === "dfrown" || m === "wavy")) return "sad";
  if ((m === "dsmile" || m === "smile") && open >= 0.9 && a >= 0.1) return "happy";
  return null;
}

export type Span = { actor: string; emo: Emo; f0: number; f1: number };
export function detect(castAt: Cast, f0: number, f1: number, minLen = 5, bridge = 4): Span[] {
  const runs = new Map<string, { emo: Emo | null; s: number }>(), out: Span[] = [];
  const close = (id: string, emo: Emo | null, s: number, e: number) => { if (emo && e - s >= minLen) out.push({ actor: id, emo, f0: s, f1: e }); };
  for (let F = f0; F <= f1; F++) {
    const seen = new Set<string>();
    for (const a of castAt(F).actors) { seen.add(a.id); const e = emotionOf(a.pose.face), r = runs.get(a.id);
      if (!r) { runs.set(a.id, { emo: e, s: F }); continue; }
      if (e !== r.emo) { close(a.id, r.emo, r.s, F); runs.set(a.id, { emo: e, s: F }); } }
    for (const [id, r] of runs) if (!seen.has(id)) { close(id, r.emo, r.s, F); runs.delete(id); }
  }
  for (const [id, r] of runs) close(id, r.emo, r.s, f1);
  // bridge short gaps (a blink-long dip in a long laugh is still one laugh)
  out.sort((a, b) => a.actor.localeCompare(b.actor) || a.f0 - b.f0);
  const merged: Span[] = [];
  for (const s of out) { const p = merged[merged.length - 1]; if (p && p.actor === s.actor && p.emo === s.emo && s.f0 - p.f1 <= bridge) p.f1 = s.f1; else merged.push({ ...s }); }
  return merged;
}

/** where a point (world metres) lands on the 9:16 frame: x, y in -1..1 (y up), and whether it is in front of the camera */
export function project(cam: CamKey, p: [number, number, number], aspect = 9 / 16) {
  const f = [cam.target[0] - cam.pos[0], cam.target[1] - cam.pos[1], cam.target[2] - cam.pos[2]], fl = Math.hypot(f[0], f[1], f[2]); f[0] /= fl; f[1] /= fl; f[2] /= fl;
  const r = [f[2], 0, -f[0]], rl = Math.hypot(r[0], r[2]) || 1; r[0] /= rl; r[2] /= rl;   // right = forward × up
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const d = [p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]], z = d[0] * f[0] + d[1] * f[1] + d[2] * f[2];
  const t = Math.tan((cam.fov * Math.PI) / 360), x = (d[0] * r[0] + d[2] * r[2]) / (z * t * aspect), y = (d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) / (z * t);
  return { x: -x, y, z, size: (1 / (z * t)) };   // size × head metres ≈ head height as a fraction of half the frame
}

export type Cue = { f: number; file: string; db: number; pan: number; max: number; actor: string; emo: Emo; clip: string; at: number; env: number[]; why: string };
export type CueOpts = { castAt: Cast; camAt: Cam; dScale: number; voiceOf: (actor: string) => "A" | "F" | null; speaking?: (F: number) => boolean;
  /** only these emotions (default: all five) */ emos?: Emo[]; /** extra dB for everything (a quiet short) */ trim?: number; headD?: number };

const BASE: Record<Emo, number> = { laugh: -14, shock: -13, angry: -15, sad: -16, happy: -17 };
const KIND: Record<Emo, string> = { laugh: "laugh", shock: "gasp", angry: "grunt", sad: "sigh", happy: "giggle" };

const RANK: Record<Emo, number> = { laugh: 5, shock: 4, angry: 3, sad: 2, happy: 1 };
export const DROPPED: string[] = [];
export function cues(spans0: Span[], o: CueOpts): Cue[] {
  const out: Cue[] = [], used = new Map<string, number>(), last = new Map<string, number>(), headD = o.headD ?? 1.55;
  DROPPED.length = 0; const drop = (s: Span, why: string) => DROPPED.push(`${s.actor} ${s.emo} ${s.f0}-${s.f1}: ${why}`);
  // a weaker emotion right before a stronger one of the same actor is part of it (the smile that becomes the laugh)
  let spans = spans0.filter((s) => { const nx = spans0.find((t) => t.actor === s.actor && t.f0 >= s.f1 - 1 && t.f0 - s.f1 <= 10 && RANK[t.emo] > RANK[s.emo] && ((s.emo === "happy" && t.emo === "laugh") || s.f1 - s.f0 < 12));
    if (nx) drop(s, `leads into ${nx.emo}`); return !nx; });
  // a crowd reacting together (3+ actors, same emotion, onsets within 3 f): one voice, the biggest face (chosen below by order)
  const chorus = new Set<Span>(); for (const s of spans) { const g = spans.filter((t) => t.emo === s.emo && Math.abs(t.f0 - s.f0) <= 3); if (g.length >= 3) g.forEach((t) => chorus.add(t)); }
  const sizeAt = (s: Span) => { const F = s.f0 + 2, a = o.castAt(F).actors.find((x) => x.id === s.actor); if (!a) return 0; const h = a.pose.hips, pr = project(o.camAt(F), [h[0] * o.dScale, (h[1] + headD) * o.dScale, h[2] * o.dScale]);
    return pr.z > 0 && Math.abs(pr.x) < 1 && Math.abs(pr.y) < 1 ? pr.size / pr.z : 0; };
  // group id per chorus (members tried biggest face first; the first that can sound speaks for all)
  const group = new Map<Span, number>(), size = new Map<Span, number>(); let gid = 0;
  for (const s of chorus) if (!group.has(s)) { gid++; for (const t of chorus) if (t.emo === s.emo && Math.abs(t.f0 - s.f0) <= 3) group.set(t, gid); }
  for (const s of chorus) size.set(s, sizeAt(s));
  const spoke = new Set<number>(), lastCue = new Map<string, Cue>(), lastEnd = new Map<string, number>();
  const pick = (voice: string, emo: Emo, want: number, actor: string) => {
    const kind = KIND[emo], list = VOX.filter((c) => c.voice === voice && c.emotion === kind); if (!list.length) return null;
    // the take whose length fits best (laughs and giggles), rotating through takes so the same clip does not repeat back to back
    const k = used.get(actor + kind) ?? 0; used.set(actor + kind, k + 1);
    if (emo === "laugh" || emo === "happy") { const fit = [...list].sort((a, b) => Math.abs(a.dur - want) - Math.abs(b.dur - want)); return fit[k % Math.min(2, fit.length)]; }
    return list[k % list.length];
  };
  const order = [...spans].sort((a, b) => (group.get(a) ?? 0) && group.get(a) === group.get(b) ? (size.get(b) ?? 0) - (size.get(a) ?? 0) : a.f0 - b.f0 || RANK[b.emo] - RANK[a.emo]);
  for (const s of order) {
    if (o.emos && !o.emos.includes(s.emo)) continue;
    const g = group.get(s); if (g && spoke.has(g)) { drop(s, "crowd: one voice for the group"); continue; }
    const voice = o.voiceOf(s.actor); if (!voice) { drop(s, "no voice"); continue; }
    if ((last.get(s.actor) ?? -999) > s.f0 - 2) { const pc = lastCue.get(s.actor), pEnd = lastEnd.get(s.actor) ?? 1e9;
      // a stronger emotion cuts the weaker sound still playing (the startle stops the grunt), and so does any new face once the
      // previous one has ended (a laugh's tail never runs over the next expression); otherwise wait
      if (pc && (RANK[s.emo] > RANK[pc.emo] || pEnd <= s.f0)) { pc.max = Math.max(0.1, Math.round(((s.f0 - 2 - pc.f) / 30) * 100) / 100); pc.why += "; cut by the " + s.emo; }
      else { drop(s, "still sounding the previous cue"); continue; } }
    const len = (s.f1 - s.f0) / 30, clip = pick(voice, s.emo, len, s.actor); if (!clip) continue;
    let f = s.f0, max = clip.dur, why = "";
    if (s.emo === "shock") { f = s.f0 + 1 - Math.round(clip.peak * 30); why = "gasp peak 1 f after the face pops"; }
    else if (s.emo === "laugh") { f = s.f0 - Math.round(clip.onset * 30); max = Math.min(clip.dur, len + clip.onset + 0.25); why = `laugh on the first laughing frame, cut at the face's end (${len.toFixed(2)} s)`; }
    else if (s.emo === "happy") { f = s.f0 + 2 - Math.round(clip.onset * 30); max = Math.min(clip.dur, len + 0.2, 1.6); why = "giggle as the smile opens"; }
    else if (s.emo === "sad") { f = s.f0 + 4 - Math.round(clip.onset * 30); why = "sigh 4 f after the face falls"; }
    else { f = s.f0 - Math.round(clip.onset * 30); why = "grunt on the brow drop"; }
    if (f < 0) { drop(s, "starts before the film"); continue; }
    // on screen? how big? where? — as the face changes (what the viewer must see when the sound comes); `pk` for the overlap test
    const pk = Math.round(f + clip.peak * 30), seeF = Math.min(s.f1, s.f0 + 4), cam = o.camAt(seeF), act = o.castAt(seeF).actors.find((a) => a.id === s.actor);
    if (!act) { drop(s, "actor gone at the peak"); continue; }
    const h = act.pose.hips, head: [number, number, number] = [h[0] * o.dScale, (h[1] + headD) * o.dScale, h[2] * o.dScale];
    const pr = project(cam, head), frac = (pr.size * 0.455 * 2 * o.dScale) / 2;   // head height / frame height
    if (pr.z <= 0 || Math.abs(pr.x) > 1.1 || Math.abs(pr.y) > 1.1 || frac < 0.012) { drop(s, `off screen (x ${pr.x.toFixed(2)}, y ${pr.y.toFixed(2)}, ${(frac * 100).toFixed(1)} %)`); continue; }
    const near = frac >= 0.2 ? 3 : frac <= 0.03 ? -5 : -5 + 8 * (frac - 0.03) / 0.17;
    const talk = o.speaking && [0, 0.25, 0.5].some((t) => o.speaking!(Math.round(f + t * clip.dur * 30))) ? -3 : 0;
    // no more than 2 vocals at once
    const busy = out.filter((c) => c.f <= pk && c.f + c.max * 30 >= pk).length; if (busy >= 2) { drop(s, "2 vocals already"); continue; }
    const db = Math.max(-24, Math.min(-10, BASE[s.emo] + near + talk + (o.trim ?? 0)));
    const cue: Cue = { f, file: clip.file, db: Math.round(db * 10) / 10, pan: Math.round(Math.max(-0.7, Math.min(0.7, pr.x * 0.6)) * 100) / 100, max: Math.round(max * 100) / 100,
      actor: s.actor, emo: s.emo, clip: `${clip.voice}_${clip.emotion}_${clip.n}`, at: f, env: clip.env, why: `${why}; face ${(frac * 100).toFixed(0)} % of frame${talk ? ", under narration" : ""}` };
    out.push(cue); lastCue.set(s.actor, cue); lastEnd.set(s.actor, s.f1); if (g) spoke.add(g);
    last.set(s.actor, f + Math.round(max * 30));
  }
  return out.sort((a, b) => a.f - b.f);
}
