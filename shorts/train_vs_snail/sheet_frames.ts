// The numbered frames of the approval sheets: a line (from 0), the word it lands on and a small offset. npx tsx shorts/train_vs_snail/sheet_frames.ts -> sheet_frames.json, prints the frame numbers
import fs from "node:fs"; import { wordOf, FRAMES } from "./layout";
const P: [number, string, number, number?][] = [[0, "You", 0], [0, "gone.", 6], [1, "square", 6], [2, "points", 4], [2, "follow", 14], [2, "tower", 4], [3, "roof,", 6], [4, "storm", 6], [4, "kite.", 0], [5, "door,", 4], [5, "warm.", 6]];
const lines = fs.readFileSync("shorts/train_vs_snail/voice_en.txt", "utf8").split("\n").filter(Boolean), J = P.map(([s, w, o, nth], i) => ({ n: i + 1, f: Math.min(FRAMES - 1, Math.max(0, wordOf(s, w, nth ?? 0) + o)), s, t: lines[s] }));
fs.writeFileSync("shorts/train_vs_snail/sheet_frames.json", JSON.stringify(J)); console.log(J.map((q) => q.f).join(" "));
