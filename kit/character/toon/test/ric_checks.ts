// Run with npx tsx kit/character/toon/test/ric_checks.ts
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { DEFAULT_LOOK, toonDrop } from "../build_toon";
import { T_NEUTRAL, T_SURPRISED } from "../faces";
import { ricModel, ricJoint } from "../ric/model";
import { gesture, ricWalk } from "../ric/motion";
import { STEP_F, faceChange } from "../../motion";
import { actingKit } from "../../../film/acting";

assert.equal(DEFAULT_LOOK, "ric");
assert.equal(toonDrop(), toonDrop({ look: "v6" }));
const { skull, face, torso } = ricModel;
for (const geo of [skull, face, torso]) {
  for (const field of Object.values(geo.attributes)) assert(field.array.every(Number.isFinite));
  geo.computeBoundingBox();
}
const size = skull.boundingBox!.getSize(new Vector3());
const ratio = size.x / size.y;
assert(ratio > 1.01 && ratio < 1.09);
assert(face.boundingBox!.min.z > -1e-6);
assert(torso.boundingBox!.max.y > 1.49 - size.y / 2);
const tip = new Vector3(4, 2, 1);
for (const leg of [false, true]) {
  assert.deepEqual(ricJoint(new Vector3(), tip, new Vector3(0, 0, 1), leg).tip, tip);
}
const kit = actingKit({ places: {}, camAt: () => ({ pos: [] }), dScale: 0.6, motion: "ric" });
const pose = (f: number, run: boolean) => kit.walker(f, [1, 2, 0], [-4, 2, 1], 0, 6, T_NEUTRAL, 0, 0.48, run);
for (const run of [false, true]) {
  for (let step = 0; step < 6; step++) {
    const support = step % 2 ? "footR" : "footL";
    const start = pose(step * STEP_F, run)[support];
    for (let i = 1; i <= (run ? 68 : 100); i++) {
      const contact = pose((step + i / 100) * STEP_F, run)[support];
      assert(new Vector3(...start.p).distanceTo(new Vector3(...contact.p)) < 1e-10);
      assert(Math.abs(start.heading - contact.heading) < 1e-10);
    }
  }
  const end = pose(80, run);
  assert(end.footR.p[0] < end.footL.p[0]);
  assert.equal(end.footR.heading, 0);
  assert.equal(end.footL.heading, 0);
  const sample = pose(22, run);
  pose(4, run);
  assert.deepEqual(sample, pose(22, run));
}
assert(pose(9, true).footL.p[1] > pose(9, false).footL.p[1]);
assert.equal(gesture(5, 0, 10), 1);
assert(ricWalk(5, [0,0,0], [0,0,5], 0, 6, T_NEUTRAL, 0, 0.48, false, 1).handL[1] > 2.5);
assert.equal(faceChange(T_NEUTRAL, T_SURPRISED, 0.42).blink, 1);
assert.deepEqual(faceChange(T_NEUTRAL, T_SURPRISED, 1), T_SURPRISED);
console.log("ric checks passed. Head width/height", ratio.toFixed(3), "Walk and run support drift < 1e-10 D.");
