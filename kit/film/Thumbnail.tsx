// KIT · THUMBNAIL: a still made from the short itself (same world, same cast, same light), staged for a thumbnail.
// The story is frozen at `frame` (sets, cast, props, day/night as at that frame); the camera is a staged close shot on one
// actor with a landmark kept behind him; the face can be swapped for a stronger one; the words go on top, big.
//   <Composition id="Thumbnail" component={AlcatrazThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
//   npx remotion still shorts/<name>/index.ts Thumbnail out/thumb/<name>_thumb.png --gl=angle --timeout=120000
import React from "react";
import { AbsoluteFill } from "remotion";
import { Short, type FilmSpec, type CamFrame } from "./Short";
import type { Face } from "../character/skeleton";

type V3 = [number, number, number];
export type ThumbShot = {
  /** the story frame to freeze */
  frame: number;
  /** the actor the shot is on (Actor.id at that frame) */
  actor: string;
  /** a world point (m) to keep behind the actor: the camera sits on the far side of the actor from it */
  behind: V3;
  /** camera distance from the actor's head (m), height above it (m), field of view; lookDown aims the camera lower (m) */
  dist?: number; height?: number; fov?: number; lookDown?: number;
  /** turn the camera around the actor (radians) to place the landmark off-centre */
  orbit?: number;
  /** head height above the actor's hips (m) */
  headUp?: number;
  face?: Face;
  /** turn the actor's body to face the camera (hands and feet rotate with it around the hips) */
  faceCamera?: boolean;
};
export type ThumbText = { lines: string[]; accent?: number[]; top?: number; size?: number };

export function thumbSpec(spec: FilmSpec, s: ThumbShot): FilmSpec {
  const cast = spec.castAt(s.frame);
  const a = cast.actors.find((x) => x.id === s.actor);
  if (!a) throw new Error(`thumbnail: no actor "${s.actor}" at frame ${s.frame} (have: ${cast.actors.map((x) => x.id).join(", ")})`);
  const k = spec.dScale, h = a.pose.hips;
  const head: V3 = [h[0] * k, h[1] * k + (s.headUp ?? 1.1 * k), h[2] * k];
  let dx = head[0] - s.behind[0], dz = head[2] - s.behind[2];
  const n = Math.hypot(dx, dz) || 1; dx /= n; dz /= n;
  const o = s.orbit ?? 0, cx = dx * Math.cos(o) - dz * Math.sin(o), cz = dx * Math.sin(o) + dz * Math.cos(o);
  const d = s.dist ?? 2.4;
  const cam: CamFrame = { pos: [head[0] + cx * d, head[1] + (s.height ?? 0.35), head[2] + cz * d], target: [head[0], head[1] - (s.lookDown ?? 0.15), head[2]], fov: s.fov ?? 42 };
  const actors = cast.actors.map((x) => {
    if (x.id !== s.actor) return x;
    let pose: any = { ...x.pose, ...(s.face ? { face: s.face } : {}) };
    if (s.faceCamera) {
      const want = Math.atan2(cam.pos[0] - head[0], cam.pos[2] - head[2]), dT = want - (pose.turn ?? 0);
      const c = Math.cos(dT), sn = Math.sin(dT), rot = (v: V3): V3 => { const ex = v[0] - h[0], ez = v[2] - h[2]; return [h[0] + ex * c + ez * sn, v[1], h[2] - ex * sn + ez * c]; };
      pose = { ...pose, turn: want };
      for (const kk of ["handR", "handL"]) if (Array.isArray(pose[kk])) pose[kk] = rot(pose[kk] as V3);
      for (const kk of ["footR", "footL"]) if (pose[kk]?.p) pose[kk] = { ...pose[kk], p: rot(pose[kk].p), heading: (pose[kk].heading ?? 0) + dT };
    }
    return { ...x, pose };
  });
  return { ...spec, words: [], audio: undefined, camAt: () => cam, castAt: () => ({ actors, props: cast.props }), nightAt: (_F: number) => spec.nightAt(s.frame) };
}

/** the words: the caption font (Arial Black, white, thick dark outline), one accent colour, sized for a phone feed */
export const ThumbWords: React.FC<ThumbText> = ({ lines, accent = [], top = 0.1, size = 190 }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: `${top * 100}%`, pointerEvents: "none" }}>
    {lines.map((l, i) => (
      <div key={i} style={{ fontFamily: "Arial Black, Arial, sans-serif", fontWeight: 900, fontSize: size, lineHeight: 1.02, textTransform: "uppercase",
        color: accent.includes(i) ? "#ffd23a" : "#ffffff", WebkitTextStroke: `${Math.round(size * 0.11)}px #140c0c`, paintOrder: "stroke",
        textShadow: "0 14px 0 rgba(20,12,12,0.55)", transform: `rotate(${i % 2 ? 2 : -2}deg)` }}>{l}</div>
    ))}
  </AbsoluteFill>
);

export const Thumbnail: React.FC<{ spec: FilmSpec; shot: ThumbShot; text: ThumbText }> = ({ spec, shot, text }) => (
  <AbsoluteFill>
    <Short spec={thumbSpec(spec, shot)} captions={false} audio={false} />
    <ThumbWords {...text} />
  </AbsoluteFill>
);
