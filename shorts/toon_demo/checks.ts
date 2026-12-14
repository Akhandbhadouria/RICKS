// TOON DEMO · the benchmark camera checks on the demo: npx tsx shorts/toon_demo/checks.ts
import { filmChecks } from "../../checkers/film_checks";
import { camAt, CAM_KEYS, FRAMES, WIDTH, HEIGHT, SWEEPS, D_SCALE } from "./layout";
import { castAt } from "./acting";
const r = filmChecks({ frames: FRAMES, width: WIDTH, height: HEIGHT, camAt, keys: CAM_KEYS, sweeps: SWEEPS, castAt, dScale: D_SCALE });
console.log(r.lines.filter((l) => !l.startsWith("NaN") && !l.startsWith("PACE")).join("\n"));
process.exitCode = r.pass ? 0 : 1;
