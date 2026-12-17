import React from "react";
import { Composition } from "remotion";
import { DemoV4, WIDTH, HEIGHT, FPS, FRAMES } from "./DemoV4";

export const Root: React.FC = () => (
  <Composition
    id="CharV4Demo"
    component={DemoV4}
    durationInFrames={FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
