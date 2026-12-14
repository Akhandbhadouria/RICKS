// Alcatraz short · the compositions: the film, and the same frames without captions/audio (for checkers/flaw_scan.py)
import React from "react";
import { Composition } from "remotion";
import { Alcatraz } from "./Alcatraz";
import { CastSheet } from "./CastSheet";
import { AlcatrazThumb } from "./Thumb";
import { FRAMES, FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="Alcatraz" component={Alcatraz} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, audio: true }} />
    <Composition id="AlcatrazNoCaptions" component={Alcatraz} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false, audio: false }} />
    <Composition id="Thumbnail" component={AlcatrazThumb} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="CastSheet" component={CastSheet} durationInFrames={1} fps={FPS} width={1600} height={1200} />
  </>
);
