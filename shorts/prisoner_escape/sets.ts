// prisoner_escape · THE SETS: Cell 04, Block A Corridor, Security Control Room, and Hidden Escape Corner on ONE connected map.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { worldMat } from "../../kit/light";
import { paintedWood, paintedStone, paintedMetal } from "../../kit/painted_wood";
import { inkOutline } from "../../kit/ink";
import { sign } from "../../kit/film/sign";
import { buildLand, treeBelt } from "../../kit/land";
import { PLACES, LAND, MAINLAND, CELL, CTRL, blanketAt, monitorModeAt, wordOf } from "./layout";

const M = (c: string, o?: { shine?: number; rough?: number }) => worldMat(c, o);
const place = (g: THREE.Object3D, p: readonly number[]) => { g.position.set(p[0], p[1], p[2]); return g; };

/** Dynamic CCTV monitor texture: draws empty cell, repeating loop alert, or override splice */
function makeMonitorCanvas() {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 320;
  const ctx = c.getContext("2d")!;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  let lastKey = "";

  const draw = (F: number, mode: 0 | 1 | 2) => {
    const sec = Math.floor(F / 30);
    const blink = Math.floor(F / 15) % 2;
    const key = `${mode}_${mode === 1 ? Math.floor(F / 6) % 4 : sec % 3}_${blink}`;
    if (key === lastKey) return;
    lastKey = key;

    // Dark phosphor CCTV background
    ctx.fillStyle = mode === 2 ? "#150e14" : "#0b1a14";
    ctx.fillRect(0, 0, 512, 320);

    // Subtle CCTV scanlines
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    for (let y = 0; y < 320; y += 6) ctx.fillRect(0, y, 512, 2);

    if (mode === 0 || mode === 1) {
      // Stylized green-tinted CCTV view of an EMPTY CELL (empty bed on left, bars on right)
      ctx.strokeStyle = "#3ce89a";
      ctx.lineWidth = 3;
      // Back wall & floor perspective
      ctx.strokeRect(48, 46, 416, 220);
      // Empty bunk bed frame on left
      ctx.fillStyle = "#163b2b";
      ctx.fillRect(72, 168, 175, 68);
      ctx.strokeRect(72, 168, 175, 68);
      // Flat empty pillow (clearly NO prisoner in bed!)
      ctx.fillStyle = "#265c44";
      ctx.fillRect(82, 152, 46, 16);
      // Iron cell bars on right
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = "#287a56";
        ctx.fillRect(298 + i * 26, 46, 6, 220);
      }
      // Header overlay
      ctx.fillStyle = "#62ffb8";
      ctx.font = "bold 22px monospace";
      ctx.fillText("CAM-04  CELL BLOCK A", 20, 32);
      // Blinking REC dot
      if (blink) {
        ctx.fillStyle = "#ff3b3b";
        ctx.beginPath(); ctx.arc(432, 24, 9, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#e8fff2";
      ctx.fillText("REC", 448, 32);

      // Timestamp (freezes/loops in mode 1!)
      const loopT = mode === 1 ? `00:00:0${Math.floor(F / 12) % 4}` : `00:0${(sec % 9)}:1${sec % 6}`;
      ctx.fillStyle = mode === 1 ? "#ffd23f" : "#62ffb8";
      ctx.font = "bold 24px monospace";
      ctx.fillText(loopT, 20, 298);

      if (mode === 0) {
        ctx.fillStyle = "#ff5c5c";
        ctx.font = "bold 26px sans-serif";
        ctx.fillText("STATUS: EMPTY", 268, 298);
      } else {
        // Glitch bar + LOOPING alert
        const gy = 60 + ((F * 19) % 180);
        ctx.fillStyle = "rgba(255, 210, 63, 0.35)";
        ctx.fillRect(0, gy, 512, 14);
        ctx.fillStyle = "#ffd23f";
        ctx.fillRect(195, 268, 295, 38);
        ctx.fillStyle = "#161214";
        ctx.font = "bold 24px sans-serif";
        ctx.fillText("LOOPING CLIP  ↺", 232, 295);
      }
    } else {
      // Mode 2: Manipulated footage override UI
      ctx.strokeStyle = "#ff4a5a";
      ctx.lineWidth = 4;
      ctx.strokeRect(16, 16, 480, 288);
      ctx.fillStyle = "#ff4a5a";
      ctx.fillRect(16, 16, 480, 48);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 26px sans-serif";
      ctx.fillText("FEED OVERRIDE: ACTIVE", 84, 49);

      // Spliced timeline bars
      ctx.fillStyle = "#253042";
      ctx.fillRect(42, 100, 428, 36);
      ctx.fillStyle = "#39d4ff";
      ctx.fillRect(42, 100, 150, 36);
      ctx.fillStyle = "#ffd23f";
      ctx.fillRect(198, 100, 150, 36);
      ctx.fillStyle = "#ff4a5a";
      ctx.fillRect(354, 100, 116, 36);

      ctx.fillStyle = "#f4f7fb";
      ctx.font = "bold 20px monospace";
      ctx.fillText("CAM-04  ->  FAKE LOOP", 118, 184);
      ctx.fillStyle = "#39d4ff";
      ctx.fillText("USER: SEC_TECH_01", 136, 224);
      ctx.fillStyle = blink ? "#ff5c5c" : "#ffd23f";
      ctx.font = "bold 22px monospace";
      ctx.fillText("STATUS: MANIPULATED", 118, 272);
    }
    tex.needsUpdate = true;
  };
  draw(0, 0);
  return { tex, draw };
}

/** Painted quilted blanket texture: deep prison-blue woven quilt with soft stitching & trim */
function makeBlanketTex() {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#3c5e88";
  g.fillRect(0, 0, 512, 512);

  // Subtle woven fabric variation
  g.fillStyle = "rgba(255,255,255,0.04)";
  for (let y = 0; y < 512; y += 8) g.fillRect(0, y, 512, 3);
  for (let x = 0; x < 512; x += 8) g.fillRect(x, 0, 2, 512);

  // Soft quilted diamond stitching lines
  g.strokeStyle = "rgba(22, 36, 56, 0.34)";
  g.lineWidth = 3;
  const step = 64;
  for (let i = -512; i <= 1024; i += step) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 512, 512); g.stroke();
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i - 512, 512); g.stroke();
  }
  // Soft highlight ridge beside stitch seams
  g.strokeStyle = "rgba(175, 205, 240, 0.18)";
  g.lineWidth = 2;
  for (let i = -512; i <= 1024; i += step) {
    g.beginPath(); g.moveTo(i + 4, 0); g.lineTo(i + 516, 512); g.stroke();
  }

  // Woven darker trim band near top & bottom edges
  g.fillStyle = "#2b4668";
  g.fillRect(0, 0, 512, 26);
  g.fillRect(0, 486, 512, 26);
  g.fillStyle = "#d9e3f0";
  g.fillRect(0, 30, 512, 7);
  g.fillRect(0, 475, 512, 7);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Sculpted draped 3D quilted blanket with:
 * - Organic central sleeping-body mound (torso + knee contour)
 * - Soft longitudinal & diagonal fabric folds
 * - Curved side overhangs draping down over the left & right edges of the mattress
 * - Rolled folded cream/white top sheet cuff along the chest edge
 */
function buildDrapedBlanket() {
  const grp = new THREE.Group();
  const halfMatW = 0.54;
  const drapeDrop = 0.25;
  const lenZ = 1.32;
  const thick = 0.042;

  const clothPoint = (u: number, w: number): [number, number, number] => {
    const au = Math.abs(u);
    const sgn = u < 0 ? -1 : 1;
    const z = w * lenZ;
    let x: number;
    let y: number;

    if (au <= 0.34) {
      const frac = au / 0.34;
      x = sgn * frac * halfMatW;
      const bodyAcross = Math.exp(-Math.pow(frac / 0.62, 2));
      const bodyAlong = Math.sin(Math.max(0, Math.min(1, (w + 0.52) / 1.02)) * Math.PI);
      const kneeBump = 0.045 * Math.exp(-Math.pow((w - 0.18) / 0.22, 2));
      const mound = (0.21 * Math.pow(bodyAlong, 0.65) + kneeBump) * bodyAcross;
      const folds = (0.014 * Math.sin(w * 15 + u * 9) + 0.010 * Math.cos(w * 9 - u * 13)) * (0.4 + 0.6 * frac);
      y = 0.02 + mound + folds;
    } else {
      const t = (au - 0.34) / 0.16;
      const curve = Math.sin(t * Math.PI * 0.5);
      const ripple = 0.014 * Math.sin(w * 16 + sgn * 1.1) * t;
      x = sgn * (halfMatW + 0.045 * curve + ripple);
      y = 0.02 - drapeDrop * Math.pow(t, 1.35) + 0.008 * Math.cos(w * 12) * t;
    }

    if (w > 0.38) {
      const ft = (w - 0.38) / 0.12;
      y -= 0.11 * ft * ft;
    }
    return [x, y, z];
  };

  const geo = new THREE.BoxGeometry(1, 1, 1, 34, 2, 28);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i);
    const v = pos.getY(i);
    const w = pos.getZ(i);
    const [cx, cy, cz] = clothPoint(u, w);
    const sideMix = Math.max(0, (Math.abs(u) - 0.34) / 0.16);
    const nx = (u < 0 ? -1 : 1) * sideMix;
    const ny = 1 - sideMix * 0.85;
    const nLen = Math.hypot(nx, ny) || 1;
    const off = (v + 0.5) * thick;
    pos.setXYZ(i, cx + (nx / nLen) * off, cy + (ny / nLen) * off, cz);
  }
  geo.computeVertexNormals();

  const quiltMat = new THREE.MeshStandardMaterial({
    map: makeBlanketTex(),
    roughness: 0.9,
    metalness: 0.0,
  });
  const quilt = new THREE.Mesh(geo, quiltMat);
  quilt.castShadow = true; quilt.receiveShadow = true;
  grp.add(quilt);

  // Folded soft white/cream top sheet cuff tucked over the chest edge (w = -0.50)
  const cuffGeo = new THREE.BoxGeometry(1, 1, 1, 32, 2, 6);
  const cpos = cuffGeo.attributes.position;
  for (let i = 0; i < cpos.count; i++) {
    const u = cpos.getX(i);
    const v = cpos.getY(i);
    const w = -0.50 + (cpos.getZ(i) + 0.5) * 0.14;
    const [cx, cy, cz] = clothPoint(u, w);
    const sideMix = Math.max(0, (Math.abs(u) - 0.34) / 0.16);
    const nx = (u < 0 ? -1 : 1) * sideMix;
    const ny = 1 - sideMix * 0.85;
    const nLen = Math.hypot(nx, ny) || 1;
    const puff = Math.sin((cpos.getZ(i) + 0.5) * Math.PI) * 0.022;
    const off = thick * 0.72 + (v + 0.5) * 0.036 + puff;
    cpos.setXYZ(i, cx + (nx / nLen) * off, cy + (ny / nLen) * off, cz - 0.015);
  }
  cuffGeo.computeVertexNormals();
  const cuff = new THREE.Mesh(cuffGeo, M("#f1ede3", { rough: 0.92 }));
  cuff.castShadow = true; cuff.receiveShadow = true;
  grp.add(cuff);

  return grp;
}

/** Cell 04: open +z front, stone walls, bunk bed with animated blanket, barred back window, CCTV camera */
function buildCell() {
  const g = new THREE.Group(), B = new Builder();
  const { w, d, h } = CELL;
  const wall = paintedStone({ base: "#9fa4ab", metres: 2.8, cracks: 8, seed: 12 });
  const floor = paintedStone({ base: "#767c85", metres: 2.2, cracks: 5, seed: 19 });
  const iron = paintedMetal("#2a303a");
  const wood = paintedWood({ base: "#8b6343", width: 0.16, metres: 1.4 });

  // Floor, back wall, left & right walls, roof header beam (front +z stays open for camera!)
  B.box(w, 0.16, d, floor, 0, 0.08, 0);
  B.box(w, h, 0.24, wall, 0, h / 2, -d / 2);
  B.box(0.24, h, d, wall, -w / 2, h / 2, 0);
  B.box(0.24, h, d, wall, w / 2, h / 2, 0);
  // Roof slab (recessed slightly so crane shots see in cleanly)
  B.box(w + 0.3, 0.22, d * 0.72, wall, 0, h + 0.11, -d * 0.14);
  // Front lintel header
  B.box(w + 0.2, 0.38, 0.28, paintedStone({ base: "#676e78", metres: 2 }), 0, h - 0.19, d / 2 - 0.08);

  // Iron cell bars along left & right edges of the front opening (center 2.8m stays clear for camera!)
  for (const bx of [-2.35, -2.05, -1.75, 1.75, 2.05, 2.35]) {
    B.cyl(0.035, h - 0.3, iron, bx, (h - 0.3) / 2, d / 2 - 0.08, [0, 0, 0], 10);
  }
  // Sliding bar lock box on right edge
  B.box(0.24, 0.36, 0.16, iron, 1.68, 1.25, d / 2 - 0.08);
  B.box(0.08, 0.12, 0.08, M("#e0b84a"), 1.68, 1.25, d / 2 + 0.02);

  // Barred back window high on back wall
  B.box(1.3, 0.85, 0.14, M("#1d2b3e"), 0.75, 2.35, -d / 2 + 0.08);
  for (let i = -2; i <= 2; i++) B.cyl(0.022, 0.85, iron, 0.75 + i * 0.22, 2.35, -d / 2 + 0.14, [0, 0, 0], 8);

  // Steel Bunk Bed on left (-1.25, -0.55)
  B.box(1.15, 0.12, 2.1, iron, -1.25, 0.56, -0.55);
  B.box(1.06, 0.22, 1.98, M("#dfe4ec"), -1.25, 0.73, -0.55); // mattress
  for (const [lx, lz] of [[-1.78, -1.55], [-0.72, -1.55], [-1.78, 0.45], [-0.72, 0.45]]) {
    B.cyl(0.035, 0.85, iron, lx, 0.42, lz, [0, 0, 0], 8);
  }
  // Small wooden stool & shelf on right wall
  B.box(0.55, 0.08, 0.45, wood, 1.75, 0.55, -1.35);
  B.cyl(0.04, 0.55, iron, 1.75, 0.27, -1.35, [0, 0, 0], 8);
  B.box(0.28, 0.1, 1.2, wood, 2.35, 1.55, -0.6);

  // Wall-mounted CCTV camera in back-right corner
  B.box(0.28, 0.18, 0.42, M("#dce1e8"), 2.1, 2.95, -1.75, 0, [0.35, -0.55, 0]);
  B.cyl(0.055, 0.12, iron, 1.95, 2.88, -1.56, [Math.PI / 2 + 0.35, 0, 0.55], 10);

  g.add(B.done());

  // Plump sculpted cartoon pillow (soft rounded corners + gentle center head-indent)
  const pillowGeo = new THREE.SphereGeometry(1, 28, 20);
  const pp = pillowGeo.attributes.position;
  for (let i = 0; i < pp.count; i++) {
    const nx = pp.getX(i), ny = pp.getY(i), nz = pp.getZ(i);
    // Softly square off corners like a real pillow while keeping plump rounded edges
    const sx = Math.sign(nx) * Math.pow(Math.abs(nx), 0.76) * 0.44;
    const sz = Math.sign(nz) * Math.pow(Math.abs(nz), 0.78) * 0.24;
    const indent = ny > 0 ? 1 - 0.22 * Math.exp(-(nx * nx * 2.8 + nz * nz * 2.8)) : 1;
    const sy = ny * 0.105 * indent;
    pp.setXYZ(i, sx, sy, sz);
  }
  pillowGeo.computeVertexNormals();
  const pillow = new THREE.Mesh(pillowGeo, M("#f4f0e6", { rough: 0.92 }));
  pillow.position.set(-1.25, 0.91, -1.26);
  pillow.castShadow = true; pillow.receiveShadow = true;
  g.add(pillow);

  // Blinking red LED on the CCTV camera
  const ledMat = new THREE.MeshBasicMaterial({ color: "#ff2a2a" });
  const cctvLed = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), ledMat);
  cctvLed.position.set(1.92, 2.96, -1.52);
  g.add(cctvLed);

  // Sculpted draped quilted blanket + folded top cuff (organic fabric folds & mattress side overhangs)
  const blanket = buildDrapedBlanket();
  blanket.position.set(-1.25, 0.84, -0.18);
  g.add(blanket);

  // Warm overhead cell lamp (practical light source!)
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffe7a8" }));
  bulb.position.set(0, h - 0.25, -0.2);
  g.add(bulb);
  const cellLight = new THREE.PointLight("#ffd68a", 6, 12, 1.4);
  cellLight.position.set(0, h - 0.5, 0.2);
  g.add(cellLight);

  // Painted sign above entrance
  const s = sign("CELL 04", 1.35, 0.38);
  s.position.set(0, h - 0.18, d / 2 + 0.08);
  g.add(s);

  inkOutline(g, { width: 0.022, min: 2, max: 6 });
  return { g, blanket, cctvLed, cellLight };
}

/** Prison Corridor connecting Cell 04 to Security Control Room */
function buildCorridor() {
  const g = new THREE.Group(), B = new Builder();
  const stone = paintedStone({ base: "#8b929c", metres: 3, cracks: 7, seed: 31 });
  const floor = paintedStone({ base: "#6f7580", metres: 2.4, cracks: 4, seed: 33 });
  const iron = paintedMetal("#2f3640");

  // Stone walkway connecting Cell 04 (x=-6.5) to Control Room (x=+6.5)
  B.box(13.5, 0.14, 4.6, floor, 0, 0.07, 0);
  // Back wall with concrete pilasters
  B.box(13.5, 3.6, 0.28, stone, 0, 1.8, -2.2);
  for (const px of [-4.5, -1.5, 1.5, 4.5]) {
    B.box(0.42, 3.7, 0.45, paintedStone({ base: "#6d7480", metres: 2 }), px, 1.85, -2.05);
  }
  // Low safety railing along back-front edge
  B.box(12.5, 0.06, 0.06, iron, 0, 0.95, -1.9);
  g.add(B.done());

  // Warm wall sconces
  for (const lx of [-2.8, 2.8]) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffe39a" }));
    lamp.position.set(lx, 2.65, -1.88);
    g.add(lamp);
  }
  const corrLight = new THREE.PointLight("#ffcf86", 5, 14, 1.4);
  corrLight.position.set(0, 2.9, 0.5);
  g.add(corrLight);

  const s = sign("BLOCK A", 1.5, 0.42);
  s.position.set(0, 3.15, -1.95);
  g.add(s);

  inkOutline(g, { width: 0.024, min: 2, max: 6 });
  return { g, corrLight };
}

/** Security Control Room with dynamic CCTV monitor, server racks, and spliced override cable */
function buildControlRoom() {
  const g = new THREE.Group(), B = new Builder();
  const { w, d, h } = CTRL;
  const wall = paintedStone({ base: "#6f7b8a", metres: 2.6, cracks: 5, seed: 55 });
  const floor = paintedStone({ base: "#57606b", metres: 2.2, cracks: 3, seed: 57 });
  const deskMat = paintedMetal("#2f3948");
  const rackMat = paintedMetal("#202630");

  B.box(w, 0.16, d, floor, 0, 0.08, 0);
  B.box(w, h, 0.24, wall, 0, h / 2, -d / 2);
  B.box(0.24, h, d, wall, -w / 2, h / 2, 0);
  B.box(0.24, h, d * 0.55, wall, w / 2, h / 2, -d * 0.22); // open right side toward escape corner
  B.box(w + 0.3, 0.22, d * 0.72, wall, 0, h + 0.11, -d * 0.14);

  // Control Console Desk
  B.box(4.2, 0.96, 1.05, deskMat, 0, 0.56, -0.95);
  // Keyboard & control buttons on desk
  B.box(1.0, 0.06, 0.36, M("#1d222b"), 0, 1.07, -0.7);
  B.box(0.32, 0.06, 0.24, M("#d8433a"), 0.85, 1.07, -0.72);
  B.box(0.32, 0.06, 0.24, M("#39a86b"), 1.25, 1.07, -0.72);

  // Monitor bezels (Center main monitor + 2 side monitors)
  B.box(1.95, 1.28, 0.14, rackMat, 0, 1.72, -1.22);
  B.box(1.05, 0.82, 0.12, rackMat, -1.62, 1.62, -1.08, 0, [0, 0.28, 0]);
  B.box(1.05, 0.82, 0.12, rackMat, 1.62, 1.62, -1.08, 0, [0, -0.28, 0]);

  // Server rack on back-left
  B.box(0.85, 2.3, 0.7, rackMat, -2.35, 1.22, -1.5);
  for (let i = 0; i < 5; i++) {
    B.box(0.55, 0.06, 0.05, M(i % 2 ? "#39d4ff" : "#44e07a"), -2.35, 0.65 + i * 0.34, -1.12);
  }

  // Red spliced override cable running from desk to the right (toward technician!)
  B.box(2.2, 0.06, 0.06, M("#e03838"), 2.1, 0.22, -0.85);
  g.add(B.done());

  // Dynamic Center Security Monitor Screen
  const mon = makeMonitorCanvas();
  const mainScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.78, 1.1),
    new THREE.MeshBasicMaterial({ map: mon.tex })
  );
  mainScreen.position.set(0, 1.72, -1.14);
  g.add(mainScreen);

  // Side decorative CCTV screens
  const sideMatL = new THREE.MeshBasicMaterial({ color: "#153d30" });
  const sideL = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.68), sideMatL);
  sideL.position.set(-1.59, 1.62, -1.01); sideL.rotation.y = 0.28; g.add(sideL);
  const sideR = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.68), new THREE.MeshBasicMaterial({ color: "#173245" }));
  sideR.position.set(1.59, 1.62, -1.01); sideR.rotation.y = -0.28; g.add(sideR);

  // Cool monitor glow + warm ceiling light
  const ctrlLight = new THREE.PointLight("#78d8ff", 6, 12, 1.4);
  ctrlLight.position.set(0, 2.4, 0.2);
  g.add(ctrlLight);

  const s = sign("SECURITY", 1.8, 0.45);
  s.position.set(0, h - 0.22, d / 2 - 0.15);
  g.add(s);

  inkOutline(g, { width: 0.022, min: 2, max: 6 });
  return { g, mon, ctrlLight };
}

/** Secret Escape Corner behind Control Room: getaway duffel bag, laptop override box, cut fence */
function buildEscapeCorner() {
  const g = new THREE.Group(), B = new Builder();
  const stone = paintedStone({ base: "#787e88", metres: 2.5, cracks: 6, seed: 71 });
  const iron = paintedMetal("#282e38");

  // Concrete pad & wooden shipping crate
  B.box(4.8, 0.14, 4.2, stone, 0, 0.07, 0);
  B.box(1.1, 0.85, 0.9, paintedWood({ base: "#9a7148", width: 0.18, metres: 1.3 }), 1.2, 0.5, -0.7);
  // Open override laptop on crate
  B.box(0.55, 0.05, 0.4, iron, 1.15, 0.96, -0.68);
  B.box(0.55, 0.36, 0.04, M("#39d4ff"), 1.15, 1.14, -0.86, 0, [-0.2, 0, 0]);
  // Packed getaway duffel bag
  B.box(0.85, 0.45, 0.45, M("#262b35"), 0.85, 0.36, 0.55, 0.05);
  B.box(0.88, 0.08, 0.48, M("#e0a422"), 0.85, 0.52, 0.55);
  // Perimeter fence posts with a wide cut gap in the middle!
  for (const fx of [-2.0, -1.1, 1.4, 2.2]) {
    B.cyl(0.05, 2.6, iron, fx, 1.3, -1.9, [0, 0, 0], 8);
  }
  B.box(1.1, 2.2, 0.06, M("#4c5563"), -1.55, 1.2, -1.9);
  B.box(1.0, 2.2, 0.06, M("#4c5563"), 1.8, 1.2, -1.9);
  g.add(B.done());

  // Dramatic spotlight that turns on during the reveal!
  const spot = new THREE.PointLight("#ffd678", 7, 14, 1.3);
  spot.position.set(0, 3.4, 1.2);
  g.add(spot);

  const s = sign("EXIT", 1.1, 0.38);
  s.position.set(0.15, 2.4, -1.85);
  g.add(s);

  inkOutline(g, { width: 0.022, min: 2, max: 6 });
  return { g, spot };
}

/** Background prison watchtower & perimeter wall */
function buildWatchtower() {
  const g = new THREE.Group(), B = new Builder();
  const stone = paintedStone({ base: "#8b9099", metres: 3, cracks: 8, seed: 91 });
  const iron = paintedMetal("#2b313c");
  B.box(3.2, 11, 3.2, stone, 0, 5.5, 0);
  B.box(4.2, 0.35, 4.2, iron, 0, 11.15, 0);
  B.box(3.4, 2.2, 3.4, M("#5c6573"), 0, 12.4, 0);
  B.box(4.4, 0.35, 4.4, iron, 0, 13.65, 0);
  // Perimeter walls stretching behind the compound
  B.box(65, 4.4, 0.6, stone, 12, 2.2, 0);
  g.add(B.done());
  inkOutline(g, { width: 0.03, min: 2, max: 6 });
  return g;
}

export const mountSets = (root: THREE.Group) => {
  const world = buildLand({
    bounds: MAINLAND, height: LAND, shore: "+z",
    roads: [{ a: [-24, 6.2], b: [56, 6.2] }],
    hills: [
      [-45, -140, 110, 36, 60, "#638f52"],
      [60, -180, 140, 48, 70, "#5a824d"],
      [145, -140, 100, 34, 60, "#608a50"],
    ],
    poles: { from: [-22, -16], to: [72, -16] },
    trees: [
      ["oak", 2, -14, -8, 8.5], ["poplar", 3, -18, 2, 10.5],
      ["birch", 1, 34, -12, 9], ["linden", 4, 38, 0, 9.5],
      ...treeBelt([-65, -55], [115, -55], 16),
    ],
    bushes: [[1, -8, 2, 1.2], [2, 31, 1.5, 1.1], [3, -10, -6, 1.3]],
    clouds: [[-260, 250, -800, 500, 3], [180, 290, -1000, 620, 5], [520, 230, -760, 460, 8]],
  });
  root.add(world.g);

  const cell = buildCell();
  const corridor = buildCorridor();
  const control = buildControlRoom();
  const escape = buildEscapeCorner();
  const tower = buildWatchtower();

  root.add(
    place(cell.g, PLACES.cell),
    place(corridor.g, PLACES.corridor),
    place(control.g, PLACES.control),
    place(escape.g, PLACES.escape),
    place(tower, [-6, LAND, -11]),
  );

  const revealF = wordOf(14, "technician");
  return {
    update: (F: number, night: number, cam: THREE.Camera) => {
      world.update(F, night, cam);
      // Animate sculpted blanket: neatly folded at foot of bed when empty, pulled up over chest when sleeping
      const bk = blanketAt(F);
      const breath = bk > 0.5 ? Math.sin(F * 0.12) * 0.025 : 0;
      cell.blanket.position.z = 0.08 - 0.24 * bk;
      cell.blanket.position.y = 0.84;
      cell.blanket.scale.set(1, 0.55 + 0.45 * bk + breath, 0.56 + 0.44 * bk);
      // Blink CCTV LED
      cell.cctvLed.visible = Math.floor(F / 15) % 2 === 0;
      // Practical lamps brighten at night
      const lampBoost = 0.45 + 0.85 * night;
      cell.cellLight.intensity = 6.5 * lampBoost;
      corridor.corrLight.intensity = 5.5 * lampBoost;
      control.ctrlLight.intensity = 6.5 * lampBoost;
      escape.spot.intensity = F >= revealF - 15 ? 8.5 : 2.5;
      // Update dynamic security monitor canvas
      control.mon.draw(F, monitorModeAt(F));
    },
  };
};
