// Starts a new short from the benchmark template (shorts/_template, built on the same kit pieces as shorts/alcatraz):
//   node scripts/new_short.mjs <name>          e.g. node scripts/new_short.mjs titanic_cook
// Copies the template to shorts/<name>/, renames the composition to <Name> / <Name>NoCaptions, and prints the next steps.
import fs from "node:fs";
import path from "node:path";
const name = process.argv[2];
if (!name || !/^[a-z][a-z0-9_]*$/.test(name)) { console.error("usage: node scripts/new_short.mjs <name>   (lowercase, digits, _)"); process.exit(1); }
const src = "shorts/_template", dst = `shorts/${name}`;
if (fs.existsSync(dst)) { console.error(`${dst} already exists`); process.exit(1); }
const Pascal = name.split("_").filter(Boolean).map((s) => s[0].toUpperCase() + s.slice(1)).join("");
fs.mkdirSync(dst, { recursive: true });
for (const f of fs.readdirSync(src)) {
  const p = path.join(src, f); if (fs.statSync(p).isDirectory()) continue;
  let t = fs.readFileSync(p, "utf8");
  if (/\.(ts|tsx|md|json|txt)$/.test(f)) t = t.replaceAll("TemplateShort", Pascal).replaceAll("_template", name);
  fs.writeFileSync(path.join(dst, f), t);
}
console.log(`created ${dst} (composition "${Pascal}", 3D toon cast)
next:
  1. references/storytelling.md: write ${dst}/voice_en.txt (one sentence per line) and ${dst}/story.json (beat sheet, facts with 2 sources)
     python3 -I checkers/script_check.py ${dst}                 (until SCRIPT PASSES)
  2. .venv/bin/python -I audio/make_timing.py ${dst}            (estimated timing until the voice exists)
  3. layout.ts places + story clock + STORY/SECRETS/WITHHELD + camera keys (kit/film/direct.ts), sets.ts, cast.ts, acting.ts
  4. npx tsx ${dst}/checks.ts                               (until ALL FILM CHECKS PASS and ALL STORY CHECKS PASS)
  5. node scripts/stills.mjs ${name} out/${name}/stills/s 0.35 <frames...>   (look at out/${name}/stills/s/sheet.jpg; fix; repeat)
  6. voice → timing → sfx (SKILL.md step 8) → render`);
