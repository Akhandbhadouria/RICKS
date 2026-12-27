// knife_fan_train · THE CAST: read from cast.json, which scripts/cast_short.ts makes from the narration (who is in it, clothes for the role and the scene).
// Nobody changes looks during the film, because every frame reads the same file. Change a person with cast_add.json and --redo <id>, not here.
import CASTING from "./cast.json"; import type { Casting } from "../../kit/character/bean/casting";
import type { BeanStyle } from "../../kit/character/bean/style";
import { B_NEUTRAL, B_SMILE, B_LAUGH, B_SURPRISED, B_LOOK_UP, B_SAD, B_ANGRY, B_DETERMINED, B_SQUINT } from "../../kit/character/bean/style";
import type { Face } from "../../kit/character/skeleton";
export { B_NEUTRAL, B_SMILE, B_LAUGH, B_SURPRISED, B_LOOK_UP, B_SAD, B_ANGRY, B_DETERMINED, B_SQUINT };
export type Member = { style: BeanStyle; face: Face; /** shown on the cast sheet */ note: string };
const cast = CASTING as unknown as Casting;
/** a person by id ("hero" = the one the narration calls "you") */
export const who = (id: string): Member => { const m = cast.members.find((q) => q.id === id); if (!m) throw new Error(`"${id}" is not in cast.json (${cast.members.map((q) => q.id).join(", ")})`); return { style: { bean: m.bean }, face: B_NEUTRAL, note: m.note }; };
/** emotion-sound voices (scripts/emotion_cues.ts) by actor id: "A" male, "F" female, null = makes no sound */
export const VOICES: Record<string, "A" | "F" | null> = { ...Object.fromEntries(cast.members.map((m) => [m.id, m.gender === "girl" ? "F" : "A"] as const)), tom: "A" };
export const BAKER = who("hero");
/** everyone in the film, for the cast sheet */
export const CAST: Member[] = cast.members.map((m) => who(m.id));
