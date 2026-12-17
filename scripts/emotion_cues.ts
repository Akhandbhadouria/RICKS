// EMOTION SOUNDS (kit/sound/emotion_sfx.ts): reads the short's faces frame by frame and writes its vocal cues (laugh, giggle,
// gasp, sigh, grunt) on the frames the expressions change, levelled under the narration and panned to the face.
//   npx tsx scripts/emotion_cues.ts <short>      → shorts/<short>/vox_cues.json
// Then mix them in with the effects:  audio/sfx_earshot.py ... --vox shorts/<short>/vox_cues.json
// The film reads the same file (kit/sound/vox_sync.ts: withVox) so the body moves with its own voice.
// Voices: export VOICES = { actorId: "F" } from shorts/<short>/cast.ts for a female voice (default "A", male); null = silent.
import { writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { detect, cues, DROPPED } from "../kit/sound/emotion_sfx";

const short = process.argv[2];
if (!short) { console.error("usage: npx tsx scripts/emotion_cues.ts <short>"); process.exit(1); }
const imp = async (f: string) => import(pathToFileURL(path.resolve(`shorts/${short}/${f}`)).href);
const { castAt } = await imp("acting.ts");
const { camAt, D_SCALE, WORDS, FRAMES } = await imp("layout.ts");
const castFile = path.resolve(`shorts/${short}/cast.ts`);
const VOICES: Record<string, "A" | "F" | null> = existsSync(castFile) ? ((await imp("cast.ts")).VOICES ?? {}) : {};
const words = WORDS as { f0: number; f1: number }[];
const spans = detect(castAt, 0, FRAMES - 1);
const out = cues(spans, { castAt, camAt, dScale: D_SCALE, voiceOf: (id) => (id in VOICES ? VOICES[id] : "A"), speaking: (F) => words.some((w) => F >= w.f0 && F <= w.f1) });
for (const c of out) console.log(`f${String(c.f).padStart(5)} ${c.actor.padEnd(8)} ${c.emo.padEnd(6)} ${c.clip.padEnd(11)} ${String(c.db).padStart(6)} dB  ${c.why}`);
if (DROPPED.length) console.log(`no sound for ${DROPPED.length} span(s):\n  ` + DROPPED.join("\n  "));
writeFileSync(`shorts/${short}/vox_cues.json`, JSON.stringify(out));
console.log(`${out.length} vocal cues → shorts/${short}/vox_cues.json`);
