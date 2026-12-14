// Writes a short's sound cue sheet (shorts/<short>/sfx.ts, export SFX) as JSON for audio/sfx_earshot.py:
//   npx tsx scripts/export_cues.ts <short>      → shorts/<short>/sfx_cues.json
import { writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
const short = process.argv[2];
if (!short) { console.error("usage: npx tsx scripts/export_cues.ts <short>"); process.exit(1); }
const { SFX } = await import(pathToFileURL(path.resolve(`shorts/${short}/sfx.ts`)).href) as { SFX: { f: number }[] };
const out = [...SFX].sort((a, b) => a.f - b.f).map((c) => ({ ...c, f: Math.max(0, Math.round(c.f)) }));
writeFileSync(`shorts/${short}/sfx_cues.json`, JSON.stringify(out, null, 1));
console.log(`${out.length} cues → shorts/${short}/sfx_cues.json`);
