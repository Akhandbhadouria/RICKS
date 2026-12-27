// midnight_chase · THE FILM: the kit's frame loop (kit/film/Short.tsx) fed with this short's camera, world, cast and sound. The look below is the owner's (2026-12-27, shorts/holey_fence): do not change it.
import React from "react";
import { Short, type FilmSpec, type ShortProps } from "../../kit/film/Short";
import { mountSets } from "./sets";
import { castAt } from "./acting";
import { withVox } from "../../kit/sound/vox_sync";
import type { Cue } from "../../kit/sound/emotion_sfx";
/** the emotion vocals (npx tsx scripts/emotion_cues.ts midnight_chase): the body moves with its own laugh / gasp / sigh / grunt */
import VOX from "./vox_cues.json";
import { camAt, nightAt, WIDTH, HEIGHT, D_SCALE, WORDS } from "./layout";

export const SPEC: FilmSpec = {
  /** real materials, photographic light; only the people are drawn (kit/real/world.ts, references/environment.md) */ quality: "real",
  /** the default characters (kit/character/bean) */ characters: "bean",
  width: WIDTH, height: HEIGHT, dScale: D_SCALE, words: WORDS,
  /** the picture is rendered silent; scripts/assemble.sh lays the mix under it */ audio: undefined,
  /** "alpine": a strong warm low sun from the front, long crisp shadows, a weak blue fill */
  camAt, nightAt, hours: ["alpine", "night"], mountWorld: mountSets, castAt: withVox(castAt, VOX as Cue[], { body: 2 }),
  /** `sea: {}` only for a story on open water */ sea: false, heights: [9, 60],
  /** subtitles at the very bottom of the screen (the channel's default since 2026-12-17) */ captionBottom: 150,
};
export const MidnightChase: React.FC<ShortProps> = (p) => <Short spec={SPEC} {...p} />;
/** chosen frames in one tab (node scripts/frames.mjs <short> <outdir> <scale> f1 f2 ...) */
export const Frames: React.FC<{ list: number[] }> = ({ list }) => { const spec = React.useMemo<FilmSpec>(() => { const at = (F: number) => list[Math.min(Math.max(0, Math.round(F)), list.length - 1)]; return { ...SPEC, camAt: (F) => camAt(at(F)), nightAt: (F) => nightAt(at(F)), castAt: (F) => SPEC.castAt(at(F)), mountWorld: (root) => { const w = mountSets(root); return { update: (F, n, c) => w.update(at(F), n, c) }; } }; }, [list]); return <Short spec={spec} captions={false} audio={false} />; };
