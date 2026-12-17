// dracula_castle · CHECKS WITHOUT RENDERING (checkers/film_checks.ts): 0 cuts, speed, framing, openings. Run after every key change.
//   npx tsx shorts/dracula_castle/checks.ts
import { filmChecks } from "../../checkers/film_checks";
import { storyChecks } from "../../checkers/story_checks";
import { wordOf, SENT, camAt, CAM_KEYS, FRAMES, WIDTH, HEIGHT, SWEEPS, D_SCALE, STORY, SECRETS, WITHHELD, WORDS } from "./layout";
import { castAt } from "./acting";

const r = filmChecks({ frames: FRAMES, width: WIDTH, height: HEIGHT, camAt, keys: CAM_KEYS, sweeps: SWEEPS, castAt, dScale: D_SCALE,
  // intended empty frames: the bakery up in the air is the subject from "air" to the storm (Tom waits below, out of frame)
  allowEmpty: [[SENT[4] - 20, SENT[5] + 10], [SENT[9] - 10, SENT[11]], [SENT[12] - 10, SENT[16] + 10], [SENT[17] - 10, FRAMES]], openings: [] });
console.log(r.lines.join("\n"));
// the story checks (checkers/story_checks.ts): run as soon as the short declares its beats in layout.ts
const st = STORY.length ? storyChecks({ beats: STORY, secrets: SECRETS, withheld: WITHHELD, words: WORDS, sent: SENT, frames: FRAMES, camAt, keys: CAM_KEYS, width: WIDTH, height: HEIGHT })
  : { lines: ["STORY: no beats declared yet (the template's toy story); a real short declares STORY in layout.ts"], pass: true };
console.log(st.lines.join("\n"));
process.exitCode = r.pass && st.pass ? 0 : 1;
