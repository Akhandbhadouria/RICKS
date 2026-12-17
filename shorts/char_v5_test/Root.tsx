import React from "react";
import { Composition } from "remotion";
import { DemoV5, WIDTH, HEIGHT, FPS, FRAMES } from "./DemoV5";

export const Root: React.FC = () => (
  <Composition id="CharV5Demo" component={DemoV5} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={FRAMES} />
);
