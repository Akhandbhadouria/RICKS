// turtle · CHECKS WITHOUT RENDERING (checkers/film_checks.ts): 0 cuts, speed, framing, openings. Run after every key change.
//   npx tsx shorts/turtle/checks.ts
import { filmChecks } from "../../checkers/film_checks";
import { storyChecks } from "../../checkers/story_checks";
import { wordOf, SENT, camAt, CAM_KEYS, FRAMES, WIDTH, HEIGHT, SWEEPS, D_SCALE, STORY, SECRETS, WITHHELD, WORDS } from "./layout";
import { castAt } from "./acting";

const r = filmChecks({ frames: FRAMES, width: WIDTH, height: HEIGHT, camAt, keys: CAM_KEYS, sweeps: SWEEPS, castAt, dScale: D_SCALE,
  // intended empty frames: the warship and the harbor (s1), the explosion and the aerial ending (s17); the pilot is inside the hull otherwise
  allowEmpty: [[wordOf(1, "warship") - 30, wordOf(1, "navy") - 20], [wordOf(15, "happened") - 30, wordOf(16, "lee") - 10], [wordOf(16, "eagle") - 20, wordOf(16, "harbor")], [wordOf(17, "go"), FRAMES],
    // macros on the compass in foxfire and the brass gauge / lead keel (the pilot's face is above the frame), the sinking seen from under the surface
    [wordOf(8, "foxfire") - 10, SENT[9] - 4], [wordOf(13, "gauge") - 10, wordOf(13, "fish") - 10], [wordOf(3, "sink") - 8, wordOf(4, "pump") - 4], [wordOf(13, "fish") - 4, SENT[14] + 6] /* macro on the fish at the porthole */], openings: [] });
console.log(r.lines.join("\n"));
// the story checks (checkers/story_checks.ts): run as soon as the short declares its beats in layout.ts
const st = STORY.length ? storyChecks({ beats: STORY, secrets: SECRETS, withheld: WITHHELD, words: WORDS, sent: SENT, frames: FRAMES, camAt, keys: CAM_KEYS, width: WIDTH, height: HEIGHT })
  : { lines: ["STORY: no beats declared yet (the template's toy story); a real short declares STORY in layout.ts"], pass: true };
console.log(st.lines.join("\n"));
process.exitCode = r.pass && st.pass ? 0 : 1;
