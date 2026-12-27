// desk_hole · CAST CONTACT SHEET (Stage 1 approval — V2)
// ALL human characters use the exact same Spider Bed 2D bold-outline vector art style,
// customized per role with distinct outfits, hairstyles and skin tones.
// Fixes the main character's back view (uncrossed shorts legs, back pockets, back collar).
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { local, type V3 } from "../../kit/character/skeleton";
import { disposeToon, type ToonPose } from "../../kit/character/toon/build_toon";
import { channelLead } from "./channel";
import { buildScienceSkeleton, T_NEUTRAL } from "./cast";
import {
  VECTOR_PROFILES,
  renderVectorLayers,
  renderVectorHead,
  svg,
  wrap,
  type Body,
  type Mood,
  type P,
  type VectorRole,
} from "./vector_cast";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const stand = (): ToonPose => {
  const h: V3 = [0, 1.21, 0];
  return {
    hips: h,
    turn: 0,
    footR: { p: local([0, 0.034, 0], 0, 0.2, 0, 0), heading: 0 },
    footL: { p: local([0, 0.034, 0], 0, -0.2, 0, 0), heading: 0 },
    handR: local(h, 0, 0.52, 0.08, 0.05),
    handL: local(h, 0, -0.52, 0.08, 0.05),
    face: T_NEUTRAL,
  };
};

async function svgToImage(str: string): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(new Blob([str], { type: "image/svg+xml" }));
  const img = new Image();
  try {
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function main() {
  const CW = 360, CH = 460;
  const gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  gl.setSize(CW, CH);
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.06;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#E5ECEB");
  const pm = new THREE.PMREMGenerator(gl);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;

  const hemi = new THREE.HemisphereLight("#f5f9ff", "#b8b0a0", 1.15);
  const key = new THREE.DirectionalLight("#fff6e8", 2.1);
  key.position.set(3.2, 5.5, 4.8);
  key.castShadow = true;
  const rim = new THREE.DirectionalLight("#cde2ff", 0.65);
  rim.position.set(-3.5, 3.0, -3.5);
  scene.add(hemi, key, rim);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshStandardMaterial({ color: "#DCE5E4", roughness: 0.92 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const cam = new THREE.PerspectiveCamera(30, CW / CH, 0.05, 50);

  // Project a 3D ric skeleton to screen space and rasterize with our unified vector engine!
  const snapVector = async (role: VectorRole, turn: number, mood: Mood, close = false): Promise<string> => {
    const profile = VECTOR_PROFILES[role];
    const canvas = document.createElement("canvas");
    canvas.width = CW;
    canvas.height = CH;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#E5ECEB";
    ctx.fillRect(0, 0, CW, CH);

    if (close) {
      // Crisp vector head close-up (centered with full hair & expression room)
      const headSvg = svg(
        wrap(renderVectorHead({ mood, turn: turn * (180 / Math.PI), talk: mood === "Shocked" ? 0.35 : 0 }, profile), CW / 2, CH * 0.56, 0, 2.35, 2.35),
        `0 0 ${CW} ${CH}`,
        CW * 2,
        CH * 2
      );
      const im = await svgToImage(headSvg);
      ctx.drawImage(im, 0, 0, CW, CH);
      return canvas.toDataURL("image/png");
    }

    // Full-body 3D-rig projected vector render
    const g = channelLead(stand());
    g.rotation.y = turn;
    g.scale.setScalar(0.6);
    scene.add(g);
    cam.position.set(0, 1.02, 4.3);
    cam.lookAt(0, 0.92, 0);
    g.updateWorldMatrix(true, true);
    cam.updateMatrixWorld();

    const head = g.getObjectByName("ricHead")!;
    const { hips, shR, shL, aR, aL, lR, lL } = g.userData;
    const world = (v: THREE.Vector3) => g.localToWorld(v.clone());
    const hip = world(hips);
    const hc = head.getWorldPosition(V(0, 0, 0));
    const project = (v: THREE.Vector3) => v.clone().project(cam);
    const root = project(hip);
    const crown = project(hc);
    const scale =
      (g.getWorldScale(V(0, 0, 0)).x * CH) /
      (200 * Math.tan((cam.fov * Math.PI) / 360) * -hip.clone().applyMatrix4(cam.matrixWorldInverse).z);
    const point = (v: THREE.Vector3): P => [((v.x - root.x) * CW * 0.5) / scale, ((root.y - v.y) * CH * 0.5) / scale];
    const rel = (v: THREE.Vector3) => point(project(world(v)));
    const dir = cam.position.clone().sub(hip).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()).invert());
    const yaw = (Math.atan2(-dir.x, dir.z) * 180) / Math.PI;

    const shoulders = [shR, shL].map(rel);
    const hands = [aR.tip, aL.tip].map(rel);
    const feet = [lR.tip, lL.tip].map(rel);
    const b: Body = {
      head: point(crown),
      yaw,
      shoulders,
      hands,
      feet,
      elbows: [aR.joint, aL.joint].map(rel),
      knees: [lR.joint, lL.joint].map(rel),
      face: { mood, turn: yaw, roll: 0, nod: 0, hair: 0, talk: mood === "Shocked" ? 0.35 : 0 },
      lean: 0,
      grips: ["loose", "loose"],
    };

    const parts = renderVectorLayers(b, profile);
    const cx = ((root.x + 1) * CW) / 2;
    const cy = ((1 - root.y) * CH) / 2;

    // Ground shadow oval under the feet
    const footY = cy + Math.max(feet[0][1], feet[1][1]) * scale + 2;
    ctx.fillStyle = "rgba(40, 60, 62, 0.16)";
    ctx.beginPath();
    ctx.ellipse(cx, footY, 54, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    const fullSvg = svg(
      wrap(parts.body + parts.face + parts.hands, cx, cy, 0, scale, scale),
      `0 0 ${CW} ${CH}`,
      CW * 2,
      CH * 2
    );
    const im = await svgToImage(fullSvg);
    ctx.drawImage(im, 0, 0, CW, CH);

    scene.remove(g);
    disposeToon(g);
    return canvas.toDataURL("image/png");
  };

  const snapSkeleton = (dressed: boolean, turn: number): string => {
    const g = buildScienceSkeleton(dressed);
    g.rotation.y = turn;
    scene.add(g);
    cam.position.set(0, 0.95, 3.85);
    cam.lookAt(0, 0.88, 0);
    cam.updateMatrixWorld();
    gl.render(scene, cam);
    const url = gl.domElement.toDataURL("image/png");
    scene.remove(g);
    return url;
  };

  type Cell = { img: string; caption: string };
  type Row = { title: string; subtitle: string; cells: Cell[] };

  const rows: Row[] = [
    {
      title: "01  THE STUDENT  (Channel Lead — Spider Bed Mascot, Back Shorts Fixed)",
      subtitle: VECTOR_PROFILES.lead.traits,
      cells: [
        { img: await snapVector("lead", 0, "Neutral"), caption: "FRONT" },
        { img: await snapVector("lead", 0.62, "Determined"), caption: "3/4 DETERMINED" },
        { img: await snapVector("lead", 1.42, "Neutral"), caption: "SIDE" },
        { img: await snapVector("lead", Math.PI, "Neutral"), caption: "BACK (FIXED)" },
        { img: await snapVector("lead", 0.08, "Scared", true), caption: "SCARED" },
        { img: await snapVector("lead", 0.08, "Happy", true), caption: "SMUG / HAPPY" },
        { img: await snapVector("lead", 0.08, "Shocked", true), caption: "SHOCKED" },
      ],
    },
    {
      title: "02  THE MATH TEACHER  (Antagonist — Matching Vector Style)",
      subtitle: VECTOR_PROFILES.teacher.traits,
      cells: [
        { img: await snapVector("teacher", 0, "Suspicious"), caption: "FRONT" },
        { img: await snapVector("teacher", 0.62, "Angry"), caption: "3/4 STERN" },
        { img: await snapVector("teacher", 1.42, "Neutral"), caption: "SIDE" },
        { img: await snapVector("teacher", Math.PI, "Neutral"), caption: "BACK" },
        { img: await snapVector("teacher", 0.08, "Suspicious", true), caption: "SUSPICIOUS" },
        { img: await snapVector("teacher", 0.08, "Shocked", true), caption: "SPOTS HOLE" },
        { img: await snapVector("teacher", 0.05, "Angry", true), caption: "TRAPPED / ANGRY" },
      ],
    },
    {
      title: "03  THE PRINCIPAL  (Hallway Check)   +   07  SCIENCE SKELETON  (Bare & Dressed Decoy)",
      subtitle: `${VECTOR_PROFILES.principal.traits}   |   Classroom skeleton bare & dressed in Teacher's sweater + glasses`,
      cells: [
        { img: await snapVector("principal", 0, "Suspicious"), caption: "PRINCIPAL FRONT" },
        { img: await snapVector("principal", 0.62, "Confused"), caption: "PRINCIPAL 3/4" },
        { img: await snapVector("principal", Math.PI, "Neutral"), caption: "PRINCIPAL BACK" },
        { img: await snapVector("principal", 0.08, "Confused", true), caption: "SUSPICIOUS" },
        { img: await snapVector("principal", 0.08, "Happy", true), caption: "FOOLED" },
        { img: snapSkeleton(false, 0.35), caption: "SKELETON (BARE)" },
        { img: snapSkeleton(true, 0.35), caption: "DECOY (DRESSED)" },
      ],
    },
    {
      title: "04–06  CLASSMATES  (\"Everybody turns around\" — Matching Vector Style)",
      subtitle: "Each classmate uses the same bold-outline vector style with distinct outfit, hairstyle & skin tone",
      cells: [
        { img: await snapVector("maya", 0.15, "Neutral"), caption: "04 MAYA — FRONT" },
        { img: await snapVector("maya", -0.5, "Shocked"), caption: "04 MAYA — SHOCKED" },
        { img: await snapVector("leo", 0.15, "Neutral"), caption: "05 LEO — FRONT" },
        { img: await snapVector("leo", -0.5, "Shocked"), caption: "05 LEO — SHOCKED" },
        { img: await snapVector("sam", 0.15, "Neutral"), caption: "06 SAM — FRONT" },
        { img: await snapVector("sam", -0.5, "Shocked"), caption: "06 SAM — SHOCKED" },
      ],
    },
  ];

  // Composite onto one crisp labeled contact sheet
  const pad = 28;
  const headerH = 92;
  const rowTitleH = 54;
  const cellW = 240;
  const cellH = 306;
  const gap = 14;
  const maxCols = 7;
  const W = pad * 2 + maxCols * cellW + (maxCols - 1) * gap;
  const rowH = rowTitleH + cellH + 34 + 18;
  const H = headerH + rows.length * rowH + pad;

  const out = document.createElement("canvas");
  out.width = W;
  out.height = H;
  const ctx = out.getContext("2d")!;

  ctx.fillStyle = "#F7F4EA";
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#176963";
  ctx.font = "bold 18px Arial, sans-serif";
  ctx.fillText("DESK HOLE  (@plottwist2407)   /   STAGE 1: COMPLETE CAST APPROVAL (V2 — UNIFIED VECTOR STYLE)", pad, 36);
  ctx.fillStyle = "#172632";
  ctx.font = "bold 32px Arial, sans-serif";
  ctx.fillText("Unified 2D Bold-Outline Vector Cast — Fixed Lead Back View + Role-Styled Supporting Cast", pad, 74);

  const loadImg = (src: string) =>
    new Promise<HTMLImageElement>((resolve) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.src = src;
    });

  let y = headerH;
  for (const row of rows) {
    ctx.fillStyle = "#EBF0EE";
    ctx.beginPath();
    ctx.roundRect(pad - 10, y, W - pad * 2 + 20, rowH - 12, 14);
    ctx.fill();

    ctx.fillStyle = "#172632";
    ctx.font = "bold 20px Arial, sans-serif";
    ctx.fillText(row.title, pad + 6, y + 26);

    ctx.fillStyle = "#3E5763";
    ctx.font = "14px Arial, sans-serif";
    ctx.fillText(row.subtitle, pad + 6, y + 46);

    const imgs = await Promise.all(row.cells.map((c) => loadImg(c.img)));
    row.cells.forEach((c, i) => {
      const cx = pad + i * (cellW + gap);
      const cy = y + rowTitleH + 4;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(cx, cy, cellW, cellH, 10);
      ctx.clip();
      ctx.drawImage(imgs[i], cx, cy, cellW, cellH);
      ctx.restore();

      ctx.strokeStyle = "#C6D3D1";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cellW, cellH, 10);
      ctx.stroke();

      ctx.fillStyle = "#172632";
      ctx.font = "bold 13px Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(c.caption, cx + cellW / 2, cy + cellH + 20);
      ctx.textAlign = "start";
    });

    y += rowH;
  }

  const blob = await new Promise<Blob>((resolve) => out.toBlob((b) => resolve(b!), "image/jpeg", 0.92));
  await fetch("/sheet", { method: "POST", body: blob });
  await fetch("/done", { method: "POST", body: "ok" });
}

main().catch((e) => fetch("/error", { method: "POST", body: String(e) + "\n" + (e?.stack ?? "") }));
