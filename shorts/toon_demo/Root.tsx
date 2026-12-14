// TOON DEMO compositions: the approved 20 s demo and the two board-check sheets.
import React from "react";
import { Composition } from "remotion";
import { ToonCastSheet } from "../../kit/character/toon/ToonCastSheet";
import { ToonDemo } from "./Demo";
import { HERO, OUTFITS6 } from "./cast";
import { FRAMES, FPS, WIDTH, HEIGHT } from "./layout";
export const Root: React.FC = () => (
  <>
    <Composition id="ToonDemo" component={ToonDemo} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, audio: false }} />
    <Composition id="ToonSheet" component={ToonCastSheet} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ page: 0, lead: HERO, cast: OUTFITS6 }} />
  </>
);
