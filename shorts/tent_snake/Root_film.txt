// tent_snake · the compositions: the film, the same frames without captions/audio (for checkers/flaw_scan.py), the cast sheet
import React from "react";
import { Composition } from "remotion";
import { TentSnake, Frames } from "./Film";
import { Meet } from "./Meet";
import { CastSheet } from "./CastSheet";
import { FRAMES, FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="TentSnake" component={TentSnake} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, audio: true }} />
    <Composition id="TentSnakeNoCaptions" component={TentSnake} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false, audio: false }} />
    <Composition id="Frames" component={Frames} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ list: [0] }} calculateMetadata={({ props }) => ({ durationInFrames: props.list.length })} />
    <Composition id="Meet" component={Meet} durationInFrames={5} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="CastSheet" component={CastSheet} durationInFrames={1} fps={FPS} width={1920} height={1080} defaultProps={{ page: 0 }} />
  </>
);
