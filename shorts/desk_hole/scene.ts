// desk_hole · COMPLETE 3D CLASSROOM + UNDERGROUND DIRT ROOM + HALLWAY + CONTINUOUS CAMERA + ACTING
// Uses approved unified 2D bold-outline vector cast (multi_vector.ts) + studio() cinematic lighting.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { local, type V3 } from "../../kit/character/skeleton";
import { buildToon, disposeToon, type ToonPose } from "../../kit/character/toon/build_toon";
import { buildScienceSkeleton, T_NEUTRAL } from "./cast";
import { SENT, TOTAL, WORDS } from "./timing";
import type { VectorActorInput } from "./multi_vector";
import type { Hand, Mood } from "./vector_cast";

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (x: number, a: number, b: number) => {
  const t = clamp((x - a) / Math.max(1e-5, b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp(t);

/** Helper to look up a sentence start time in seconds (using current timing.ts — auto-updates after real voice!) */
export const sentSec = (idx: number) => (SENT[idx] ?? TOTAL) / 30;
export const totalSec = () => TOTAL / 30;

/** Normalized progress [0..1] inside sentence `idx` */
export const sProg = (t: number, idx: number) => {
  const t0 = sentSec(idx);
  const t1 = idx + 1 < SENT.length ? sentSec(idx + 1) : totalSec();
  return clamp((t - t0) / Math.max(0.1, t1 - t0));
};

// ---------------- procedural painted textures ----------------
function makeTileTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#E8E2D2";
  g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      g.fillStyle = (x + y) % 2 === 0 ? "#EFEADB" : "#DDE4DC";
      g.fillRect(x * 128 + 2, y * 128 + 2, 124, 124);
    }
  }
  g.strokeStyle = "#C4BEB0";
  g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    g.beginPath();
    g.moveTo(i * 128, 0);
    g.lineTo(i * 128, 512);
    g.stroke();
    g.beginPath();
    g.moveTo(0, i * 128);
    g.lineTo(512, i * 128);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4.5, 4.5);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeDirtTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#6E4A2E");
  grad.addColorStop(0.45, "#5A3A22");
  grad.addColorStop(1, "#422916");
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);
  let seed = 42;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 420; i++) {
    g.fillStyle = rnd() > 0.5 ? "rgba(140,98,62,0.35)" : "rgba(35,20,10,0.38)";
    g.beginPath();
    g.ellipse(rnd() * 512, rnd() * 512, 3 + rnd() * 14, 2 + rnd() * 8, rnd() * 3, 0, Math.PI * 2);
    g.fill();
  }
  // Subtle roots hanging near top
  g.strokeStyle = "#3D2615";
  g.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    const rx = 40 + i * 62;
    g.beginPath();
    g.moveTo(rx, 0);
    g.quadraticCurveTo(rx + (rnd() - 0.5) * 40, 60, rx + (rnd() - 0.5) * 50, 110 + rnd() * 60);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeWhiteboardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 384;
  const g = c.getContext("2d")!;
  g.fillStyle = "#F8FAF9";
  g.fillRect(0, 0, 1024, 384);
  // Subtle dry-erase smudge
  g.fillStyle = "rgba(180,205,215,0.12)";
  g.fillRect(40, 40, 944, 304);
  g.fillStyle = "#1E3A5F";
  g.font = "bold 46px Arial, sans-serif";
  g.fillText("MATH TEST — DO NOT TALK!", 48, 76);
  g.strokeStyle = "#2E6DB4";
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(48, 94);
  g.lineTo(660, 94);
  g.stroke();
  g.fillStyle = "#243447";
  g.font = "bold 42px Arial, sans-serif";
  g.fillText("1)  2x² + 7x - 15 = 0", 54, 168);
  g.fillText("2)  ∫ (3x² + 4x) dx = ?", 54, 244);
  g.fillStyle = "#C0392B";
  g.font = "bold 36px Arial, sans-serif";
  g.fillText("SHOW ALL WORK!", 560, 326);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makePosterTex(title: string, bg: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 340;
  const g = c.getContext("2d")!;
  g.fillStyle = bg;
  g.fillRect(0, 0, 256, 340);
  g.strokeStyle = "#1E2A32";
  g.lineWidth = 10;
  g.strokeRect(8, 8, 240, 324);
  g.fillStyle = accent;
  g.fillRect(24, 24, 208, 66);
  g.fillStyle = "#FFFFFF";
  g.font = "bold 28px Arial, sans-serif";
  g.textAlign = "center";
  g.fillText(title, 128, 66);
  g.fillStyle = "#243447";
  g.font = "bold 44px Arial, sans-serif";
  g.fillText("π = 3.14", 128, 175);
  g.font = "bold 34px Arial, sans-serif";
  g.fillText("a² + b² = c²", 128, 255);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeDeskMesh(woodColor = "#D49B63"): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: woodColor, roughness: 0.65 });
  const metal = new THREE.MeshStandardMaterial({ color: "#4D5663", roughness: 0.42, metalness: 0.45 });
  const seatMat = new THREE.MeshStandardMaterial({ color: "#3C6E91", roughness: 0.6 });

  // Tabletop
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.62), wood);
  top.position.set(0, 0.74, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  // Under-desk book cubby
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.14, 0.5), new THREE.MeshStandardMaterial({ color: "#B8814C", roughness: 0.75 }));
  tray.position.set(0, 0.64, 0);
  tray.castShadow = true;
  g.add(tray);

  // 4 steel desk legs
  for (const sx of [-0.41, 0.41]) {
    for (const sz of [-0.25, 0.25]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 8), metal);
      leg.position.set(sx, 0.36, sz);
      leg.castShadow = true;
      g.add(leg);
    }
  }

  // Attached classroom chair behind desk (+z)
  const chair = new THREE.Group();
  chair.position.set(0, 0, 0.42);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.42), seatMat);
  seat.position.set(0, 0.43, 0);
  seat.castShadow = true;
  chair.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.34, 0.045), seatMat);
  back.position.set(0, 0.68, 0.19);
  back.castShadow = true;
  chair.add(back);
  for (const sx of [-0.19, 0.19]) {
    for (const sz of [-0.16, 0.16]) {
      const cl = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.43, 8), metal);
      cl.position.set(sx, 0.215, sz);
      chair.add(cl);
    }
  }
  g.add(chair);

  // Math test paper on top
  const paper = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.008, 0.36), new THREE.MeshStandardMaterial({ color: "#FAF9F5", roughness: 0.9 }));
  paper.position.set(-0.08, 0.775, 0);
  paper.rotation.y = 0.08;
  g.add(paper);

  return g;
}

function makeBackpack(color: string): THREE.Group {
  const g = new THREE.Group();
  const main = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.46, 0.22),
    new THREE.MeshStandardMaterial({ color, roughness: 0.78 })
  );
  main.position.y = 0.23;
  main.castShadow = true;
  g.add(main);
  const pocket = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.2, 0.08),
    new THREE.MeshStandardMaterial({ color, roughness: 0.82 })
  );
  pocket.position.set(0, 0.15, 0.13);
  pocket.castShadow = true;
  g.add(pocket);
  const strap = new THREE.Mesh(
    new THREE.TorusGeometry(0.08, 0.018, 6, 12, Math.PI),
    new THREE.MeshStandardMaterial({ color: "#22252A", roughness: 0.8 })
  );
  strap.position.set(0, 0.46, 0);
  g.add(strap);
  return g;
}

function makeBookStack(heightBooks: number, seedOffset = 0): THREE.Group {
  const g = new THREE.Group();
  const colors = ["#C93B34", "#2E6DB4", "#368F5E", "#E0A42B", "#7E4EA8", "#D96B27"];
  for (let i = 0; i < heightBooks; i++) {
    const col = colors[(i + seedOffset) % colors.length];
    const book = new THREE.Group();
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.095, 0.28),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.65 })
    );
    cover.castShadow = true;
    cover.receiveShadow = true;
    book.add(cover);
    const pages = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 0.075, 0.26),
      new THREE.MeshStandardMaterial({ color: "#F6F1E2", roughness: 0.85 })
    );
    pages.position.x = 0.018;
    book.add(pages);
    book.position.set(((i % 3) - 1) * 0.018, 0.05 + i * 0.098, (((i + 1) % 3) - 1) * 0.014);
    book.rotation.y = ((i % 5) - 2) * 0.06;
    g.add(book);
  }
  return g;
}

function makeRigPose(
  x: number,
  y: number,
  z: number,
  turn: number,
  opts: {
    crouch?: number;
    walkPhase?: number;
    armR?: V3;
    armL?: V3;
    lean?: [number, number];
    headTurn?: number;
    headNod?: number;
  } = {}
): ToonPose {
  const c = opts.crouch ?? 0;
  const wp = opts.walkPhase ?? 0;
  const stride = Math.sin(wp) * 0.28;
  const liftR = Math.max(0, Math.cos(wp)) * 0.14;
  const liftL = Math.max(0, -Math.cos(wp)) * 0.14;
  const hipY = 1.21 - c * 0.48;
  const h: V3 = [0, hipY, 0];
  const armR: V3 = opts.armR ?? [0.52, 0.12 - stride * 0.25, 0.06 + stride * 0.4];
  const armL: V3 = opts.armL ?? [-0.52, 0.12 + stride * 0.25, 0.06 - stride * 0.4];
  return {
    hips: h,
    turn: 0,
    lean: opts.lean ?? [0, 0],
    head: { turn: opts.headTurn ?? 0, tilt: 0 },
    nod: opts.headNod ?? 0,
    footR: { p: [-0.2, 0.034 + liftR, stride], heading: 0 },
    footL: { p: [0.2, 0.034 + liftL, -stride], heading: 0 },
    handR: local(h, 0, armR[0], armR[1], armR[2]),
    handL: local(h, 0, armL[0], armL[1], armL[2]),
    face: T_NEUTRAL,
  };
}

interface CamKey {
  t: number;
  pos: [number, number, number];
  look: [number, number, number];
  fov?: number;
}

// Smooth Catmull-Rom continuous camera across the entire 14-sentence story (0 cuts!)
function evalCam(keys: CamKey[], t: number): { pos: THREE.Vector3; look: THREE.Vector3; fov: number } {
  if (t <= keys[0].t) {
    return { pos: new THREE.Vector3(...keys[0].pos), look: new THREE.Vector3(...keys[0].look), fov: keys[0].fov ?? 46 };
  }
  if (t >= keys[keys.length - 1].t) {
    const k = keys[keys.length - 1];
    return { pos: new THREE.Vector3(...k.pos), look: new THREE.Vector3(...k.look), fov: k.fov ?? 46 };
  }
  let i = 0;
  while (i < keys.length - 2 && keys[i + 1].t < t) i++;
  const k0 = keys[Math.max(0, i - 1)];
  const k1 = keys[i];
  const k2 = keys[i + 1];
  const k3 = keys[Math.min(keys.length - 1, i + 2)];
  const u = smooth(t, k1.t, k2.t);

  const cr = (p0: number, p1: number, p2: number, p3: number) => {
    const u2 = u * u, u3 = u2 * u;
    return 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3);
  };

  // Blend Catmull-Rom with linear to prevent any overshoot into walls/floor
  const mixPos = (idx: number) => lerp(lerp(k1.pos[idx], k2.pos[idx], u), cr(k0.pos[idx], k1.pos[idx], k2.pos[idx], k3.pos[idx]), 0.45);
  const mixLook = (idx: number) => lerp(lerp(k1.look[idx], k2.look[idx], u), cr(k0.look[idx], k1.look[idx], k2.look[idx], k3.look[idx]), 0.45);

  // Subtle handheld breathing drift (~1.2 cm)
  const driftX = Math.sin(t * 1.3) * 0.014;
  const driftY = Math.cos(t * 1.7) * 0.011;

  return {
    pos: new THREE.Vector3(mixPos(0) + driftX, mixPos(1) + driftY, mixPos(2)),
    look: new THREE.Vector3(mixLook(0), mixLook(1), mixLook(2)),
    fov: lerp(k1.fov ?? 46, k2.fov ?? 46, u),
  };
}

export function buildDeskHoleScene(scene: THREE.Scene, camera: THREE.PerspectiveCamera, gl: THREE.WebGLRenderer) {
  scene.background = new THREE.Color("#C7DFF2");
  scene.fog = new THREE.Fog("#D8E6F2", 14, 34);

  const pm = new THREE.PMREMGenerator(gl);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;

  // Warm sunlit classroom lighting + cozy amber lantern inside underground dirt room
  const hemi = new THREE.HemisphereLight("#FFF9EE", "#8A7B68", 1.1);
  const sun = new THREE.DirectionalLight("#FFF2D6", 2.3);
  sun.position.set(-5.5, 6.2, 4.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -5, near: 0.5, far: 24 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.025;

  const fill = new THREE.DirectionalLight("#B9D6F2", 0.65);
  fill.position.set(5, 3.5, 5);

  const dirtLanternLight = new THREE.PointLight("#FFAA4C", 9.5, 6.5, 1.5);
  dirtLanternLight.position.set(0.65, -1.6, 0.55);

  scene.add(hemi, sun, fill, dirtLanternLight);

  // ---------------- CLASSROOM FLOOR WITH REAL HOLE AT (0, 0, 0.65) ----------------
  const tileMat = new THREE.MeshStandardMaterial({ map: makeTileTex(), roughness: 0.72 });
  const slabThick = 0.14;
  // Build 4 floor slabs around the 1.2m × 1.2m hole centered at (0, 0.65)
  const addFloorSlab = (x: number, z: number, w: number, d: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, slabThick, d), tileMat);
    m.position.set(x, -slabThick / 2, z);
    m.receiveShadow = true;
    scene.add(m);
  };
  addFloorSlab(0, -1.75, 8.6, 3.6); // North of hole (z = -3.55 to +0.05)
  addFloorSlab(0, 2.75, 8.6, 3.0);  // South of hole (z = +1.25 to +4.25)
  addFloorSlab(-2.45, 0.65, 3.7, 1.2); // West of hole (x = -4.3 to -0.6)
  addFloorSlab(2.45, 0.65, 3.7, 1.2);  // East of hole (x = +0.6 to +4.3)

  // Removable floor tile that covers/slams over the hole
  const floorTile = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 0.08, 1.22),
    new THREE.MeshStandardMaterial({ color: "#EAE5D6", roughness: 0.68 })
  );
  floorTile.castShadow = true;
  floorTile.receiveShadow = true;
  scene.add(floorTile);

  // ---------------- UNDERGROUND SECRET DIRT ROOM (y = -2.2 to -0.14, front cutaway open at +z!) ----------------
  const dirtMat = new THREE.MeshStandardMaterial({ map: makeDirtTex(), roughness: 0.96 });
  const dirtFloor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 2.6), dirtMat);
  dirtFloor.position.set(0, -2.29, 0.65);
  dirtFloor.receiveShadow = true;
  scene.add(dirtFloor);

  const dirtBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 0.22), dirtMat);
  dirtBack.position.set(0, -1.15, -0.58);
  dirtBack.receiveShadow = true;
  scene.add(dirtBack);

  for (const sx of [-1.52, 1.52]) {
    const sideW = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.2, 2.6), dirtMat);
    sideW.position.set(sx, -1.15, 0.65);
    sideW.receiveShadow = true;
    scene.add(sideW);
  }
  // Earthen cutaway soil frame around the dirt room edges
  const lanternBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.13, 0.24, 12),
    new THREE.MeshStandardMaterial({ color: "#FFCB6B", emissive: "#FF9B26", emissiveIntensity: 1.5, roughness: 0.3 })
  );
  lanternBody.position.set(0.95, -2.06, 0.45);
  scene.add(lanternBody);

  // Cozy red beanbag in dirt room corner
  const beanbag = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 16, 12),
    new THREE.MeshStandardMaterial({ color: "#D1493E", roughness: 0.85 })
  );
  beanbag.scale.set(1.15, 0.62, 1.05);
  beanbag.position.set(-0.92, -1.98, 0.25);
  scene.add(beanbag);

  // Falling dirt clods (animated during S1 cave-in & S11 ruler digging)
  const dirtClods: THREE.Mesh[] = [];
  const clodMat = new THREE.MeshStandardMaterial({ color: "#5C3C24", roughness: 0.95 });
  for (let i = 0; i < 14; i++) {
    const clod = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055 + (i % 3) * 0.025), clodMat);
    clod.visible = false;
    scene.add(clod);
    dirtClods.push(clod);
  }

  // Two textbook roof-support columns inside dirt room (appear on S2 — clearly visible inside 9:16 frame!)
  const bookStackL = makeBookStack(20, 0);
  bookStackL.position.set(-0.62, -2.2, 0.55);
  const bookStackR = makeBookStack(20, 3);
  bookStackR.position.set(0.62, -2.2, 0.55);
  scene.add(bookStackL, bookStackR);

  // ---------------- CLASSROOM WALLS, WINDOWS, WHITEBOARD & HALLWAY ----------------
  const wallMat = new THREE.MeshStandardMaterial({ color: "#F2EFE4", roughness: 0.88 });
  const trimMat = new THREE.MeshStandardMaterial({ color: "#5E8C7D", roughness: 0.78 });

  // Front wall (z = -3.4)
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(8.6, 3.6, 0.2), wallMat);
  frontWall.position.set(0, 1.8, -3.45);
  frontWall.receiveShadow = true;
  scene.add(frontWall);
  const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.85, 0.22), trimMat);
  frontTrim.position.set(0, 0.42, -3.43);
  scene.add(frontTrim);

  // Glossy Whiteboard on Front Wall
  const wbFrame = new THREE.Mesh(
    new THREE.BoxGeometry(3.85, 1.48, 0.08),
    new THREE.MeshStandardMaterial({ color: "#A8B2BA", roughness: 0.35, metalness: 0.5 })
  );
  wbFrame.position.set(0, 1.75, -3.32);
  scene.add(wbFrame);
  const wbSurface = new THREE.Mesh(
    new THREE.PlaneGeometry(3.7, 1.34),
    new THREE.MeshStandardMaterial({ map: makeWhiteboardTex(), roughness: 0.22 })
  );
  wbSurface.position.set(0, 1.75, -3.275);
  scene.add(wbSurface);

  // Math Posters on front wall sides
  const posterL = new THREE.Mesh(
    new THREE.PlaneGeometry(0.75, 1.0),
    new THREE.MeshStandardMaterial({ map: makePosterTex("ALGEBRA", "#FFF6DC", "#D96B27"), roughness: 0.8 })
  );
  posterL.position.set(-2.7, 1.85, -3.32);
  scene.add(posterL);
  const posterR = new THREE.Mesh(
    new THREE.PlaneGeometry(0.75, 1.0),
    new THREE.MeshStandardMaterial({ map: makePosterTex("GEOMETRY", "#E5F3F2", "#2E6DB4"), roughness: 0.8 })
  );
  posterR.position.set(2.7, 1.85, -3.32);
  scene.add(posterR);

  // Left Wall (x = -4.15) with 2 sunny windows
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.6, 7.6), wallMat);
  leftWall.position.set(-4.15, 1.8, 0.25);
  scene.add(leftWall);
  for (const wz of [-1.4, 0.8]) {
    const pane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 1.65),
      new THREE.MeshBasicMaterial({ color: "#BEE4FF" })
    );
    pane.rotation.y = Math.PI / 2;
    pane.position.set(-4.02, 1.9, wz);
    scene.add(pane);
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.75, 1.62),
      new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.5 })
    );
    frame.position.set(-4.06, 1.9, wz);
    scene.add(frame);
  }

  // Right Wall (x = +3.8) with OPEN HALLWAY DOORWAY at z = -1.65 (width 1.35m)
  const rightWallA = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.6, 4.6), wallMat);
  rightWallA.position.set(3.8, 1.8, 1.65);
  scene.add(rightWallA);
  const rightWallB = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.6, 1.3), wallMat);
  rightWallB.position.set(3.8, 1.8, -2.9);
  scene.add(rightWallB);
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.2, 1.6), wallMat);
  doorHeader.position.set(3.8, 3.0, -1.65);
  scene.add(doorHeader);
  // Door jambs
  const jambMat = new THREE.MeshStandardMaterial({ color: "#7B563A", roughness: 0.65 });
  for (const dz of [-2.3, -0.95]) {
    const jb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.45, 0.12), jambMat);
    jb.position.set(3.8, 1.22, dz);
    scene.add(jb);
  }
  // Hallway Floor + Blue Lockers visible right outside the doorway!
  const hallFloor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 7.6), tileMat);
  hallFloor.position.set(5.4, -0.07, 0.25);
  scene.add(hallFloor);
  const hallBack = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.6, 7.6), new THREE.MeshStandardMaterial({ color: "#E6ECEF", roughness: 0.85 }));
  hallBack.position.set(6.5, 1.8, 0.25);
  scene.add(hallBack);
  const lockerMat = new THREE.MeshStandardMaterial({ color: "#4D7DA8", roughness: 0.45, metalness: 0.25 });
  for (let i = 0; i < 6; i++) {
    const lk = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.1, 0.56), lockerMat);
    lk.position.set(6.15, 1.05, -2.8 + i * 0.62);
    scene.add(lk);
  }

  // Teacher's Desk at front-right
  const teacherDesk = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.78, 0.72),
    new THREE.MeshStandardMaterial({ color: "#9E6A3E", roughness: 0.62 })
  );
  teacherDesk.position.set(1.55, 0.39, -2.25);
  teacherDesk.castShadow = true;
  teacherDesk.receiveShadow = true;
  scene.add(teacherDesk);

  // ---------------- 6 CLASSROOM STUDENT DESKS (stack into a pyramid on S12!) ----------------
  const deskHomePos: [number, number, number][] = [
    [0, 0, 0.65],       // 0: Hero's desk (right over the hole!)
    [-1.75, 0, 0.65],   // 1: Maya's desk
    [1.75, 0, 0.65],    // 2: Leo's desk
    [-1.75, 0, -0.75],  // 3: Sam's desk
    [0, 0, -0.75],      // 4: Middle front desk
    [1.75, 0, -0.75],   // 5: Front-right desk
  ];
  const deskStackPos: { pos: [number, number, number]; rot: [number, number, number] }[] = [
    { pos: [0, 0.55, 0.65], rot: [0, 0.08, 0] },
    { pos: [-0.35, 1.28, 0.62], rot: [0, -0.22, 0.06] },
    { pos: [0.38, 1.32, 0.68], rot: [0, 0.26, -0.05] },
    { pos: [0.02, 2.02, 0.64], rot: [0, -0.14, 0.04] },
    { pos: [-0.14, 2.74, 0.66], rot: [0.04, 0.35, -0.06] },
    { pos: [0.06, 3.45, 0.64], rot: [-0.05, -0.28, 0.05] },
  ];
  const desks = deskHomePos.map((p) => {
    const d = makeDeskMesh();
    d.position.set(...p);
    scene.add(d);
    return d;
  });

  // ---------------- 5 COLORFUL BACKPACKS (pile onto floor tile on S8!) ----------------
  const bpColors = ["#2E6DB4", "#9B59B6", "#E67E22", "#C93B34", "#27AE60"];
  const bpHome: [number, number, number][] = [
    [-2.25, 0, 0.78],
    [2.25, 0, 0.78],
    [-2.25, 0, -0.62],
    [0.52, 0, -0.62],
    [2.25, 0, -0.62],
  ];
  const bpPile: { pos: [number, number, number]; rot: [number, number, number] }[] = [
    { pos: [-0.24, 0.04, 0.52], rot: [0.15, 0.4, 0.1] },
    { pos: [0.24, 0.04, 0.54], rot: [-0.1, -0.5, -0.12] },
    { pos: [0.0, 0.04, 0.85], rot: [0.2, 0.15, 0] },
    { pos: [-0.12, 0.44, 0.65], rot: [-0.15, 0.8, 0.2] },
    { pos: [0.14, 0.46, 0.62], rot: [0.22, -0.6, -0.18] },
  ];
  const backpacks = bpColors.map((c, i) => {
    const bp = makeBackpack(c);
    bp.position.set(...bpHome[i]);
    scene.add(bp);
    return bp;
  });

  // ---------------- SCIENCE SKELETON (BARE + DRESSED DECOY) ----------------
  const skelBare = buildScienceSkeleton(false);
  skelBare.position.set(-2.65, 0, -2.45);
  skelBare.rotation.y = 0.55;
  scene.add(skelBare);

  const skelDressed = buildScienceSkeleton(true);
  skelDressed.position.set(1.1, 0, -2.55);
  skelDressed.rotation.y = 0.35;
  skelDressed.visible = false;
  scene.add(skelDressed);

  // ---------------- HERO SHOVEL & TEACHER YELLOW RULER ----------------
  const shovel = new THREE.Group();
  const shShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.72, 8), new THREE.MeshStandardMaterial({ color: "#9E6B40", roughness: 0.7 }));
  shShaft.position.y = 0.36;
  const shBlade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.025), new THREE.MeshStandardMaterial({ color: "#7D8790", roughness: 0.35, metalness: 0.6 }));
  shBlade.position.y = 0.02;
  shovel.add(shShaft, shBlade);
  scene.add(shovel);

  const ruler = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.46, 0.015),
    new THREE.MeshStandardMaterial({ color: "#F5C527", roughness: 0.55 })
  );
  ruler.visible = false;
  scene.add(ruler);

  // ---------------- 3D RIG CONTAINERS FOR ALL 6 UNIFIED VECTOR CHARACTERS ----------------
  const makeActorHolder = (name: string) => {
    const holder = new THREE.Group();
    holder.name = name;
    holder.userData.vectorRig = true;
    scene.add(holder);
    return holder;
  };
  const holders = {
    lead: makeActorHolder("ActorLead"),
    teacher: makeActorHolder("ActorTeacher"),
    principal: makeActorHolder("ActorPrincipal"),
    maya: makeActorHolder("ActorMaya"),
    leo: makeActorHolder("ActorLeo"),
    sam: makeActorHolder("ActorSam"),
  };

  const replacePose = (holder: THREE.Group, pose: ToonPose, x: number, y: number, z: number, rotY: number) => {
    while (holder.children.length) {
      const old = holder.children[0];
      holder.remove(old);
      disposeToon(old);
    }
    const g = buildToon(pose, { look: "ric", seed: 5, vectorPreview: true, hair: "swoop", outfit: "hoodie", hat: null, glasses: false });
    g.userData.vectorRig = true;
    g.traverse((o) => (o.userData.vectorRig = true));
    g.scale.setScalar(0.6);
    holder.add(g);
    holder.position.set(x, y, z);
    holder.rotation.y = rotY;
    return g;
  };

  // Helper: fractional timestamp inside sentence i (strictly monotonic for any voice pacing!)
  const atS = (i: number, frac: number) => lerp(sentSec(i), i + 1 < SENT.length ? sentSec(i + 1) : totalSec(), frac);

  // ---------------- CONTINUOUS 0-CUT CAMERA KEYFRAMES (anchored to SENT timestamps, tuned for 9:16!) ----------------
  const buildCamKeys = (): CamKey[] => [
    // S0: Hook medium on Hero digging under his desk -> glide down into secret dirt room!
    { t: 0.0, pos: [1.35, 1.45, 3.85], look: [0.25, 0.72, 0.75], fov: 48 },
    { t: atS(0, 0.42), pos: [0.75, 0.85, 3.55], look: [0.1, 0.25, 0.65], fov: 48 },
    { t: atS(0, 0.85), pos: [0.15, -0.88, 3.75], look: [0.0, -1.18, 0.65], fov: 50 },
    // S1: Pull back to see BOTH teacher walking above AND dirt caving in below!
    { t: atS(1, 0.30), pos: [0.25, -0.15, 5.15], look: [0.0, -0.35, 0.55], fov: 54 },
    { t: atS(1, 0.80), pos: [-0.2, -0.82, 3.95], look: [0.0, -1.15, 0.65], fov: 50 },
    // S2: Inside dirt room — BOTH colorful textbook stacks clearly propping up the ceiling!
    { t: atS(2, 0.35), pos: [0.25, -0.92, 4.15], look: [0.0, -1.15, 0.6], fov: 52 },
    { t: atS(2, 0.85), pos: [-0.25, -0.88, 4.05], look: [0.0, -1.12, 0.6], fov: 50 },
    // S3: Rise smoothly up into classroom (clear aisle) as Teacher hears scraping & marches toward Hero's desk!
    { t: atS(3, 0.32), pos: [1.15, 1.52, 0.25], look: [0.65, 1.05, -1.65], fov: 48 },
    { t: atS(3, 0.85), pos: [1.55, 1.48, 2.65], look: [0.45, 1.02, -0.25], fov: 48 },
    // S4: Frame BOTH Teacher writing at whiteboard & Hero digging under desk!
    { t: atS(4, 0.30), pos: [-1.75, 1.68, 3.65], look: [0.0, 1.05, -1.35], fov: 52 },
    { t: atS(4, 0.82), pos: [1.45, 1.52, 3.75], look: [0.0, 0.95, -0.65], fov: 50 },
    // S5: Teacher spots giant hole by Hero's feet & bends down to look!
    { t: atS(5, 0.32), pos: [1.95, 1.58, 3.55], look: [0.15, 0.85, 0.65], fov: 48 },
    { t: atS(5, 0.85), pos: [1.85, 1.45, 3.35], look: [0.15, 0.78, 0.65], fov: 48 },
    // S6: Hero pushes her down the hole & slams floor tile shut -> dip down to see her trapped!
    { t: atS(6, 0.22), pos: [1.85, 1.52, 3.45], look: [0.05, 0.85, 0.72], fov: 50 },
    { t: atS(6, 0.56), pos: [1.55, 1.42, 3.45], look: [-0.25, 0.72, 0.82], fov: 48 },
    { t: atS(6, 0.88), pos: [0.2, -0.88, 3.85], look: [0.0, -1.15, 0.65], fov: 50 },
    // S7: Rise back up — tile rattles from screaming, Maya, Leo & Sam turn around shocked!
    { t: atS(7, 0.50), pos: [0.0, 1.92, 4.95], look: [0.0, 0.95, 0.45], fov: 56 },
    // S8: Hero piles every backpack onto the floor tile!
    { t: atS(8, 0.55), pos: [1.75, 1.52, 3.45], look: [-0.15, 0.72, 0.75], fov: 48 },
    // S9: Glide toward hallway doorway — Principal walks in and sees teacher is gone!
    { t: atS(9, 0.55), pos: [0.55, 1.48, 0.85], look: [3.25, 1.05, -1.65], fov: 48 },
    // S10: Swing to front desk — Dressed Science Skeleton in Teacher's sweater & glasses fools Principal!
    { t: atS(10, 0.35), pos: [-0.65, 1.48, 0.95], look: [0.85, 1.08, -2.35], fov: 48 },
    { t: atS(10, 0.82), pos: [0.85, 1.48, 0.45], look: [3.65, 1.02, -1.65], fov: 48 },
    // S11: Dive smoothly back into underground cutaway — Teacher grabs ruler & digs upward!
    { t: atS(11, 0.55), pos: [0.2, -0.88, 3.75], look: [0.0, -1.12, 0.65], fov: 50 },
    // S12: Crane up as EVERY desk stacks into a towering pyramid on top of the hole!
    { t: atS(12, 0.35), pos: [2.15, 1.85, 4.45], look: [0.0, 1.35, 0.65], fov: 52 },
    { t: atS(12, 0.85), pos: [1.65, 2.35, 5.25], look: [0.0, 1.75, 0.65], fov: 54 },
    // S13: Triumphant pull-back — Hero chilling smugly right in front of the towering desk fortress!
    { t: totalSec(), pos: [0.0, 1.95, 5.55], look: [0.0, 1.45, 0.85], fov: 54 },
  ];
  const camKeys = buildCamKeys();

  // ---------------- PER-FRAME STORY UPDATE ----------------
  const update = (t: number): { actors: VectorActorInput[]; focus: number } => {
    const camState = evalCam(camKeys, t);
    camera.position.copy(camState.pos);
    camera.lookAt(camState.look);
    camera.fov = camState.fov;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    const breath = Math.sin(t * 2.6) * 0.03;
    const blinkCycle = Math.sin(t * 1.4) > 0.97 ? 1 : 0;

    // 1. FLOOR TILE STATE
    // Open during S0..S6a; slams shut at S6 mid; rattles on S7 & S11; sealed under desks S12-S13
    const tileClosed = smooth(t, atS(6, 0.44), atS(6, 0.54));
    const tileRattle =
      (t >= sentSec(7) && t < atS(8, 0.55) ? Math.sin(t * 36) * 0.045 * (1 - smooth(t, atS(8, 0.15), atS(8, 0.55))) : 0) +
      (t >= atS(11, 0.35) && t < atS(12, 0.18) ? Math.sin(t * 28) * 0.06 : 0);
    floorTile.position.set(
      lerp(-1.05, 0, tileClosed),
      lerp(0.05, -0.02 + Math.abs(tileRattle), tileClosed),
      lerp(1.38, 0.65, tileClosed)
    );
    floorTile.rotation.set(tileRattle * 1.2, lerp(0.32, 0, tileClosed), tileRattle * 0.8);

    // 2. TEXTBOOK STACKS (rise in S2 to hold up roof!)
    const booksUp = smooth(t, atS(2, 0.08), atS(2, 0.55));
    bookStackL.visible = booksUp > 0.02;
    bookStackR.visible = booksUp > 0.02;
    bookStackL.scale.set(1, Math.max(0.05, booksUp), 1);
    bookStackR.scale.set(1, Math.max(0.05, booksUp), 1);

    // 3. FALLING DIRT CLODS (S1 cave-in & S11 ruler digging)
    const caveIn = t >= atS(1, 0.18) && t < atS(2, 0.25);
    const rulerDig = t >= atS(11, 0.25) && t < atS(12, 0.22);
    dirtClods.forEach((clod, i) => {
      if (caveIn || rulerDig) {
        clod.visible = true;
        const phase = ((t * 1.6 + i * 0.31) % 1);
        clod.position.set(
          Math.sin(i * 2.4) * 0.72,
          -0.25 - phase * 1.9,
          0.65 + Math.cos(i * 1.9) * 0.42
        );
        clod.rotation.set(t * 3 + i, t * 2, i);
      } else {
        clod.visible = false;
      }
    });

    // 4. BACKPACKS PILE (S8+)
    const bpP = smooth(t, atS(8, 0.06), atS(8, 0.78));
    backpacks.forEach((bp, i) => {
      const k = clamp((bpP - i * 0.12) / 0.45);
      bp.position.set(
        lerp(bpHome[i][0], bpPile[i].pos[0], k),
        lerp(bpHome[i][1], bpPile[i].pos[1], k) + Math.sin(k * Math.PI) * 0.55,
        lerp(bpHome[i][2], bpPile[i].pos[2], k)
      );
      bp.rotation.set(
        lerp(0, bpPile[i].rot[0], k),
        lerp(0, bpPile[i].rot[1], k),
        lerp(0, bpPile[i].rot[2], k)
      );
    });

    // 5. DESKS STACK INTO PYRAMID (S12-S13)
    const deskP = smooth(t, atS(12, 0.05), atS(12, 0.90));
    desks.forEach((d, i) => {
      // Hero's desk shifts slightly aside during S5-S8 so hole & backpacks are super clear!
      const shiftAside = i === 0 ? smooth(t, sentSec(5) - 0.5, sentSec(5) + 0.5) * (1 - smooth(t, sentSec(12), sentSec(12) + 0.5)) : 0;
      const hx = deskHomePos[i][0] - shiftAside * 0.85;
      const hy = deskHomePos[i][1];
      const hz = deskHomePos[i][2] - shiftAside * 0.35;
      const k = clamp((deskP - i * 0.1) / 0.42);
      d.position.set(
        lerp(hx, deskStackPos[i].pos[0], k),
        lerp(hy, deskStackPos[i].pos[1], k) + Math.sin(k * Math.PI) * 0.65,
        lerp(hz, deskStackPos[i].pos[2], k)
      );
      d.rotation.set(
        lerp(0, deskStackPos[i].rot[0], k),
        lerp(0, deskStackPos[i].rot[1], k),
        lerp(0, deskStackPos[i].rot[2], k)
      );
    });

    // 6. SCIENCE SKELETON SWAP (Bare -> Dressed Decoy at Teacher's desk on S10+)
    const dressedActive = t >= sentSec(10) + 0.6;
    skelBare.visible = !dressedActive;
    skelDressed.visible = dressedActive;
    if (dressedActive) {
      skelDressed.rotation.y = 0.35 + Math.sin(t * 2.2) * 0.04;
    }

    // ---------------- ACTORS CHOREOGRAPHY ----------------
    // A. THE STUDENT (LEAD)
    let leadX = 0.0, leadY = 0.0, leadZ = 0.95, leadRot = 0.25, leadCrouch = 0, leadWalk = 0;
    let leadMood: Mood = "Determined";
    let leadGrips: [Hand, Hand] = ["loose", "loose"];
    let leadArmR: V3 = [0.52, 0.12 + breath, 0.06];
    let leadArmL: V3 = [-0.52, 0.12 + breath, 0.06];
    let leadGroundY = 0;
    shovel.visible = false;

    if (t < sentSec(0) + 2.8) {
      // S0a: Crouching & digging hole under desk
      leadX = 0.42; leadY = 0; leadZ = 0.85; leadRot = -0.5; leadCrouch = 0.42;
      const digSwing = Math.sin(t * 9) * 0.22;
      leadArmR = [0.22, -0.18 + digSwing, 0.45];
      leadArmL = [-0.22, -0.15 + digSwing, 0.42];
      leadGrips = ["grip", "grip"];
      leadMood = "Determined";
      shovel.visible = true;
      shovel.position.set(0.18, 0.12 + digSwing * 0.35, 0.72);
      shovel.rotation.set(0.35, 0, -0.35 + digSwing * 0.5);
    } else if (t < sentSec(3)) {
      // S0b–S2: Inside the Underground Secret Dirt Room!
      leadX = 0.0; leadY = -2.2; leadZ = 0.65; leadRot = 0.12; leadGroundY = -2.2;
      if (t < sentSec(1)) {
        leadMood = "Happy";
        leadArmR = [0.62, 0.45, 0.12];
        leadArmL = [-0.62, 0.45, 0.12];
        leadGrips = ["wave", "wave"];
      } else if (t < sentSec(2)) {
        // S1: Scared as dirt caves in!
        leadMood = "Scared";
        leadCrouch = 0.32;
        leadArmR = [0.32, 0.85, 0.15];
        leadArmL = [-0.32, 0.85, 0.15];
      } else {
        // S2: Holding up/stacking textbooks -> proud grin!
        leadMood = t < sentSec(2) + 2.2 ? "Determined" : "Happy";
        leadArmR = [0.58, 0.52, 0.18];
        leadArmL = [-0.58, 0.52, 0.18];
      }
    } else if (t < sentSec(5)) {
      // S3–S4: Back at desk — digging sneakily only while she writes on the board!
      leadX = 0.0; leadY = 0.0; leadZ = 1.02; leadRot = 0.1; leadCrouch = 0.38;
      const sneakyDig = t >= sentSec(4) ? Math.sin(t * 11) * 0.18 : 0;
      leadMood = t < sentSec(4) ? "Scared" : "Determined";
      leadArmR = [0.25, -0.08 + sneakyDig, 0.42];
      leadArmL = [-0.25, -0.05 + sneakyDig, 0.42];
      leadGrips = ["grip", "grip"];
      if (t >= sentSec(4)) {
        shovel.visible = true;
        shovel.position.set(0.05, 0.08 + sneakyDig * 0.3, 0.72);
        shovel.rotation.set(0.25, 0, -0.25 + sneakyDig * 0.6);
      }
    } else if (t < sentSec(6) + 2.5) {
      // S5–S6a: Backing up shocked -> lunging forward to PUSH teacher into hole!
      const pushK = smooth(t, sentSec(6) + 0.2, sentSec(6) + 1.1);
      leadX = lerp(-0.55, -0.25, pushK);
      leadZ = lerp(1.15, 0.82, pushK);
      leadRot = 0.95;
      leadMood = pushK > 0.2 ? "Determined" : "Shocked";
      leadArmR = [0.35, 0.35, 0.15 + pushK * 0.65];
      leadArmL = [-0.25, 0.35, 0.15 + pushK * 0.65];
    } else if (t < sentSec(8)) {
      // S6b–S7: Slammed tile shut, standing nervously as she screams & classmates stare!
      leadX = -0.68; leadZ = 1.12; leadRot = 0.35;
      leadMood = t < sentSec(7) ? "Happy" : "Embarrassed";
      leadArmR = [0.55, 0.22, 0.12];
      leadArmL = [-0.55, 0.22, 0.12];
    } else if (t < sentSec(10)) {
      // S8–S9: Piling backpacks onto hole, then sweating as Principal walks in!
      leadX = -0.78; leadZ = 1.05; leadRot = 0.75;
      leadMood = t < sentSec(9) ? "Determined" : "Scared";
      const heave = t < sentSec(9) ? Math.sin(t * 8) * 0.25 : 0;
      leadArmR = [0.45, 0.38 + heave, 0.38];
      leadArmL = [-0.45, 0.38 + heave, 0.38];
    } else if (t < sentSec(12)) {
      // S10–S11: Presenting the dressed skeleton decoy proudly!
      leadX = 0.35; leadZ = -2.15; leadRot = 0.55;
      leadMood = t < sentSec(11) ? "Happy" : "Shocked";
      leadArmR = [0.65, 0.58, 0.25];
      leadArmL = [-0.45, 0.15, 0.1];
      leadGrips = ["point", "loose"];
    } else {
      // S12–S13: Stacking desks & celebrating smugly right in front of the towering desk fortress!
      const fin = smooth(t, sentSec(13) - 0.5, sentSec(13) + 0.5);
      leadX = lerp(-0.85, 0.0, fin); leadY = 0; leadZ = lerp(1.55, 2.15, fin); leadRot = lerp(0.35, 0.05, fin);
      leadMood = t < sentSec(13) ? "Determined" : "Laughing";
      leadArmR = [0.62, 0.72 + breath * 2, 0.22];
      leadArmL = [-0.62, 0.68 + breath * 2, 0.22];
      leadGrips = ["wave", "wave"];
    }

    const leadRig = replacePose(
      holders.lead,
      makeRigPose(leadX, leadY, leadZ, leadRot, { crouch: leadCrouch, walkPhase: leadWalk, armR: leadArmR, armL: leadArmL }),
      leadX, leadY, leadZ, leadRot
    );

    // B. THE MATH TEACHER
    let tX = 0.85, tY = 0, tZ = -1.65, tRot = 0.15, tCrouch = 0, tWalk = 0;
    let tMood: Mood = "Suspicious";
    let tGrips: [Hand, Hand] = ["loose", "loose"];
    let tArmR: V3 = [0.48, 0.12 + breath, 0.08];
    let tArmL: V3 = [-0.48, 0.12 + breath, 0.08];
    let tGroundY = 0;
    let tVisible = true;
    ruler.visible = false;

    if (t < sentSec(1)) {
      // S0: Standing at front teaching
      tX = 0.9; tZ = -2.1; tRot = 0.1; tMood = "Neutral";
    } else if (t < sentSec(3)) {
      // S1–S2: Pacing back and forth directly over the hole!
      const pace = Math.sin((t - sentSec(1)) * 1.65);
      tX = pace * 1.15; tZ = 0.45; tRot = pace > 0 ? 1.2 : -1.2;
      tWalk = t * 7.5;
      tMood = "Suspicious";
    } else if (t < sentSec(4)) {
      // S3: Hears scraping & marches straight toward Hero's desk!
      const p = sProg(t, 3);
      tX = lerp(0.85, 0.45, p); tZ = lerp(-1.8, -0.25, p); tRot = 0.18;
      tWalk = t * 7.5;
      tMood = "Suspicious";
    } else if (t < sentSec(5)) {
      // S4: Writing math equations on the whiteboard (back turned!)
      const p = sProg(t, 4);
      tX = lerp(-0.65, 0.65, p); tZ = -2.85; tRot = Math.PI;
      tArmR = [0.35, 0.72 + Math.sin(t * 14) * 0.12, 0.45];
      tGrips = ["grip", "loose"];
      tMood = "Neutral";
    } else if (t < sentSec(6) + 0.8) {
      // S5: Spots giant hole by Hero's feet & bends way down to look!
      const bend = smooth(t, sentSec(5) + 1.8, sentSec(5) + 3.6);
      tX = 0.48; tZ = 0.58; tRot = -0.85;
      tCrouch = bend * 0.55;
      tMood = "Shocked";
      tArmR = [0.42, 0.05 - bend * 0.2, 0.35];
      tArmL = [-0.42, 0.05 - bend * 0.2, 0.35];
    } else if (t < sentSec(6) + 2.4) {
      // S6a: Pushed tumbling straight down into the hole!
      const fall = smooth(t, sentSec(6) + 0.8, sentSec(6) + 2.1);
      tX = lerp(0.45, 0.0, fall);
      tY = lerp(0.0, -2.2, fall * fall);
      tZ = 0.65; tRot = 0.1; tGroundY = -2.2;
      tMood = "Shocked";
      tArmR = [0.65, 0.85, 0.1];
      tArmL = [-0.65, 0.85, 0.1];
    } else if (t < sentSec(11)) {
      // S6b–S10: Trapped inside the underground dirt room screaming!
      tX = 0.0; tY = -2.2; tZ = 0.65; tRot = 0.08; tGroundY = -2.2;
      tMood = t >= sentSec(7) && t < sentSec(9) ? "Shocked" : "Angry";
      const pound = Math.sin(t * 14) * 0.16;
      tArmR = [0.42, 0.88 + pound, 0.18];
      tArmL = [-0.42, 0.88 - pound, 0.18];
      tGrips = ["grip", "grip"];
    } else {
      // S11–S13: Grabs yellow ruler and furiously digs upward!
      tX = 0.0; tY = -2.2; tZ = 0.65; tRot = 0.15; tGroundY = -2.2;
      tMood = "Angry";
      const scrape = Math.sin(t * 16) * 0.22;
      tArmR = [0.35, 0.96 + scrape, 0.25];
      tArmL = [-0.45, 0.65, 0.2];
      tGrips = ["grip", "loose"];
      ruler.visible = true;
      ruler.position.set(0.22, -0.58 + scrape * 0.28, 0.78);
      ruler.rotation.set(0.15, 0.2, -0.35 + scrape * 0.8);
      if (t >= sentSec(12) + 1.0) tVisible = false; // buried under desks!
    }

    const teacherRig = replacePose(
      holders.teacher,
      makeRigPose(tX, tY, tZ, tRot, { crouch: tCrouch, walkPhase: tWalk, armR: tArmR, armL: tArmL }),
      tX, tY, tZ, tRot
    );
    holders.teacher.visible = tVisible;

    // C. THE PRINCIPAL (walks in from hallway doorway on S9, fooled by skeleton on S10!)
    const pVisible = t >= sentSec(9) - 0.5 && t < sentSec(11) + 0.5;
    holders.principal.visible = pVisible;
    let pX = 4.65, pZ = -1.65, pRot = -1.35, pWalk = 0;
    let pMood: Mood = "Suspicious";
    if (pVisible) {
      if (t < sentSec(10)) {
        const p = sProg(t, 9);
        pX = lerp(4.8, 3.35, p);
        pWalk = p < 0.7 ? t * 6.5 : 0;
        pMood = "Confused";
      } else {
        const p = sProg(t, 10);
        pX = lerp(3.35, 4.45, smooth(p, 0.65, 1.0));
        pRot = p > 0.65 ? 1.25 : -1.25;
        pWalk = p > 0.65 ? t * 6.5 : 0;
        pMood = p > 0.4 ? "Happy" : "Suspicious";
      }
    }
    const principalRig = replacePose(
      holders.principal,
      makeRigPose(pX, 0, pZ, pRot, { walkPhase: pWalk }),
      pX, 0, pZ, pRot
    );

    // D. CLASSMATES (Maya, Leo, Sam) — seated at desks, whip around SHOCKED on S7!
    const turnAround = smooth(t, sentSec(7) + 0.8, sentSec(7) + 1.6) * (1 - smooth(t, sentSec(12), sentSec(12) + 0.8));
    const classMood: Mood = turnAround > 0.3 ? "Shocked" : "Neutral";
    const classVisible = t < sentSec(12) + 0.6;

    holders.maya.visible = classVisible;
    const mayaRig = replacePose(holders.maya, makeRigPose(-1.75, 0, 1.05, lerp(Math.PI, 1.1, turnAround), { crouch: 0.45 }), -1.75, 0, 1.05, lerp(Math.PI, 1.1, turnAround));

    holders.leo.visible = classVisible;
    const leoRig = replacePose(holders.leo, makeRigPose(1.75, 0, 1.05, lerp(Math.PI, -1.1, turnAround), { crouch: 0.45 }), 1.75, 0, 1.05, lerp(Math.PI, -1.1, turnAround));

    holders.sam.visible = classVisible;
    const samRig = replacePose(holders.sam, makeRigPose(-1.75, 0, -0.35, lerp(Math.PI, 0.72, turnAround), { crouch: 0.45 }), -1.75, 0, -0.35, lerp(Math.PI, 0.72, turnAround));

    const actors: VectorActorInput[] = [
      { id: "lead", role: "lead", group: leadRig, face: { mood: leadMood, blink: blinkCycle }, grips: leadGrips, groundY: leadGroundY },
      { id: "teacher", role: "teacher", group: teacherRig, face: { mood: tMood, blink: blinkCycle, talk: tMood === "Shocked" ? 0.55 : 0 }, grips: tGrips, visible: tVisible, groundY: tGroundY },
      { id: "principal", role: "principal", group: principalRig, face: { mood: pMood, blink: blinkCycle }, grips: ["loose", "loose"], visible: pVisible, groundY: 0 },
      { id: "maya", role: "maya", group: mayaRig, face: { mood: classMood, blink: blinkCycle }, grips: ["loose", "loose"], visible: classVisible, groundY: 0 },
      { id: "leo", role: "leo", group: leoRig, face: { mood: classMood, blink: blinkCycle }, grips: ["loose", "loose"], visible: classVisible, groundY: 0 },
      { id: "sam", role: "sam", group: samRig, face: { mood: classMood, blink: blinkCycle }, grips: ["loose", "loose"], visible: classVisible, groundY: 0 },
    ];

    const focus = camera.position.distanceTo(camState.look);
    return { actors, focus };
  };

  return { update };
}

/** Word-by-word caption overlay at bottom of 1080×1920 frame (matches Rick's Clips & Spider Bed standard) */
const PUNCH_WORDS = new Set([
  "HOLE", "SECRET", "ROOM", "CAVE", "TEXTBOOKS", "SCRAPING", "MARKER",
  "GIANT", "PUSH", "SLAM", "TRAPPING", "SCREAMING", "BACKPACK",
  "PRINCIPAL", "SKELETON", "GLASSES", "SWEATER", "FOOLING", "RULER",
  "STACK", "DESK", "NEVER", "MATH", "TEST",
]);

export function drawCaption(ctx: CanvasRenderingContext2D, t: number, W: number, H: number) {
  const f = t * 30;
  let active: (typeof WORDS)[number] | null = null;
  for (let i = WORDS.length - 1; i >= 0; i--) {
    if (WORDS[i].f0 <= f + 1) {
      active = WORDS[i];
      break;
    }
  }
  if (!active || f > active.f1 + 8) return;

  const label = active.t.replace(/[.,!?…]/g, "").toUpperCase();
  const age = Math.max(0, (f - active.f0) / 4);
  const pop = 1 + 0.1 * Math.sin(Math.PI * Math.min(1, age));

  ctx.save();
  ctx.scale(W / 1080, H / 1920);
  ctx.translate(540, 1620);
  ctx.scale(pop, pop);
  ctx.font = "900 112px Impact, Arial Black, sans-serif";
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.lineWidth = 20;
  ctx.strokeStyle = "#181124";
  ctx.shadowColor = "rgba(15, 10, 28, 0.7)";
  ctx.shadowOffsetY = 7;
  ctx.shadowBlur = 6;
  ctx.strokeText(label, 0, 0, 940);
  ctx.shadowColor = "transparent";
  ctx.fillStyle = PUNCH_WORDS.has(label) ? "#FFDA45" : "#FFFDF6";
  ctx.fillText(label, 0, 0, 940);
  ctx.restore();
}
