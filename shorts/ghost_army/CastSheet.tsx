// ghost_army · CAST SHEET: the cast next to the reference board (docs/toon_reference.webp) before animating.
//   npx remotion still shorts/ghost_army/index.ts CastSheet out/cast.png --props='{"page":0}' --gl=angle   (page 1 = expressions)
import React from "react";
import { ToonCastSheet } from "../../kit/character/toon/ToonCastSheet";
import { HERO, GI2, GI3, OPER2, ACTOR2, SPY, OBSERVER, GENERAL, FARMER1, FARMER2 } from "./cast";
export const CastSheet: React.FC<{ page?: number }> = ({ page = 0 }) => <ToonCastSheet page={page} lead={HERO.style} cast={[HERO, GI2, GI3, OPER2, ACTOR2, SPY, OBSERVER, GENERAL, FARMER1, FARMER2]} />;
