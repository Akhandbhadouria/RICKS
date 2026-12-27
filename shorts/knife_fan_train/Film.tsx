// knife_fan_train · THE FILM: the kit's frame loop (kit/film/Short.tsx) fed with this short's camera, world, cast and sound.
import React from "react";
import { Short, type FilmSpec, type ShortProps } from "../../kit/film/Short";
import { mountSets } from "./sets";
import { withVox } from "../../kit/sound/vox_sync"; import type { Cue } from "../../kit/sound/emotion_sfx"; import VOX from "./vox_cues.json";
import { castAt } from "./acting";
import { camAt, nightAt, WIDTH, HEIGHT, D_SCALE, WORDS } from "./layout";

export const SPEC: FilmSpec = {
  quality: "cinema", characters: "bean",
  width: WIDTH, height: HEIGHT, dScale: D_SCALE, words: WORDS,
  /** the picture is rendered silent and the finished mix is added with ffmpeg */ audio: undefined,
  /** afternoon, night for the rescue, morning for the way back */
  camAt, nightAt, hours: ["sunny", "night"], mountWorld: mountSets, castAt: withVox(castAt, VOX as Cue[], { body: 2 }), sea: false, heights: [6, 60],
  captionBottom: 150,
};
export const KnifeFanTrain: React.FC<ShortProps> = (p) => <Short spec={SPEC} {...p} />;
/** chosen frames one after another in one tab (frames.mjs): the fast way to a contact sheet. The clock is remapped in the spec, because a <Freeze> does not reach into the 3D canvas */
export const Frames: React.FC<{ list: number[] }> = ({ list }) => {
  const spec = React.useMemo<FilmSpec>(() => { const at = (F: number) => list[Math.min(Math.max(0, Math.round(F)), list.length - 1)];
    return { ...SPEC, camAt: (F) => camAt(at(F)), nightAt: (F) => nightAt(at(F)), castAt: (F) => SPEC.castAt(at(F)), mountWorld: (root) => { const w = mountSets(root); return { update: (F, n, c) => w.update(at(F), n, c) }; } }; }, [list]);
  return <Short spec={spec} captions={false} audio={false} />;
};
