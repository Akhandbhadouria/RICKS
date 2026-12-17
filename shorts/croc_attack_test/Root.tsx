// croc_attack_test · the compositions: the film, the same frames without captions/audio (for checkers/flaw_scan.py), the cast sheet
import React from "react";
import { Composition } from "remotion";
import { CrocAttackTest } from "./Film";
import { CastSheet } from "./CastSheet";
import { CrocAttack20, CrocModel } from "./AttackFilm";
import { FRAMES, FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="CrocAttackTest" component={CrocAttackTest} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, audio: true }} />
    <Composition id="CrocAttackTestNoCaptions" component={CrocAttackTest} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false, audio: false }} />
    <Composition id="CrocAttack20" component={CrocAttack20} durationInFrames={600} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false, audio: true }} />
    <Composition id="CrocModel" component={CrocModel} durationInFrames={10020} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false, audio: false }} />
    <Composition id="CastSheet" component={CastSheet} durationInFrames={1} fps={FPS} width={1920} height={1080} defaultProps={{ page: 0 }} />
  </>
);
