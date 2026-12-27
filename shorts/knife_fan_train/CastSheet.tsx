// knife_fan_train · CAST SHEET: the complete cast, for approval before any story frame.
//   npx remotion still shorts/knife_fan_train/index.ts CastSheet out/knife_fan_train/cast.png --props='{"page":0}' --gl=angle   (page 1 = the nine moods; people 5-8 are on pages 2 and 3, and so on)
import React from "react";
import { BeanCastSheet } from "../../kit/character/bean/BeanCastSheet";
import { CAST } from "./cast";
export const CastSheet: React.FC<{ page?: number }> = ({ page = 0 }) => <BeanCastSheet page={page} cast={CAST} />;
