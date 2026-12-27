// desk_hole · FULL 1080x1920 30 FPS ENGLISH FILM RENDERER (fast sharded worker)
import * as THREE from "three";
import { studio } from "../../kit/cinema/studio";
import { buildDeskHoleScene, drawCaption } from "./scene";
import { createMultiVectorCompositor } from "./multi_vector";
import { TOTAL } from "./timing";

async function main() {
  const params = new URLSearchParams(location.search);
  const shard = Number(params.get("shard") ?? 0);
  const f0 = Number(params.get("f0") ?? 0);
  const f1 = Number(params.get("f1") ?? TOTAL);

  // Render WebGL at crisp 540x960 (4x faster on SwiftShader CPU) and upscale smoothly to native 1080x1920 + native 1080x1920 captions!
  const RW = 540, RH = 960;
  const FW = 1080, FH = 1920;
  const gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  gl.setSize(RW, RH);
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, RW / RH, 0.05, 80);

  const world = buildDeskHoleScene(scene, camera, gl);
  const post = studio(gl, scene, camera, RW, RH);
  const comp = createMultiVectorCompositor(gl, scene, camera, RW, RH);

  const frameCanvas = document.createElement("canvas");
  frameCanvas.width = FW;
  frameCanvas.height = FH;
  const fctx = frameCanvas.getContext("2d")!;
  fctx.imageSmoothingEnabled = true;
  fctx.imageSmoothingQuality = "high";

  for (let f = f0; f < f1; f++) {
    const t = f / 30;
    const { actors, focus } = world.update(t);
    comp.updateShadows(actors);
    post(focus);
    await comp.composite(actors);

    fctx.clearRect(0, 0, FW, FH);
    fctx.drawImage(gl.domElement, 0, 0, FW, FH);
    drawCaption(fctx, t, FW, FH);

    const blob = await new Promise<Blob>((resolve) =>
      frameCanvas.toBlob((b) => resolve(b!), "image/jpeg", 0.93)
    );
    await fetch(`/frame?shard=${shard}&f=${f}`, { method: "POST", body: blob });
  }

  await fetch(`/done?shard=${shard}`, { method: "POST", body: "ok" });
}

main().catch((e) =>
  fetch(`/error?shard=${new URLSearchParams(location.search).get("shard") ?? 0}`, {
    method: "POST",
    body: String(e) + "\n" + (e?.stack ?? ""),
  })
);
