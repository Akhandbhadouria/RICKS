// KIT · TOON LOOK v2 ANIMATION TEST (preview only, nothing in the pipeline uses it): the approved 20 s toon demo
// (shorts/toon_demo: turnaround, expressions, run, push, cheer) replayed with the reference-style cast (look "v2"), the light going
// from afternoon to night during the expressions, so movement and the light response are checked in a real 3D world.
import React from "react";
import { Short, type ShortProps } from "../../../film/Short";
import { SPEC } from "../../../../shorts/toon_demo/Demo";
import { ramp } from "../../motion";
import { roleStyle, type ToonStyle } from "../build_toon";

const seeds = new Map<string, number>();
export const ANIM_SPEC = {
  ...SPEC,
  nightAt: (F: number) => ramp(F, 290, 420),
  castAt: (F: number) => {
    const c = SPEC.castAt(F);
    return { ...c, actors: c.actors.map((a) => { if (!seeds.has(a.id)) seeds.set(a.id, 50 + seeds.size);
      const i = seeds.get(a.id)! - 50, role = (["shopkeeper", "clerk", "neighbour", "kid", "clerk", "neighbour", "shopkeeper"] as const)[i % 7];
      const tint = [{}, {}, {}, {}, { hairColor: "#3a2a20" }, { hairColor: "#4a3426" }, { hairColor: "#1d1b22" }][i % 7];
      return { ...a, style: roleStyle(role, { look: "v2", seed: 50 + i, build: role === "kid" ? { tall: 0.78, girth: 0.82, head: 0.92 } : undefined, ...tint }) }; }) };
  },
};
export const AnimTest: React.FC<ShortProps> = (p) => <Short spec={ANIM_SPEC} {...p} />;
