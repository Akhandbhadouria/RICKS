import React from "react"; import { Composition } from "remotion"; import { Film, Frames } from "./Film"; import { FRAMES, FPS, WIDTH, HEIGHT } from "../knife_fan_train/layout";
export const Root: React.FC = () => (<>
  <Composition id="KnifeFanTrainReal" component={Film} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, audio: false }} />
  <Composition id="Frames" component={Frames} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ list: [0] }} calculateMetadata={({ props }) => ({ durationInFrames: props.list.length })} />
</>);
