// Local HTTP server to capture the 5 Christmas Cast Sheet portraits and stitch christmas_cast_sheet.png
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "shorts/christmas_reindeer_preview/out");
fs.mkdirSync(OUT_DIR, { recursive: true });

const HTML = `<!doctype html>
<html>
<head><meta charset="utf-8"><title>Christmas Cast Sheet Renderer</title></head>
<body style="margin:0;background:#0d1321;color:#e5ecf6;font-family:monospace">
<pre id="log" style="padding:8px 12px;font-size:13px">Booting Christmas Cast Sheet WebGL2 renderer...</pre>
<script src="/christmas_cast_sheet.js"></script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(HTML);
    return;
  }
  if (req.method === "GET" && req.url === "/christmas_cast_sheet.js") {
    const js = fs.readFileSync(path.join(OUT_DIR, "christmas_cast_sheet.js"));
    res.writeHead(200, { "Content-Type": "application/javascript" });
    res.end(js);
    return;
  }
  if (req.method === "POST" && req.url?.startsWith("/save/")) {
    const name = path.basename(req.url.slice("/save/".length));
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      fs.writeFileSync(path.join(OUT_DIR, name), Buffer.concat(chunks));
      console.log(`saved ${name}`);
      res.writeHead(200);
      res.end("ok");
    });
    return;
  }
  if (req.method === "POST" && req.url === "/done") {
    res.writeHead(200);
    res.end("ok");
    console.log("All 5 cast portraits received! Stitching christmas_cast_sheet.png...");
    const py = `
from PIL import Image, ImageDraw, ImageFont
import os

out_dir = ${JSON.stringify(OUT_DIR)}
cast = [
  ("cast_01_dew.png",      "1. DEW  (Hero / Survivor)",     "Forest Quilted Parka + Red Scarf",   "Cap: Crimson & Cream Knit Beanie"),
  ("cast_02_pip.png",      "2. PIP  (Clever Sidekick)",     "Mustard Nordic Knit Sweater + Scarf", "Cap: Teal & Cream Knit Beanie"),
  ("cast_03_ren.png",      "3. REN  (Shocked Bystander)",   "Burgundy Duffle Coat + Mustard Scarf","Cap: Navy & Cream Knit Beanie"),
  ("cast_04_reindeer.png", "4. SANTA'S REINDEER (Chaser)",  "Red Velvet Saddle + Bell Harness",   "Glowing Crimson Nose + Antlers"),
  ("cast_05_santa.png",    "5. SANTA CLAUS  (Climax Twist)","Crimson Velvet Fur-Trimmed Suit",     "Cap: Classic Fluffy Santa Hat"),
]

W, H = 430, 716
PAD = 22
HEADER = 96
FOOTER = 112
COLS = 5
sheet_w = COLS * W + (COLS + 1) * PAD
sheet_h = HEADER + H + FOOTER + PAD * 2

sheet = Image.new("RGB", (sheet_w, sheet_h), (12, 19, 36))
draw = ImageDraw.Draw(sheet)

try:
    f_title = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 36)
    f_sub   = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 20)
    f_name  = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 22)
    f_info  = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 16)
except Exception:
    f_title = f_sub = f_name = f_info = ImageFont.load_default()

draw.text((PAD, 18), "CAST SHEET — AGAR SANTA KA REINDEER PEECHE PAD JAYE TO KAISE BACHE?", fill=(255, 232, 168), font=f_title)
draw.text((PAD, 62), "Script-Driven Winter Wardrobe (No Fixed Dress)  •  Winter Knit Caps & Santa Hat  •  Upgraded Ric v2 Character System", fill=(168, 196, 235), font=f_sub)

for idx, (fname, title, outfit, cap) in enumerate(cast):
    p = os.path.join(out_dir, fname)
    im = Image.open(p).convert("RGB").resize((W, H), Image.LANCZOS)
    x = PAD + idx * (W + PAD)
    y = HEADER + PAD
    # Card frame border
    draw.rectangle([x - 2, y - 2, x + W + 2, y + H + FOOTER + 2], fill=(38, 56, 92))
    sheet.paste(im, (x, y))
    # Info plate
    draw.rectangle([x, y + H, x + W, y + H + FOOTER], fill=(18, 28, 50))
    draw.text((x + 14, y + H + 12), title, fill=(255, 224, 130), font=f_name)
    draw.text((x + 14, y + H + 46), outfit, fill=(224, 236, 252), font=f_info)
    draw.text((x + 14, y + H + 74), cap, fill=(138, 212, 255), font=f_info)

out_path = os.path.join(out_dir, "christmas_cast_sheet.png")
sheet.save(out_path, "PNG")
print("CAST_SHEET_COMPLETE:", out_path)
`;
    try {
      const out = execFileSync("python3", ["-c", py], { encoding: "utf8" });
      console.log(out.trim());
    } catch (e) {
      console.error("Stitch error:", e);
    }
    setTimeout(() => server.close(() => process.exit(0)), 400);
    return;
  }
  res.writeHead(404);
  res.end("not found");
});

server.listen(8767, "127.0.0.1", () => {
  console.log("CAST_SERVER_READY on port 8767");
});
