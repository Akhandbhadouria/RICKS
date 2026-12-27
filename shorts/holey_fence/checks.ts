// holey_fence · CHECKS WITHOUT RENDERING (checkers/film_checks.ts): 0 cuts, speed, framing, openings. Run after every key change.
//   npx tsx shorts/holey_fence/checks.ts
import { filmChecks } from "../../checkers/film_checks";
import { storyChecks } from "../../checkers/story_checks";
import { trainAt, wordOf, SENT, camAt, CAM_KEYS, FRAMES, WIDTH, HEIGHT, SWEEPS, D_SCALE, STORY, SECRETS, WITHHELD, WORDS } from "./layout";
import { castAt, sees } from "./acting";
import { stillness } from "../../kit/character/life"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import CASTING from "./cast.json"; import { castProblems, notCast, type Casting } from "../../kit/character/bean/casting"; import ENV from "./env.json"; import { planProblems, unbuilt, type EnvPlan } from "../../kit/env/plan";

const r = filmChecks({ frames: FRAMES, width: WIDTH, height: HEIGHT, camAt, keys: CAM_KEYS, sweeps: SWEEPS, castAt, dScale: D_SCALE,
  // intended frames without a person: the fence alone, the rails, the brook, the cuts through wall and fence, the passing coaches
  allowEmpty: [[SENT[4], wordOf(5, "wall")], [SENT[7], wordOf(7, "swallowing")], [wordOf(13, "bricks?") - 20, wordOf(16, "slower,")], [wordOf(17, "rails.") - 6, wordOf(18, "headlight") + 6], [wordOf(18, "roars") + 10, wordOf(19, "sunrise,") + 6]], openings: [] });
console.log(r.lines.join("\n"));
// the story checks (checkers/story_checks.ts): run as soon as the short declares its beats in layout.ts
const st = STORY.length ? storyChecks({ beats: STORY, secrets: SECRETS, withheld: WITHHELD, words: WORDS, sent: SENT, frames: FRAMES, camAt, keys: CAM_KEYS, width: WIDTH, height: HEIGHT })
  : { lines: ["STORY: no beats declared yet (the template's toy story); a real short declares STORY in layout.ts"], pass: true };
console.log(st.lines.join("\n"));
// the cast (scripts/cast_short.ts): made for this narration, everybody in role clothes and nobody alike
const cast = CASTING as unknown as Casting & { copied?: boolean }, missing = notCast(cast, fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "voice_en.txt"), "utf8"));
const odd = [...castProblems(cast), ...(cast.copied ? ["cast.json still belongs to the short this one was copied from: npx tsx scripts/cast_short.ts " + cast.short] : []), ...(missing.length ? [`in the narration but not in cast.json: ${missing.join(", ")} (npx tsx scripts/cast_short.ts ${cast.short})`] : [])];
console.log(odd.length ? "CAST CHECKS FAIL\n  " + odd.join("\n  ") : `ALL CAST CHECKS PASS (${cast.members.length} people)`);
// the environment. This film is made in the realistic world (kit/real), which the owner chose for it on 2026-12-27; the shared check (kit/env/plan.ts, unbuilt) knows only kit/env.
// So the plan is checked as always, the shared answer is printed as it is, and the same demands are put to the kit/real code here: every planned technique must be in the sets.
const here = path.dirname(fileURLToPath(import.meta.url)), places = ENV as unknown as EnvPlan & { copied?: boolean }, src = fs.readFileSync(path.join(here, "sets.ts"), "utf8").replace(/(^|[^:"'`])\/\/.*$/gm, "$1"), env = planProblems(places, fs.readFileSync(path.join(here, "voice_en.txt"), "utf8")), shared = unbuilt(places, src);
const REAL: Record<string, RegExp> = { "PBR surfaces": /\bpbr\("/, "normal mapping": /\bpbr\("/, "roughness maps": /\bpbr\("/, "bevelled edges": /new Builder\(|bevelEnabled: true/, "geometry variation": /boulderGeo\(/, "displacement": /\bmassif\(/, "texture blending": /snow: 0\.\d/, "Poisson placement": /\bpoisson\(/, "density maps": /grove\(/, "instancing": /InstancedMesh/, "level of detail": /far: true/, "atmospheric perspective": /fog\.far/, "weather particles": /buildWind/, "mist": /Vapour/, "flow maps": /uT \* 1\.5/, "Fresnel": /MeshPhysicalMaterial/, "layered depth": /\bspruces\(/ };
for (const p of places.places) { if (p.notShown !== undefined) continue; const lack = p.techniques.filter((t) => REAL[t] && !REAL[t].test(src)); if (lack.length) env.push(`${p.id}: planned but not in the sets: ${lack.join(", ")}`); if (!/\bmassif\(/.test(src) || !/new RealSky\(/.test(src)) env.push(`${p.id}: land and sky must come from kit/real`); }
console.log(env.length ? "ENVIRONMENT CHECKS (kit/real) FAIL\n  " + env.join("\n  ") : "ENVIRONMENT CHECKS (kit/real) PASS"); console.log(shared.length ? "shared kit/env check, which does not know kit/real, says:\n  " + shared.join("\n  ") : "shared kit/env check: pass");
// nobody may jump to another place while the camera sees him
/** passengers are measured inside the moving train */ const ride = (id: string, F: number) => ["driver", "lady", "grandpa", "boy"].includes(id) ? trainAt(F) : 0, jumps: string[] = []; { const pos = new Map<string, number[]>();
  for (let F = 0; F < FRAMES; F++) { const now = new Map(castAt(F).actors.map((a) => [a.id, (a.pose as { hips: number[] }).hips.map((v, i) => v * D_SCALE - (i === 1 ? 0.75 : 0) - (i === 0 ? ride(a.id, F) : 0))])); for (const id of new Set([...pos.keys(), ...now.keys()])) { const a = pos.get(id), b = now.get(id), move = a && b ? Math.hypot(a[0] - b[0], a[2] - b[2]) : 9; if (F && move > 0.6 && (a && sees(F - 1, { x: a[0] + ride(id, F - 1), y: a[1], z: a[2] }) || b && sees(F, { x: b[0] + ride(id, F), y: b[1], z: b[2] }))) jumps.push(`${id} f${F} ${a && b ? move.toFixed(1) + " m" : b ? "appears" : "vanishes"}`); } pos.clear(); now.forEach((v, k) => pos.set(k, v)); } }
console.log(jumps.length ? "JUMP CHECK FAIL\n  " + jumps.join("\n  ") : "NO VISIBLE JUMPS");
// nobody stands like a statue while he is seen
const still = Object.entries(stillness(castAt, 0, FRAMES - 1, (id, F) => { const a = castAt(F).actors.find((q) => q.id === id); if (!a) return false; const h = (a.pose as { hips: number[] }).hips; return sees(F, { x: h[0] * D_SCALE, y: h[1] * D_SCALE - 0.75, z: h[2] * D_SCALE }); })).map(([id, w]) => `${id} ${w.n} f at f${w.at}`); console.log("LONGEST STILL MOMENT: " + still.join(", "));
process.exitCode = !jumps.length && r.pass && st.pass && !odd.length && !env.length ? 0 : 1;
