// THE ENVIRONMENTS OF A SHORT, from its narration:  npx tsx scripts/env_short.ts <short> [--redo <id>|all]
// Reads shorts/<short>/voice_en.txt and writes shorts/<short>/env.json: every place the story visits (kind, indoors or outdoors, weather, hour, mood, the things
// the text names) and the techniques of references/environment.md that earn their cost there. The sets build it with Environment.place() (kit/env).
// Run it again when the narration changes: places already in the file keep their settings. Edit env.json by hand where the reader guessed wrong.
import fs from "node:fs"; import { planEnvironment, planProblems, sentences, type EnvPlan } from "../kit/env/plan";
const [short, flag, id] = process.argv.slice(2), dir = `shorts/${short}`, file = `${dir}/env.json`;
if (!short || !fs.existsSync(`${dir}/voice_en.txt`)) { console.error("usage: npx tsx scripts/env_short.ts <short> [--redo <id>|all]   (needs shorts/<short>/voice_en.txt)"); process.exit(1); }
const text = fs.readFileSync(`${dir}/voice_en.txt`, "utf8"), old: (EnvPlan & { copied?: boolean }) | undefined = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : undefined;
const keep = !old || old.copied || (flag === "--redo" && id === "all") ? undefined : flag === "--redo" ? { ...old, places: old.places.filter((p) => p.id !== id) } : old, plan = planEnvironment(text, short, keep);
// places written by hand (a second yard, a garage the reader missed) stay until --redo removes them
const byHand = (keep?.places ?? []).filter((p) => !plan.places.some((q) => q.id === p.id)); plan.places.push(...byHand); if (byHand.length) console.log(`kept from the file, although the reader does not find them: ${byHand.map((p) => p.id).join(", ")}. Left the story? --redo <id>`);
fs.writeFileSync(file, JSON.stringify(plan, null, 1) + "\n"); console.log(`${file}: ${plan.places.length} places`);
for (const p of plan.places) console.log(`  ${p.id.padEnd(10)} ${p.indoors ? "indoors" : "outdoors"}, ${p.weather}, ${p.night ? "night" : "day"}, ${p.mood}; sentences ${p.says.join(" ")} (from ${p.from.join(", ") || "-"})${p.things.length ? `; named: ${p.things.join(", ")}` : ""}\n             ${p.techniques.join(" · ")}`);
if (plan.places.some((p) => p.from.includes("no place named"))) console.log("THE READER FOUND NO PLACE: \"street\" is only a guess. Write the real places of this story into env.json by hand (kinds: kit/env/plan.ts).");
const bad = planProblems(plan, text); console.log(bad.length ? "PROBLEMS\n  " + bad.join("\n  ") : `Check it against the ${sentences(text).length} sentences, then build every place in sets.ts (references/environment.md).`); process.exitCode = bad.length ? 1 : 0;
