import {bundle} from '@remotion/bundler';
import {renderStill,selectComposition} from '@remotion/renderer';
import path from 'node:path';
const serveUrl=await bundle({entryPoint:path.resolve('shorts/heater_trap/CastPreview.tsx'),publicDir:null});
for (const page of [10,11,2,3,4,5]) {
 const opts={serveUrl,inputProps:{page},chromiumOptions:{gl:'angle'},timeoutInMilliseconds:120000};
 const composition=await selectComposition({...opts,id:'CastSheet'});
 await renderStill({...opts,composition,output:'out/heater_trap/cast_'+page+'.jpg',imageFormat:'jpeg',jpegQuality:95});
 console.log('page',page);
}
process.exit(0);
