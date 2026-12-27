// THE CAST OF A SHORT, from its narration:  npx tsx scripts/cast_short.ts <short> [--redo <id>|all]
// Reads shorts/<short>/voice_en.txt, finds the people in it and designs everybody for the role, the gender and the scene; writes shorts/<short>/cast.json.
// Run it once the narration is written, and again when it changes: people already in the file keep their exact look, new ones are added.
// The one called "you" is the channel's main character (kit/character/lead/lead.ts), the same in every video; everybody else is new. No "you" in the story: { "id": "tom", "main": true } in cast_add.json.
// What the text leaves open goes in shorts/<short>/cast_add.json:
//   [{ "id": "hero", "role": "nurse", "gender": "girl" }, { "id": "guide", "role": "sailor", "set": { "skin": "#8c5a38", "look": { "hair": "braid", "hat": "none" } } }]
import fs from "node:fs"; import { castFromScript, castProblems, type Casting } from "../kit/character/bean/casting";
const [short, flag, id] = process.argv.slice(2), dir = `shorts/${short}`, file = `${dir}/cast.json`, read = (p: string) => JSON.parse(fs.readFileSync(p, "utf8"));
if (!short || !fs.existsSync(`${dir}/voice_en.txt`)) { console.error("usage: npx tsx scripts/cast_short.ts <short> [--redo <id>|all]   (needs shorts/<short>/voice_en.txt)"); process.exit(1); }
const text = fs.readFileSync(`${dir}/voice_en.txt`, "utf8"), old: (Casting & { copied?: boolean }) | undefined = fs.existsSync(file) ? read(file) : undefined;
// the leads of the other films: a new film looks different from the last ones
const leads = fs.readdirSync("shorts").filter((s) => s !== short && s !== "_template" && fs.existsSync(`shorts/${s}/cast.json`)).map((s) => ({ t: fs.statSync(`shorts/${s}/cast.json`).mtimeMs, c: read(`shorts/${s}/cast.json`) as Casting & { copied?: boolean } })).filter((q) => !q.c.copied).sort((a, b) => b.t - a.t).flatMap((q) => q.c.members.filter((m) => !m.bean.main).slice(0, 1)).slice(0, 8).map((m) => m.bean);
const fresh = !old || old.copied || (flag === "--redo" && id === "all"), keep = fresh ? undefined : flag === "--redo" ? { ...old, members: old.members.filter((m) => m.id !== id) } : old, turn = flag === "--redo" ? `#${Date.now() % 100000}` : "";
const cast = castFromScript(text, { name: short + turn, keep, elsewhere: leads, add: fs.existsSync(`${dir}/cast_add.json`) ? read(`${dir}/cast_add.json`) : [] }); cast.short = short;
fs.writeFileSync(file, JSON.stringify(cast, null, 1) + "\n");
console.log(`${file}: ${cast.members.length} people, scene "${cast.scene}"`); for (const m of cast.members) console.log(`  ${m.id.padEnd(12)} ${m.role}, ${m.gender}, ${m.age} (from "${m.from}"): ${m.note}`);
if (!cast.members.some((m) => m.bean.main)) console.log(`NOTE: nobody here is the channel's main character. Decide who he is and add { "id": "<person>", "main": true } to ${dir}/cast_add.json, then --redo <person>.`);
const bad = castProblems(cast); console.log(bad.length ? "PROBLEMS\n  " + bad.join("\n  ") : "Everybody looks different. Check that nobody is missing or extra, then render the cast sheet and wait for approval."); process.exitCode = bad.length ? 1 : 0;
