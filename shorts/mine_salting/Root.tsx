import React from "react";
import { Composition } from "remotion";
import { MineSalting } from "./MineSalting";
import { FRAMES, FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition
      id="MineSalting"
      component={MineSalting}
      durationInFrames={FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{ captions: true, skeleton: false }}
    />
    <Composition
      id="MineSaltingNoCaptions"
      component={MineSalting}
      durationInFrames={FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{ captions: false, skeleton: false }}
    />
    <Composition
      id="MineSaltingSkeleton"
      component={MineSalting}
      durationInFrames={FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{ captions: true, skeleton: true }}
    />
  </>
);
