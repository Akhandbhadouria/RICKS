// quiet_room · WHO IS WHERE: every person as keys on the narration's words (kit/film/people.ts: `f` = the frame it is reached, `d` = frames of change before it, `d: 1` = a cut to another place while
// the camera looks elsewhere). Then withLife: breathing, weight, eyes, talking hands, startles, idle business. A new act for everyone on screen every 1 to 1.5 s, on a word. Acts: kit/film/acts.ts.
import type { Actor, Prop } from "../../kit/film/acting"; import { peopleKit, stressed, type Key } from "../../kit/film/people"; import { withLife } from "../../kit/character/life";
import { who, B_NEUTRAL as NEU, B_SMILE as SMI, B_LAUGH as LAU, B_SURPRISED as SUR, B_LOOK_UP as UP, B_SAD as SAD, B_SQUINT as SQU } from "./cast";
import { camAt, D_SCALE as D, SENT as S, WORDS, wordOf as W, WALK, walkAt, floorAt, PLACES, TOWER, BAKERY, CLIMB, climbAt } from "./layout";
export type { Actor, Prop };
const T = PLACES.tower, TOP = T[1] + TOWER.h + 0.4, WAY = Math.atan2(WALK.to[0] - WALK.from[0], WALK.to[2] - WALK.from[2]), UPTO = Math.atan2(T[0] - WALK.to[0], T[2] - WALK.to[2]), DOOR = T[2] + BAKERY.d / 2 + 0.75;
const PEOPLE: Record<string, Key[]> = {
  hero: [
    { f: 0, at: [0, 1.4], yaw: 0.2, act: "search", face: SQU }, { f: W(0, "bakery"), act: "stand", face: SUR, yaw: 0.45 }, { f: W(0, "gone.") + 2, act: "both", face: SUR, d: 7 }, { f: S[1] + 6, act: "shrug", face: SQU }, { f: W(1, "burned,"), act: "hips", face: SAD }, { f: W(1, "square") + 4, act: "bend", face: SUR, yaw: 0.9 }, { f: W(1, "stood.") - 8, act: "wear", face: SAD, yaw: 0.6 }, { f: S[2] - 6, act: "shrug", face: SAD },
    { f: S[2] + 8, act: "listen", face: NEU, yaw: 1.0 }, { f: WALK.f0, at: [WALK.from[0], WALK.from[2]], act: "stand", face: SMI, yaw: WAY, d: 12 }, { f: WALK.f0 + 8, act: "walk", face: SMI, yaw: WAY, path: (F) => { const p = walkAt(F); return { x: p[0], y: p[1], z: p[2] }; }, d: 6 },
    { f: WALK.f1 + 8, at: [WALK.to[0], WALK.to[2]], path: null, act: "stand", face: UP, yaw: UPTO, d: 9 }, { f: W(3, "roof,"), act: "both", face: SUR, d: 8 }, { f: W(3, "sixty") + 4, act: "point", face: SUR },
    // up the ladder: a new hold every 8 frames; the cut to the ladder happens below the frame
    { f: CLIMB.f0 - 8, path: climbAt, act: "climbR", face: UP, yaw: Math.PI, d: 1 }, ...Array.from({ length: Math.floor((CLIMB.f1 - CLIMB.f0) / 8) }, (_, i): Key => ({ f: CLIMB.f0 + 8 * i, act: i % 2 ? "climbR" : "climbL", d: 6 })),
    { f: W(5, "open") + 2, path: null, at: [T[0] + 0.6, DOOR + 0.2], y: TOP, yaw: Math.PI, act: "stand", face: SMI, d: 14 }, { f: W(5, "door,"), act: "pull", face: SUR, yaw: Math.PI - 0.3 }, { f: W(5, "bread"), act: "squeeze", face: SUR, yaw: 0.35, hold: "bread", d: 12 }, { f: W(5, "warm.") + 2, act: "squeeze", face: LAU, yaw: 0.3 },
  ],
  parent: [
    { f: 0, at: [2.5, 0.7], yaw: -0.5, act: "stand", face: SMI }, { f: W(0, "gone.") + 12, act: "fear", face: SUR }, { f: W(1, "square"), act: "search", face: SQU, yaw: -0.9 }, { f: S[2] + 6, act: "point", face: SMI, yaw: 1.1 }, { f: W(2, "field,"), act: "jab", face: SMI, yaw: 1.3 }, { f: W(2, "follow"), act: "wave", face: LAU, yaw: 0.9 }, { f: W(3, "roof,"), act: "hips", face: SUR },
  ],
};
export const P = peopleKit({ people: PEOPLE, who, dScale: D, camAt, floorAt }), { personAt, sees } = P;
type V3 = [number, number, number]; const lens = (F: number) => camAt(F).pos as V3;
/** what everybody attends to: each other, the thing the line names, or the viewer */
const look = (id: string, F: number): V3 | null => id === "hero" ? F < W(0, "gone.") ? lens(F) : F < S[1] + 20 ? [0, 0, -1] : F < S[2] ? lens(F) : F < WALK.f0 ? P.head("parent", F) : F < CLIMB.f1 ? [T[0], TOP, T[2]] : F < W(5, "bread") ? [T[0], TOP + 1.2, T[2]] : lens(F) : F < S[2] ? P.head("hero", F) : F < W(2, "follow") ? [T[0], 6, T[2]] : P.head("hero", F);
export const castAt = withLife(P.castAt, { dScale: D, look, speech: [{ id: "parent", f0: S[2], f1: W(2, "field,") + 8, beats: stressed(WORDS, S[2], W(2, "field,")), hand: "L" }], events: [{ f: W(0, "gone.") - 2, at: [0, 0], power: 0.6 }],
  hold: (id, F) => personAt(id, F)?.hold === "bread" ? "both" : null, idle: { hero: ["hip", "rub", "peek"], parent: ["chin", "rock"] }, energy: { hero: 1.1, parent: 1 } });
