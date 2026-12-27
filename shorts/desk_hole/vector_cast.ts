// desk_hole · UNIFIED 2D BOLD-OUTLINE VECTOR CAST ENGINE
// Every human (Lead + Teacher + Principal + Maya + Leo + Sam) uses the EXACT SAME
// Spider Bed 2D vector art style (bold black ink outlines, expressive vector faces,
// solid black stick limbs, cel-shaded clothes) customized per role.
// Also fixes the back-view leg/arm crossing and back shorts/collar geometry!

import {
  expression,
  glove,
  ink,
  oval,
  path,
  shoe as leadShoe,
  svg,
  wrap,
  type Body,
  type FaceControl,
  type Hand,
  type Mood,
  type P,
} from "../../kit/character/toon/vector/art";

export { expression, svg, wrap, type Body, type FaceControl, type Hand, type Mood, type P };

const solid = (d: string, f: string) => path(d, f, 0, "none");
const line = (d: string) => path(d, "none", 14.8, ink);
const angle = (a: P, b: P) => (Math.atan2(a[0] - b[0], b[1] - a[1]) * 180) / Math.PI;

export type VectorRole = "lead" | "teacher" | "principal" | "maya" | "leo" | "sam";

export interface VectorProfile {
  id: VectorRole;
  name: string;
  role: string;
  traits: string;
  skin: string;
  skinShade: string;
  blush: string;
  hairStyle: "swoop" | "bun" | "receding" | "pigtails" | "curly" | "bob";
  hairColor: string;
  hairShade: string;
  hairTie?: string;
  lashes?: boolean;
  glasses?: boolean;
  mustache?: boolean;
  outfit: "lead_tee" | "teacher_sweater" | "principal_suit" | "maya_dress" | "leo_polo" | "sam_hoodie";
  shoeStyle: "white_hightop" | "black_flat" | "dress_shoe" | "blue_sneaker" | "red_hightop";
}

export const VECTOR_PROFILES: Record<VectorRole, VectorProfile> = {
  lead: {
    id: "lead",
    name: "01  THE STUDENT (Channel Lead)",
    role: "Protagonist",
    traits: "White face, cheek blush · Swept chestnut hair · Sleeveless charcoal shirt, olive shorts, white high-tops",
    skin: "#FFFFFF",
    skinShade: "#E4E8EA",
    blush: "#F9B8B0",
    hairStyle: "swoop",
    hairColor: "#6B3E26",
    hairShade: "#4E2C1A",
    outfit: "lead_tee",
    shoeStyle: "white_hightop",
  },
  teacher: {
    id: "teacher",
    name: "02  THE MATH TEACHER",
    role: "Antagonist",
    traits: "Warm tan skin · Auburn top-bun + lashes · Teal knit sweater w/ yellow band, slate skirt, round glasses",
    skin: "#E8BC96",
    skinShade: "#D1A17B",
    blush: "#E68D84",
    hairStyle: "bun",
    hairColor: "#8E3B2E",
    hairShade: "#66251B",
    lashes: true,
    glasses: true,
    outfit: "teacher_sweater",
    shoeStyle: "black_flat",
  },
  principal: {
    id: "principal",
    name: "03  THE PRINCIPAL",
    role: "Authority",
    traits: "Deep brown skin · Receding grey hair + thick mustache · Charcoal pinstripe suit, white shirt, crimson tie",
    skin: "#8F5C3E",
    skinShade: "#75472D",
    blush: "#A9634D",
    hairStyle: "receding",
    hairColor: "#7E838D",
    hairShade: "#5C616B",
    mustache: true,
    outfit: "principal_suit",
    shoeStyle: "dress_shoe",
  },
  maya: {
    id: "maya",
    name: "04  MAYA",
    role: "Classmate",
    traits: "Medium brown skin · Jet-black twin pigtails · Lavender dress w/ white collar & sash, Mary Janes",
    skin: "#BE865C",
    skinShade: "#A36E47",
    blush: "#D98A7A",
    hairStyle: "pigtails",
    hairColor: "#1F1E26",
    hairShade: "#101016",
    hairTie: "#F3C942",
    lashes: true,
    outfit: "maya_dress",
    shoeStyle: "black_flat",
  },
  leo: {
    id: "leo",
    name: "05  LEO",
    role: "Classmate",
    traits: "Warm peach skin · Golden-blonde curls · Orange collared polo shirt, navy trousers, blue sneakers",
    skin: "#F5CAA6",
    skinShade: "#DFB28E",
    blush: "#F39F95",
    hairStyle: "curly",
    hairColor: "#DDA944",
    hairShade: "#B88628",
    outfit: "leo_polo",
    shoeStyle: "blue_sneaker",
  },
  sam: {
    id: "sam",
    name: "06  SAM",
    role: "Classmate",
    traits: "Light warm olive skin · Dark espresso bob · Crimson pullover hoodie, dark charcoal jeans, red high-tops",
    skin: "#E4C8A3",
    skinShade: "#CCB08B",
    blush: "#E89B90",
    hairStyle: "bob",
    hairColor: "#3D2920",
    hairShade: "#261812",
    outfit: "sam_hoodie",
    shoeStyle: "red_hightop",
  },
};

function renderHair(p: VectorProfile, side: number, rear: boolean, profile: boolean, h: number): { backHair: string; frontHair: string } {
  const c = p.hairColor, sh = p.hairShade;
  const flipX = side < 0 ? -1 : 1;

  if (p.hairStyle === "swoop") {
    // Exact Spider Bed swept chestnut hair
    const cut =
      "M-48 -3 Q-55 -11 -49 -22 L-59 -24 L-48 -32 L-58 -38 Q-48 -42 -40 -41 Q-41 -48 -45 -54 Q-30 -54 -22 -48 Q-10 -62 11 " +
      (-65 + h) +
      " L4 -56 Q25 -58 43 " +
      (-69 + h) +
      " Q41 -57 33 -51 L56 " +
      (-55 + h) +
      " Q55 -44 43 -38 Q55 -26 48 -4 L41 3 Q41 -13 34 -22 Q19 -32 14 -29 Q-6 -22 -31 -28 Q-40 -24 -41 3 Z";
    let frontHair =
      path(cut, c, 3.9) +
      solid(
        "M-48 -20 Q-38 -39 -17 -34 Q13 -28 36 -40 Q23 -31 12 -29 Q-4 -24 -31 -30 Q-39 -28 -42 -10 L-44 -3 Q-48 -8 -48 -20 M32 -27 Q43 -22 45 -6 L43 -3 Q42 -17 32 -27",
        sh
      );
    if (rear || profile) {
      const cap =
        rear && Math.abs(side) > 0.4
          ? "M-49 -19 Q-57 16 -31 35 L-26 30 Q-12 39 9 31 L16 35 Q34 20 33 -8 L41 -2 L43 -25"
          : rear
          ? "M-49 -19 Q-58 23 -29 36 L-25 30 Q-6 39 12 32 L19 36 Q52 25 49 -21"
          : "M-48 -24 Q-59 16 -27 36 L-21 29 Q-8 22 -5 -5 L2 0 L4 -30";
      const back =
        path(cap, c, 3.8) +
        solid(
          rear && Math.abs(side) > 0.4
            ? "M-42 5 Q-10 34 30 7 Q26 20 15 31 L10 28 Q-9 35 -25 26 L-30 31 Z"
            : rear
            ? "M-44 5 Q0 40 45 6 Q40 23 20 32 L13 29 Q-8 35 -25 27 L-29 33 Z"
            : "M-45 0 Q-36 23 -10 13 L-27 32 Q-42 23 -45 0",
          sh
        );
      const bridge = rear
        ? "M-46 -18 L-42 -37 Q0 -42 45 -34 L47 -17 L43 0 L-42 0Z"
        : "M-46 -19 L-32 -34 L6 -34 L1 -17 L-35 -5Z";
      frontHair = wrap(frontHair + back + solid(bridge, c), 0, 0, 0, flipX, 1);
    }
    return { backHair: "", frontHair };
  }

  if (p.hairStyle === "bun") {
    // Teacher: neat auburn updo with high top bun
    const bunX = profile ? -16 * Math.sign(side) : -side * 10;
    const bun =
      oval(bunX, -58, 22, 18, c, 3.8) +
      solid(`M${bunX - 18} -54 Q${bunX} -44 ${bunX + 18} -54 Q${bunX} -39 ${bunX - 18} -54`, sh) +
      path(`M${bunX - 14} -44 Q${bunX} -38 ${bunX + 14} -44`, "none", 3.2, "#F1C232");
    if (rear) {
      return {
        backHair: "",
        frontHair:
          bun +
          path("M-49 -12 Q-53 -48 0 -52 Q53 -48 49 -12 Q47 28 24 38 Q0 43 -24 38 Q-47 28 -49 -12 Z", c, 3.9) +
          solid("M-44 10 Q0 38 44 10 Q38 30 0 38 Q-38 30 -44 10 Z", sh),
      };
    }
    const bangs = profile
      ? wrap(
          path("M-48 -14 Q-54 -48 0 -51 Q48 -48 46 -16 Q32 -25 14 -24 Q-4 -20 -6 8 Q-15 24 -34 26 Q-50 16 -48 -14 Z", c, 3.9),
          0,
          0,
          0,
          flipX,
          1
        )
      : path("M-49 -6 Q-53 -49 0 -52 Q53 -49 49 -6 Q44 -20 34 -24 Q14 -33 2 -25 Q-14 -34 -34 -24 Q-44 -20 -49 -6 Z", c, 3.9) +
        solid("M-46 -18 Q-20 -36 0 -29 Q20 -36 46 -18 Q36 -25 2 -25 Q-24 -27 -46 -18 Z", sh);
    return { backHair: bun, frontHair: bangs };
  }

  if (p.hairStyle === "receding") {
    // Principal: clean receding grey side hair + crown rim
    if (rear) {
      return {
        backHair: "",
        frontHair:
          path("M-49 -12 Q-52 20 -28 34 Q0 39 28 34 Q52 20 49 -12 Q30 -18 0 -16 Q-30 -18 -49 -12 Z", c, 3.8) +
          solid("M-44 8 Q0 34 44 8 Q34 28 0 34 Q-34 28 -44 8 Z", sh),
      };
    }
    const sideTufts = profile
      ? wrap(
          path("M-49 -12 Q-55 12 -32 28 L-24 14 Q-16 0 -22 -18 Q-36 -22 -49 -12 Z", c, 3.8),
          0,
          0,
          0,
          flipX,
          1
        )
      : path("M-49 -16 Q-55 -4 -47 10 Q-41 4 -40 -10 Q-40 -22 -49 -16 Z", c, 3.8) +
        path("M49 -16 Q55 -4 47 10 Q41 4 40 -10 Q40 -22 49 -16 Z", c, 3.8) +
        path("M-44 -26 Q-36 -38 -24 -36 Q-32 -28 -36 -18 Z", c, 3.4) +
        path("M44 -26 Q36 -38 24 -36 Q32 -28 36 -18 Z", c, 3.4);
    return { backHair: "", frontHair: sideTufts };
  }

  if (p.hairStyle === "pigtails") {
    // Maya: jet-black twin pigtails with yellow hair ties
    const tie = p.hairTie || "#F3C942";
    const backPigs =
      oval(-56, -4, 15, 25, c, 3.8) +
      oval(56, -4, 15, 25, c, 3.8) +
      oval(-47, -19, 7, 7, tie, 2.8) +
      oval(47, -19, 7, 7, tie, 2.8);
    if (rear) {
      return {
        backHair: backPigs,
        frontHair:
          path("M-49 -10 Q-52 -49 0 -52 Q52 -49 49 -10 Q46 28 24 38 Q0 42 -24 38 Q-46 28 -49 -10 Z", c, 3.9),
      };
    }
    const front = path(
      "M-49 -4 Q-52 -49 0 -52 Q52 -49 49 -4 Q42 -18 32 -23 Q12 -28 0 -22 Q-12 -28 -32 -23 Q-42 -18 -49 -4 Z",
      c,
      3.9
    );
    return { backHair: backPigs, frontHair: front };
  }

  if (p.hairStyle === "curly") {
    // Leo: fluffy golden-blonde curls
    const puffs: [number, number, number][] = [
      [-38, -28, 17],
      [-18, -42, 19],
      [4, -46, 20],
      [26, -40, 18],
      [42, -24, 16],
      [-46, -12, 14],
      [46, -10, 13],
    ];
    const curls = puffs.map(([x, y, r]) => oval(x, y, r, r * 0.92, c, 3.6)).join("");
    const inner = puffs.map(([x, y, r]) => oval(x, y + 1, r - 2.2, (r - 2.2) * 0.9, c, 0)).join("");
    if (rear) {
      return {
        backHair: "",
        frontHair:
          path("M-48 -14 Q-52 24 -26 36 Q0 42 26 36 Q52 24 48 -14 Z", c, 3.8) +
          curls +
          inner,
      };
    }
    return { backHair: "", frontHair: curls + inner };
  }

  // Sam: dark espresso sleek bob
  const bobBack = path(
    "M-53 -10 Q-56 26 -38 38 L-28 30 L28 30 L38 38 Q56 26 53 -10 Q50 -50 0 -52 Q-50 -50 -53 -10 Z",
    c,
    3.9
  );
  if (rear) {
    return {
      backHair: "",
      frontHair:
        bobBack + solid("M-46 14 Q0 36 46 14 Q42 32 0 36 Q-42 32 -46 14 Z", sh),
    };
  }
  const bobFront =
    path("M-52 -6 Q-52 -50 0 -52 Q52 -50 52 -6 Q44 -24 28 -27 Q4 -30 -16 -24 Q-38 -22 -46 10 L-50 22 Q-55 12 -52 -6 Z", c, 3.9) +
    path("M46 -8 Q52 8 49 22 L42 12 Q42 -2 46 -8 Z", c, 3.4);
  return { backHair: bobBack, frontHair: bobFront };
}

export function renderVectorHead(f: FaceControl, p: VectorProfile): string {
  const a = expression[f.mood],
    b = expression[f.to || f.mood];
  const [eye, left, right, ls, rs, width, bend, gap, smirk, arc, roll] = a.map(
    (v, i) => v + (b[i] - v) * (f.weight ?? 0)
  );
  const rad = ((f.turn ?? 0) * Math.PI) / 180;
  const side = Math.sin(rad);
  const rear = Math.cos(rad) < -0.24;
  const profile = Math.abs(side) > 0.89;
  const h = f.hair || 0;

  let skull = oval(0, 0, 50, 48, p.skin);
  skull += solid("M-47 -8 Q-42 41 22 42 C-14 59 -57 29 -47 -8", p.skinShade);
  skull += oval(0, 0, 50, 48, "none", 3.9);

  const { backHair, frontHair } = renderHair(p, side, rear, profile, h);

  let face = "";
  if (!rear) {
    const drift = profile ? 29 * side : side * 23;
    const spread = profile ? 0 : 17 * (1 - 0.26 * Math.abs(side));
    const eyePositions: number[] = [];

    for (const sign of profile ? [side > 0 ? -1 : 1] : [-1, 1]) {
      const idx = sign === -1 ? 0 : 1;
      const x = drift + sign * spread;
      const y = 3 + (f.nod ?? 0);
      eyePositions.push(x);
      const e = Math.max(0.02, eye * (1 - (f.blink || 0)) * (f.eyes?.[idx] ?? 1));
      const brow = Math.max(-18, idx ? right : left) + (f.brows?.[idx] || 0) + (f.nod || 0);
      const slope = idx ? rs : ls;
      face += oval(
        x + sign * (profile ? 10 : 8),
        y + 11,
        7.1 * (f.cheeks?.[idx] ?? 1) * (f.mood === "Embarrassed" ? 1.5 : 1),
        4,
        p.blush
      );
      face +=
        Math.abs(arc) > 0.5 || e < 1.4
          ? path("M" + (x - 6) + " " + y + "q6 " + -9 * arc + " 12 0", "none", 3.8)
          : oval(x, y, 4.9, e, ink);
      if (p.lashes && !profile) {
        face += path(`M${x + sign * 4} ${y - 4} l${sign * 5} -3`, "none", 2.6);
      }
      face += path(
        "M" +
          (x + sign * 9) +
          " " +
          (brow - slope) +
          "q" +
          -sign * 9 +
          " " +
          (slope * 0.5 - (idx === 1 ? 5 : 3)) +
          " " +
          -sign * 17 +
          " " +
          slope,
        "none",
        4.8
      );
    }

    // Teacher's round glasses in crisp vector ink
    if (p.glasses) {
      const gy = 3 + (f.nod ?? 0);
      if (profile) {
        const gx = eyePositions[0] ?? drift;
        face += oval(gx, gy, 11.5, 11.5, "rgba(220,242,255,0.28)", 3.0);
        face += path(`M${gx - Math.sign(side) * 11} ${gy} L${-Math.sign(side) * 32} ${gy - 2}`, "none", 2.8);
      } else {
        const gxL = eyePositions[0], gxR = eyePositions[1];
        face += oval(gxL, gy, 12.5, 12.0, "rgba(220,242,255,0.26)", 3.0);
        face += oval(gxR, gy, 12.5, 12.0, "rgba(220,242,255,0.26)", 3.0);
        face += path(`M${gxL + 12.5} ${gy} Q${(gxL + gxR) / 2} ${gy - 3} ${gxR - 12.5} ${gy}`, "none", 2.8);
      }
    }

    // Mouth
    const m = width * (profile ? 0.48 : 1);
    const open = gap + (f.talk || 0) * 8;
    const my = 24 + (f.nod || 0) - 0.28 * open;
    const d = "M" + -m + " 0 Q0 " + bend + " " + m + " " + smirk;
    let mouth =
      open < 1.2
        ? path(d, "none", 3.2)
        : path(
            d +
              " Q" +
              m * 0.81 +
              " " +
              (open + bend * 0.95) +
              " 0 " +
              (open + bend * 0.82) +
              " Q" +
              -m * 0.9 +
              " " +
              (open + bend * 0.88) +
              " " +
              -m +
              " 0 Z",
            open > 8.4 ? ink : "#FFFFFF",
            2.9
          );
    if (open > 9) mouth += oval(0, bend * 0.8 + open * 0.76, m * 0.52, open * 0.17, "#E97C7D");
    if ((f.mood === "Shocked" || f.to === "Shocked") && open > 3) {
      const e = Math.min(1, (open - 3) / 9);
      mouth = oval(0, -1, m * (1 - 0.17 * e), open * 0.51, ink, 1.9);
      if (e > 0.3) mouth += oval(0, open * 0.26, m * 0.44, open * 0.103, "#E97C7D");
    }
    const mx = profile ? side * 29 : drift;
    face += wrap(mouth, mx, my);

    // Principal's thick grey mustache right above the mouth
    if (p.mustache) {
      const mw = profile ? 14 : 21;
      face += wrap(
        path(
          `M${-mw} 2 Q${-mw * 0.5} -10 0 -4 Q${mw * 0.5} -10 ${mw} 2 Q${mw * 0.4} 7 0 2 Q${-mw * 0.4} 7 ${-mw} 2 Z`,
          p.hairColor,
          3.0
        ),
        mx,
        my - 7
      );
    }
  }

  return wrap(backHair + skull + face + frontHair, 0, 0, roll + (f.roll || 0));
}

function renderShoe(style: VectorProfile["shoeStyle"], sign: number, side: number): string {
  if (style === "white_hightop") return leadShoe(sign, side);
  const facing = Math.abs(side) > 0.45 ? Math.sign(side) : sign;
  if (style === "red_hightop") {
    return wrap(
      path("M-13 -23 Q-15 -29 -9 -29 L6 -29 Q11 -29 10 -22 L15 -13 Q30 -12 30 -2 Q32 6 23 6 L-11 6 Q-16 6 -15 1 Z", "#C93430") +
        solid("M-14 -1 Q9 1 30 -1 L28 5 L-13 5 Z", "#F4F2EE") +
        path("M-14 -1 Q9 1 30 -1 M-12 -22 Q-4 -18 9 -22", "none", 1.8) +
        [-19, -14, -9].map((y, i) => path(`M${-2 + i * 2} ${y}h11`, "none", 3.2, "#FFFFFF")).join(""),
      0,
      0,
      0,
      facing * (0.92 + 0.08 * Math.abs(side)),
      1
    );
  }
  if (style === "blue_sneaker") {
    return wrap(
      path("M-13 -16 Q-14 -21 -8 -21 L7 -21 Q12 -21 12 -14 L16 -10 Q30 -10 30 -1 Q31 6 22 6 L-11 6 Q-16 6 -15 1 Z", "#2F6BB2") +
        solid("M-14 -1 Q9 1 30 -1 L28 5 L-13 5 Z", "#F5F5F0") +
        path("M-14 -1 Q9 1 30 -1", "none", 1.8),
      0,
      0,
      0,
      facing * (0.92 + 0.08 * Math.abs(side)),
      1
    );
  }
  // black_flat / dress_shoe
  return wrap(
    path("M-13 -13 Q-14 -17 -7 -17 L7 -17 Q12 -17 14 -10 Q29 -10 30 -1 Q31 6 22 6 L-11 6 Q-16 6 -15 1 Z", "#202228") +
      solid("M-4 -12 Q6 -12 15 -5 Q8 -3 -4 -7 Z", "#3A3E48"),
    0,
    0,
    0,
    facing * (0.92 + 0.08 * Math.abs(side)),
    1
  );
}

/**
 * Unified vector layer builder for ALL characters (Lead + Supporting Cast).
 * Fixes the back-view leg & arm crossing bug by mirroring screen-space side `j`
 * whenever `Math.cos(yaw) < 0` (rear view)!
 */
export function renderVectorLayers(b: Body, p: VectorProfile): { body: string; face: string; hands: string } {
  const rad = (b.yaw * Math.PI) / 180;
  const side = Math.sin(rad);
  const cosY = Math.cos(rad);
  const rear = cosY < -0.24;
  const flipRear = cosY < 0 ? -1 : 1; // <-- FIXES BACK-VIEW LEG & ARM CROSSING!
  const wide = 1 - 0.27 * Math.abs(side);
  const near = side > 0 ? 0 : 1;
  const order = [1 - near, near];
  const off = b.hem || 0;

  let lower = "",
    back = "",
    front = "",
    hands = "";

  for (const i of order) {
    // Screen-space horizontal side: in front view i=0 is left (-1), i=1 is right (+1).
    // In rear view (cosY < 0), i=0 is on screen-RIGHT (+1) and i=1 is on screen-LEFT (-1)!
    const j = (i ? 1 : -1) * flipRear;
    const k = b.knees[i];
    const foot = b.feet[i];
    const hip: P = [j * 15 * wide, -2];
    const L = Math.max(34, Math.hypot(k[0] - hip[0], k[1] - hip[1]));

    // Legs + pants/shorts
    const legStroke = line("M" + k + " L" + [foot[0], foot[1] - 16]);
    const shoeSvg = wrap(renderShoe(p.shoeStyle, j, side), foot[0], foot[1] - 2);

    if (p.outfit === "lead_tee") {
      // Olive cargo shorts with clean cuffs
      const olive = "#626B4B", shade = "#4D553B";
      const trouser =
        path(`M-17 -6 L17 -6 L18 ${L} Q0 ${L + 5} -18 ${L} Z`, olive) +
        solid(`M-15 2 L-8 7 L-4 ${L - 4} H-16 Z`, shade) +
        path(`M-19 ${L - 7} q18 4 38 0 v10 q-19 4 -38 0 Z`, olive, 2.9) +
        path(`M-17 ${L - 4} q17 4 34 0`, "none", 1.4);
      lower += legStroke + shoeSvg + wrap(trouser, hip[0], hip[1], angle(hip, k));
    } else if (p.outfit === "principal_suit") {
      // Full charcoal dress trousers down to the shoes
      const fullL = Math.max(52, Math.hypot(foot[0] - hip[0], foot[1] - 12 - hip[1]));
      const pant =
        path(`M-15 -6 L15 -6 L13 ${fullL} Q0 ${fullL + 4} -13 ${fullL} Z`, "#2A2D36") +
        solid(`M-13 0 L-5 4 L-4 ${fullL - 3} H-12 Z`, "#1D1F26");
      lower += shoeSvg + wrap(pant, hip[0], hip[1], angle(hip, [foot[0], foot[1] - 12]));
    } else if (p.outfit === "leo_polo") {
      // Navy school shorts
      const trouser =
        path(`M-16 -6 L16 -6 L17 ${L} Q0 ${L + 5} -17 ${L} Z`, "#2B3B5E") +
        solid(`M-14 2 L-7 6 L-4 ${L - 4} H-15 Z`, "#1E2B47");
      lower += legStroke + shoeSvg + wrap(trouser, hip[0], hip[1], angle(hip, k));
    } else if (p.outfit === "sam_hoodie") {
      // Dark charcoal jeans down near the ankles
      const fullL = Math.max(48, Math.hypot(foot[0] - hip[0], foot[1] - 16 - hip[1]));
      const pant =
        path(`M-15 -6 L15 -6 L13 ${fullL} Q0 ${fullL + 4} -13 ${fullL} Z`, "#383B44") +
        solid(`M-13 0 L-5 4 L-4 ${fullL - 3} H-12 Z`, "#272930");
      lower += shoeSvg + wrap(pant, hip[0], hip[1], angle(hip, [foot[0], foot[1] - 16]));
    } else {
      // Skirt/dress characters (Teacher, Maya): clean stick legs + shoes
      lower += line("M" + hip + " L" + k + " L" + [foot[0], foot[1] - 16]) + shoeSvg;
    }

    // Arms (using screen-space `j` so arms NEVER cross in back view!)
    const r = (b.lean * Math.PI) / 180,
      cs = Math.cos(r),
      sn = Math.sin(r);
    const e = b.elbows[i],
      w = b.hands[i],
      pivot = b.shoulders[i];
    const localX = (pivot[0] * cs + pivot[1] * sn) / wide;
    const localY = -pivot[0] * sn + pivot[1] * cs;
    const sx = j * Math.min(30, Math.max(19, j * localX)) * wide;
    const sy = Math.max(-73, Math.min(-61, localY));
    const shoulder: P = [sx * cs - sy * sn, sx * sn + sy * cs];
    const mid = (a2: P, q2: P): P => [a2[0] * 0.86 + q2[0] * 0.14, a2[1] * 0.86 + q2[1] * 0.14];
    const bend = "M" + shoulder + " L" + mid(e, shoulder) + " Q" + e + " " + mid(e, w) + " L" + w;
    const arm = line(bend);
    const hand = wrap(glove(b.grips[i], j, b.curl?.[i]), ...w, b.handAngle?.[i] || 0);
    if (Math.abs(side) > 0.48 && i !== near) {
      back += arm + hand;
    } else {
      front += arm;
      hands += hand;
    }
  }

  // Waistband / Skirt / Pelvis block
  let waist = "";
  if (p.outfit === "lead_tee") {
    const olive = "#626B4B";
    waist = wrap(
      path("M-33 -14 H33 L34 12 L29 19 L-28 19 L-34 12Z", olive, 0) +
        path("M-33 16 L-33 -9 H33 L33 16", "none", 2.8) +
        (rear
          ? // FIXED BACK SHORTS: clean center seam + two square back pockets, NO front fly!
            path("M0 -9 V18 M-25 -1 h16 v13 h-16 Z M9 -1 h16 v13 h-16 Z", "none", 2.0)
          : // Front shorts: diagonal pockets + front fly + belt loops
            path("M-31 16 L-18 3 M31 16 L18 3 M-23 -7 v10 h5 v-10 M23 -7 v10 h-5 v-10 M-2 1v17 q8 -1 7 -14", "none", 1.8)),
      0,
      0,
      0,
      wide,
      1
    );
  } else if (p.outfit === "teacher_sweater") {
    // Dark slate A-line teacher skirt
    waist = wrap(
      path("M-32 -12 H32 L40 40 Q0 46 -40 40 Z", "#2C3042", 3.6) +
        solid("M-31 -8 L-16 -8 L-22 39 L-38 38 Z", "#1E212E") +
        path("M-31 -6 H31", "none", 2.2),
      0,
      0,
      0,
      wide,
      1
    );
  } else if (p.outfit === "principal_suit") {
    waist = wrap(path("M-32 -12 H32 L31 14 L-31 14 Z", "#2A2D36", 3.2), 0, 0, 0, wide, 1);
  } else if (p.outfit === "leo_polo") {
    waist = wrap(
      path("M-32 -12 H32 L32 14 L-32 14 Z", "#2B3B5E", 3.2) +
        path(rear ? "M0 -10 V14" : "M-2 0 V14", "none", 1.8),
      0,
      0,
      0,
      wide,
      1
    );
  } else if (p.outfit === "sam_hoodie") {
    waist = wrap(path("M-32 -12 H32 L31 14 L-31 14 Z", "#383B44", 3.2), 0, 0, 0, wide, 1);
  }

  // Torso / Upper outfit
  let torso = "";
  if (p.outfit === "lead_tee") {
    const tee = "#26282A", fold = "#18191B";
    torso = wrap(
      path(
        `M-11 -86 Q-23 -86 -33 -76 L-31 -45 L-35 -12 L-32 -10 L-36 ${off} Q-5 ${off + 6} 35 ${off} L32 -12 L35 -15 L30 -38 L32 -75 Q23 -85 11 -86 Z`,
        tee
      ) +
        solid(
          `M-29 -53 Q-20 -26 -23 -19 L-11 -13 L-28 -13 Q-12 -5 28 -8 L33 ${off - 2} Q-3 ${off + 4} -33 ${off - 2} L-29 -11 L-33 -14 Z`,
          fold
        ) +
        path(`M-33 ${off - 5} Q0 ${off + 1} 33 ${off - 5}`, "none", 1.8) +
        (rear
          ? // Clean high back collar
            path("M-13 -86 Q0 -80 13 -86", "none", 2.2)
          : path("M-31 -10 Q-18 -6 -6 -7 M32 -13 L20 -10 M-28 -39 L-21 -46", "none", 1.8) +
            path("M-16 -85 Q0 -59 16 -85 L12 -88 Q0 -74 -12 -88Z", fold, 2)),
      0,
      0,
      b.lean,
      wide,
      1
    );
  } else if (p.outfit === "teacher_sweater") {
    // Teal knit sweater with bright yellow chest band + white collar
    torso = wrap(
      path(`M-12 -86 Q-24 -86 -34 -75 L-33 -6 Q0 ${off + 2} 33 -6 L34 -75 Q24 -86 12 -86 Z`, "#2F9A98", 3.6) +
        solid("M-32 -47 H32 V-28 H-32 Z", "#F1C232") +
        path("M-32 -47 H32 M-32 -28 H32", "none", 2.2) +
        solid("M-31 -74 L-19 -74 L-21 -8 L-31 -8 Z", "rgba(0,0,0,0.14)") +
        (rear
          ? path("M-14 -85 Q0 -79 14 -85", "none", 2.4)
          : path("M-16 -85 L-7 -71 L0 -78 L7 -71 L16 -85 Z", "#FFFFFF", 2.8)),
      0,
      0,
      b.lean,
      wide,
      1
    );
  } else if (p.outfit === "principal_suit") {
    // Charcoal pinstripe suit jacket, lapels, white dress shirt, crimson tie
    torso = wrap(
      path(`M-13 -86 Q-26 -86 -36 -74 L-35 2 Q0 ${off + 6} 35 2 L36 -74 Q26 -86 13 -86 Z`, "#2B2D35", 3.6) +
        path("M-24 -76 V0 M-12 -78 V2 M12 -78 V2 M24 -76 V0", "none", 1.3, "#4A4E5C") +
        (rear
          ? path("M0 -84 V2", "none", 1.8, "#1A1C22")
          : path("M-12 -85 L0 -42 L12 -85 Z", "#FFFFFF", 2.6) +
            path("M-4 -78 L4 -78 L6 -48 L0 -36 L-6 -48 Z", "#C82B31", 2.4) +
            path("M-15 -84 L-23 -64 L-7 -44 M15 -84 L23 -64 L7 -44", "none", 2.6) +
            oval(0, -24, 3, 3, "#E5C158", 1.5) +
            oval(0, -10, 3, 3, "#E5C158", 1.5)),
      0,
      0,
      b.lean,
      wide,
      1
    );
  } else if (p.outfit === "maya_dress") {
    // Lavender school dress with cream sash & white Peter Pan collar
    torso = wrap(
      path(`M-12 -86 Q-24 -86 -32 -75 L-30 -20 L-42 36 Q0 44 42 36 L30 -20 L32 -75 Q24 -86 12 -86 Z`, "#8E5EC2", 3.6) +
        solid("M-30 -20 L-16 -20 L-26 37 L-40 35 Z", "#7145A3") +
        path("M-30 -20 H30 L32 -10 H-32 Z", "#F6E7C8", 2.4) +
        (rear ? "" : path("M-17 -84 Q-10 -68 0 -76 Q10 -68 17 -84 Z", "#FFFFFF", 2.8)),
      0,
      0,
      b.lean,
      wide,
      1
    );
  } else if (p.outfit === "leo_polo") {
    // Bright orange collared polo with subtle stripes
    torso = wrap(
      path(`M-12 -86 Q-24 -86 -33 -75 L-33 -4 Q0 ${off + 3} 33 -4 L33 -75 Q24 -86 12 -86 Z`, "#E87E2A", 3.6) +
        path("M-22 -76 V-5 M-10 -78 V-4 M10 -78 V-4 M22 -76 V-5", "none", 1.5, "#C96518") +
        (rear ? "" : path("M-16 -85 L-7 -70 L0 -78 L7 -70 L16 -85 Z", "#FFFFFF", 2.8) + path("M0 -78 V-56", "none", 2.4)),
      0,
      0,
      b.lean,
      wide,
      1
    );
  } else if (p.outfit === "sam_hoodie") {
    // Crimson pullover hoodie with kangaroo pocket & white drawstrings
    torso = wrap(
      path(`M-13 -86 Q-25 -86 -35 -74 L-35 -2 Q0 ${off + 4} 35 -2 L35 -74 Q25 -86 13 -86 Z`, "#C93430", 3.6) +
        solid("M-33 -72 L-21 -72 L-22 -4 L-33 -4 Z", "#A32420") +
        path("M-34 -10 H34", "none", 2.2) +
        (rear
          ? path("M-24 -84 Q0 -58 24 -84", "#A32420", 3.2)
          : path("M-21 -34 H21 L25 -12 H-25 Z", "#B52B27", 2.6) +
            path("M-7 -82 V-56 M7 -82 V-56", "none", 3.0, "#FFFFFF")),
      0,
      0,
      b.lean,
      wide,
      1
    );
  }

  const neck =
    path("M" + b.head + " L" + [b.head[0] * 0.58, -86], "none", 20) +
    path("M" + b.head + " L" + [b.head[0] * 0.58, -86], "none", 13, p.skin);
  const q = b.squash || 0;

  return {
    body: back + lower + waist + neck + torso + front,
    face: wrap(renderVectorHead(b.face, p), ...b.head, 0, 1 + q * 0.5, 1 - q),
    hands,
  };
}
