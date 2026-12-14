// Alcatraz short · CHECKS WITHOUT RENDERING: the benchmark's film checks (checkers/film_checks.ts): 0 cuts, speed, framing, openings.
//   npx tsx shorts/alcatraz/checks.ts
import { filmChecks } from "../../checkers/film_checks";
import { camAt, CAM_KEYS, FRAMES, WIDTH, HEIGHT, SWEEPS, D_SCALE, PLACES, BLOCK, DINING, SENT } from "./layout";
import { castAt } from "./acting";

const r = filmChecks({ frames: FRAMES, width: WIDTH, height: HEIGHT, camAt, keys: CAM_KEYS, sweeps: SWEEPS, castAt, dScale: D_SCALE,
  // intended empty frames: the hall's establishing push, the tilt up to the tear-gas canisters
  allowEmpty: [[SENT[7], SENT[8]], [SENT[14], SENT[14] + 75]],
  openings: [
    { name: "cell block front", origin: PLACES.block, axis: "z", at: BLOCK.hall[1], span: [-BLOCK.hall[0], BLOCK.hall[0]], top: BLOCK.wallH - 0.6, posts: [-BLOCK.hall[0] + 0.3, -7, 0, BLOCK.hall[0] - 0.3] },
    { name: "mess hall front", origin: PLACES.dining, axis: "z", at: DINING.half[1], span: [-DINING.half[0], DINING.half[0]], top: DINING.h, posts: [-DINING.half[0] + 0.25, -1, DINING.half[0] - 0.25], postHalf: 0.25 },
  ] });
console.log(r.lines.join("\n"));
process.exitCode = r.pass ? 0 : 1;
