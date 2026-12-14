// Alcatraz short · THUMBNAIL: the swimmer in the freezing bay, the island behind him, the words on top (kit/film/Thumbnail.tsx)
import React from "react";
import { Thumbnail } from "../../kit/film/Thumbnail";
import { SHOCK } from "../../kit/character/expressions";
import { SPEC } from "./Alcatraz";
import { PLACES } from "./layout";

export const AlcatrazThumb: React.FC = () => (
  <Thumbnail spec={SPEC}
    shot={{ frame: 1655, actor: "swimmer", behind: [PLACES.island[0], 0, PLACES.island[2]], dist: 2.6, height: 0.2, fov: 50, lookDown: -0.75, orbit: 0.3, headUp: 0.75, faceCamera: true, face: { ...SHOCK, look: [0, 0] } }}
    text={{ lines: ["NO WAY", "OUT"], accent: [1], top: 0.07, size: 200 }} />
);
