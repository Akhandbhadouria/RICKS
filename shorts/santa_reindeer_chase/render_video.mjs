// Local HTTP Server for Native Chrome Metal WebGL2 Video & Approval Frame Rendering
// Usage:
//   node shorts/santa_reindeer_chase/render_video.mjs --approval   (12 key 1080x1920 frames + 4x3 approval_sheet.png)
//   node shorts/santa_reindeer_chase/render_video.mjs --film       (all 1620 frames @ 30fps for final MP4)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { build } from "esbuild";

const isFilm = process.argv.includes("--film");
const mode = isFilm ? "film" : "approval";
const PORT = 8768;

const ROOT = process.cwd();
const SRC = path.join(ROOT, "shorts/santa_reindeer_chase/scene.ts");
const OUT_BASE = path.join(ROOT, "out/santa_reindeer_chase");
const SAVE_DIR = isFilm ? path.join(OUT_BASE, "frames") : path.join(OUT_BASE, "approval_frames");
fs.mkdirSync(SAVE_DIR, { recursive: true });

console.log(`Bundling ${SRC} (${mode} mode)...`);
const bundle = await build({
  entryPoints: [SRC],
  bundle: true,
  write: false,
  format: "iife",
  target: "es2022",
});
const jsText = bundle.outputFiles[0].text;
console.log(`Bundle ready (${(jsText.length / 1024).toFixed(1)} KB).`);

let savedCount = 0;

const HTML = `<!doctype html>
<html>
<head><meta charset="utf-8"><title>Santa Reindeer Chase — WebGL2 Video Renderer</title></head>
<body style="margin:0;background:#090d1a;color:#e5ecf6;font-family:monospace">
<div id="status" style="padding:10px 14px;font-size:14px">Rendering Christmas Reindeer Short (${mode} mode)...</div>
<script src="/app.js"></script>
</body>
</html>`;

const server = http.createServer(async (req, res) => {
  const url = req.url || "/";
  if (req.method === "GET" && url === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(HTML);
    return;
  }
  if (req.method === "GET" && url === "/app.js") {
    res.writeHead(200, { "Content-Type": "application/javascript" });
    res.end(jsText);
    return;
  }

  const chunks = [];
  for await (const c of req) chunks.push(c);
  const data = Buffer.concat(chunks);

  if (url.startsWith("/save/")) {
    const fname = path.basename(url.slice("/save/".length));
    fs.writeFileSync(path.join(SAVE_DIR, fname), data);
    savedCount++;
    if (!isFilm || savedCount % 60 === 0 || savedCount === 1) {
      console.log(`Rendered [${savedCount}] ${fname}`);
    }
    res.writeHead(200);
    res.end("ok");
    return;
  }

  if (url === "/error") {
    console.error("RENDER ERROR:", data.toString("utf8"));
    res.writeHead(200);
    res.end("ok");
    server.close(() => process.exit(1));
    return;
  }

  if (url === "/done") {
    res.writeHead(200);
    res.end("ok");
    console.log(`Render complete: ${savedCount} frames saved to ${SAVE_DIR}`);

    if (!isFilm) {
      console.log("Stitching 4x3 video approval contact sheet...");
      const py = `
from PIL import Image, ImageDraw, ImageFont
import os

save_dir = ${JSON.stringify(SAVE_DIR)}
out_base = ${JSON.stringify(OUT_BASE)}
items = [
  ("frame_01.png", "01 | 1.5s — HOOK: Midnight Chase Start"),
  ("frame_02.png", "02 | 5.5s — HOOK: Reindeer Closing In"),
  ("frame_03.png", "03 | 11.2s — MISTAKE #1: Hovering Eye-to-Eye"),
  ("frame_04.png", "04 | 16.8s — TRICK #1: Brass Bell 'HO HO HO'"),
  ("frame_05.png", "05 | 19.6s — TRICK #1: Confused Reindeer Freeze"),
  ("frame_06.png", "06 | 24.5s — ESCALATION: Red-Nose Turbo Rage"),
  ("frame_07.png", "07 | 30.8s — TRICK #2: Gift-Box Disguise Smirk"),
  ("frame_08.png", "08 | 36.8s — TRICK #3: Pip's Carrot Decoy"),
  ("frame_09.png", "09 | 40.2s — TRICK #3: Reindeer Lunges for Carrot"),
  ("frame_10.png", "10 | 45.5s — CLIMAX: Santa's Sleigh Descends"),
  ("frame_11.png", "11 | 49.5s — PUNCHLINE: Santa Lands Beside Box"),
  ("frame_12.png", "12 | 52.8s — OUTRO: 'North Pole Delivery!' Panic"),
]

tw, th = 405, 720
pad, cap_h, hdr_h = 18, 42, 86
cols, rows = 4, 3
W = pad + cols * (tw + pad)
H = hdr_h + pad + rows * (th + cap_h + pad)

sheet = Image.new("RGB", (W, H), (11, 16, 30))
draw = ImageDraw.Draw(sheet)

try:
    f_title = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 30)
    f_sub   = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 18)
    f_cap   = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 16)
except Exception:
    f_title = f_sub = f_cap = ImageFont.load_default()

draw.text((pad, 14), "VIDEO APPROVAL SHEET — AGAR SANTA KA REINDEER PEECHE PAD JAYE TO KAISE BACHE?", fill=(255, 232, 168), font=f_title)
draw.text((pad, 52), "12 Live Video Frames (1080x1920, 54s @ 30fps)  •  Winter Cast + PBR Reindeer + Upgraded Santa Cap & Beard + Captions", fill=(168, 196, 236), font=f_sub)

for idx, (fname, label) in enumerate(items):
    r, c = divmod(idx, cols)
    x = pad + c * (tw + pad)
    y = hdr_h + pad + r * (th + cap_h + pad)
    im = Image.open(os.path.join(save_dir, fname)).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
    draw.rectangle([x - 2, y - 2, x + tw + 2, y + th + cap_h + 2], fill=(38, 54, 88))
    sheet.paste(im, (x, y))
    draw.rectangle([x, y + th, x + tw, y + th + cap_h], fill=(20, 28, 48))
    draw.text((x + 10, y + th + 12), label, fill=(236, 244, 255), font=f_cap)

out_path = os.path.join(out_base, "approval_sheet.png")
sheet.save(out_path, "PNG", optimize=True)
print("APPROVAL_SHEET_READY:", out_path)
`;
      const pyBin = fs.existsSync(path.join(ROOT, ".venv312/bin/python")) ? path.join(ROOT, ".venv312/bin/python") : "python3";
      const pyOut = execFileSync(pyBin, ["-c", py], { encoding: "utf8" });
      console.log(pyOut.trim());
    }

    setTimeout(() => server.close(() => process.exit(0)), 300);
    return;
  }

  res.writeHead(404);
  res.end("not found");
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`VIDEO_RENDER_SERVER_READY on http://127.0.0.1:${PORT}/#${mode}`);
});
