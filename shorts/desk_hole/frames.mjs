import http from "node:http";
import fs from "node:fs";
import { spawn } from "node:child_process";
import { build } from "esbuild";

const dir = "out/desk_hole/frames";
fs.mkdirSync(dir, { recursive: true });

const js = (
  await build({
    entryPoints: ["shorts/desk_hole/frames.ts"],
    bundle: true,
    write: false,
  })
).outputFiles[0].text;

let child;
const server = http.createServer(async (req, res) => {
  if (req.url === "/") {
    res.end('<body><script src="/app.js"></script></body>');
    return;
  }
  if (req.url === "/app.js") {
    res.setHeader("content-type", "application/javascript");
    res.end(js);
    return;
  }
  const chunks = [];
  for await (const ch of req) chunks.push(ch);
  const buf = Buffer.concat(chunks);
  if (req.url === "/sheet_1" || req.url === "/sheet_2") {
    const outPath = `${dir}/${req.url.slice(1)}.jpg`;
    fs.writeFileSync(outPath, buf);
    console.log("Saved", outPath);
    res.end("ok");
    return;
  }
  if (req.url === "/error") {
    console.error(buf.toString());
    process.exitCode = 1;
    res.end();
    child?.kill();
    server.close();
    return;
  }
  if (req.url === "/done") {
    res.end();
    child?.kill();
    server.close();
    return;
  }
  res.end();
});

server.listen(0, "127.0.0.1", () => {
  const addr = server.address();
  child = spawn(
    "node_modules/.remotion/chrome-headless-shell/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell",
    [
      "--no-sandbox",
      "--single-process",
      "--in-process-gpu",
      "--disable-gpu-sandbox",
      "--disable-gpu-compositing",
      "--use-gl=angle",
      "--use-angle=swiftshader-webgl",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
      "--disable-features=UseSkiaRenderer",
      `--user-data-dir=/tmp/chrome_desk_hole_frames`,
      `http://127.0.0.1:${addr.port}/`,
    ],
    { stdio: "inherit" }
  );
});
