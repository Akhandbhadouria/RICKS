// Starts a new short from the template (shorts/_template), which has the look the owner chose for every video on 2026-12-27 (shorts/holey_fence: real world, drawn and living people):
//   node scripts/new_short.mjs <name>                          e.g. node scripts/new_short.mjs titanic_cook
// or from a finished short of the same kind (references/survival.md). A film of the older drawn look gives its texts only (old/*.txt):
//   node scripts/new_short.mjs <name> --from croc_swamp        an animal / creature survival episode
//   node scripts/new_short.mjs <name> --from dracula_castle    a legend / villain survival episode
// Copies the source to shorts/<name>/ (code and story files, not its voice, caches or uploads), renames the compositions to
// <Name> / <Name>NoCaptions, and prints the next steps.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
const name = process.argv[2];
if (!name || !/^[a-z][a-z0-9_]*$/.test(name)) { console.error("usage: node scripts/new_short.mjs <name>   (lowercase, digits, _)"); process.exit(1); }
const fi = process.argv.indexOf("--from"); let from = fi > 0 ? process.argv[fi + 1] : "_template", asked = from;
const dst = `shorts/${name}`;
let src = `shorts/${from}`;
if (!fs.existsSync(src) && ["croc_swamp","dracula_castle"].includes(from)) {
  src = path.join(os.homedir(), ".claude/skills/cartoon-shorts-kit/shorts", from);
}
if (!fs.existsSync(src)) { console.error(`no such short: ${src}`); process.exit(1); }
// an older film has the drawn look: its story, camera and staging come along as texts to read (old/), the code that runs is the template's
const old = from !== "_template" && !/new RealWorld\(|new RealSky\(/.test(fs.existsSync(path.join(src, "sets.ts")) ? fs.readFileSync(path.join(src, "sets.ts"), "utf8") : "") ? src : "";
if (old) { from = "_template"; src = "shorts/_template"; }
const pascal = (n) => n.split("_").filter(Boolean).map((s) => s[0].toUpperCase() + s.slice(1)).join("");
const SKIP = /^(take_.*\.wav|words_.*\.json|sfx_resolved\.json|fear\.json|youtube_uploaded\.json|thumbnail\.json|.*_old\.ts)$/;
if (fs.existsSync(dst)) { console.error(`${dst} already exists`); process.exit(1); }
const Pascal = name.split("_").filter(Boolean).map((s) => s[0].toUpperCase() + s.slice(1)).join("");
fs.mkdirSync(dst, { recursive: true });
for (const f of fs.readdirSync(src)) {
  const p = path.join(src, f); if (fs.statSync(p).isDirectory() || SKIP.test(f) || ["youtube.json","channel.ts"].includes(f)) continue;
  let t = fs.readFileSync(p, "utf8");
  if (/\.(ts|tsx|md|json|txt)$/.test(f)) t = from === "_template" ? t.replaceAll("TemplateShort", Pascal).replaceAll("_template", name) : t.replaceAll(pascal(from), Pascal).replaceAll(from, name);
  // Only the new copy inherits the current character rig. Leave archived film pins intact.
  if (f === "acting.ts") t = t.replace(/actingKit\(\{\s*(?:motion:\s*"\w+",\s*)?places:/g, 'actingKit({ motion: "bean", places:');
  if (f.endsWith(".tsx")) t = t.replace(/pinLook\("v[12356]", castAt\)/g, 'pinLook("ric", castAt)');
  if (f === "Film.tsx") {
    t = t.replace(/(export const SPEC:\s*FilmSpec\s*=\s*\{)([\s\S]*?)(\n\};)/, (_, start, fields, end) => {
      const pinned = /\bquality\s*:\s*["'](?:v1|vq1|cinema|real)["']/;
      // the default characters (kit/character/bean); a toon cast copied from a finished short is redrawn as beans
      const chars = /\bcharacters\s*:\s*["'](?:bean|toon|card)["']/;
      fields = chars.test(fields) ? fields.replace(chars, 'characters: "bean"') : '\n  characters: "bean",' + fields;
      return start + (pinned.test(fields) ? fields.replace(pinned, 'quality: "real"') : '\n  quality: "real",' + fields) + end;
    });
  }
  // Keep attack acting and effects on the original clock and track them with the base camera.
  if (f === "layout.ts") t = t.replace(/(export const camAt\s*=\s*)hookedCamera\((\w+),\s*\w+\)/g, '$1$2');
  if (f === "vox_cues.json") t = "[]";
  // every new story meets the owner's story standard (references/storytelling.md §0A), also when it starts from an older short
  if (f === "story.json") t = JSON.stringify({ standard: "2026-12-28", ...JSON.parse(t) }, null, 2) + "\n";
  if (f === "checks.ts" && !/troubleByS/.test(t)) t = t.replace(/(height:\s*HEIGHT)(\s*\}\))/, "$1, limits: { troubleByS: 5 }$2");
  // these are the people of the other film: scripts/cast_short.ts replaces them with this story's own
  if (f === "cast.json") t = JSON.stringify({ ...JSON.parse(t), short: name, copied: true }, null, 1) + "\n";
  // and these are its places: scripts/env_short.ts reads this story's own
  if (f === "env.json") t = JSON.stringify({ ...JSON.parse(t), short: name, look: "real", copied: true }, null, 1) + "\n";
  fs.writeFileSync(path.join(dst, f), t);
}
if (old) { const o = path.join(dst, "old"); fs.mkdirSync(o); for (const f of fs.readdirSync(old)) if (/\.(ts|tsx|md|txt)$/.test(f) && !SKIP.test(f)) fs.copyFileSync(path.join(old, f), path.join(o, f.replace(/\.txt$/, "") + ".txt")); }
const meta = JSON.parse(fs.readFileSync("shorts/_template/youtube.json", "utf8"));
meta.file = `out/${name}/final/final_english_video.mp4`;
fs.writeFileSync(path.join(dst,"youtube.json"), JSON.stringify(meta,null,2)+"\n");
fs.writeFileSync(path.join(dst,"channel.ts"), `// The characters for cast, frames and film. See references/channel-workflow.md.
// who("hero") and the others come from cast.json (scripts/cast_short.ts). In a custom three.js film draw them with BeanStage; kit/film/Short.tsx does it by itself.
export { LEAD, DEW, PIP, beanStyle, BeanStage, Performer, perform } from "../../kit/character/bean";
${/export const who\b/.test(fs.readFileSync(path.join(dst, "cast.ts"), "utf8")) ? 'export { who, CAST } from "./cast";\n' : ""}`);
console.log(`Created ${dst} from ${src}. Read references/channel-workflow.md first.
THE LOOK IS FIXED (owner, 2026-12-27; reference film shorts/holey_fence): quality "real", RealWorld, withLife, main character in the red check shirt. Do not change Film.tsx.${old ? `\n${asked} has the older drawn look, so only its texts were copied, to ${dst}/old/ (story, camera, staging, threat: read them, rebuild the scene in the new look).` : ""}
0. The request names no kind of story? Ask the owner which category first (references/storytelling.md §0A).
1. Write ${dst}/voice_en.txt (tell it to "you": that is the main character), then: npx tsx scripts/cast_short.ts ${name}   It finds the people and dresses each one for the role (cast.json).
   node scripts/cast_sheet.mjs ${name}   shows the complete cast. Wait for approval. After the script is approved fill youtube.json: python3 scripts/youtube_txt.py ${name}
2. npx tsx scripts/env_short.ts ${name}   finds the places (env.json). Read references/environment.md to the end, then build each one in sets.ts with world.place(plan("<id>"), ...); own objects from pbr(...) and surface(...) with rounded edges.
   python3 -I audio/make_timing.py shorts/${name} --estimate   makes a clock. Act in acting.ts with keys on words (kit/film/people.ts), camera in layout.ts.
   npx tsx shorts/${name}/checks.ts   must pass every check, the LOOK CHECKS too. Then: node scripts/frames.mjs ${name} out/${name}/frames 0.4 <frame numbers>. Look at every picture. Show numbered sheets, wait for approval.
3. English voice: shorts/${name}/words_en.json, make_timing.py again, checks again. node scripts/render_film.mjs ${name}; sound: npx tsx scripts/export_cues.ts ${name}, audio/film_mix.py; scripts/assemble.sh ${name}; Hindi: audio/dub_fit.py (references/sound_and_subtitles.md).
4. Transcribe the finished mp4 and the Hindi mp3, then clean: out/${name}/final/ holds only youtube_metadata.txt, final_english_video.mp4 and hindi_audio_track.mp3.
5. Upload only after the owner's clear yes.`);
