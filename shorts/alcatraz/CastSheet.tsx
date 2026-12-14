// Alcatraz short · CAST SHEET (kit/film/CastSheet.tsx): every expression on the prisoner, the guard, a convict, and two turns.
import React from "react";
import { CastSheet as Sheet, type SheetRow } from "../../kit/film/CastSheet";
import { PRISONER, NEUTRAL, SMUG, GRIN, SHOCK, SAD, ANGRY, SCHEMING, LOOK_UP, EFFORT, GUARD, CROWD } from "./cast";

const ROWS: SheetRow[] = [
  ...[NEUTRAL, SMUG, GRIN, SHOCK, SAD, ANGRY, SCHEMING, LOOK_UP, EFFORT].map((face) => ({ who: PRISONER, face })),
  { who: GUARD }, { who: CROWD[0] }, { who: PRISONER, turn: 1.2 }, { who: PRISONER, turn: 2.6 },
];
export const CastSheet: React.FC = () => <Sheet rows={ROWS} />;
