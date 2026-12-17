// CHECKERS · THE BENCHMARK'S FILM CHECKS (no render needed). One call measures what made the benchmark short work:
//   CUTS      0 jumps (camera_check.ts), except declared fast flights (sweeps)
//   SPEED     camera ≤ maxMove m/f and aim ≤ maxTurn °/f between every pair of keys, outside sweeps
//   FRAMING   no stretch longer than maxEmpty frames where actors are on stage but none is inside the 9:16 frame (except sweeps/allowed)
//   OPENINGS  every opening the camera flies through (a hall's open front, a door): clearance from posts and from the top
//   const r = filmChecks({ frames, height, width, camAt, keys: CAM_KEYS, sweeps, castAt, dScale, openings }); console.log(r.lines.join("\n"))
import { checkCamera } from "./camera_check";

type V3 = number[];
type Cam = { pos: V3; target: V3; fov: number; roll?: number };
export type Opening = { name: string; /** world point on the opening's plane */ origin: V3; /** the plane: "x" or "z" = constant */ axis: "x" | "z"; at: number;
  /** extent along the plane (local, from origin) */ span: [number, number]; /** height of the underside of the lintel/ceiling (local) */ top: number;
  /** posts/pillars inside the span (local coordinate along the plane) and their half width */ posts?: number[]; postHalf?: number };
export type FilmCheckSpec = {
  frames: number; width: number; height: number; camAt: (F: number) => Cam; keys: { f: number }[]; sweeps?: { f0: number; f1: number }[];
  castAt?: (F: number) => { actors: { id: string; pose: { hips: V3 } }[] }; dScale?: number; openings?: Opening[];
  /** hard cuts declared on purpose (frames where the jump from F-1 to F is allowed) */ cuts?: number[];
  limits?: { maxMove?: number; perMetre?: number; maxTurn?: number; maxEmpty?: number; clearTop?: number; clearPost?: number };
  /** frame ranges where an empty frame is intended (a tilt up to the ceiling, an establishing view) */ allowEmpty?: [number, number][];
};

const dirOf = (c: Cam) => { const d = c.target.map((v, i) => v - c.pos[i]), l = Math.hypot(...d); return d.map((v) => v / l); };

export function filmChecks(s: FilmCheckSpec) {
  // calibrated on the benchmark short (shorts/alcatraz, accepted by the user): its whip pans reach 6.7 °/f, its high flights
  // 2.4 m/f at 40-60 m up (slow on screen), its ground moves ≤ 1.8 m/f. The allowed speed grows with the camera height.
  const L = { maxMove: 2.0, perMetre: 0.03, maxTurn: 7, maxEmpty: 45, clearTop: 0.6, clearPost: 0.9, ...s.limits }, lines: string[] = [], sweeps = s.sweeps ?? [];
  let pass = true; const line = (t: string, ok: boolean) => { lines.push(`${t} → ${ok ? "PASS" : "FAIL"}`); if (!ok) pass = false; };
  const inSweep = (F: number) => sweeps.some((w) => F > w.f0 && F <= w.f1);
  // cuts, stills, roll, field
  const cuts = s.cuts ?? [];   // hard cuts a short declares on purpose (croc_swamp's attack, like its reference); the benchmark declares none
  const cc = checkCamera({ frames: s.frames, height: s.height, shot: s.camAt as never, cuts, sweeps, limits: { maxCuts: cuts.length } });
  lines.push(...cc.lines); if (!cc.pass) pass = false;
  // speed per key segment
  let prev = s.camAt(0); const bad: string[] = [];
  for (let k = 0; k < s.keys.length - 1; k++) { const a = s.keys[k].f, b = s.keys[k + 1].f; let mx = 0, mt = 0, worst = 0;
    for (let f = a + 1; f <= b; f++) { const c = s.camAt(f); if (!inSweep(f)) { const v = Math.hypot(c.pos[0] - prev.pos[0], c.pos[1] - prev.pos[1], c.pos[2] - prev.pos[2]); mx = Math.max(mx, v); worst = Math.max(worst, v / (L.maxMove + L.perMetre * Math.max(0, c.pos[1] - 2)));
      const d0 = dirOf(prev), d1 = dirOf(c); mt = Math.max(mt, (Math.acos(Math.min(1, d0[0] * d1[0] + d0[1] * d1[1] + d0[2] * d1[2])) * 180) / Math.PI); } prev = c; }
    if (worst > 1 || mt > L.maxTurn) bad.push(`f${a}-f${b}: ${mx.toFixed(2)} m/f ${mt.toFixed(1)} °/f`); }
  line(`SPEED: ${bad.length} key segments over ${L.maxMove} m/f (+${L.perMetre} per metre of height) or ${L.maxTurn} °/f outside sweeps${bad.length ? ": " + bad.join("; ") : ""}`, bad.length === 0);
  // framing
  if (s.castAt && s.dScale) {
    const aspect = s.width / s.height, runs: [number, number][] = []; let r0 = -1, last = -1;
    const seen = (F: number) => { const { actors } = s.castAt!(F); if (!actors.length) return true; const c = s.camAt(F), z = dirOf(c);
      let x = [z[2], 0, -z[0]]; const lx = Math.hypot(...x) || 1; x = x.map((v) => v / lx); const y = [x[1] * z[2] - x[2] * z[1], x[2] * z[0] - x[0] * z[2], x[0] * z[1] - x[1] * z[0]], t = Math.tan((c.fov * Math.PI) / 360);
      return actors.some((a) => { const h = a.pose.hips.map((v) => v * s.dScale!), p = [h[0], h[1] + 0.75, h[2]], d = p.map((v, i) => v - c.pos[i]), dz = d[0] * z[0] + d[1] * z[1] + d[2] * z[2];
        if (dz <= 0.05) return false; const sx = (d[0] * x[0] + d[1] * x[1] + d[2] * x[2]) / dz / (t * aspect), sy = (d[0] * y[0] + d[1] * y[1] + d[2] * y[2]) / dz / t; return Math.abs(sx) < 0.92 && Math.abs(sy) < 0.95; }); };
    const allowed = (F: number) => inSweep(F) || (s.allowEmpty ?? []).some(([a, b]) => F >= a && F <= b);
    for (let F = 0; F < s.frames; F += 3) { if (!seen(F) && !allowed(F)) { if (r0 < 0) r0 = F; last = F; } else if (r0 >= 0) { runs.push([r0, last]); r0 = -1; } }
    if (r0 >= 0) runs.push([r0, last]);
    const long = runs.filter(([a, b]) => b - a >= L.maxEmpty);
    line(`FRAMING: ${long.length} stretches ≥ ${L.maxEmpty} f with actors on stage but none in frame${long.length ? ": " + long.map(([a, b]) => `f${a}-f${b}`).join(" ") : ""}` +
      (runs.length > long.length ? ` (short gaps, usually flights: ${runs.filter((r) => !long.includes(r)).map(([a, b]) => `f${a}-f${b}`).join(" ")})` : ""), long.length === 0);
  }
  // openings
  for (const o of s.openings ?? []) { const ai = o.axis === "x" ? 0 : 2, bi = o.axis === "x" ? 2 : 0, hits: string[] = []; let fails = 0, a = s.camAt(0).pos;
    for (let F = 1; F < s.frames; F++) { const b = s.camAt(F).pos, u0 = a[ai] - o.origin[ai] - o.at, u1 = b[ai] - o.origin[ai] - o.at;
      if (u0 * u1 <= 0 && u0 !== u1) { const along = b[bi] - o.origin[bi], y = b[1] - o.origin[1];
        if (along >= o.span[0] - 1 && along <= o.span[1] + 1) { const top = o.top - y, post = Math.min(Infinity, ...(o.posts ?? []).map((p) => Math.abs(along - p) - (o.postHalf ?? 0.35)));
          const ok = top >= L.clearTop && post >= L.clearPost; if (!ok) fails++; hits.push(`f${F} ${top.toFixed(2)} m under the top${isFinite(post) ? `, ${post.toFixed(2)} m from a post` : ""}${ok ? "" : " ✗"}`); } }
      a = b; }
    line(`OPENING ${o.name}: ${hits.length} crossings${hits.length ? " (" + hits.join("; ") + ")" : ""}`, fails === 0); }
  lines.push(pass ? "ALL FILM CHECKS PASS" : "SOME FILM CHECKS FAIL: fix the keys or the sets, then run again");
  return { lines, pass };
}
