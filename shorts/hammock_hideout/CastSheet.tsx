// hammock_hideout · CAST SHEET:  npx remotion still shorts/hammock_hideout/index.ts CastSheet out/cast.png --props='{"page":0}' --gl=angle
import React from "react";
import { ToonCastSheet } from "../../kit/character/toon/ToonCastSheet";
import { HERO, GF, DAD, T_NEUTRAL } from "./cast";
export const CastSheet: React.FC<{ page?: number }> = ({ page = 0 }) => <ToonCastSheet page={page} lead={DAD} cast={[{ style: HERO, face: T_NEUTRAL }, { style: GF, face: T_NEUTRAL }, { style: DAD, face: T_NEUTRAL }]} />;
