// dino_delivery · the compositions: the film, the same frames without captions/audio (for checkers/flaw_scan.py), the cast sheet
import React from "react";
import { Composition } from "remotion";
import { DinoDelivery, Frames } from "./Film";

import { FRAMES, FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="DinoDelivery" component={DinoDelivery} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, audio: true }} />
    <Composition id="DinoDeliveryNoCaptions" component={DinoDelivery} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false, audio: false }} />
    <Composition id="Frames" component={Frames} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ list: [0] }} calculateMetadata={({ props }) => ({ durationInFrames: props.list.length })} />
  </>
);
