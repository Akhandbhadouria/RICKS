// azure_outage · CHECKS WITHOUT RENDERING (checkers/film_checks.ts): 0 cuts, speed, framing, openings. Run after every key change.
//   npx tsx shorts/azure_outage/checks.ts
import { filmChecks } from "../../checkers/film_checks";
import { storyChecks } from "../../checkers/story_checks";
import { wordOf, SENT, camAt, CAM_KEYS, FRAMES, WIDTH, HEIGHT, SWEEPS, D_SCALE, STORY, SECRETS, WITHHELD, WORDS } from "./layout";
import { castAt } from "./acting";

const r = filmChecks({ frames: FRAMES, width: WIDTH, height: HEIGHT, camAt, keys: CAM_KEYS, sweeps: SWEEPS, castAt, dScale: D_SCALE,
  // intended empty frames: the reveal of the whole hall (an establishing view, you walk in below it), the town's billboard and
  // warehouse (nobody there: the failure reaching the town), and the date insert (the clock, the servers, the broken cable)
  allowEmpty: [[wordOf(4, "thousands") - 20, wordOf(5, "individually") - 5], [wordOf(9, "websites") - 30, wordOf(9, "airline") - 12],
    [wordOf(14, "imaginary") - 10, wordOf(17, "cloud") - 20]], openings: [] });
console.log(r.lines.join("\n"));
// the story checks (checkers/story_checks.ts): run as soon as the short declares its beats in layout.ts
const st = STORY.length ? storyChecks({ beats: STORY, secrets: SECRETS, withheld: WITHHELD, words: WORDS, sent: SENT, frames: FRAMES, camAt, keys: CAM_KEYS, width: WIDTH, height: HEIGHT })
  : { lines: ["STORY: no beats declared yet (the template's toy story); a real short declares STORY in layout.ts"], pass: true };
console.log(st.lines.join("\n"));
process.exitCode = r.pass && st.pass ? 0 : 1;
