// knife_fan_train · CHECKS WITHOUT RENDERING (checkers/film_checks.ts): 0 cuts, speed, framing, openings. Run after every key change.
//   npx tsx shorts/knife_fan_train/checks.ts
import { filmChecks } from "../../checkers/film_checks";
import { storyChecks } from "../../checkers/story_checks";
import { wordOf, SENT, camAt, CAM_KEYS, FRAMES, WIDTH, HEIGHT, SWEEPS, D_SCALE, STORY, SECRETS, WITHHELD, WORDS } from "./layout";
import { castAt, sees } from "./acting";
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import CASTING from "./cast.json"; import { castProblems, notCast, type Casting } from "../../kit/character/bean/casting"; import ENV from "./env.json"; import { planProblems, unbuilt, type EnvPlan } from "../../kit/env/plan";

const r = filmChecks({ frames: FRAMES, width: WIDTH, height: HEIGHT, camAt, keys: CAM_KEYS, sweeps: SWEEPS, castAt, dScale: D_SCALE,
  // intended frames without a person: the wall, the engines, the wedge, the fan's knives, the cut wall, the flights, and the cup at the end
  allowEmpty: [[wordOf(0, "blade."), SENT[2]], [SENT[3] - 6, wordOf(5, "shovels")], [wordOf(6, "crackles:"), wordOf(8, "looks")], [wordOf(9, "touch") - 20, SENT[10] + 8], [wordOf(11, "ease") - 10, SENT[15]], [SENT[16], wordOf(18, "coal")], [SENT[19] - 6, wordOf(19, "coffee,")], [wordOf(19, "chute"), FRAMES]], openings: [] });
console.log(r.lines.join("\n"));
// the story checks (checkers/story_checks.ts): run as soon as the short declares its beats in layout.ts
const st = STORY.length ? storyChecks({ beats: STORY, secrets: SECRETS, withheld: WITHHELD, words: WORDS, sent: SENT, frames: FRAMES, camAt, keys: CAM_KEYS, width: WIDTH, height: HEIGHT })
  : { lines: ["STORY: no beats declared yet (the template's toy story); a real short declares STORY in layout.ts"], pass: true };
console.log(st.lines.join("\n"));
// the cast (scripts/cast_short.ts): made for this narration, everybody in role clothes and nobody alike
const cast = CASTING as unknown as Casting & { copied?: boolean }, missing = notCast(cast, fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "voice_en.txt"), "utf8"));
const odd = [...castProblems(cast), ...(cast.copied ? ["cast.json still belongs to the short this one was copied from: npx tsx scripts/cast_short.ts " + cast.short] : []), ...(missing.length ? [`in the narration but not in cast.json: ${missing.join(", ")} (npx tsx scripts/cast_short.ts ${cast.short})`] : [])];
console.log(odd.length ? "CAST CHECKS FAIL\n  " + odd.join("\n  ") : `ALL CAST CHECKS PASS (${cast.members.length} people)`);
// the environments (scripts/env_short.ts, references/environment.md): every place the narration visits is planned and built
const here = path.dirname(fileURLToPath(import.meta.url)), places = ENV as unknown as EnvPlan & { copied?: boolean }, env = [...planProblems(places, fs.readFileSync(path.join(here, "voice_en.txt"), "utf8")), ...unbuilt(places, fs.readFileSync(path.join(here, "sets.ts"), "utf8"))];
console.log(env.length ? "ENVIRONMENT CHECKS FAIL\n  " + env.join("\n  ") : `ALL ENVIRONMENT CHECKS PASS (${places.places.length} places)`);
// (in the last line the three men vanish under grown heaps)
// nobody may jump to another place while the camera sees him
const jumps: string[] = []; { const pos = new Map<string, number[]>();
  for (let F = 0; F < FRAMES; F++) { const now = new Map(castAt(F).actors.map((a) => [a.id, (a.pose as { hips: number[] }).hips.map((v, i) => v * D_SCALE - (i === 1 ? 0.75 : 0))])); for (const id of new Set([...pos.keys(), ...now.keys()])) { const a = pos.get(id), b = now.get(id), move = a && b ? Math.hypot(a[0] - b[0], a[2] - b[2]) : 9; if (F && !(F > SENT[20] && !b) && move > 0.6 && (a && sees(F - 1, { x: a[0], y: a[1], z: a[2] }) || b && sees(F, { x: b[0], y: b[1], z: b[2] }))) jumps.push(`${id} f${F} ${a && b ? move.toFixed(1) + " m" : b ? "appears" : "vanishes"}`); } pos.clear(); now.forEach((v, k) => pos.set(k, v)); } }
console.log(jumps.length ? "JUMP CHECK FAIL\n  " + jumps.join("\n  ") : "NO VISIBLE JUMPS");
process.exitCode = !jumps.length && r.pass && st.pass && !odd.length && !env.length ? 0 : 1;
