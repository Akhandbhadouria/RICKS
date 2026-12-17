// raising_chicago · CHECKS WITHOUT RENDERING (checkers/film_checks.ts): 0 cuts, speed, framing, openings. Run after every key change.
//   npx tsx shorts/raising_chicago/checks.ts
import { filmChecks } from "../../checkers/film_checks";
import { storyChecks } from "../../checkers/story_checks";
import { wordOf, SENT, camAt, CAM_KEYS, FRAMES, WIDTH, HEIGHT, SWEEPS, D_SCALE, STORY, SECRETS, WITHHELD, WORDS } from "./layout";
import { castAt } from "./acting";

const r = filmChecks({ frames: FRAMES, width: WIDTH, height: HEIGHT, camAt, keys: CAM_KEYS, sweeps: SWEEPS, castAt, dScale: D_SCALE,
  // intended empty frames: the aerial over the city by the lake (line 2), the macro close-ups on one screw's thread (lines 10-11: only the screw and the lever in frame), and from the Tremont House to the river ending (no one there)
  allowEmpty: [[SENT[2] - 10, SENT[3] - 25], [wordOf(10, "ramp") - 5, wordOf(11, "around")], [wordOf(11, "hair") - 5, wordOf(11, "advantage")], [wordOf(16, "tremont") - 40, FRAMES]], openings: [] });
console.log(r.lines.join("\n"));
// the story checks (checkers/story_checks.ts): run as soon as the short declares its beats in layout.ts
const st = STORY.length ? storyChecks({ beats: STORY, secrets: SECRETS, withheld: WITHHELD, words: WORDS, sent: SENT, frames: FRAMES, camAt, keys: CAM_KEYS, width: WIDTH, height: HEIGHT })
  : { lines: ["STORY: no beats declared yet (the template's toy story); a real short declares STORY in layout.ts"], pass: true };
console.log(st.lines.join("\n"));
process.exitCode = r.pass && st.pass ? 0 : 1;
