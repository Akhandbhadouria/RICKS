// ISOLATED TEST PIPELINE · LOOK v4 CHARACTER BUILDER (v4.1: hairstyles, bald, mustaches, glasses, officer cap)
// Does NOT modify kit/character/toon/ — test safely here before promoting to kit/ once approved.
import * as THREE from "three";
import { ik2, type Pose3, type Face, type V3 } from "../../kit/character/skeleton";
import { illustrate, contactShadow, stroke } from "../../kit/character/toon/look2";

export type V4Outfit = "prisoner" | "casual" | "warden" | "tech";
export type V4Hair = "swoop" | "short" | "spiky" | "receding" | "bald";
export type V4Mustache = "none" | "thick" | "handlebar" | "pencil";
export type V4Hat = "none" | "officer";

export type V4Style = {
  outfit?: V4Outfit;
  hair?: V4Hair;
  hairColor?: string;
  mustache?: V4Mustache;
  hat?: V4Hat;
  glasses?: boolean;
  seed?: number;
};

export type V4Pose = Pose3 & {
  gripR?: "fist" | "point" | "open";
  gripL?: "fist" | "point" | "open";
  nod?: number;
  brow?: number;
};

/** Script-accurate cast presets for "The Prisoner Who Escaped Every Night" */
export const SCRIPT_CAST: Record<"prisoner" | "warden" | "guard" | "tech", { label: string; style: V4Style }> = {
  prisoner: {
    label: "THE PRISONER (BALD · JUMPSUIT)",
    style: { outfit: "prisoner", hair: "bald", mustache: "none", hat: "none", glasses: false },
  },
  warden: {
    label: "THE WARDEN (RECEDING · THICK MUSTACHE)",
    style: { outfit: "warden", hair: "receding", hairColor: "#787c85", mustache: "thick", hat: "none", glasses: false },
  },
  guard: {
    label: "THE GUARD (SPIKY · HANDLEBAR · CAP)",
    style: { outfit: "casual", hair: "spiky", hairColor: "#3a281d", mustache: "handlebar", hat: "officer", glasses: false },
  },
  tech: {
    label: "SECURITY TECH (SWOOP · PENCIL MUSTACHE · GLASSES)",
    style: { outfit: "tech", hair: "swoop", hairColor: "#1f1b24", mustache: "pencil", hat: "none", glasses: true },
  },
};

export const V4 = {
  headR: 0.44,
  torsoH: 0.96,
  torsoW: 0.92,
  shoulderH: 0.84,
  shoulderX: 0.34,
  hipX: 0.145,
  upperArm: 0.42,
  forearm: 0.38,
  thigh: 0.56,
  shin: 0.54,
  ankleUp: 0.12,
  drop: 0.04,
};

const INKC = "#161318";
const Y = new THREE.Vector3(0, 1, 0);
const v3 = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);

/** Crisp medium-thin graphic novel ink outline */
const outlineV4 = (() => {
  let m: THREE.ShaderMaterial | null = null;
  return () => {
    if (m) return m;
    m = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: { uInk: { value: 0.020 }, uCol: { value: new THREE.Color(INKC) } },
      vertexShader:
        "uniform float uInk; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vec3 n = normalize(normalMatrix * normal); mv.xyz += n * uInk * (1.0 + 0.0025 * -mv.z); gl_Position = projectionMatrix * mv; }",
      fragmentShader:
        "uniform vec3 uCol;\nvoid main(){ gl_FragColor = vec4(uCol,1.0);\n#include <colorspace_fragment>\n}",
    });
    return m;
  };
})();

const matCache = new Map<string, THREE.Material>();
const celMat = (c: string, cel = 0.85, flatLit = false) => {
  const k = `${c}_${cel}_${flatLit}`;
  let m = matCache.get(k);
  if (!m) {
    m = illustrate(
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, metalness: 0, envMapIntensity: 0.08 }),
      0.35, 1.05, 0.72, cel, flatLit
    );
    matCache.set(k, m);
  }
  return m;
};

const blackStickMat = (() => {
  let m: THREE.Material | null = null;
  return () => (m ??= illustrate(new THREE.MeshStandardMaterial({ color: "#151418", roughness: 1, envMapIntensity: 0.04 }), 0.08, 0.5, 0.25));
})();

const G = {
  sphere: new THREE.SphereGeometry(1, 24, 18),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 16, 1),
  box: new THREE.BoxGeometry(1, 1, 1),
  cone: new THREE.ConeGeometry(1, 1, 10),
};

const headGeoV4 = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    g = new THREE.SphereGeometry(1, 48, 36);
    const p = g.attributes.position;
    const col = new Float32Array(p.count * 3);
    const d = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      d.set(p.getX(i), p.getY(i), p.getZ(i)).normalize();
      const dn = Math.max(0, -d.y);
      const sx = 0.96 - 0.06 * dn;
      const sy = d.y > 0 ? 1.04 : 0.98;
      const sz = 0.86;
      p.setXYZ(i, d.x * sx * V4.headR, d.y * sy * V4.headR, d.z * sz * V4.headR);
      const ao = 0.91 + 0.09 * Math.min(1, Math.max(0, (d.y + 0.85) / 1.1));
      col[i * 3] = ao * 0.99; col[i * 3 + 1] = ao * 0.99; col[i * 3 + 2] = ao;
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  };
})();

const faceCapV4 = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    g = new THREE.SphereGeometry(1, 48, 36, Math.PI / 2 - 1.2, 2.4, 0.25, Math.PI - 0.5);
    const p = g.attributes.position, uv = g.attributes.uv;
    const d = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      d.set(p.getX(i), p.getY(i), p.getZ(i)).normalize();
      uv.setXY(i, 0.5 + d.x / 2, 0.5 + d.y / 2);
      const dn = Math.max(0, -d.y);
      const sx = 0.96 - 0.06 * dn, sy = d.y > 0 ? 1.04 : 0.98, sz = 0.86;
      p.setXYZ(i, d.x * sx * V4.headR * 1.008, d.y * sy * V4.headR * 1.008, d.z * sz * V4.headR * 1.008);
    }
    uv.needsUpdate = true;
    g.computeVertexNormals();
    return g;
  };
})();

const torsoGeoV4 = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    const prof: [number, number][] = [
      [0.001, 0.0], [0.24, 0.01], [0.29, 0.06], [0.285, 0.28], [0.30, 0.58],
      [0.32, 0.82], [0.29, 0.93], [0.19, 0.985], [0.001, 1.0],
    ];
    g = new THREE.LatheGeometry(prof.map(([r, h]) => new THREE.Vector2(r * V4.torsoW, h * V4.torsoH)), 48, Math.PI, Math.PI * 2);
    g.scale(1, 1, 0.72);
    g.computeVertexNormals();
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setY(i, Math.min(1, Math.max(0, p.getY(i) / V4.torsoH)));
    uv.needsUpdate = true;
    return g;
  };
})();

/** High-resolution (1024x1024) thumbnail-accurate face decal with mustache & bald brow shine support */
const faceCacheV4 = new Map<string, THREE.CanvasTexture>();
function faceTexV4(f: Face & { brow?: number }, mustache: V4Mustache = "none", hairColor = "#3a281d", isBald = false) {
  const key = JSON.stringify([f.eyes, f.lid, f.blink, f.mouth, f.mouthOpen, f.mouthScale, f.brows, f.look, f.pupil, f.brow, mustache, hairColor, isBald]);
  let t = faceCacheV4.get(key);
  if (t) return t;
  if (faceCacheV4.size > 240) { faceCacheV4.forEach((x) => x.dispose()); faceCacheV4.clear(); }

  const S = 1024, c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const X = (x: number) => S / 2 + x * S;
  const Yc = (y: number) => S / 2 - y * S;
  const L = (d: number) => d * S;

  const ink = "#151217";
  const look = f.look ?? [0, 0];
  const blink = f.blink ?? 0;
  const shock = f.eyes === "O" || (f.pupil ?? 1) < 0.75;
  const eyeY = 0.015;
  const sep = 0.168;

  // Subtle cartoon forehead shine arc on bald characters!
  if (isBald) {
    g.strokeStyle = "rgba(210, 218, 228, 0.75)";
    g.lineWidth = L(0.016); g.lineCap = "round";
    g.beginPath(); g.arc(X(0.14), Yc(0.28), L(0.085), -Math.PI * 0.75, -Math.PI * 0.3); g.stroke();
  }

  for (const side of [-1, 1]) {
    const cx = side * sep + look[0] * 0.018;
    const cy = eyeY - look[1] * 0.016;
    g.save();
    g.translate(X(cx), Yc(cy));

    if (f.eyes === "line" || blink > 0.85) {
      g.strokeStyle = ink; g.lineWidth = L(0.022); g.lineCap = "round";
      g.beginPath(); g.arc(0, -L(0.015), L(0.068), Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    } else if (f.eyes === "arc") {
      g.strokeStyle = ink; g.lineWidth = L(0.024); g.lineCap = "round";
      g.beginPath(); g.arc(0, L(0.025), L(0.065), Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    } else {
      const ex = L(shock ? 0.105 : 0.098);
      const ey = L(shock ? 0.105 : 0.086) * (1 - 0.85 * blink);
      const lid = shock ? 0 : Math.min(0.85, Math.max(f.lid ?? 0.34, blink));
      const ang = (f.brows?.ang ?? 0) * 0.7;
      const ly = -ey + 2 * ey * lid;

      g.save();
      g.beginPath(); g.ellipse(0, 0, ex, ey, 0, 0, Math.PI * 2); g.clip();
      g.fillStyle = "#ffffff"; g.fillRect(-ex, -ey, 2 * ex, 2 * ey);
      g.fillStyle = ink;
      g.beginPath();
      g.arc(look[0] * L(0.032), (shock ? 0 : ey * 0.25) - look[1] * L(0.025), L(shock ? 0.028 : 0.036), 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(look[0] * L(0.032) + L(0.012), (shock ? 0 : ey * 0.25) - look[1] * L(0.025) - L(0.012), L(0.009), 0, Math.PI * 2);
      g.fill();
      if (lid > 0.03) {
        g.save(); g.rotate(side * ang);
        g.fillStyle = "#FAFAF8"; g.fillRect(-ex * 2, -ey * 2, ex * 4, ey * 2 + ly);
        g.restore();
      }
      g.restore();

      g.strokeStyle = ink; g.lineWidth = L(0.019);
      g.beginPath(); g.ellipse(0, 0, ex, ey, 0, 0, Math.PI * 2); g.stroke();
      if (lid > 0.03) {
        g.save(); g.beginPath(); g.ellipse(0, 0, ex * 1.15, ey * 1.35, 0, 0, Math.PI * 2); g.clip();
        g.rotate(side * ang); g.lineWidth = L(0.022);
        g.beginPath(); g.moveTo(-ex * 1.1, ly); g.quadraticCurveTo(0, ly - L(0.005), ex * 1.1, ly); g.stroke();
        g.restore();
      }
    }
    g.restore();

    const b = f.brows;
    if (b !== null) {
      const ang = ((b?.ang ?? -0.08) + (f.brow ?? 0) * side * 0.45) * 1.3;
      const hy = ((b?.height ?? 0) * 1.4 + (f.brow ?? 0) * side * 0.025);
      g.save();
      g.translate(X(side * 0.172), Yc(0.155 + hy));
      g.rotate(-side * ang);
      g.strokeStyle = isBald ? ink : hairColor; g.lineWidth = L(0.044); g.lineCap = "round";
      g.beginPath(); g.moveTo(-L(0.082), L(0.006)); g.quadraticCurveTo(0, -L(0.014), L(0.082), L(0.006)); g.stroke();
      // Subtle ink edge on lighter grey brows
      g.strokeStyle = ink; g.lineWidth = L(0.008);
      g.stroke();
      g.restore();
    }
  }

  // Mouth (shifted down slightly when character has a thick/handlebar mustache)
  const ms = f.mouthScale ?? 1.0;
  const open = f.mouthOpen ?? 0;
  const w = 0.105 * ms;
  const mouthY = mustache === "thick" || mustache === "handlebar" ? -0.225 : -0.195;
  g.save();
  g.translate(X(0.01), Yc(mouthY));
  g.lineCap = "round"; g.lineJoin = "round";
  if (f.mouth === "dsmile" || f.mouth === "smile" || f.mouth === "smirk") {
    if (open > 0.4) {
      g.beginPath(); g.moveTo(-L(w), -L(0.01)); g.lineTo(L(w), -L(0.01));
      g.quadraticCurveTo(L(w * 0.9), L(0.10), 0, L(0.10)); g.quadraticCurveTo(-L(w * 0.9), L(0.10), -L(w), -L(0.01));
      g.closePath(); g.fillStyle = "#6d1e24"; g.fill();
      g.save(); g.clip();
      g.fillStyle = "#ffffff"; g.fillRect(-L(w), -L(0.02), L(2 * w), L(0.04));
      g.fillStyle = "#e0646c"; g.beginPath(); g.ellipse(0, L(0.105), L(w * 0.55), L(0.045), 0, 0, Math.PI * 2); g.fill();
      g.restore(); g.strokeStyle = ink; g.lineWidth = L(0.02); g.stroke();
    } else {
      g.strokeStyle = ink; g.lineWidth = L(0.024);
      g.beginPath(); g.moveTo(-L(w * 0.85), -L(0.004)); g.quadraticCurveTo(L(0.01), L(0.052), L(w * 0.95), -L(0.022)); g.stroke();
    }
  } else if (f.mouth === "dopen" || f.mouth === "o") {
    g.fillStyle = "#6d1e24"; g.beginPath(); g.ellipse(0, 0, L(0.048), L(0.062), 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = ink; g.lineWidth = L(0.02); g.stroke();
  } else if (f.mouth === "dfrown") {
    g.strokeStyle = ink; g.lineWidth = L(0.024);
    g.beginPath(); g.moveTo(-L(w * 0.78), L(0.024)); g.quadraticCurveTo(0, -L(0.03), L(w * 0.78), L(0.024)); g.stroke();
  } else if (f.mouth === "wavy") {
    g.strokeStyle = ink; g.lineWidth = L(0.022); g.beginPath();
    for (let i = 0; i <= 12; i++) {
      const x = -w * 0.8 + (1.6 * w * i) / 12, y = 0.014 * Math.sin(i * 1.4);
      i ? g.lineTo(L(x), L(y)) : g.moveTo(L(x), L(y));
    }
    g.stroke();
  } else {
    g.strokeStyle = ink; g.lineWidth = L(0.024);
    g.beginPath(); g.moveTo(-L(w * 0.72), 0); g.lineTo(L(w * 0.72), 0); g.stroke();
  }
  g.restore();

  // ---- Mustaches (rendered crisp above the mouth!) ----
  if (mustache !== "none") {
    g.save();
    g.translate(X(0.0), Yc(-0.128));
    g.fillStyle = hairColor;
    g.strokeStyle = ink;
    g.lineWidth = L(0.016);
    g.lineJoin = "round"; g.lineCap = "round";

    if (mustache === "thick") {
      // Authoritative Warden chevron/walrus mustache
      g.beginPath();
      g.moveTo(0, -L(0.032));
      g.quadraticCurveTo(L(0.08), -L(0.045), L(0.145), L(0.035));
      g.quadraticCurveTo(L(0.07), L(0.055), 0, L(0.028));
      g.quadraticCurveTo(-L(0.07), L(0.055), -L(0.145), L(0.035));
      g.quadraticCurveTo(-L(0.08), -L(0.045), 0, -L(0.032));
      g.closePath(); g.fill(); g.stroke();
    } else if (mustache === "handlebar") {
      // Classic Guard curled handlebar mustache
      g.beginPath();
      g.moveTo(0, -L(0.02));
      g.quadraticCurveTo(L(0.07), -L(0.042), L(0.14), L(0.01));
      g.quadraticCurveTo(L(0.185), L(0.022), L(0.195), -L(0.028));
      g.quadraticCurveTo(L(0.165), L(0.045), L(0.09), L(0.035));
      g.quadraticCurveTo(L(0.04), L(0.025), 0, L(0.018));
      g.quadraticCurveTo(-L(0.04), L(0.025), -L(0.09), L(0.035));
      g.quadraticCurveTo(-L(0.165), L(0.045), -L(0.195), -L(0.028));
      g.quadraticCurveTo(-L(0.185), L(0.022), -L(0.14), L(0.01));
      g.quadraticCurveTo(-L(0.07), -L(0.042), 0, -L(0.02));
      g.closePath(); g.fill(); g.stroke();
    } else if (mustache === "pencil") {
      // Sly Security Tech thin pencil mustache
      g.strokeStyle = ink; g.lineWidth = L(0.022);
      g.beginPath();
      g.moveTo(-L(0.125), L(0.018));
      g.quadraticCurveTo(-L(0.05), -L(0.018), 0, -L(0.008));
      g.quadraticCurveTo(L(0.05), -L(0.018), L(0.125), L(0.018));
      g.stroke();
    }
    g.restore();
  }

  t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  faceCacheV4.set(key, t);
  return t;
}

const outfitSpecs: Record<V4Outfit, { shirt: string; stripe?: string; pants: string; sleeve: string; undershirt: string; badge?: string }> = {
  prisoner: { shirt: "#E87A24", stripe: "#F6B06A", pants: "#DF6F1C", sleeve: "#E87A24", undershirt: "#F5F5F2" },
  casual:   { shirt: "#2B466E", stripe: "#21385A", pants: "#2B3242", sleeve: "#2B466E", undershirt: "#F5F5F2", badge: "#E8BF46" },
  warden:   { shirt: "#B9A582", stripe: "#9F8B68", pants: "#4E4134", sleeve: "#B9A582", undershirt: "#F5F5F2", badge: "#E8BF46" },
  tech:     { shirt: "#222E44", stripe: "#1A2436", pants: "#252A36", sleeve: "#222E44", undershirt: "#38C8F2", badge: "#38C8F2" },
};

const shirtTexCache = new Map<V4Outfit, THREE.CanvasTexture>();
function shirtTexV4(outfit: V4Outfit) {
  let t = shirtTexCache.get(outfit);
  if (t) return t;
  const spec = outfitSpecs[outfit];
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = spec.shirt; g.fillRect(0, 0, 1024, 512);

  if (outfit === "prisoner") {
    g.fillStyle = spec.stripe!;
    for (let x = 0; x < 1024; x += 24) g.fillRect(x, 0, 4, 512);
  } else if (outfit === "casual") {
    g.fillStyle = spec.undershirt; g.fillRect(465, 0, 94, 512);
    g.fillStyle = "#141218"; g.fillRect(462, 0, 5, 512); g.fillRect(559, 0, 5, 512);
  } else if (outfit === "tech") {
    g.fillStyle = "#F0B922"; g.fillRect(0, 210, 1024, 24); g.fillRect(0, 310, 1024, 24);
  }

  g.fillStyle = spec.undershirt;
  g.beginPath(); g.moveTo(468, 0); g.lineTo(556, 0); g.lineTo(512, 82); g.closePath(); g.fill();
  g.strokeStyle = "#161318"; g.lineWidth = 4; g.stroke();

  if (outfit === "prisoner" || outfit === "warden") {
    g.strokeStyle = "#161318"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(512, 82); g.lineTo(512, 500); g.stroke();
    for (let i = 0; i < 4; i++) {
      g.fillStyle = "#161318"; g.beginPath(); g.arc(512, 130 + i * 82, 7, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = "#161318"; g.lineWidth = 4;
    g.strokeRect(568, 135, 62, 54);
  }
  g.fillStyle = outfit === "prisoner" ? "#B85514" : "#222026";
  g.fillRect(0, 456, 1024, 56);
  g.strokeStyle = "#161318"; g.lineWidth = 5;
  g.beginPath(); g.moveTo(0, 456); g.lineTo(1024, 456); g.stroke();

  t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  shirtTexCache.set(outfit, t);
  return t;
}

/** 5 Distinct Hairstyles: swoop, short, spiky, receding, bald */
function buildHairV4(head: THREE.Object3D, style: V4Hair, color: string, add: (geo: THREE.BufferGeometry, m: THREE.Material, p?: THREE.Object3D, ink?: boolean) => THREE.Mesh) {
  if (style === "bald") return; // Clean bald head!
  const m = celMat(color, 0.75);
  const R = V4.headR;
  const tuft = (x: number, y: number, z: number, sx: number, sy: number, sz: number, rx = 0, ry = 0, rz = 0) => {
    const l = add(G.sphere, m, head, true);
    l.position.set(x * R, y * R, z * R);
    l.scale.set(sx * R, sy * R, sz * R);
    l.rotation.set(rx, ry, rz);
  };

  if (style === "receding") {
    // Classic balding crown: hair wraps neatly around back & sides, open forehead/crown
    for (const s of [-1, 1]) {
      tuft(s * 0.86, 0.25, -0.05, 0.22, 0.34, 0.42, 0, 0, -s * 0.12);
      tuft(s * 0.72, 0.45, -0.35, 0.30, 0.28, 0.38, 0.1, 0, -s * 0.15);
    }
    tuft(0, 0.28, -0.78, 0.78, 0.36, 0.26, 0, 0, 0);
    return;
  }

  // Base skull cap for swoop / short / spiky
  const cap = new THREE.SphereGeometry(R * 1.05, 40, 22, 0, Math.PI * 2, 0, style === "short" ? 1.25 : 1.38);
  const capM = add(cap, m, head, true);
  capM.rotation.x = -0.32; capM.position.set(0, 0.03 * R, -0.04 * R); capM.scale.set(0.98, 1.04, 0.9);
  capM.userData.geo = true;

  if (style === "swoop") {
    tuft(0.08, 0.88, 0.22, 0.74, 0.34, 0.56, -0.22, 0.1, -0.14);
    tuft(-0.34, 0.76, 0.34, 0.42, 0.24, 0.36, -0.18, -0.2, 0.28);
    tuft(0.42, 0.92, 0.18, 0.46, 0.22, 0.32, -0.12, 0.18, -0.42);
    tuft(-0.84, 0.26, 0.14, 0.16, 0.36, 0.22, 0, 0, 0.12);
    tuft(0.84, 0.26, 0.14, 0.16, 0.36, 0.22, 0, 0, -0.12);
  } else if (style === "short") {
    tuft(0, 0.86, 0.14, 0.62, 0.22, 0.44, -0.2, 0, 0);
    tuft(-0.82, 0.24, 0.1, 0.13, 0.28, 0.18, 0, 0, 0);
    tuft(0.82, 0.24, 0.1, 0.13, 0.28, 0.18, 0, 0, 0);
  } else if (style === "spiky") {
    for (let i = -2; i <= 2; i++) {
      const sp = add(G.cone, m, head, true);
      sp.position.set(i * 0.26 * R, 1.02 * R, 0.14 * R - Math.abs(i) * 0.06 * R);
      sp.scale.set(0.2 * R, 0.46 * R, 0.2 * R);
      sp.rotation.set(0.18, 0, -i * 0.22);
    }
    tuft(-0.84, 0.26, 0.12, 0.15, 0.32, 0.2);
    tuft(0.84, 0.26, 0.12, 0.15, 0.32, 0.2);
  }
}

/** Optional Guard Officer Cap & Tech Glasses */
function buildAccessoriesV4(head: THREE.Object3D, sty: V4Style, add: (geo: THREE.BufferGeometry, m: THREE.Material, p?: THREE.Object3D, ink?: boolean) => THREE.Mesh) {
  const R = V4.headR;
  if (sty.hat === "officer") {
    const capM = celMat("#1e2d48", 0.75);
    const brimM = celMat("#141822", 0.65);
    const crown = add(G.cyl, capM, head, true);
    crown.position.set(0, 0.92 * R, -0.02 * R);
    crown.scale.set(0.88 * R, 0.38 * R, 0.88 * R);
    crown.rotation.x = -0.1;
    const brim = add(G.box, brimM, head, true);
    brim.position.set(0, 0.72 * R, 0.62 * R);
    brim.scale.set(1.12 * R, 0.07 * R, 0.65 * R);
    brim.rotation.x = 0.14;
    const badge = add(G.sphere, celMat("#e8be4a", 0.5), head, true);
    badge.position.set(0, 0.96 * R, 0.82 * R);
    badge.scale.set(0.12 * R, 0.14 * R, 0.06 * R);
  }
  if (sty.glasses) {
    const frameM = celMat("#191b22", 0.5);
    const zEye = 0.86 * R + 0.02;
    for (const s of [-1, 1]) {
      const rim = new THREE.TorusGeometry(0.155 * R, 0.022 * R, 8, 24);
      const rm = add(rim, frameM, head, false);
      rm.position.set(s * 0.26 * R, 0.02 * R, zEye);
      rm.userData.geo = true;
    }
    const bridge = add(G.box, frameM, head, false);
    bridge.position.set(0, 0.04 * R, zEye + 0.005);
    bridge.scale.set(0.22 * R, 0.03 * R, 0.03 * R);
  }
}

export function buildToonV4(pose: V4Pose, sty: V4Style = {}): THREE.Group {
  const root = new THREE.Group();
  const out = outlineV4();
  const outfit: V4Outfit = sty.outfit ?? "prisoner";
  const hair: V4Hair = sty.hair ?? "swoop";
  const mustache: V4Mustache = sty.mustache ?? "none";
  const spec = outfitSpecs[outfit];
  const hairC = sty.hairColor ?? "#543722";

  const add = (geo: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = root, ink = false) => {
    const me = new THREE.Mesh(geo, m);
    me.castShadow = true;
    parent.add(me);
    if (ink) {
      const o = new THREE.Mesh(geo, out);
      o.castShadow = false;
      me.add(o);
    }
    return me;
  };

  // --- Skeleton & IK ---
  const down = new THREE.Vector3(0, -V4.drop, 0);
  const hips = v3(pose.hips).add(down);
  const [ax, az] = pose.lean ?? [0, 0];
  const dir = new THREE.Vector3(Math.sin(ax), Math.cos(ax) * Math.cos(az), Math.sin(az) * Math.cos(ax)).normalize();
  const g = pose.turn;
  const front = new THREE.Vector3(Math.sin(g), 0, Math.cos(g));
  const right = new THREE.Vector3(-Math.cos(g), 0, Math.sin(g));
  const along = (h: number) => hips.clone().addScaledVector(dir, h);

  const shR = along(V4.shoulderH).addScaledVector(right, V4.shoulderX);
  const shL = along(V4.shoulderH).addScaledVector(right, -V4.shoulderX);
  const hpR = along(0.06).addScaledVector(right, V4.hipX);
  const hpL = along(0.06).addScaledVector(right, -V4.hipX);

  const dn = new THREE.Vector3(0, -0.35, 0);
  const pER = pose.elbowPoleR ? v3(pose.elbowPoleR) : front.clone().multiplyScalar(-0.65).addScaledVector(right, 0.6).add(dn);
  const pEL = pose.elbowPoleL ? v3(pose.elbowPoleL) : front.clone().multiplyScalar(-0.65).addScaledVector(right, -0.6).add(dn);
  const pKR = pose.kneePoleR ? v3(pose.kneePoleR) : front.clone().addScaledVector(right, 0.25);
  const pKL = pose.kneePoleL ? v3(pose.kneePoleL) : front.clone().addScaledVector(right, -0.25);

  const hR = v3(pose.handR).add(down), hL = v3(pose.handL).add(down);
  const aR = ik2(shR, hR, V4.upperArm, V4.forearm, pER);
  const aL = ik2(shL, hL, V4.upperArm, V4.forearm, pEL);

  const ank = (f: Pose3["footR"]) => v3(f.p).add(new THREE.Vector3(0, V4.ankleUp, 0));
  const lR = ik2(hpR, ank(pose.footR), V4.thigh, V4.shin, pKR);
  const lL = ik2(hpL, ank(pose.footL), V4.thigh, V4.shin, pKL);

  // --- Tailored Shirt Torso + 3D Collar Flaps ---
  const torsoQ = new THREE.Quaternion().setFromUnitVectors(Y, dir).multiply(new THREE.Quaternion().setFromAxisAngle(Y, g));
  const shirtMat = illustrate(
    new THREE.MeshStandardMaterial({ map: shirtTexV4(outfit), roughness: 0.9, metalness: 0 }),
    0.35, 1.0, 0.72, 0.85
  );
  shirtMat.userData.own = true;
  const torso = add(torsoGeoV4(), shirtMat, root, true);
  torso.position.copy(hips); torso.quaternion.copy(torsoQ);

  const torsoFrame = new THREE.Group();
  torsoFrame.position.copy(hips); torsoFrame.quaternion.copy(torsoQ);
  root.add(torsoFrame);

  const collarM = celMat(spec.shirt, 0.85);
  for (const sd of [-1, 1]) {
    const flap = add(G.box, collarM, torsoFrame, true);
    flap.position.set(sd * 0.11, V4.torsoH * 0.94, 0.13);
    flap.rotation.set(0.28, sd * 0.28, sd * -0.45);
    flap.scale.set(0.11, 0.08, 0.022);
  }
  if (spec.badge) {
    const bdg = add(G.box, celMat(spec.badge, 0.6), torsoFrame, true);
    bdg.position.set(0.14, V4.torsoH * 0.68, 0.21);
    bdg.scale.set(0.065, 0.075, 0.016);
  }

  // --- Short Shirt Sleeves + Thin Matte-Black Stick Arms ---
  const sleeveM = celMat(spec.sleeve, 0.85);
  const stickM = blackStickMat();
  for (const [sh, a, grip, s] of [[shR, aR, pose.gripR, 1], [shL, aL, pose.gripL, -1]] as const) {
    const slEnd = sh.clone().lerp(a.joint, 0.56);
    const slDir = slEnd.clone().sub(sh);
    const slLen = slDir.length();
    const sleeve = add(G.cyl, sleeveM, root, true);
    sleeve.position.copy(sh).addScaledVector(slDir, 0.5);
    sleeve.quaternion.setFromUnitVectors(Y, slDir.clone().normalize());
    sleeve.scale.set(0.095, slLen, 0.095);
    const slCap = add(G.sphere, sleeveM, root, true);
    slCap.position.copy(sh); slCap.scale.setScalar(0.095);

    stroke([slEnd.clone().lerp(sh, 0.15), a.joint, a.tip], 0.025, stickM, add, root, true);

    const fd = a.tip.clone().sub(a.joint).normalize();
    const hand = new THREE.Group();
    hand.position.copy(a.tip);
    hand.quaternion.setFromUnitVectors(Y, fd);
    root.add(hand);
    const palm = add(G.sphere, stickM, hand, false);
    palm.scale.set(0.052, 0.068, 0.036); palm.position.y = 0.038;
    const thumb = add(G.cyl, stickM, hand, false);
    thumb.scale.set(0.016, 0.055, 0.016); thumb.position.set(-s * 0.044, 0.048, 0.012); thumb.rotation.z = s * 0.55;
    if (grip === "point") {
      const idx = add(G.cyl, stickM, hand, false);
      idx.scale.set(0.015, 0.095, 0.015); idx.position.set(0, 0.098, 0);
    }
  }

  // --- Tailored Fabric Trousers + Rounded Dark Shoes ---
  const pantsM = celMat(spec.pants, 0.85);
  const shoeM = celMat("#2c2a30", 0.7);
  for (const [hp, l, foot] of [[hpR, lR, pose.footR], [hpL, lL, pose.footL]] as const) {
    const gy = foot.p[1] - 0.02;
    const fw = new THREE.Vector3(Math.sin(foot.heading), 0, Math.cos(foot.heading));
    const anklePos = new THREE.Vector3(l.tip.x, gy + 0.09, l.tip.z);
    stroke([hp, l.joint, anklePos], 0.072, pantsM, add, root, true);
    const shoe = add(G.sphere, shoeM, root, true);
    shoe.position.copy(anklePos).addScaledVector(fw, 0.075);
    shoe.position.y = gy + 0.052;
    shoe.rotation.set(-(foot.toe ?? 0) * 0.4, foot.heading, 0, "YXZ");
    shoe.scale.set(0.082, 0.054, 0.145);
  }

  // --- Floating White Comic-Book Head (NO neck!) + Face Decal + Hair + Accessories ---
  const head = new THREE.Group();
  const hc = pose.head ?? {};
  head.position.copy(along(V4.torsoH + V4.headR * 1.14)).add(new THREE.Vector3(hc.dx ?? 0, hc.dy ?? 0, 0));
  head.rotation.set(0, 0, 0);
  head.rotateY(g + (hc.turn ?? 0));
  head.rotateX(-(pose.nod ?? 0));
  head.rotateZ(hc.tilt ?? 0);
  root.add(head);

  const skullMat = illustrate(
    new THREE.MeshStandardMaterial({ color: "#FAFAF8", roughness: 1, metalness: 0, vertexColors: true, envMapIntensity: 0.04 }),
    0.1, 1.0, 0.92, 0, true
  );
  skullMat.userData.own = true;
  add(headGeoV4(), skullMat, head, true);

  const faceM = illustrate(
    new THREE.MeshStandardMaterial({
      map: faceTexV4({ ...pose.face, brow: pose.brow }, mustache, hairC, hair === "bald"),
      transparent: true, roughness: 1, metalness: 0, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
    }),
    0, 1.0, 0.92, 0, true
  );
  faceM.userData.own = true;
  const fc = new THREE.Mesh(faceCapV4(), faceM);
  head.add(fc);

  buildHairV4(head, hair, hairC, add);
  buildAccessoriesV4(head, sty, add);

  const cs = contactShadow();
  const fr = pose.footR.p, fl = pose.footL.p;
  const spread = Math.hypot(fr[0] - fl[0], fr[2] - fl[2]);
  cs.position.set((fr[0] + fl[0]) / 2, Math.min(fr[1], fl[1]) - 0.015, (fr[2] + fl[2]) / 2);
  cs.scale.set(0.85 + spread * 0.7, 0.55 + spread * 0.5, 1);
  root.add(cs);

  return root;
}

export function disposeToonV4(g: THREE.Object3D) {
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    if (m.userData.geo) m.geometry.dispose();
    const mm = m.material as THREE.Material;
    if (mm && mm.userData.own) mm.dispose();
  });
}
