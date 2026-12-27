// OLD-TIME COSTUMES (the owner's reference pictures, 2026-12-27): saturated colour, gold trim, big hats. Clothes only: hair, face, skin and body stay those of the character who wears them.
import type { BeanSpec } from "./mesh"; import type { Look } from "./look";
const DARK = "#3a2723", WHITE = "#f7f5f8", GOLD = "#f2c321";
interface Costume { words: string; body: string; inner: string; hatC: string; hair?: string; look: Partial<Look> }
const c = (words: string, body: string, inner: string, hatC: string, look: Partial<Look>, hair?: string): Costume => ({ words, body, inner, hatC, hair, look: { sleeves: "long", bottom: "trousers", extras: [], accent: "#d8342c", bottomColor: DARK, shoes: DARK, metal: GOLD, sleeveColor: DARK, band: GOLD, bag: "#4a3230", frame: DARK, print: "none", tie: false, ...look } });
export const COSTUMES: Record<string, Costume> = {
  noble: c("purple frock coat with gold trim, tricorn, wig curls", "#7a1f96", "#5c1674", "#33283f", { top: "frock", hat: "tricorn", extras: ["wigcurls"] }, "#f4f2f6"),
  gentleman: c("purple frock coat, tall hat with a feather", "#5b2fa8", "#40207c", "#40246e", { top: "frock", hat: "capotain", accent: "#1f9c9c", frame: "#d9a514" }),
  maid: c("crimson bodice, striped skirt, apron and frilled cap", "#c81e4a", WHITE, "#f6f3fa", { top: "bodice", bottom: "longskirt", hat: "mobcap", bottomColor: "#c81e4a", band: "#1f8fe0" }),
  artisan: c("leather bib, blue shirt, puffed amber hat", "#1f5fd0", WHITE, "#f0a01e", { top: "artisan", hat: "balloon", accent: "#b98a4c", band: "#d8261c", frame: "#c4521c" }),
  boss: c("mustard waistcoat with a watch chain, bowler", "#c29a14", WHITE, "#37333d", { top: "waistcoat", hat: "bowler", band: "#1f1c24", metal: "#f3cf5a" }),
  railman: c("teal work jacket, spotted neckerchief, striped cap", "#1f9c86", "#eef3fb", "#2f5fb0", { top: "railman", hat: "railcap", accent: "#d02a36", band: "#27407c" }),
  rancher: c("tan duster over a turquoise shirt, wide felt hat", "#a86a30", "#35b9ae", "#f0dca6", { top: "duster", hat: "cowboy", band: "#8a5220", extras: ["holster"], frame: "#efe8da", metal: "#f4c93c" }),
  gambler: c("red western shirt, gun belt, flat black hat", "#dc2f34", WHITE, "#2c2836", { top: "western", hat: "gambler", band: "#c9973a", metal: "#e8bd3e", frame: "#efe8da", extras: ["holster"] }),
};
/** the same person in a costume. again: how often this costume is already in the film (another colour each time) */
export function dressed(b: BeanSpec, name: string, again = 0): BeanSpec { const q = COSTUMES[name], body = again ? ["#1f8a5c", "#2f62c4", "#c26a1a", "#8a2f86"][(again - 1) % 4] : q.body, skirt = q.look.bottom === "longskirt"; return { ...b, body, clothes: again && q.look.top === "frock" ? "#2c2836" : q.inner, hat: q.hatC, hair: q.hair ?? b.hair, look: { ...b.look!, ...q.look, ...(skirt ? { bottomColor: body } : {}), fabric: true } as Look }; }
export type Era = "west" | "old";
/** a story set long ago: the wild west, or years up to 1929 and words like medieval. null = today */
export function eraOf(text: string): Era | null { return /\b(wild west|cowboys?|cowgirls?|saloon|gunslingers?|outlaws?|gold rush)\b/i.test(text) ? "west" : /\b(1[4-8]\d\d|19[0-2]\d)s?\b(?! *(feet|foot|metres|meters|miles|pounds|tons|tonnes|people|men|kilometres|kilometers|degrees|dollars|engines|horsepower|passengers))|\b(medieval|middle ages|victorian|renaissance|1[4-9]th century|centuries ago)\b/i.test(text) ? "old" : null; }
const OLD: Record<string, string> = { business: "boss", lawyer: "noble", mechanic: "railman", builder: "railman", driver: "railman", farmer: "artisan", waiter: "artisan", artist: "artisan", casual: "gentleman", parent: "gentleman", office: "boss", scientist: "gentleman", teacher: "gentleman", elder: "gentleman" }, WEST: Record<string, string> = { ...OLD, casual: "gambler", parent: "rancher", farmer: "rancher", police: "gambler", elder: "rancher" };
/** the costume for a role in that time, or null: uniforms, royals and children keep their own clothes */
export const costumeFor = (era: Era, role: string, girl: boolean): string | null => { const n = (era === "west" ? WEST : OLD)[role]; return !n ? null : girl && ["casual", "parent", "waiter", "elder"].includes(role) ? "maid" : n; };
