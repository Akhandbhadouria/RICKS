// KIT · TOON LOOK TEST: the v1 and v2 looks side by side, and the role cast under day / night / lamp light.
//   node scripts/stills.mjs ../kit/character/toon/test ... (see LookTest.tsx) — or: npx remotion still kit/character/toon/test/index.ts LookDay out/_character_look/look_day.png --gl=angle
import { registerRoot } from "remotion";
import { LookRoot } from "./LookTest";
registerRoot(LookRoot);
