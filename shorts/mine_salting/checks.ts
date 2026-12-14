// Mine Salting · CHECKS WITHOUT RENDERING: camera path + planted feet + prop/character clearances.
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, capsuleAir, type P3 } from "../../checkers/contacts";
import type { Pose3, V3 } from "../../kit/character/skeleton";
import { sceneCam, FRAMES, HEIGHT, CUTS, D_SCALE, BENCH } from "./layout";
import { swindlerPose, swindlerVisible, inspectorPose, inspectorVisible, assayerPose, assayerVisible, buyerPose, buyerVisible } from "./acting";
import { SWINDLER, INSPECTOR, ASSAYER, BUYER } from "./cast";

const m = (p: V3): P3 => [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE];
const body = (pose: Pose3, width = 1) => ({
  x: pose.hips[0] * D_SCALE,
  z: pose.hips[2] * D_SCALE,
  y0: pose.hips[1] * D_SCALE,
  y1: (pose.hips[1] + 2.2) * D_SCALE,
  r: 0.365 * width * D_SCALE,
});
const benchBox = { x: BENCH.x, z: BENCH.z, y0: 0, y1: BENCH.h, r: 0.42 };
const ANKLE = 0.034 * D_SCALE;

const cam = checkCamera({
  frames: FRAMES,
  height: HEIGHT,
  shot: sceneCam,
  cuts: CUTS,
  limits: { maxCuts: 12 },
});

const con = checkContacts({
  frames: FRAMES,
  touches: [],
  feet: [
    { name: "swindler right foot (shack)", foot: (F) => m(swindlerPose(Math.min(739, Math.max(353, F))).footR.p), ground: ANKLE },
    { name: "swindler left foot (shack)", foot: (F) => m(swindlerPose(Math.min(739, Math.max(353, F))).footL.p), ground: ANKLE },
    { name: "inspector right foot (shack)", foot: (F) => m(inspectorPose(Math.min(352, Math.max(98, F))).footR.p), ground: ANKLE },
    { name: "assayer right foot (lab)", foot: (F) => m(assayerPose(Math.min(1659, Math.max(1375, F))).footR.p), ground: ANKLE },
  ],
  clear: [
    { name: "swindler ↔ bench", air: (F) => (swindlerVisible(F) ? capsuleAir(body(swindlerPose(F), SWINDLER.style.width), benchBox) : 1.0) },
    { name: "inspector ↔ bench", air: (F) => (inspectorVisible(F) ? capsuleAir(body(inspectorPose(F), INSPECTOR.style.width), benchBox) : 1.0) },
    { name: "assayer ↔ bench", air: (F) => (assayerVisible(F) ? capsuleAir(body(assayerPose(F), ASSAYER.style.width), benchBox) : 1.0) },
    {
      name: "assayer ↔ buyer",
      air: (F) => (assayerVisible(F) && buyerVisible(F) ? capsuleAir(body(assayerPose(F), ASSAYER.style.width), body(buyerPose(F), BUYER.style.width)) : 1.0),
      minAir: 0.1,
    },
  ],
});

console.log(["CAMERA", ...cam.lines, "", "CONTACTS", ...con.lines, "", `RESULT: ${cam.pass && con.pass ? "PASS" : "FAIL"}`].join("\n"));
process.exit(cam.pass && con.pass ? 0 : 1);
