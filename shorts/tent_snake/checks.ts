// tent_snake · CHECKS WITHOUT RENDERING (checkers/film_checks.ts): 0 cuts, speed, framing, openings. Run after every key change.
//   npx tsx shorts/tent_snake/checks.ts
import { filmChecks } from "../../checkers/film_checks";
import { storyChecks } from "../../checkers/story_checks";
import { wordOf, SENT, camAt, CAM_KEYS, FRAMES, WIDTH, HEIGHT, SWEEPS, D_SCALE, STORY, SECRETS, WITHHELD, WORDS } from "./layout";
import { castAt, sees } from "./acting";
import { lookChecks } from "../../checkers/real_checks";
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import CASTING from "./cast.json"; import { castProblems, notCast, type Casting } from "../../kit/character/bean/casting"; import ENV from "./env.json"; import { planProblems, unbuilt, type EnvPlan } from "../../kit/env/plan";

const r = filmChecks({ frames: FRAMES, width: WIDTH, height: HEIGHT, camAt, keys: CAM_KEYS, sweeps: SWEEPS, castAt, dScale: D_SCALE,
  // intended frames without a person: the flight to the tower, and the bakery up on the roof before he has climbed to it
  allowEmpty: [[wordOf(1, "desert,"), wordOf(2, "close")], [wordOf(5, "circle."), wordOf(6, "rope.") + 10], [wordOf(11, "one"), wordOf(12, "side.")], [wordOf(14, "leaves"), wordOf(15, "every")], [wordOf(16, "nobody"), wordOf(18, "sleeping") + 40]], openings: [] });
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
const here = path.dirname(fileURLToPath(import.meta.url)), places = ENV as unknown as EnvPlan & { copied?: boolean }, env = [...planProblems(places, fs.readFileSync(path.join(here, "voice_en.txt"), "utf8")), ...unbuilt(places, fs.readdirSync(here).filter((f) => /\.ts$/.test(f) && !/^(checks|acting|cast|channel|timing|sfx)\b/.test(f)).map((f) => fs.readFileSync(path.join(here, f), "utf8")).join("\n"))];
console.log(env.length ? "ENVIRONMENT CHECKS FAIL\n  " + env.join("\n  ") : `ALL ENVIRONMENT CHECKS PASS (${places.places.length} places)`);
// the owner's look: real world, drawn people who live and never jump (checkers/real_checks.ts). Nothing is shown to the owner before this passes
const look = lookChecks({ dir: here, castAt, sees, frames: FRAMES, dScale: D_SCALE }); console.log(look.lines.join("\n"));
process.exitCode = r.pass && st.pass && !odd.length && !env.length && look.pass ? 0 : 1;
