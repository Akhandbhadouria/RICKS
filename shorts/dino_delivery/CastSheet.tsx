// dino_delivery · CAST SHEET: the complete cast, for approval before any story frame.
//   npx remotion still shorts/dino_delivery/index.ts CastSheet out/dino_delivery/cast.png --props='{"page":0}' --gl=angle   (page 1 = the nine moods; people 5-8 are on pages 2 and 3, and so on)
import React from "react";
import { BeanCastSheet } from "../../kit/character/bean/BeanCastSheet";
import { CAST } from "./cast";
export const CastSheet: React.FC<{ page?: number }> = ({ page = 0 }) => <BeanCastSheet page={page} cast={CAST} />;
