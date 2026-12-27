import {bundle} from '@remotion/bundler';
import {selectComposition,renderStill} from '@remotion/renderer';
const opt={serveUrl:await bundle({entryPoint:'shorts/train_vs_snail/cast_v2.tsx',publicDir:'shorts/train_vs_snail/cast_assets'}),chromiumOptions:{gl:'angle'},timeoutInMilliseconds:120000};
const composition=await selectComposition({...opt,id:'CastUpdated'});
await renderStill({...opt,composition,output:'out/train_vs_snail/cast_v2/wedding_cast.jpg',imageFormat:'jpeg',jpegQuality:97});
