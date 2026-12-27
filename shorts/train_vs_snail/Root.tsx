// train_vs_snail · the compositions: the film, the same frames without captions/audio (for checkers/flaw_scan.py), the cast sheet
import React from "react";
import { Composition } from "remotion";
import { TrainVsSnail, Frames } from "./Film";
import { CastSheet } from "./CastSheet";
import { FRAMES, FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="TrainVsSnail" component={TrainVsSnail} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, audio: true }} />
    <Composition id="TrainVsSnailNoCaptions" component={TrainVsSnail} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false, audio: false }} />
    <Composition id="Frames" component={Frames} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ list: [0] }} calculateMetadata={({ props }) => ({ durationInFrames: props.list.length })} />
    <Composition id="CastSheet" component={CastSheet} durationInFrames={1} fps={FPS} width={1920} height={1080} defaultProps={{ page: 0 }} />
  </>
);
