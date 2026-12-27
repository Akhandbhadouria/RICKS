// holey_fence · THE FILM: real materials and light (quality "real", kit/real), drawn people who are alive (kit/character/life.ts); the owner chose this world for this video on 2026-12-27
import React from "react";
import { Short, type FilmSpec, type ShortProps } from "../../kit/film/Short"; import { mountSets } from "./sets"; import { castAt } from "./acting"; import { withVox } from "../../kit/sound/vox_sync"; import type { Cue } from "../../kit/sound/emotion_sfx"; import VOX from "./vox_cues.json";
import { camAt, nightAt, WIDTH, HEIGHT, D_SCALE, WORDS } from "./layout";
export const SPEC: FilmSpec = { quality: "real", characters: "bean", width: WIDTH, height: HEIGHT, dScale: D_SCALE, words: WORDS, audio: undefined, camAt, nightAt, hours: ["alpine", "night"], mountWorld: mountSets, castAt: withVox(castAt, VOX as Cue[], { body: 2 }), sea: false, heights: [9, 60], captionBottom: 150 };
export const HoleyFence: React.FC<ShortProps> = (p) => <Short spec={SPEC} {...p} />;
/** chosen frames in one tab (frames.mjs) */
export const Frames: React.FC<{ list: number[] }> = ({ list }) => { const spec = React.useMemo<FilmSpec>(() => { const at = (F: number) => list[Math.min(Math.max(0, Math.round(F)), list.length - 1)]; return { ...SPEC, camAt: (F) => camAt(at(F)), nightAt: (F) => nightAt(at(F)), castAt: (F) => SPEC.castAt(at(F)), mountWorld: (root) => { const w = mountSets(root); return { update: (F, n, c) => w.update(at(F), n, c) }; } }; }, [list]); return <Short spec={spec} captions={false} audio={false} />; };
