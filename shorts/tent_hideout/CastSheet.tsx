// tent_hideout · CAST SHEET: the cast next to the reference board (docs/toon_reference.webp) before animating.
//   npx remotion still shorts/tent_hideout/index.ts CastSheet out/cast.png --props='{"page":0}' --gl=angle   (page 1 = expressions)
import React from "react";
import { ToonCastSheet } from "../../kit/character/toon/ToonCastSheet";
import { HERO, GF, FRIEND, T_NEUTRAL, T_HAPPY } from "./cast";
export const CastSheet: React.FC<{ page?: number }> = ({ page = 0 }) => <ToonCastSheet page={page} lead={HERO} cast={[{ style: HERO, face: T_NEUTRAL }, { style: GF, face: T_HAPPY }, { style: FRIEND, face: T_HAPPY }]} />;
