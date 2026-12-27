// Scans every frame of a short's cast for broken poses (NaN / missing numbers) BEFORE a long render: a single bad value makes
// Remotion stop mid-render (dracula_castle, 2026-12-17: a negative array index at frame 306).
//   npx tsx scripts/pose_scan.ts <short>
import path from "node:path";
import { pathToFileURL } from "node:url";
const short = process.argv[2]; if (!short) { console.error("usage: npx tsx scripts/pose_scan.ts <short>"); process.exit(1); }
const imp = async (f: string) => import(pathToFileURL(path.resolve(`shorts/${short}/${f}`)).href);
const { FRAMES } = await imp("layout.ts"); const { castAt } = await imp("acting.ts");
// a broken pose = a non-finite number anywhere, or null where a number / point belongs (optional fields like fx: null are fine)
const OPTIONAL = new Set(["fx", "brows", "look", "patch", "markEye", "cigar", "lean", "bend", "rubber", "hook", "coat", /* a bean foot in the air (kit/character/bean) */ "plant", "on"]);
const broken = (o: unknown, k = ""): boolean => o === null ? !OPTIONAL.has(k) : typeof o === "number" ? !isFinite(o) : typeof o === "object" && o !== null ? Object.entries(o).some(([kk, v]) => broken(v, Array.isArray(o) ? k : kk)) : false;
let bad = 0; const first: string[] = [];
for (let F = 0; F < FRAMES; F++) { const c = castAt(F); for (const a of c.actors) if (broken(a.pose)) { if (first.length < 8) first.push(`f${F} ${a.id}`); bad++; }
  for (const p of c.props) if (broken(p)) { if (first.length < 8) first.push(`f${F} prop ${p.kind}`); bad++; } }
console.log(bad ? `POSES: ${bad} broken (first: ${first.join(", ")}) → FAIL` : `POSES: all ${FRAMES} frames clean → PASS`);
process.exitCode = bad ? 1 : 0;
