// Writes shorts/<name>/fear.json from shorts/<name>/fear.ts (FEAR: FearSpec, kit/sound/fear.ts) plus the narration's word spans,
// for audio/fear_mix.py.   npx tsx scripts/export_fear.ts <name>
import { writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
const short = process.argv[2]; if (!short) { console.error("usage: npx tsx scripts/export_fear.ts <short>"); process.exit(1); }
const imp = async (f: string) => import(pathToFileURL(path.resolve(`shorts/${short}/${f}`)).href);
const { FEAR } = await imp("fear.ts");
const { WORDS, FRAMES } = await imp("layout.ts");
const out = path.resolve(`shorts/${short}/fear.json`);
writeFileSync(out, JSON.stringify({ ...FEAR, frames: FRAMES, words: (WORDS as { f0: number; f1: number }[]).map((w) => [w.f0, w.f1]) }, null, 1));
console.log(`fear spec: ${FEAR.vocals.length} vocals, ${FEAR.creature.length} creature sounds, ${FEAR.score.stabs.length} stabs → ${path.relative(process.cwd(), out)}`);
