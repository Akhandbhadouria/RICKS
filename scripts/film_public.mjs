// The render tools need only the skies and textures of public/ (30x smaller than all of it): a small copy per run, removed at the end.
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { bundle } from "@remotion/bundler";
export const shortName = (usage) => { const s = process.argv[2]; if (!s || !fs.existsSync(`shorts/${s}/index.ts`)) { console.error(usage); process.exit(1); } return s; };
export const compId = (s) => /id="(\w+)NoCaptions"/.exec(fs.readFileSync(`shorts/${s}/Root.tsx`, "utf8"))[1];
export async function serve(short, extra = []) {
  for (const d of ["sky", "tex"]) if (!fs.existsSync(`public/${d}`)) { console.error(`public/${d} is missing: node scripts/fetch_assets.mjs`); process.exit(1); }
  const pub = fs.mkdtempSync(path.join(os.tmpdir(), "kit-public-")); for (const d of ["sky", "tex", ...extra]) fs.cpSync(`public/${d}`, path.join(pub, d), { recursive: true });
  let serveUrl; process.on("exit", () => { fs.rmSync(pub, { recursive: true, force: true }); if (serveUrl && path.basename(serveUrl).startsWith("remotion-webpack-bundle-")) fs.rmSync(serveUrl, { recursive: true, force: true }); });
  return (serveUrl = await bundle({ entryPoint: path.resolve(`shorts/${short}/index.ts`), publicDir: pub }));
}
