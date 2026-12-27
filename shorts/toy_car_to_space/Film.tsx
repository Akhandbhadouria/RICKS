// toy_car_to_space · THE FILM: the kit's frame loop (kit/film/Short.tsx) fed with this short's camera, world, cast and sound.
import React from "react";
import { Short, type FilmSpec, type ShortProps } from "../../kit/film/Short";
import { mountSets } from "./sets";
import { castAt } from "./acting";
import { withVox } from "../../kit/sound/vox_sync";
import type { Cue } from "../../kit/sound/emotion_sfx";
/** the emotion vocals (npx tsx scripts/emotion_cues.ts toy_car_to_space): the body moves with its own laugh / gasp / sigh / grunt */
import VOX from "./vox_cues.json";
import { camAt, nightAt, WIDTH, HEIGHT, D_SCALE, WORDS } from "./layout";

import {WAVES} from "../../kit/sea"
export const SPEC: FilmSpec = {
  quality: "cinema",
  /** the default characters (kit/character/bean) */ characters: "bean",
  width: WIDTH, height: HEIGHT, dScale: D_SCALE, words: WORDS,
  /** set after the sound step: copy out/<short>/<short>_mix.wav to public/<short>/mix_en.wav */ audio: undefined,
  /** "sunny": front sun on the facades, soft shadows, sky reflections (kit/film/lights.ts); pair with the pastel town (kit/town) */
  camAt, nightAt, hours: ["sunny", "night"], mountWorld: mountSets, castAt,
  /** subtitles at the very bottom of the screen (the channel's default since 2026-12-17) */ captionBottom: 150,
  sea: {waves:WAVES.map(w=>({...w,amp:w.amp*.24})),recolor:c=>({...c,near:"#137e99",far:"#164d74",crest:"#67ced1",stroke:.18}),foam:[{a:[154.87,0],b:[155.13,0],r:1.14}]},
  heights:[12,120],
};

export const ToyCarToSpace: React.FC<ShortProps> = (p) => <Short spec={SPEC} {...p} />;
export const Frames: React.FC<{ list: number[] }> = ({ list }) => {
 const spec=React.useMemo<FilmSpec>(()=>{
  const at=(f:number)=>list[Math.max(0,Math.min(list.length-1,Math.round(f)))]
  return {...SPEC,camAt:f=>camAt(at(f)),castAt:f=>castAt(at(f)),mountWorld:root=>{
   const w=mountSets(root)
   return {update:(f,n,c)=>w.update(at(f),n,c)}
  }}
 },[list])
 return <Short spec={spec} captions={false} audio={false}/>
}
