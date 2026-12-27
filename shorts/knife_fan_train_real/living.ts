// knife_fan_train_real · who attends to what, who speaks, what makes them jump (kit/character/life.ts)
import { withLife } from "../../kit/character/life"; import { E, SENT as S, WORDS, wordOf as W, bossAt, camAt, heroTrain, D_SCALE } from "../knife_fan_train/layout"; import { personAt } from "./acting";
type V3 = [number, number, number]; const head = (id: string, F: number): V3 | null => { const p = personAt(id, F); return p && [p.x, p.y + 1.45, p.z]; }, words = (a: number, b: number) => WORDS.filter((w) => w.f0 >= a && w.f0 <= b && w.t.replace(/\W/g, "").length > 3).map((w) => w.f0 + 2);
const wall: V3 = [1, 4.6, 2], fan = (F: number): V3 => [heroTrain(F).x, 2.2, 0], lens = (F: number): V3 => camAt(F).pos as V3;
const look = (id: string, F: number): V3 | null => {
  if (id === "hero") return F < W(0, "fan") - 6 ? fan(F) : F < W(0, "strapped") - 4 ? lens(F) : F < W(0, "knife") ? fan(F) : F < S[1] ? lens(F) : F < S[2] ? wall : F < W(2, "Both.") - 3 ? head("business", F) : lens(F);
  if (id === "business") return F < S[1] + 12 ? head("hero", F) : F < S[2] - 8 ? wall : F < W(2, "snorts") ? head("hero", F) : F < W(2, "coffee:") ? lens(F) : F < S[3] ? head("hero", F) : F < E.boom + 22 ? [bossAt(F), 1.8, 5] : F < E.hit2 - 14 ? lens(F) : [0, 2, 5];
  if (id === "shoveler" || id === "stoker") return F < S[3] ? wall : F < S[5] ? [bossAt(F), 1.8, 5] : null;
  return null; };
export const LIFE = { dScale: D_SCALE, look, speech: [{ id: "business", f0: W(2, "Clearing"), f1: W(2, "milkshakes?") + 16, beats: words(W(2, "Clearing"), W(2, "milkshakes?")), hand: "L" as const }, { id: "hero", f0: W(2, "Both."), f1: W(2, "Both.") + 14, beats: [W(2, "Both.") + 2, W(2, "Both.") + 9] }],
  events: [{ f: E.boom, at: [0, 5] as [number, number], power: 1.0 }, { f: E.hit2, at: [0, 5] as [number, number], power: 0.7 }, { f: W(2, "snorts") + 4, at: [-5.9, 2.7] as [number, number], power: 0.45, who: ["hero"] }], hold: (id: string) => id === "business" ? "R" as const : id === "shoveler" ? "both" as const : null, idle: { hero: ["rub" as const, "hip" as const, "peek" as const], business: ["lapel" as const, "hat" as const, "rock" as const, "chin" as const], stoker: ["rub" as const, "peek" as const, "hip" as const], shoveler: ["rock" as const, "peek" as const] }, energy: { hero: 1.1, business: 0.95 } };
export const alive = (c: Parameters<typeof withLife>[0]) => withLife(c, LIFE);
