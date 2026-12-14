// KIT · TOON LOOK TEST compositions (1920x1080 stills):
//   LookCompare  the leaning_tower cast in v1 (top row) vs v2 (bottom row), studio light
//   LookDay / LookNight / LookLamp   the role cast in v2 under the three test rigs, on a ground with shadows
//   LookFaces    the v2 expression set
import React from "react";
import { Composition } from "remotion";
import { AnimTest } from "./AnimTest";
import { Showcase, SHOW_FRAMES } from "./Showcase";
import { ToonCastSheet, type SheetMember, type SheetLight } from "../ToonCastSheet";
import { roleStyle, SKINS, type ToonStyle } from "../build_toon";
import { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_ANGRY, T_SERIOUS, T_LAUGHING, T_CONFUSED } from "../faces";

export const ROLE_CAST: SheetMember[] = [
  { style: roleStyle("sheriff", { look: "v2", skin: SKINS.tan, seed: 31 }), face: T_SERIOUS },
  { style: roleStyle("miner", { look: "v2", skin: SKINS.peach, seed: 32 }), face: T_LAUGHING },
  { style: roleStyle("tycoon", { look: "v2", skin: SKINS.light, seed: 33 }), face: T_HAPPY },
  { style: roleStyle("railway", { look: "v2", skin: SKINS.brown, seed: 34 }), face: T_SURPRISED },
  { style: roleStyle("engineer", { look: "v2", skin: SKINS.peach, gear: ["glasses"], seed: 35 }), face: T_CONFUSED },
  { style: roleStyle("mayor", { look: "v2", skin: SKINS.light, gear: ["coat"], seed: 36 }), face: T_ANGRY },
];
/** the v2 hair set, no hats: short, bob, curly, bun, ponytail, short */
export const HAIR_CAST: SheetMember[] = [
  { style: { look: "v2", outfit: "jacket", hair: "swoop", hairColor: "#3a2a20", seed: 41 }, face: T_NEUTRAL },
  { style: { look: "v2", outfit: "scientist", hair: "bob", hairColor: "#1e1a1a", seed: 42 }, face: T_HAPPY },
  { style: { look: "v2", outfit: "hoodie", hair: "curly", hairColor: "#5a3a22", seed: 43 }, face: T_SURPRISED },
  { style: { look: "v2", outfit: "explorer", hair: "bun", hairColor: "#8a4a22", seed: 44 }, face: T_SERIOUS },
  { style: { look: "v2", outfit: "miner", hat: null, hair: "ponytail", hairColor: "#2B211D", seed: 45 }, face: T_LAUGHING },
  { style: { look: "v2", outfit: "tycoon", hat: null, hair: "short", hairColor: "#9a9aa2", seed: 46 }, face: T_ANGRY },
];
/** the cast drawn in the user's reference frames' design language (2026-12-13): a clerk, a shopkeeper, a neighbour, a kid */
export const REF_CAST: SheetMember[] = [
  { style: roleStyle("clerk", { look: "v2", seed: 61 }), face: T_NEUTRAL },
  { style: roleStyle("shopkeeper", { look: "v2", seed: 62 }), face: T_HAPPY },
  { style: roleStyle("neighbour", { look: "v2", seed: 63 }), face: T_LAUGHING },
  { style: roleStyle("kid", { look: "v2", seed: 64, build: { tall: 0.78, girth: 0.82, head: 0.92 } }), face: T_HAPPY },
];
/** variety check: the same outfits on six different seeds (each a different build and face shape) */
export const VARIETY_CAST: SheetMember[] = [
  { style: roleStyle("clerk", { look: "v2", seed: 71 }), face: T_SERIOUS },
  { style: roleStyle("shopkeeper", { look: "v2", seed: 72 }), face: T_HAPPY },
  { style: roleStyle("neighbour", { look: "v2", seed: 73 }), face: T_LAUGHING },
  { style: roleStyle("clerk", { look: "v2", seed: 74, hair: "bob", hairColor: "#3a2a20" }), face: T_SURPRISED },
  { style: roleStyle("shopkeeper", { look: "v2", seed: 75, hair: "spiky", hairColor: "#2a2830" }), face: T_NEUTRAL },
  { style: roleStyle("kid", { look: "v2", seed: 76, build: { tall: 0.78, girth: 0.82, head: 0.92 } }), face: T_HAPPY },
];
/** turnaround pairs: a plain lead (short hair, jacket) and a costumed role; then a bob-haired scientist and the tycoon */
export const TURN_CAST: SheetMember[] = [REF_CAST[0], REF_CAST[1]];
export const TURN_CAST2: SheetMember[] = [REF_CAST[2], REF_CAST[3]];
const lt: ToonStyle[] = [
  { skin: SKINS.peach, hair: "swoop", outfit: "jacket", gear: ["hardhat", "glasses"], seed: 5 },
  { skin: SKINS.light, hair: "short", hairColor: "#6d6660", outfit: "historical", gear: ["coat"], width: 1.15, seed: 9 },
  { skin: SKINS.tan, hair: "ponytail", hairColor: "#c4572a", outfit: "hoodie", gear: ["backpack"], seed: 21 },
];
const COMPARE: SheetMember[] = [...lt.map((s) => ({ style: { ...s, look: "v1" as const } })), ...lt.map((s) => ({ style: { ...s, look: "v2" as const } }))];
/** look v3 board (2026-12-14, references docs/char_refs/): an everyday clerk, a shopkeeper, a neighbour, a kid, a sheriff, a tycoon,
 *  a railway hand: one round white head, a bean body, long thin legs; each its own seed */
export const V3_CAST: SheetMember[] = [
  { style: roleStyle("clerk", { look: "v3", seed: 61 }), face: T_SERIOUS },
  { style: roleStyle("shopkeeper", { look: "v3", seed: 62 }), face: T_HAPPY },
  { style: roleStyle("neighbour", { look: "v3", seed: 63, build: { girth: 1.3 } }), face: T_LAUGHING },
  { style: roleStyle("kid", { look: "v3", seed: 64, build: { tall: 0.78, girth: 0.82, head: 0.92 } }), face: T_HAPPY },
  { style: roleStyle("sheriff", { look: "v3", seed: 65 }), face: T_SERIOUS },
  { style: roleStyle("tycoon", { look: "v3", seed: 66 }), face: T_NEUTRAL },
  { style: roleStyle("railway", { look: "v3", seed: 67 }), face: T_SURPRISED },
];
/** before / after: the tent_hideout cast (hero, girlfriend, friend) in v2 (left three) and v3 (right three) */
const TENT: ToonStyle[] = [
  { outfit: "pinshirt", hair: "spiky", hairColor: "#2a2420", seed: 81 },
  { outfit: "hoodie", hair: "ponytail", hairColor: "#5a2f1c", seed: 82 },
  { outfit: "dress", hair: "bun", hairColor: "#1f1a18", seed: 83, build: { tall: 0.94 } },
];
export const BEFORE_AFTER: SheetMember[] = [
  ...TENT.map((s, i) => ({ style: { ...s, look: "v2" as const }, face: [T_NEUTRAL, T_HAPPY, T_LAUGHING][i] })),
  ...TENT.map((s, i) => ({ style: { ...s, look: "v3" as const }, face: [T_NEUTRAL, T_HAPPY, T_LAUGHING][i] })),
];
const sheet = (light: SheetLight, cast: SheetMember[], page = 2) => () => <ToonCastSheet page={page} lead={cast[0].style} cast={cast} light={light} />;
const Faces = () => <ToonCastSheet page={1} lead={ROLE_CAST[1].style} cast={ROLE_CAST} light="studio" />;
export const LookRoot: React.FC = () => (
  <>
    <Composition id="V3Board" component={() => <ToonCastSheet page={0} lead={V3_CAST[0].style} cast={V3_CAST.slice(1)} light="day" />} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="V3Lineup" component={sheet("day", V3_CAST.slice(0, 6))} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="V3Faces" component={() => <ToonCastSheet page={1} lead={V3_CAST[0].style} cast={V3_CAST} light="day" />} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="V3Heads" component={sheet("day", V3_CAST, 3)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="V3Close" component={sheet("day", [V3_CAST[4], V3_CAST[0], V3_CAST[2]], 3)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="V3Turn" component={sheet("day", [V3_CAST[0], V3_CAST[1]], 4)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="BADay" component={sheet("day", BEFORE_AFTER)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="BANight" component={sheet("night", BEFORE_AFTER)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="BAIndoor" component={sheet("indoor", BEFORE_AFTER)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="V3Side" component={() => <ToonCastSheet page={4} lead={V3_CAST[0].style} cast={V3_CAST} light="day" />} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="LookCompare" component={sheet("studio", COMPARE)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="LookDay" component={sheet("day", ROLE_CAST)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="LookNight" component={sheet("night", ROLE_CAST)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="LookLamp" component={sheet("lamp", ROLE_CAST)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="LookHair" component={sheet("day", HAIR_CAST)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="LookHeadsHair" component={sheet("indoor", HAIR_CAST.slice(0, 3), 3)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="RefTurn" component={() => <ToonCastSheet page={0} lead={REF_CAST[0].style} cast={REF_CAST} light="day" />} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="VarietyDay" component={sheet("day", VARIETY_CAST)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="VarietyNight" component={sheet("night", VARIETY_CAST)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="VarietyIndoor" component={sheet("indoor", VARIETY_CAST)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="VarietyHeads" component={sheet("day", VARIETY_CAST, 3)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="VarietyHeads2" component={sheet("day", VARIETY_CAST.slice(3), 3)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="RefDay" component={sheet("day", REF_CAST, 3)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TurnMoon2" component={sheet("night", TURN_CAST2, 4)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TurnIndoor2" component={sheet("indoor", TURN_CAST2, 4)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TurnDay" component={sheet("day", TURN_CAST, 4)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TurnMoon" component={sheet("night", TURN_CAST, 4)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TurnIndoor" component={sheet("indoor", TURN_CAST, 4)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TurnDay2" component={sheet("day", TURN_CAST2, 4)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="LookIndoor" component={sheet("indoor", ROLE_CAST)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="LookHeadsDay" component={sheet("day", ROLE_CAST, 3)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="LookHeadsNight" component={sheet("night", ROLE_CAST.slice(3), 3)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="LookHeadsIndoor" component={sheet("indoor", [ROLE_CAST[5], ROLE_CAST[1], ROLE_CAST[2]], 3)} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="Showcase" component={Showcase} durationInFrames={SHOW_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ captions: true, audio: false }} />
    <Composition id="AnimTest" component={AnimTest} durationInFrames={600} fps={30} width={1080} height={1920} defaultProps={{ captions: false, audio: false }} />
    <Composition id="LookFaces" component={Faces} durationInFrames={1} fps={30} width={1920} height={1080} />
  </>
);
void T_NEUTRAL;
