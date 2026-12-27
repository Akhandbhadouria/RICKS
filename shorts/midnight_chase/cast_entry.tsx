import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {CastSheet} from './CastSheet';
registerRoot(()=> <Composition id="CastSheet" component={CastSheet} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ page: 0 }}/>);
