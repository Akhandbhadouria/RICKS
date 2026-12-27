// desk_hole · STAGE 2 NUMBERED STORY FRAME CONTACT SHEETS
// Renders 24 numbered 9:16 cinema-graded story frames covering all 14 sentences
// across 2 high-res labeled contact sheets (Sheet 1: #01-#12, Sheet 2: #13-#24).
import * as THREE from "three";
import { studio } from "../../kit/cinema/studio";
import { buildDeskHoleScene, drawCaption, sentSec, totalSec } from "./scene";
import { createMultiVectorCompositor } from "./multi_vector";

interface StoryBeat {
  num: number;
  t: number;
  sentIdx: number;
  caption: string;
}

const BEATS: StoryBeat[] = [
  { num: 1, t: sentSec(0) + 0.8, sentIdx: 0, caption: "S1a: Digging a hole under desk" },
  { num: 2, t: sentSec(0) + 4.5, sentIdx: 0, caption: "S1b: Inside the secret dirt room" },
  { num: 3, t: sentSec(1) + 1.5, sentIdx: 1, caption: "S2a: Teacher paces above the hole" },
  { num: 4, t: sentSec(1) + 3.8, sentIdx: 1, caption: "S2b: Footsteps make dirt cave in" },
  { num: 5, t: sentSec(2) + 1.8, sentIdx: 2, caption: "S3a: Stacking textbooks to hold roof" },
  { num: 6, t: sentSec(2) + 4.2, sentIdx: 2, caption: "S3b: Finally putting textbooks to use" },
  { num: 7, t: sentSec(3) + 1.5, sentIdx: 3, caption: "S4a: Teacher hears scraping" },
  { num: 8, t: sentSec(3) + 4.0, sentIdx: 3, caption: "S4b: Walking straight toward desk" },
  { num: 9, t: sentSec(4) + 2.0, sentIdx: 4, caption: "S5a: Only digging while she writes" },
  { num: 10, t: sentSec(4) + 5.0, sentIdx: 4, caption: "S5b: Hiding scrape under marker" },
  { num: 11, t: sentSec(5) + 1.8, sentIdx: 5, caption: "S6a: Teacher spots giant hole" },
  { num: 12, t: sentSec(5) + 4.3, sentIdx: 5, caption: "S6b: Bends down to look inside" },

  { num: 13, t: sentSec(6) + 1.1, sentIdx: 6, caption: "S7a: Push her down the hole" },
  { num: 14, t: sentSec(6) + 3.4, sentIdx: 6, caption: "S7b: Slam floor tile over the top" },
  { num: 15, t: sentSec(6) + 5.6, sentIdx: 6, caption: "S7c: Trapping her in dirt room" },
  { num: 16, t: sentSec(7) + 1.8, sentIdx: 7, caption: "S8: She screams, everybody turns" },
  { num: 17, t: sentSec(8) + 2.0, sentIdx: 8, caption: "S9: Pile every backpack on top" },
  { num: 18, t: sentSec(9) + 2.2, sentIdx: 9, caption: "S10: Principal walks in, notices" },
  { num: 19, t: sentSec(10) + 1.8, sentIdx: 10, caption: "S11a: Science skeleton in sweater" },
  { num: 20, t: sentSec(10) + 4.6, sentIdx: 10, caption: "S11b: Fooling him from hallway" },
  { num: 21, t: sentSec(11) + 1.8, sentIdx: 11, caption: "S12: She grabs ruler & digs out" },
  { num: 22, t: sentSec(12) + 2.2, sentIdx: 12, caption: "S13a: Stack every desk on top" },
  { num: 23, t: sentSec(12) + 4.8, sentIdx: 12, caption: "S13b: Making sure it never opens" },
  { num: 24, t: totalSec() - 0.5, sentIdx: 13, caption: "S14: Never take another math test" },
];

const fmtTime = (t: number) => {
  const s = Math.max(0, t);
  const m = Math.floor(s / 60);
  const rem = (s - m * 60).toFixed(1).padStart(4, "0");
  return `${m}:${rem}`;
};

async function main() {
  const FW = 360, FH = 640;
  const gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  gl.setSize(FW, FH);
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, FW / FH, 0.05, 80);

  const world = buildDeskHoleScene(scene, camera, gl);
  const post = studio(gl, scene, camera, FW, FH);
  const comp = createMultiVectorCompositor(gl, scene, camera, FW, FH);

  const frameCanvas = document.createElement("canvas");
  frameCanvas.width = FW;
  frameCanvas.height = FH;
  const fctx = frameCanvas.getContext("2d")!;

  const snaps: { beat: StoryBeat; dataUrl: string }[] = [];

  for (const beat of BEATS) {
    const { actors, focus } = world.update(beat.t);
    comp.updateShadows(actors);
    post(focus);
    await comp.composite(actors);

    fctx.clearRect(0, 0, FW, FH);
    fctx.drawImage(gl.domElement, 0, 0, FW, FH);
    drawCaption(fctx, beat.t, FW, FH);

    snaps.push({ beat, dataUrl: frameCanvas.toDataURL("image/jpeg", 0.9) });
  }

  const loadImg = (src: string) =>
    new Promise<HTMLImageElement>((resolve) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.src = src;
    });

  // Render 2 contact sheets of 12 panels each (4 cols × 3 rows)
  for (let sheetIdx = 0; sheetIdx < 2; sheetIdx++) {
    const slice = snaps.slice(sheetIdx * 12, sheetIdx * 12 + 12);
    const cols = 4, rows = 3;
    const pad = 28, headerH = 88, gapX = 18, gapY = 20;
    const cellW = 320, cellH = Math.round((cellW * 16) / 9); // 320×569
    const labelH = 44;
    const W = pad * 2 + cols * cellW + (cols - 1) * gapX;
    const H = headerH + rows * (cellH + labelH) + (rows - 1) * gapY + pad;

    const out = document.createElement("canvas");
    out.width = W;
    out.height = H;
    const ctx = out.getContext("2d")!;

    ctx.fillStyle = "#F7F4EA";
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "#176963";
    ctx.font = "bold 18px Arial, sans-serif";
    ctx.fillText(
      `DESK HOLE (@plottwist2407)   /   STAGE 2: STORY FRAME APPROVAL   /   SHEET ${sheetIdx + 1} OF 2`,
      pad,
      36
    );
    ctx.fillStyle = "#172632";
    ctx.font = "bold 30px Arial, sans-serif";
    ctx.fillText(
      sheetIdx === 0
        ? "Frames #01–#12  (Sentences 1–6: Digging, Cave-in, Textbooks, Whiteboard, Spotting Hole)"
        : "Frames #13–#24  (Sentences 7–14: Push & Tile, Screams, Backpacks, Principal, Skeleton, Desk Stack)",
      pad,
      72
    );

    const imgs = await Promise.all(slice.map((s) => loadImg(s.dataUrl)));
    slice.forEach((item, i) => {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const x = pad + c * (cellW + gapX);
      const y = headerH + r * (cellH + labelH + gapY);

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, y, cellW, cellH, 10);
      ctx.clip();
      ctx.drawImage(imgs[i], x, y, cellW, cellH);
      ctx.restore();

      ctx.strokeStyle = "#1E2B34";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(x, y, cellW, cellH, 10);
      ctx.stroke();

      // Number + Timestamp pill top-left
      ctx.fillStyle = "rgba(18, 28, 36, 0.85)";
      ctx.beginPath();
      ctx.roundRect(x + 10, y + 10, 128, 30, 8);
      ctx.fill();
      ctx.fillStyle = "#FFDA45";
      ctx.font = "bold 16px Arial, sans-serif";
      ctx.fillText(`#${String(item.beat.num).padStart(2, "0")}`, x + 20, y + 31);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 14px Arial, sans-serif";
      ctx.fillText(fmtTime(item.beat.t), x + 66, y + 30);

      // Narration caption bar below panel
      ctx.fillStyle = "#172632";
      ctx.font = "bold 14px Arial, sans-serif";
      ctx.fillText(item.beat.caption, x + 4, y + cellH + 22, cellW - 8);
    });

    const blob = await new Promise<Blob>((resolve) => out.toBlob((b) => resolve(b!), "image/jpeg", 0.91));
    await fetch(`/sheet_${sheetIdx + 1}`, { method: "POST", body: blob });
  }

  await fetch("/done", { method: "POST", body: "ok" });
}

main().catch((e) => fetch("/error", { method: "POST", body: String(e) + "\n" + (e?.stack ?? "") }));
