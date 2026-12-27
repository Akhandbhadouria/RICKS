// nine_reindeer · CHECKS WITHOUT RENDERING (checkers/film_checks.ts): 0 cuts, speed, framing, openings. Run after every key change.
//   npx tsx shorts/nine_reindeer/checks.ts
import { filmChecks } from "../../checkers/film_checks";
import { storyChecks } from "../../checkers/story_checks";
import { wordOf, SENT, camAt, CAM_KEYS, FRAMES, WIDTH, HEIGHT, SWEEPS, D_SCALE, STORY, SECRETS, WITHHELD, WORDS } from "./layout";
import { castAt } from "./acting";
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import CASTING from "./cast.json"; import { castProblems, notCast, type Casting } from "../../kit/character/bean/casting"; import ENV from "./env.json"; import { planProblems, unbuilt, type EnvPlan } from "../../kit/env/plan";

const r = filmChecks({ frames: FRAMES, width: WIDTH, height: HEIGHT, camAt, keys: CAM_KEYS, sweeps: SWEEPS, castAt, dScale: D_SCALE,
  // intended frames without a person: the reindeer's eyes, the eight on the ridge, the leader's face, the salt and the camp, and the flights to them
  allowEmpty: [[SENT[3] - 6, wordOf(4, "bury")], [wordOf(8, "you"), wordOf(9, "Santa") + 14], [SENT[10], wordOf(11, "race") + 6], [wordOf(14, "aren't") - 20, wordOf(15, "ram")], [wordOf(17, "one"), wordOf(19, "drank")], [wordOf(21, "cream"), SENT[22] + 14]], openings: [] });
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
process.exitCode = r.pass && st.pass && !odd.length && !env.length ? 0 : 1;
