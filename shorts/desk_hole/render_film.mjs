import http from "node:http";
import fs from "node:fs";
import { spawn, spawnSync } from "node:child_process";
import { build } from "esbuild";

const timingSrc = fs.readFileSync("shorts/desk_hole/timing.ts", "utf8");
const mTotal = timingSrc.match(/export const TOTAL\s*=\s*(\d+)/);
if (!mTotal) throw new Error("TOTAL not found in timing.ts");
const TOTAL = Number(mTotal[1]);
const BATCH_SIZE = 60;
const CONCURRENCY = 3;

fs.mkdirSync("out/desk_hole/final", { recursive: true });
fs.mkdirSync("out/desk_hole/batches", { recursive: true });

const js = (
  await build({
    entryPoints: ["shorts/desk_hole/render_film.ts"],
    bundle: true,
    write: false,
  })
).outputFiles[0].text;

const batches = [];
for (let f0 = 0, idx = 0; f0 < TOTAL; f0 += BATCH_SIZE, idx++) {
  const f1 = Math.min(TOTAL, f0 + BATCH_SIZE);
  batches.push({
    idx,
    f0,
    f1,
    out: `out/desk_hole/batches/batch_${String(idx).padStart(3, "0")}.mp4`,
  });
}

console.log(`Rendering Desk Hole: ${TOTAL} frames (1080x1920 @ 30fps) in ${batches.length} batches of ${BATCH_SIZE} (${CONCURRENCY} concurrent)...`);

const tStart = Date.now();
let totalFramesDone = 0;

function runBatch(b, port) {
  return new Promise((resolve, reject) => {
    const ff = spawn(
      "ffmpeg",
      [
        "-v", "error",
        "-y",
        "-f", "image2pipe",
        "-vcodec", "mjpeg",
        "-r", "30",
        "-i", "-",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-crf", "17",
        "-preset", "veryfast",
        b.out,
      ],
      { stdio: ["pipe", "inherit", "inherit"] }
    );

    activeBatches.set(b.idx, {
      ff,
      ch: null,
      done: async () => {
        const entry = activeBatches.get(b.idx);
        activeBatches.delete(b.idx);
        entry?.ch?.kill();
        ff.stdin.end();
        await new Promise((res) => ff.on("close", res));
        const sec = ((Date.now() - tStart) / 1000).toFixed(1);
        console.log(`Batch ${b.idx + 1}/${batches.length} (${b.f0}-${b.f1 - 1}) done | ${totalFramesDone}/${TOTAL} (${((100 * totalFramesDone) / TOTAL).toFixed(1)}%) in ${sec}s`);
        resolve();
      },
      fail: (msg) => {
        const entry = activeBatches.get(b.idx);
        activeBatches.delete(b.idx);
        entry?.ch?.kill();
        ff.kill();
        reject(new Error(`Batch ${b.idx}: ${msg}`));
      },
    });

    const ch = spawn(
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
        `--user-data-dir=/tmp/chrome_dh_b${b.idx % CONCURRENCY}`,
        `http://127.0.0.1:${port}/?shard=${b.idx}&f0=${b.f0}&f1=${b.f1}`,
      ],
      { stdio: "ignore" }
    );
    activeBatches.get(b.idx).ch = ch;
  });
}

const activeBatches = new Map();

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://127.0.0.1");
  if (u.pathname === "/") {
    res.setHeader("content-type", "text/html");
    res.end('<body><script src="/app.js"></script></body>');
    return;
  }
  if (u.pathname === "/app.js") {
    res.setHeader("content-type", "application/javascript");
    res.end(js);
    return;
  }
  const chunks = [];
  for await (const ch of req) chunks.push(ch);
  const buf = Buffer.concat(chunks);
  const idx = Number(u.searchParams.get("shard") ?? 0);
  const entry = activeBatches.get(idx);

  if (u.pathname === "/frame") {
    if (entry) {
      if (!entry.ff.stdin.write(buf)) {
        await new Promise((resolve) => entry.ff.stdin.once("drain", resolve));
      }
      totalFramesDone++;
    }
    res.end("ok");
    return;
  }
  if (u.pathname === "/error") {
    res.end();
    entry?.fail(buf.toString());
    return;
  }
  if (u.pathname === "/done") {
    res.end("ok");
    await entry?.done();
    return;
  }
  res.end();
});

server.listen(0, "127.0.0.1", async () => {
  const port = server.address().port;
  try {
    let next = 0;
    const worker = async () => {
      while (next < batches.length) {
        const b = batches[next++];
        await runBatch(b, port);
      }
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
    server.close();

    const concatList = batches.map((b) => `file '${process.cwd()}/${b.out}'`).join("\n");
    fs.writeFileSync("out/desk_hole/batches/concat.txt", concatList);
    const finalMp4 = "out/desk_hole/final/final_english_video.mp4";
    console.log("Concatenating batches and muxing English mix ->", finalMp4);
    const r = spawnSync(
      "ffmpeg",
      [
        "-v", "error",
        "-y",
        "-f", "concat",
        "-safe", "0",
        "-i", "out/desk_hole/batches/concat.txt",
        "-i", "out/desk_hole/desk_hole_mix_en.wav",
        "-c:v", "copy",
        "-c:a", "aac",
        "-b:a", "192k",
        "-ar", "48000",
        "-ac", "2",
        "-shortest",
        "-movflags", "+faststart",
        finalMp4,
      ],
      { stdio: "inherit" }
    );
    if (r.status !== 0) {
      process.exitCode = r.status ?? 1;
      return;
    }
    const totalSec = ((Date.now() - tStart) / 1000).toFixed(1);
    console.log(`DONE! Wrote ${finalMp4} in ${totalSec}s`);
  } catch (err) {
    console.error(err);
    process.exitCode = 1;
    server.close();
  }
});
