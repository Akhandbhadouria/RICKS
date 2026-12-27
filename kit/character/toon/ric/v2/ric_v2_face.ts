// Isolated R&D: Upgraded Ric v2 1024x1024 Vector Face Renderer
// Adds specular eye catchlights, crisp slanted expressive eyelids, adaptive blush,
// rich talking mouths with teeth & tongue, and canonical mood presets.
import * as THREE from "three";
import type { Face } from "../../../skeleton";
import type { V5Mustache } from "../../look5";
import { RIC_INK_HEX } from "./ric_v2_shader";

export type RicMood =
  | "neutral"
  | "smile"
  | "surprised"
  | "squint"
  | "determined"
  | "angry"
  | "sad"
  | "blink"
  | "talk";

export const MOOD_FACES: Record<RicMood, Face> = {
  neutral: { eyes: "open", lid: 0, mouth: "smirk", brows: { ang: 0, height: 0 } },
  smile: { eyes: "open", lid: 0, mouth: "smile", mouthOpen: 0.7, brows: { ang: 0.08, height: 0.015 } },
  surprised: { eyes: "O", mouth: "o", mouthOpen: 1.0, pupil: 0.6, brows: { ang: 0.16, height: 0.04 } },
  squint: { eyes: "open", lid: 0.46, mouth: "smirk", brows: { ang: -0.14, height: -0.015 } },
  determined: { eyes: "open", lid: 0.34, mouth: "flat", brows: { ang: -0.32, height: -0.02 } },
  angry: { eyes: "open", lid: 0.38, mouth: "teeth", brows: { ang: -0.44, height: -0.028 }, flush: 0.65 },
  sad: { eyes: "open", lid: 0.30, mouth: "dfrown", brows: { ang: 0.34, height: 0.015 } },
  blink: { eyes: "line", blink: 1, mouth: "smirk", brows: { ang: 0, height: -0.008 } },
  talk: {
    eyes: "open",
    lid: 0,
    mouth: "talk",
    talk: { w: 0.16, h: 0.14, teeth: true, tongue: true },
    brows: { ang: 0.06, height: 0.012 },
  },
};

const faceCacheV2 = new Map<string, THREE.CanvasTexture>();

export interface RicV2FaceOpts {
  mustache?: V5Mustache;
  hairColor?: string;
  glasses?: boolean;
  sweat?: boolean;
  intense?: boolean;
  lashes?: boolean;
  vampire?: boolean;
  skinColor?: string;
}

export function getFaceTexV2(
  f: Face & { brow?: number },
  opts: RicV2FaceOpts = {},
): THREE.CanvasTexture {
  const mustache = opts.mustache ?? "none";
  const hairColor = opts.hairColor ?? "#2d2040";
  const glasses = !!opts.glasses;
  const sweat = !!opts.sweat;
  const intense = !!opts.intense;
  const lashes = !!opts.lashes;
  const vampire = !!opts.vampire;
  const skinColor = opts.skinColor ?? "#f2cdb0";

  const key = JSON.stringify([
    f.eyes,
    f.lid,
    Math.round((f.blink ?? 0) * 20),
    f.glint,
    !!f.shades,
    f.mouth,
    f.mouthOpen ? Math.round(f.mouthOpen * 20) : 0,
    f.mouthScale,
    f.mouthX,
    f.mouthTilt,
    f.talk,
    f.brows,
    f.look,
    f.pupil,
    f.brow,
    Math.round((f.flush ?? 0) * 10),
    mustache,
    hairColor,
    glasses,
    sweat,
    intense,
    lashes,
    vampire,
    skinColor,
  ]);
  const cached = faceCacheV2.get(key);
  if (cached) return cached;
  if (faceCacheV2.size > 240) {
    faceCacheV2.forEach((t) => t.dispose());
    faceCacheV2.clear();
  }

  const S = 1024;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const X = (x: number) => S / 2 + x * S;
  const Yc = (y: number) => S / 2 - y * S;
  const L = (d: number) => d * S;

  const ink = RIC_INK_HEX;
  const look = f.look ?? [0, 0];
  const blink = f.blink ?? 0;
  const shock = intense || f.eyes === "O" || (f.pupil ?? 1) < 0.75;
  const eyeY = -0.054;
  const sep = 0.138;

  // 1. Anger / embarrassment flush wash on forehead
  const fl = Math.round((f.flush ?? 0) * 10) / 10;
  if (fl > 0) {
    g.save();
    const gr = g.createLinearGradient(0, Yc(0.42), 0, Yc(-0.18));
    gr.addColorStop(0, `rgba(215, 42, 42, ${0.48 * fl})`);
    gr.addColorStop(0.55, `rgba(235, 72, 65, ${0.24 * fl})`);
    gr.addColorStop(1, "rgba(235, 72, 65, 0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, S, S);
    g.restore();
  }

  // 2. Soft natural warm cheek blush (or subtle cool gothic contour for vampire)
  if (vampire) {
    for (const side of [-1, 1]) {
      g.save();
      g.translate(X(side * 0.265), Yc(-0.145));
      g.scale(1, 0.52);
      const contour = g.createRadialGradient(0, 0, 0, 0, 0, L(0.135));
      contour.addColorStop(0, "rgba(102, 92, 118, 0.22)");
      contour.addColorStop(1, "rgba(102, 92, 118, 0)");
      g.fillStyle = contour;
      g.fillRect(-160, -160, 320, 320);
      g.restore();
    }
  } else {
    const blushAlpha = lashes ? 0.34 : f.mouth === "smile" || f.mouth === "laugh" ? 0.30 : 0.22;
    for (const side of [-1, 1]) {
      g.save();
      g.translate(X(side * 0.275), Yc(-0.138));
      g.scale(1, 0.58);
      const blush = g.createRadialGradient(0, 0, 0, 0, 0, L(0.145));
      blush.addColorStop(0, `rgba(214, 106, 90, ${blushAlpha})`);
      blush.addColorStop(1, "rgba(214, 106, 90, 0)");
      g.fillStyle = blush;
      g.fillRect(-160, -160, 320, 320);
      g.restore();
    }
  }

  // 3. Eyes with specular catchlights + crisp slanted expressive eyelids
  for (const side of [-1, 1]) {
    const cx = side * sep + look[0] * 0.018;
    const cy = eyeY - look[1] * 0.014;
    g.save();
    g.translate(X(cx), Yc(cy));

    if (blink < 0.85 && blink > 0.01) g.scale(1, 1 - blink * 0.92);

    if (f.eyes === "line" || blink >= 0.85) {
      g.strokeStyle = ink;
      g.lineWidth = L(0.026);
      g.lineCap = "round";
      g.beginPath();
      g.arc(0, -L(0.01), L(0.056), Math.PI * 0.12, Math.PI * 0.88);
      g.stroke();
    } else if (f.eyes === "arc") {
      g.strokeStyle = ink;
      g.lineWidth = L(0.026);
      g.lineCap = "round";
      g.beginPath();
      g.arc(0, L(0.02), L(0.056), Math.PI * 1.15, Math.PI * 1.85);
      g.stroke();
    } else if (f.eyes === "chevron") {
      g.strokeStyle = ink;
      g.lineWidth = L(0.026);
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(-side * L(0.045), -L(0.032));
      g.lineTo(side * L(0.035), 0);
      g.lineTo(-side * L(0.045), L(0.032));
      g.stroke();
    } else if (shock) {
      const r = L(0.088);
      g.fillStyle = intense ? "#fff8cc" : "#ffffff";
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.fill();
      if (intense) {
        g.strokeStyle = "#f5d038";
        g.lineWidth = L(0.024);
        g.beginPath();
        g.arc(0, 0, r * 0.66, 0, Math.PI * 2);
        g.stroke();
      }
      g.strokeStyle = ink;
      g.lineWidth = L(0.022);
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.stroke();

      const px = -side * L(0.014) + look[0] * L(0.024);
      const py = -look[1] * L(0.022);
      const pr = L(0.030);
      g.fillStyle = ink;
      g.beginPath();
      g.arc(px, py, pr, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(px + pr * 0.36, py - pr * 0.36, pr * 0.34, 0, Math.PI * 2);
      g.fill();
    } else {
      const rx = L(0.042);
      const ry = L(0.064);
      const lidRatio = Math.min(0.62, Math.max(0, f.eyes === "moon" ? 0.44 : (f.lid ?? 0)));
      const ang = (f.brows?.ang ?? 0) * 0.65;

      g.save();
      if (lidRatio > 0.02) {
        g.rotate(side * ang);
        g.beginPath();
        g.rect(-rx * 2.2, -ry + 2 * ry * lidRatio, rx * 4.4, ry * 3.2);
        g.clip();
        g.rotate(-side * ang);
      }
      g.fillStyle = ink;
      g.beginPath();
      g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      g.fill();

      // Primary & secondary white specular catchlights
      if (lidRatio < 0.55) {
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.arc(rx * 0.32, -ry * 0.28 + ry * lidRatio * 0.72, L(0.015), 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 0.75;
        g.beginPath();
        g.arc(-rx * 0.26, ry * 0.26, L(0.007), 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 1.0;
      }
      g.restore();

      // Crisp slanted eyelid bar when lidded
      if (lidRatio > 0.04) {
        g.save();
        g.rotate(side * ang);
        const ly = -ry + 2 * ry * lidRatio;
        g.strokeStyle = ink;
        g.lineWidth = L(0.022);
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(-rx * 1.48, ly);
        g.lineTo(rx * 1.48, ly);
        g.stroke();
        g.restore();
      }

      if (lashes) {
        g.strokeStyle = ink;
        g.lineWidth = L(0.015);
        g.lineCap = "round";
        for (const k of [0, 1, 2]) {
          const a = -Math.PI / 2 + side * (0.45 + 0.25 * k);
          g.beginPath();
          g.moveTo(Math.cos(a) * rx, Math.sin(a) * ry);
          g.lineTo(Math.cos(a) * rx * 1.45, Math.sin(a) * ry * 1.38);
          g.stroke();
        }
      }
    }
    g.restore();

    // 4. Expressive eyebrows
    const b = f.brows;
    if (b !== null) {
      const ang = ((b?.ang ?? 0) + (f.brow ?? 0) * side * 0.4) * 1.35;
      const hy = (b?.height ?? 0) * 1.25 + (f.brow ?? 0) * side * 0.02;
      g.save();
      g.translate(X(side * 0.132), Yc(0.072 + hy));
      g.rotate(-side * ang);
      g.strokeStyle = ink;
      g.lineWidth = L(0.036);
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(-L(0.064), L(0.006));
      g.quadraticCurveTo(0, -L(0.012), L(0.064), L(0.006));
      g.stroke();
      g.restore();
    }
  }

  // 5. Glasses
  if (glasses) {
    g.save();
    g.strokeStyle = ink;
    g.lineWidth = L(0.020);
    for (const side of [-1, 1]) {
      const gx = X(side * sep);
      const gy = Yc(eyeY);
      g.fillStyle = f.shades
        ? "rgba(18, 20, 26, 0.96)"
        : (f.glint ?? 0) > 0
          ? `rgba(255, 255, 255, ${0.24 + 0.76 * (f.glint ?? 0)})`
          : "rgba(180, 225, 255, 0.22)";
      g.beginPath();
      g.arc(gx, gy, L(0.10), 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.strokeStyle = "rgba(255,255,255,0.85)";
      g.lineWidth = L(0.012);
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(gx - L(0.048), gy - L(0.038));
      g.lineTo(gx - L(0.016), gy - L(0.065));
      g.stroke();
      g.strokeStyle = ink;
      g.lineWidth = L(0.020);
    }
    g.beginPath();
    g.moveTo(X(-sep + 0.10), Yc(eyeY));
    g.lineTo(X(sep - 0.10), Yc(eyeY));
    g.stroke();
    g.restore();
  }

  // 6. Mouth
  const ms = f.mouthScale ?? 1.0;
  const mouthY = shock || mustache !== "none" ? -0.268 : -0.220;
  g.save();
  g.translate(X(f.mouthX ?? 0), Yc(mouthY));
  g.rotate(-(f.mouthTilt ?? 0));
  g.lineCap = "round";
  g.lineJoin = "round";

  if (!intense && (f.mouth === "talk" || f.mouth === "dopen" || f.mouth === "o")) {
    const shape = f.mouth === "talk" ? f.talk : undefined;
    const rx = L((shape ? shape.w / 2 : 0.072) * ms);
    const ry = L(shape ? shape.h / 2 : 0.085 * (f.mouthOpen ?? 0.9));
    g.fillStyle = "#2b1328";
    g.beginPath();
    g.ellipse(0, 0, rx, Math.max(L(0.014), ry), 0, 0, Math.PI * 2);
    g.fill();
    g.save();
    g.clip();
    if (shape?.teeth) {
      g.fillStyle = "#ffffff";
      g.fillRect(-rx, -ry, 2 * rx, ry * 0.52);
    }
    if (!shape || shape.tongue) {
      g.fillStyle = "#e64a5f";
      g.beginPath();
      g.ellipse(0, 0.65 * ry, rx * 0.58, ry * 0.46, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    g.strokeStyle = ink;
    g.lineWidth = L(0.016);
    g.beginPath();
    g.ellipse(0, 0, rx, Math.max(L(0.014), ry), 0, 0, Math.PI * 2);
    g.stroke();
  } else if (intense || f.mouth === "teeth") {
    const mw = L(0.086 * ms);
    const mh = L(0.056);
    g.fillStyle = "#ffffff";
    g.strokeStyle = ink;
    g.lineWidth = L(0.022);
    g.beginPath();
    g.roundRect(-mw, -mh, mw * 2, mh * 2, L(0.028));
    g.fill();
    g.stroke();
    g.lineWidth = L(0.012);
    g.beginPath();
    g.moveTo(-mw, 0);
    g.lineTo(mw, 0);
    g.stroke();
    for (const tx of [-0.45, 0, 0.45]) {
      g.beginPath();
      g.moveTo(mw * tx, -mh);
      g.lineTo(mw * tx, mh);
      g.stroke();
    }
    if (vampire) {
      for (const s of [-1, 1]) {
        g.fillStyle = "#ffffff";
        g.strokeStyle = ink;
        g.lineWidth = L(0.013);
        g.beginPath();
        g.moveTo(s * mw * 0.94, mh * 0.55);
        g.lineTo(s * mw * 0.48, mh * 0.55);
        g.lineTo(s * mw * 0.72, mh * 1.95);
        g.closePath();
        g.fill();
        g.stroke();
        g.fillStyle = "#c0141c";
        g.beginPath();
        g.moveTo(s * mw * 0.68, mh * 1.95);
        g.lineTo(s * mw * 0.76, mh * 1.95);
        g.lineTo(s * mw * 0.74, mh * 2.85);
        g.closePath();
        g.fill();
        g.beginPath();
        g.arc(s * mw * 0.74, mh * 2.95, L(0.011), 0, Math.PI * 2);
        g.fill();
      }
    }
  } else if (f.mouth === "dsmile" || f.mouth === "smile" || f.mouth === "laugh") {
    const open = f.mouthOpen ?? (f.mouth === "laugh" ? 1.35 : 0.65);
    const mw = L(0.098 * ms);
    const mh = L(0.068 * open);
    g.fillStyle = "#2b1328";
    g.beginPath();
    g.moveTo(-mw, -mh * 0.25);
    g.quadraticCurveTo(0, -mh * 0.35, mw, -mh * 0.25);
    g.quadraticCurveTo(0, mh * 1.55, -mw, -mh * 0.25);
    g.closePath();
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = "#ffffff";
    g.fillRect(-mw, -mh * 0.4, mw * 2, mh * 0.68);
    g.fillStyle = "#e64a5f";
    g.beginPath();
    g.ellipse(0, mh * 0.95, mw * 0.52, mh * 0.45, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.strokeStyle = ink;
    g.lineWidth = L(0.020);
    g.stroke();
  } else if (f.mouth === "smirk") {
    g.strokeStyle = ink;
    g.lineWidth = L(0.024);
    g.beginPath();
    g.moveTo(-L(0.054), L(0.006));
    g.quadraticCurveTo(L(0.01), L(0.032), L(0.066), -L(0.014));
    g.stroke();
  } else if (f.mouth === "dfrown") {
    g.strokeStyle = ink;
    g.lineWidth = L(0.024);
    g.beginPath();
    g.moveTo(-L(0.058), L(0.018));
    g.quadraticCurveTo(0, -L(0.028), L(0.058), L(0.018));
    g.stroke();
  } else if (f.mouth === "wavy") {
    g.strokeStyle = ink;
    g.lineWidth = L(0.022);
    g.beginPath();
    for (let i = 0; i <= 10; i++) {
      const x = -0.058 + (0.116 * i) / 10;
      const y = 0.014 * Math.sin(i * 1.6);
      i ? g.lineTo(L(x), L(y)) : g.moveTo(L(x), L(y));
    }
    g.stroke();
  } else {
    g.strokeStyle = ink;
    g.lineWidth = L(0.024);
    g.beginPath();
    g.moveTo(-L(0.048), 0);
    g.lineTo(L(0.048), 0);
    g.stroke();
  }
  g.restore();

  // 7. Mustache with highlight strokes
  if (mustache !== "none") {
    g.save();
    g.translate(X(0), Yc(-0.168));
    g.lineJoin = "round";
    g.lineCap = "round";
    if (mustache === "thick") {
      g.fillStyle = hairColor;
      g.strokeStyle = ink;
      g.lineWidth = L(0.017);
      g.beginPath();
      g.moveTo(0, -L(0.042));
      g.bezierCurveTo(L(0.09), -L(0.05), L(0.15), L(0.005), L(0.145), L(0.066));
      g.quadraticCurveTo(L(0.108), L(0.078), L(0.07), L(0.038));
      g.quadraticCurveTo(0, L(0.048), -L(0.07), L(0.038));
      g.quadraticCurveTo(-L(0.108), L(0.078), -L(0.145), L(0.066));
      g.bezierCurveTo(-L(0.15), L(0.005), -L(0.09), -L(0.05), 0, -L(0.042));
      g.closePath();
      g.fill();
      g.stroke();
      g.strokeStyle = "rgba(255,255,255,0.32)";
      g.lineWidth = L(0.009);
      for (const tx of [-0.07, -0.032, 0.032, 0.07]) {
        g.beginPath();
        g.moveTo(L(tx), -L(0.022));
        g.lineTo(L(tx * 1.1), L(0.02));
        g.stroke();
      }
    } else if (mustache === "handlebar") {
      g.fillStyle = ink;
      g.beginPath();
      g.moveTo(0, -L(0.014));
      g.quadraticCurveTo(L(0.065), -L(0.032), L(0.125), L(0.004));
      g.quadraticCurveTo(L(0.162), L(0.014), L(0.168), -L(0.032));
      g.quadraticCurveTo(L(0.144), L(0.036), L(0.08), L(0.028));
      g.quadraticCurveTo(L(0.032), L(0.020), 0, L(0.013));
      g.quadraticCurveTo(-L(0.032), L(0.020), -L(0.08), L(0.028));
      g.quadraticCurveTo(-L(0.144), L(0.036), -L(0.168), -L(0.032));
      g.quadraticCurveTo(-L(0.162), L(0.014), -L(0.125), L(0.004));
      g.quadraticCurveTo(-L(0.065), -L(0.032), 0, -L(0.014));
      g.closePath();
      g.fill();
    } else if (mustache === "pencil") {
      g.strokeStyle = ink;
      g.lineWidth = L(0.018);
      g.beginPath();
      g.moveTo(-L(0.10), L(0.015));
      g.quadraticCurveTo(-L(0.042), -L(0.015), 0, -L(0.005));
      g.quadraticCurveTo(L(0.042), -L(0.015), L(0.10), L(0.015));
      g.stroke();
    }
    g.restore();
  }

  // 8. Sweat drop
  if (sweat) {
    g.save();
    g.fillStyle = "#8ae4ff";
    g.strokeStyle = ink;
    g.lineWidth = L(0.016);
    g.translate(X(0.32), Yc(0.16));
    g.rotate(0.45);
    g.beginPath();
    g.moveTo(0, -L(0.052));
    g.quadraticCurveTo(L(0.038), L(0.018), 0, L(0.042));
    g.quadraticCurveTo(-L(0.038), L(0.018), 0, -L(0.052));
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  faceCacheV2.set(key, t);
  return t;
}
