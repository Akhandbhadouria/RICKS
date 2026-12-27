// Lightweight local HTTP server for capturing high-res 1080x1920 Christmas preview frames
// and stitching a labeled 3x2 showcase contact sheet.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";

const PORT = 8766;
const ROOT = path.resolve("shorts/christmas_reindeer_preview");
const OUT = path.join(ROOT, "out");
fs.mkdirSync(OUT, { recursive: true });

const HTML = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>Christmas Reindeer Preview Frame Renderer</title>
<style>
  body { margin: 0; background: #0b0e17; color: #e2e8f0; font-family: ui-monospace, monospace; padding: 14px; }
  #log { white-space: pre-wrap; font-size: 13px; margin-bottom: 12px; }
  canvas { border: 1px solid #334155; max-height: 760px; width: auto; }
</style>
</head>
<body>
<div id="log">Booting cinematic Christmas WebGL2 renderer...</div>
<script src="/christmas_frames.js"></script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/") {
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(HTML);
    return;
  }
  if (req.method === "GET" && req.url === "/christmas_frames.js") {
    const js = fs.readFileSync(path.join(OUT, "christmas_frames.js"));
    res.writeHead(200, { "Content-Type": "application/javascript" });
    res.end(js);
    return;
  }
  if (req.method === "POST" && req.url?.startsWith("/save/")) {
    const name = path.basename(req.url.slice(6));
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      fs.writeFileSync(path.join(OUT, name), Buffer.concat(chunks));
      console.log("saved", name);
      res.writeHead(200);
      res.end("ok");
    });
    return;
  }
  if (req.method === "POST" && req.url === "/done") {
    res.writeHead(200);
    res.end("ok");
    console.log("All 6 high-res frames received! Stitching showcase contact sheet...");
    const pyScript = `
from PIL import Image, ImageDraw, ImageFont
import os

out_dir = ${JSON.stringify(OUT)}
items = [
    ("frame_01_chase.png", "1. HOOK: Midnight Reindeer Chase (Low-Angle Tracking)"),
    ("frame_02_hover.png", "2. MISTAKE #1: Hovering Reindeer Eye-to-Eye (Upward Parallax)"),
    ("frame_03_bell.png", "3. TRICK #1: The 'HO HO HO' Bell Bluff (Close-Up Smirk)"),
    ("frame_04_rage.png", "4. ESCALATION: Red-Nose Rage (Dramatic Bounce & Bloom)"),
    ("frame_05_disguise.png", "5. TRICK #2: Gift-Box Disguise & Carrot Decoy (Mid-Wide)"),
    ("frame_06_twist.png", "6. TWIST: Santa's Sleigh Descending Behind (Heroic Wide)"),
]

tw, th = 540, 960
pad, cap_h, hdr_h = 18, 42, 64
cols, rows = 3, 2
W = pad + cols * (tw + pad)
H = hdr_h + pad + rows * (th + cap_h + pad)

sheet = Image.new("RGB", (W, H), (14, 18, 30))
draw = ImageDraw.Draw(sheet)

try:
    font_h = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 28)
    font_c = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 18)
except Exception:
    font_h = font_c = ImageFont.load_default()

draw.text((pad, 18), "CHRISTMAS REINDEER CHASE — CINEMATIC VISUAL UPGRADE PREVIEW (1080x1920 FRAMES)", fill=(245, 224, 168), font=font_h)

for idx, (fname, label) in enumerate(items):
    r, c = divmod(idx, cols)
    x = pad + c * (tw + pad)
    y = hdr_h + pad + r * (th + cap_h + pad)
    im = Image.open(os.path.join(out_dir, fname)).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
    sheet.paste(im, (x, y))
    draw.rectangle([x, y + th, x + tw, y + th + cap_h], fill=(24, 30, 48))
    draw.text((x + 10, y + th + 11), label, fill=(236, 242, 255), font=font_c)

sheet.save(os.path.join(out_dir, "christmas_showcase_sheet.png"), optimize=True)
print("CHRISTMAS_PREVIEW_COMPLETE")
`;
    execFile("python3", ["-c", pyScript], (err, stdout, stderr) => {
      if (err) console.error("Sheet stitch error:", err, stderr);
      else console.log(stdout.trim());
      server.close(() => process.exit(0));
    });
    return;
  }
  res.writeHead(404);
  res.end("not found");
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`CHRISTMAS_SERVER_READY on port ${PORT}`);
});
