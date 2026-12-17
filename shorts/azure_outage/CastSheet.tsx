// azure_outage · CAST SHEET: the cast next to the reference board (docs/toon_reference.webp) before animating.
//   npx remotion still shorts/azure_outage/index.ts CastSheet out/cast.png --props='{"page":0}' --gl=angle   (page 1 = expressions)
import React from "react";
import { ToonCastSheet } from "../../kit/character/toon/ToonCastSheet";
import { YOU, COWORKER, CUSTOMERS, AGENT, PASSENGERS } from "./cast";
export const CastSheet: React.FC<{ page?: number }> = ({ page = 0 }) => <ToonCastSheet page={page} lead={YOU.style} cast={[YOU, COWORKER, ...CUSTOMERS, AGENT, ...PASSENGERS]} />;
