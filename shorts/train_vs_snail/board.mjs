import {bundle} from '@remotion/bundler';
import {selectComposition,renderStill} from '@remotion/renderer';
import path from 'node:path';
const dir=path.resolve('out/train_vs_snail');
const serveUrl=await bundle({entryPoint:'shorts/train_vs_snail/board.tsx',publicDir:dir});
const opt={serveUrl,chromiumOptions:{gl:'angle'},timeoutInMilliseconds:120000};
const composition=await selectComposition({...opt,id:'CastBoard'});
await renderStill({...opt,composition,output:dir+'/characters.jpg',imageFormat:'jpeg',jpegQuality:96});
