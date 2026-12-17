// rickenbacker · CAST SHEET: the cast next to the reference board (docs/toon_reference.webp) before animating.
//   npx remotion still shorts/rickenbacker/index.ts CastSheet out/rickenbacker/cast.png --props='{"page":0,"group":0}' --gl=angle   (page 1 = expressions)
import React from "react";
import { ToonCastSheet } from "../../kit/character/toon/ToonCastSheet";
import { EDDIE, ADAMSON, CHERRY, WHITTAKER, DEANGELIS, REYNOLDS, BARTEK, KACZ, ADELAIDE } from "./cast";
const GROUPS = [[EDDIE, ADAMSON, CHERRY, WHITTAKER, DEANGELIS, REYNOLDS], [BARTEK, KACZ, ADELAIDE]];
export const CastSheet: React.FC<{ page?: number; group?: number }> = ({ page = 0, group = 0 }) => <ToonCastSheet page={page} lead={EDDIE.style} cast={GROUPS[group]} />;
