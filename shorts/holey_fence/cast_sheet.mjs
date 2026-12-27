// The cast sheet pictures from one bundle: node shorts/holey_fence/cast_sheet.mjs [pages...]  -> out/holey_fence/cast_<page>.jpg
import { bundle } from "@remotion/bundler"; import { renderStill, selectComposition } from "@remotion/renderer"; import path from "node:path"; import fs from "node:fs";
const pages = process.argv.length > 2 ? process.argv.slice(2).map(Number) : [9, 0, 2, 1, 3]; fs.mkdirSync("out/holey_fence", { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("shorts/holey_fence/index.ts"), publicDir: path.resolve("experiments/env_test/public") });
process.on("exit", () => { if (path.basename(serveUrl).startsWith("remotion-webpack-bundle-")) fs.rmSync(serveUrl, { recursive: true, force: true }); });
const one = async (page) => { const o = { serveUrl, inputProps: { page }, chromiumOptions: { gl: "angle" }, timeoutInMilliseconds: 120000 }, composition = await selectComposition({ ...o, id: "CastSheet" }); await renderStill({ ...o, composition, output: `out/holey_fence/cast_${page}.jpg`, imageFormat: "jpeg", jpegQuality: 92 }); console.log("page", page); };
for (let i = 0; i < pages.length; i += 2) await Promise.all(pages.slice(i, i + 2).map(one)); process.exit(0);
