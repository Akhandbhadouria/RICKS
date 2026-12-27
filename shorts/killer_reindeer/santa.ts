// Santa in the lead's ink style: same rig units (100 = 1), his own build, skin, hair and clothes.
import { expression, ink, oval, path, wrap, type Body, type FaceControl, type P } from "../../kit/character/toon/vector/art";
const solid = (d: string, f: string) => path(d, f, 0, "none");
const RED = "#C3202B", DEEP = "#8E131E", FUR = "#F6F1E6", FURS = "#D9D2C4", SKIN = "#C98A62", SKINS = "#A96C48", HAIR = "#F3F1EC", HAIRS = "#CFCBC4", BOOT = "#1D1A1C", GOLD = "#E2AE3C";
const angle = (a: P, b: P) => (Math.atan2(a[0] - b[0], b[1] - a[1]) * 180) / Math.PI;
/** a lumpy fur band from x0 to x1 */
const band = (x0: number, x1: number, y: number, h: number, n: number, sag = 3) => {
  const w = (x1 - x0) / n; let d = `M${x0} ${y}`;
  for (let i = 0; i < n; i++) d += ` q${w / 2} ${-4 + (sag * (i - n / 2 + 0.5) * -1) / n} ${w} 0`;
  d += ` q6 ${h / 2} 0 ${h}`; for (let i = 0; i < n; i++) d += ` q${-w / 2} 5 ${-w} 0`;
  return path(d + ` q-6 ${-h / 2} 0 ${-h}Z`, FUR, 3.4) + path(`M${x0 + 4} ${y + h - 3} Q${(x0 + x1) / 2} ${y + h + 1} ${x1 - 4} ${y + h - 3}`, "none", 1.6, FURS);
};
export function santaHead(f: FaceControl) {
  const [eye, left, right, ls, rs, width, bend, gap, , arc, roll] = expression[f.mood];
  const r = ((f.turn ?? 0) * Math.PI) / 180, side = Math.sin(r), rear = Math.cos(r) < -0.24, prof = Math.abs(side) > 0.89, dx = prof ? 27 * side : 21 * side, talk = f.talk ?? 0;
  let s = path("M-50 -6 Q-66 14 -55 40 L-40 34 L-40 -8Z M50 -6 Q66 14 55 40 L40 34 L40 -8Z", HAIR, 3.6);
  s += oval(0, 0, 50, 48, SKIN) + solid("M-47 -8 Q-42 41 22 42 C-14 59 -57 29 -47 -8", SKINS) + oval(0, 0, 50, 48, "none", 3.9);
  if (rear) s += path("M-51 -30 Q-64 30 -46 54 L-34 48 L-22 60 L-8 51 L6 61 L18 51 L32 59 L46 48 Q64 26 51 -30Z", HAIR, 3.8) + path("M-30 6 Q-34 30 -28 44 M0 8 V46 M30 6 Q34 30 27 44", "none", 1.8, HAIRS);
  else {
    // beard first, face features on top
    const b = dx * 0.55, open = gap * 0.6 + talk * 9;
    s += path(`M-49 -4 Q-62 34 -44 56 L-38 52 Q-34 74 -20 82 L-15 75 Q-6 94 ${b * 0.6} 98 Q8 92 14 76 L20 82 Q36 72 38 52 L45 56 Q62 32 49 -4 Q42 16 ${28 + b} 14 Q${b} 4 ${-28 + b} 14 Q-42 16 -49 -4Z`, HAIR, 3.8);
    s += path(`M-32 34 Q-32 52 -24 64 M-12 46 Q-12 64 -5 78 M13 46 Q13 60 8 74 M32 34 Q32 50 26 62`, "none", 2, HAIRS);
    if (f.mood === "Shocked") s += oval(b, 41, 8.5, 6 + open * 0.55, ink, 2.4) + oval(b, 44 + open * 0.35, 4.6, 2.6, "#E97C7D"); else if (open > 1.4 || f.mood === "Laughing") s += path(`M${b - 11} 27 Q${b} ${29 + bend * 0.2} ${b + 11} 27 Q${b + 8} ${31 + open * 1.1} ${b} ${32 + open * 1.2} Q${b - 8} ${31 + open * 1.1} ${b - 11} 27Z`, ink, 2.4) + oval(b, 28 + open * 0.95, 5, Math.max(1, open * 0.22), "#E97C7D");
    const spread = prof ? 0 : 17 * (1 - 0.26 * Math.abs(side));
    for (const j of prof ? [side > 0 ? -1 : 1] : [-1, 1]) {
      const i = j < 0 ? 0 : 1, x = dx + j * spread, y = 3, e = Math.max(0.02, eye * (1 - (f.blink ?? 0))), slope = i ? rs : ls, by = Math.max(-12, i ? right : left) + 1;
      s += oval(x + j * (prof ? 8 : 9), y + 12, 7.4, 4.4, "#D9705C");
      s += Math.abs(arc) > 0.5 || e < 1.4 ? path(`M${x - 6} ${y}q6 ${-9 * arc} 12 0`, "none", 3.8) : oval(x, y, 4.9, e, ink);
      const bx = x + j * 10; s += path(`M${bx} ${by - slope} q${-j * 10} ${slope * 0.5 - 5} ${-j * 20} ${slope}`, "none", 11) + path(`M${bx} ${by - slope} q${-j * 10} ${slope * 0.5 - 5} ${-j * 20} ${slope}`, "none", 6, HAIR);
    }
    const m = prof ? 0.7 : 1; void width;
    s += path(`M${b} 18 Q${b - 14 * m} 11 ${b - 26 * m} 21 Q${b - 34 * m} 28 ${b - 41 * m} 21 Q${b - 36 * m} 39 ${b - 19 * m} 34 Q${b - 6 * m} 31 ${b} 23 Q${b + 6 * m} 31 ${b + 19 * m} 34 Q${b + 36 * m} 39 ${b + 41 * m} 21 Q${b + 34 * m} 28 ${b + 26 * m} 21 Q${b + 14 * m} 11 ${b} 18Z`, HAIR, 3.2);
    s += oval(b + dx * 0.35, 12, 8.4, 7, "#D9775C", 3) + oval(b + dx * 0.35 - 2.5, 9.6, 2.2, 1.6, "#F2B49C");
  }
  const k = side < -0.2 ? -1 : 1;
  s += wrap(path("M-46 -24 Q-44 -74 -4 -88 Q34 -96 58 -66 Q74 -50 72 -22 L62 -20 Q58 -44 40 -52 Q48 -38 47 -24 Z", RED, 3.9) + solid("M-42 -28 Q-40 -56 -20 -68 Q-28 -46 -22 -28Z", DEEP) + path("M40 -52 Q28 -62 14 -62 M57 -56 Q50 -64 40 -66", "none", 2.2, DEEP) +
    oval(67, -14, 11.5, 11.5, FUR, 3.6) + path("M61 -9 Q67 -5 73 -10", "none", 1.8, FURS), 0, 0, 0, k, 1) + band(-55, 55, -39, 17, 6);
  return wrap(s, 0, 0, roll * 0.6 + (f.roll ?? 0));
}
export function santaLayers(b: Body) {
  const yaw = (b.yaw * Math.PI) / 180, side = Math.sin(yaw), rear = Math.cos(yaw) < -0.24, wide = 1 - 0.16 * Math.abs(side), near = side > 0 ? 0 : 1;
  let lower = "", back = "", front = "", hands = "";
  for (const i of [1 - near, near]) {
    const j = i ? 1 : -1, p = b.feet[i], hip: P = [j * 20 * wide, 10], kx = (hip[0] + p[0]) / 2 + j * 3, face = Math.abs(side) > 0.45 ? Math.sign(side) : j;
    lower += path(`M${hip} Q${kx} 60 ${p[0]} ${p[1] - 30}`, "none", 34) + path(`M${hip} Q${kx} 60 ${p[0]} ${p[1] - 30}`, "none", 27, RED);
    lower += wrap(path("M-17 -46 L15 -46 L15 -18 Q33 -16 33 -1 Q34 6 25 6 L-13 6 Q-19 6 -18 -2Z", BOOT) + path("M-12 -38 L-12 -14", "none", 3, "#4A4448") + path("M-17 0 H32", "none", 2, "#57504F"), p[0], p[1] - 2, 0, face, 1) + wrap(band(-20, 20, -8, 13, 3), p[0], p[1] - 46);
    const sh: P = [j * 41 * wide + b.lean, -64], e = b.elbows[i], w = b.hands[i], d = `M${sh} Q${e} ${w}`;
    const arm = path(d, "none", 31) + path(d, "none", 24, RED), a = angle(e, w);
    const hand = wrap(oval(0, 12, 12.5, 13, "#2E5B45", 3.6) + oval(-j * 12, 9, 5.5, 7.5, "#2E5B45", 3.2) + solid("M-8 4 H8 V18 H-8Z", "#2E5B45") + band(-15, 15, -7, 12, 3), ...w, a);
    if (Math.abs(side) > 0.48 && i !== near) back += arm + hand; else { front += arm; hands += hand; }
  }
  const coat = path("M-22 -84 Q-46 -80 -48 -56 Q-66 -22 -62 14 L-64 34 Q0 46 64 34 L62 14 Q66 -22 48 -56 Q46 -80 22 -84Z", RED, 3.9) + solid("M-45 -54 Q-61 -20 -58 14 L-60 32 L-36 36 Q-48 -8 -32 -54Z", DEEP) +
    (rear ? path("M0 -80 V30", "none", 2.2, DEEP) : path("M-8 -78 L8 -78 L9 36 L-9 36Z", FUR, 2.8)) + path("M-62 -6 Q0 8 62 -6 L63 11 Q0 25 -63 11Z", BOOT, 3) + (rear ? "" : path("M-14 -3 H14 V20 H-14Z", GOLD, 3) + path("M-6 4 H6 V13 H-6Z", BOOT, 2)) ;
  return { body: back + lower + wrap(coat, 0, 0, b.lean * 0.6, wide, 1) + wrap(band(-68, 68, 28, 17, 7), 0, 0, 0, wide, 1) + front, face: wrap(santaHead(b.face), ...b.head), hands };
}
