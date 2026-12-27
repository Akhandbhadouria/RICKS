// Renders chosen frames of a short as stills with ONE bundle (much faster than one `remotion still` per frame):
//   node scripts/stills.mjs <short> <outdir> <scale> f1 f2 ...      e.g. node scripts/stills.mjs alcatraz out/s1 0.4 0 120 480
// <short> is a folder in shorts/ (its index.ts registers a composition named like the folder in PascalCase, or set COMP=Name).
// Also writes <outdir>/sheet.jpg (all stills side by side, frame numbers on top) when python3 with Pillow is around.
// The bundle is a temp copy of the project with public/ (GBs once a few shorts have audio): it is deleted at the end, or every
// run leaves one in the system temp folder (2026-12-15: 193 of them, 19 GB, filled the disk).
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
const [short, outdir, scale, ...frames] = process.argv.slice(2);
if (!short || !frames.length) { console.error("usage: node scripts/stills.mjs <short> <outdir> <scale> f1 f2 ..."); process.exit(1); }
const id = process.env.COMP ?? short.split(/[_-]/).filter(Boolean).map((s) => s[0].toUpperCase() + s.slice(1)).join("");
fs.mkdirSync(outdir, { recursive: true });
const serveUrl = await bundle({publicDir:null,  entryPoint: path.resolve(`shorts/${short}/index.ts`) });
const dropBundle = () => { try { if (serveUrl.startsWith(path.sep) && path.basename(serveUrl).startsWith("remotion-webpack-bundle-")) fs.rmSync(serveUrl, { recursive: true, force: true }); } catch { /* best effort */ } };
process.on("exit", dropBundle);
const inputProps = { captions: process.env.CAPTIONS !== "0", audio: false };
const comp = await selectComposition({ serveUrl, id, inputProps, chromiumOptions: { gl: "swangle" }, timeoutInMilliseconds: 120000 });
for (const f of frames) {
  await renderStill({ serveUrl, composition: comp, frame: Number(f), output: path.join(outdir, `f${String(f).padStart(4, "0")}.png`), scale: Number(scale), inputProps, chromiumOptions: { gl: "swangle" }, timeoutInMilliseconds: 120000 });
  console.log("still", f);
}
const py = fs.existsSync(".venv/bin/python") ? ".venv/bin/python" : "python3";
try { execFileSync(py, ["-c", `
import glob,sys
from PIL import Image, ImageDraw
fs=sorted(glob.glob(sys.argv[1]+'/f*.png')); w,h=Image.open(fs[0]).size; cols=min(7,len(fs)); rows=(len(fs)+cols-1)//cols
S=Image.new('RGB',(cols*w,rows*h),'black')
for i,f in enumerate(fs):
  im=Image.open(f).convert('RGB'); d=ImageDraw.Draw(im); d.rectangle([0,0,110,40],fill='black'); d.text((6,8),f[-9:-4],fill='white'); S.paste(im,((i%cols)*w,(i//cols)*h))
S.save(sys.argv[1]+'/sheet.jpg',quality=82)`, outdir]); console.log(`sheet: ${outdir}/sheet.jpg`); } catch { /* no Pillow: stills only */ }
