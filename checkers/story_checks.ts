// CHECKERS · STORY CHECKS (no render needed; works on estimated timing before a voice exists).
// Measures a short's script and camera against the retention structure measured on the reference channel
// (references/storytelling.md, teardowns/ricksclips-style). Run from the short's checks.ts:
//   const r = storyChecks({ beats: STORY, secrets: SECRETS, words: WORDS, sent: SENT, frames: FRAMES, camAt, keys: CAM_KEYS, width, height });
// Every line prints PASS or FAIL with the number. It never fixes anything.
import { TURNS, type Beat, type Secret, type Withheld } from "../kit/film/story";

/** the first seconds of a short, declared in layout.ts (references/storytelling.md §0): where the danger is in the world, and the frame of the word where things first go wrong */
export type Opening = { threat: { name: string; at: (F: number) => number[]; radius: number }; trouble: number };
type Cam = { pos: number[]; target: number[]; fov: number };
export type StoryCheckSpec = {
  beats: Beat[]; secrets?: Secret[]; withheld?: Withheld[]; words: { t: string; s: number; f0: number; f1: number }[]; sent: number[]; frames: number; fps?: number;
  camAt?: (F: number) => Cam; keys?: { f: number }[]; width?: number; height?: number;
  /** null = not declared yet (FAIL); left out = a short made before 2026-12-27, not measured */ opening?: Opening | null;
  limits?: Partial<typeof REF>;
};

/** measured on the reference Shorts (teardowns/ricksclips-style/teardown.md §2, beat table with timestamps); range of the six */
export const REF = {
  hookEndS: 5.8,        // the hook sentence is over by 3.6-4.0 s (5 of 6); 5.7 s when it carries the stakes too (the cart)
  stakesByPct: 30,      // who + what is at risk is on the table by 6-30 % (4 of 6 at 6-14 %)
  firstTurnS: 9.5,      // the first turn after the hook (a failed fix, a mocker, "But why?") lands at 7.2-9.5 s
  threatByS: 1, threatMinPx: 160, // the danger is in the frame, big enough to read on a phone, within the first second
  troubleByS: 7,        // the first thing goes wrong: ~6.5 s in the channel's best Short (spider_bed)
  maxGapS: 11,          // longest stretch with no turn outside the mechanism: 6.3-10.8 s (median 7.9)
  headfakeMinPct: 30,   // the head fake ("nothing happens", the empty search, the misread stars): 32-71 %
  headfakeMaxPct: 75,
  answerMinPct: 55,     // the answer ("You see," / "Well," opening the mechanism) starts at 58-75 % (median 71)
  payoffMinPct: 84,     // the last beat (the payoff image) starts at 85-95 %
  wordsMin: 150, wordsMax: 245, // reference 204-245; the channel's best Short has 162
  wpsMin: 3.4, wpsMax: 4.0,     // 206-239 words a minute while talking
  syncF: 8,             // a camera key within ±8 f of every beat's word (one key per named thing, on its word)
  secretMinPx: 40,      // a secret shorter than this on screen cannot be read
};

const dirOf = (c: Cam) => { const d = c.target.map((v, i) => v - c.pos[i]), l = Math.hypot(...d); return d.map((v) => v / l); };
/** screen position (-1..1) and projected height in px of a sphere, or null when behind the camera */
const project = (c: Cam, p: number[], r: number, w: number, h: number) => {
  const z = dirOf(c); let x = [z[2], 0, -z[0]]; const lx = Math.hypot(...x) || 1; x = x.map((v) => v / lx);
  const y = [x[1] * z[2] - x[2] * z[1], x[2] * z[0] - x[0] * z[2], x[0] * z[1] - x[1] * z[0]], t = Math.tan((c.fov * Math.PI) / 360);
  const d = p.map((v, i) => v - c.pos[i]), dz = d[0] * z[0] + d[1] * z[1] + d[2] * z[2]; if (dz <= 0.05) return null;
  return { sx: (d[0] * x[0] + d[1] * x[1] + d[2] * x[2]) / dz / (t * (w / h)), sy: (d[0] * y[0] + d[1] * y[1] + d[2] * y[2]) / dz / t, px: ((2 * r) / (2 * dz * t)) * h };
};

export function storyChecks(s: StoryCheckSpec) {
  const L = { ...REF, ...s.limits }, fps = s.fps ?? 30, T = s.frames / fps, lines: string[] = [];
  let pass = true; const line = (t: string, ok: boolean, warnOnly = false) => { lines.push(`${t} → ${ok ? "PASS" : warnOnly ? "WARN" : "FAIL"}`); if (!ok && !warnOnly) pass = false; };
  const pct = (f: number) => (100 * f) / s.frames, sec = (f: number) => f / fps, first = (k: string) => s.beats.find((b) => b.kind === k);
  const nWords = s.words.length, talk = sec(s.words[s.words.length - 1].f1 - s.words[0].f0);
  line(`WORDS: ${nWords} (${L.wordsMin}-${L.wordsMax})`, nWords >= L.wordsMin && nWords <= L.wordsMax);
  line(`PACE: ${(nWords / talk).toFixed(2)} words/s while talking (${L.wpsMin}-${L.wpsMax})`, nWords / talk >= L.wpsMin && nWords / talk <= L.wpsMax);
  // hook
  const hook = s.beats[0], hookEnd = sec(Math.max(...s.words.filter((w) => w.s === 0).map((w) => w.f1)));
  line(`HOOK: first beat is "${hook?.kind}" on f${hook?.f}; hook sentence ends at ${hookEnd.toFixed(1)} s (≤ ${L.hookEndS})`, hook?.kind === "hook" && hook.f <= 45 && hookEnd <= L.hookEndS);
  // the opening: danger seen in the first second, trouble by ~6 s
  if (s.opening === null) line("OPENING: not declared (layout.ts OPENING: the threat's place and the word of the first trouble)", false);
  if (s.opening) { const o = s.opening, w = s.width ?? 1080, h = s.height ?? 1920; let seen = -1, big = 0;
    if (s.camAt) for (let F = 0; F <= L.threatByS * fps; F++) { const p = project(s.camAt(F), o.threat.at(F), o.threat.radius, w, h); if (p && Math.abs(p.sx) < 1 && Math.abs(p.sy) < 1) { big = Math.max(big, p.px); if (p.px >= L.threatMinPx) { seen = F; break; } } }
    line(`THREAT: ${o.threat.name} ${seen < 0 ? `not readable (largest ${big.toFixed(0)} px)` : `in frame at ${sec(seen).toFixed(1)} s`} (≥ ${L.threatMinPx} px within ${L.threatByS} s)`, seen >= 0);
    line(`FIRST TROUBLE: ${sec(o.trouble).toFixed(1)} s (≤ ${L.troubleByS} s)`, o.trouble >= 0 && sec(o.trouble) <= L.troubleByS); }
  // stakes
  const st = first("stakes");
  line(`STAKES: ${st ? `"${st.word}" at ${pct(st.f).toFixed(0)} %` : "none declared"} (by ${L.stakesByPct} %)`, !!st && pct(st.f) <= L.stakesByPct);
  // first turn after the hook
  const t1 = s.beats.find((b) => b !== hook && TURNS.includes(b.kind));
  line(`FIRST TURN: ${t1 ? `${t1.kind} "${t1.word}" at ${sec(t1.f).toFixed(1)} s` : "none"} (≤ ${L.firstTurnS} s)`, !!t1 && sec(t1.f) <= L.firstTurnS);
  // gaps between turns (re-hooks keep it moving); the mechanism block may run longer — it is one continuous reveal
  const turns = s.beats.filter((b) => TURNS.includes(b.kind)).map((b) => b.f).concat([s.frames]);
  let worst = 0, at = 0; for (let i = 1; i < turns.length; i++) { const g = sec(turns[i] - turns[i - 1]); const inMech = s.beats.some((b) => b.kind === "mechanism" && b.f >= turns[i - 1] && b.f < turns[i]); if (!inMech && g > worst) { worst = g; at = turns[i - 1]; } }
  line(`RE-HOOKS: longest stretch without a turn ${worst.toFixed(1)} s from ${sec(at).toFixed(1)} s (≤ ${L.maxGapS}); ${s.beats.filter((b) => b.kind === "rehook").length} re-hooks`, worst <= L.maxGapS && s.beats.some((b) => b.kind === "rehook"));
  // head fake
  const hf = s.beats.filter((b) => b.kind === "headfake"), ans = s.beats.find((b) => b.kind === "reveal" || b.kind === "mechanism");
  line(`HEAD FAKE: ${hf.length ? hf.map((b) => `"${b.word}" ${pct(b.f).toFixed(0)} %`).join(", ") : "none"} (${L.headfakeMinPct}-${L.headfakeMaxPct} %, before the answer)`,
    hf.some((b) => pct(b.f) >= L.headfakeMinPct && pct(b.f) <= L.headfakeMaxPct && (!ans || b.f < ans.f)));
  // the big question: raised early (hook/stakes) and answered late
  const q = first("question");
  line(`BIG QUESTION: answer ${ans ? `"${ans.word}" at ${pct(ans.f).toFixed(0)} %` : "missing"} (≥ ${L.answerMinPct} %); question aloud ${q ? `"${q.word}" ${pct(q.f).toFixed(0)} %` : "not said"}`,
    !!ans && pct(ans.f) >= L.answerMinPct && (!q || q.f <= ans.f));
  // payoff
  const last = s.beats[s.beats.length - 1];
  line(`PAYOFF: last beat ${last.kind} "${last.word}" at ${pct(last.f).toFixed(0)} % (≥ ${L.payoffMinPct} %)`, last.kind === "payoff" && pct(last.f) >= L.payoffMinPct);
  // loop: the last sentence names something from the hook
  const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, ""), STOP = new Set("the a an and of to in on it he she they his her their that this was is with for at by as be from but so you".split(" "));
  const hookW = new Set(s.words.filter((w) => w.s === 0).map((w) => norm(w.t)).filter((w) => w.length > 2 && !STOP.has(w)));
  const lastS = Math.max(...s.words.map((w) => w.s)), echo = [...new Set(s.words.filter((w) => w.s === lastS).map((w) => norm(w.t)).filter((w) => hookW.has(w)))];
  line(`LOOP: last sentence repeats from the hook: ${echo.join(", ") || "nothing"}`, echo.length > 0, true);
  // visual sync: a camera key on each beat's word
  if (s.keys) { const off = s.beats.filter((b) => !s.keys!.some((k) => Math.abs(k.f - b.f) <= L.syncF));
    line(`SYNC: ${s.beats.length - off.length}/${s.beats.length} beats have a camera key within ±${L.syncF} f of their word${off.length ? "; missing: " + off.map((b) => `${b.kind} "${b.word}" f${b.f}`).join(", ") : ""}`, off.length === 0); }
  // no premature reveal
  if (s.camAt && s.secrets?.length) { const w = s.width ?? 1080, h = s.height ?? 1920;
    for (const sc of s.secrets) { const early: number[] = []; let seenAt = -1;
      for (let F = 0; F < s.frames; F += 2) { const p = project(s.camAt(F), sc.at, sc.radius, w, h); const vis = !!p && Math.abs(p.sx) < 1 && Math.abs(p.sy) < 1 && p.px >= (sc.minPx ?? L.secretMinPx);
        if (F < sc.from - 3 && F >= (sc.visibleFrom ?? 0) && vis && /* a reveal 1-3 f ahead of its word is on the word */ !(sc.disguised ?? []).some(([a, b]) => F >= a && F <= b)) early.push(F); if (F >= sc.from && vis && seenAt < 0) seenAt = F; }
      line(`SECRET ${sc.name}: readable early on ${early.length} frames${early.length ? ` (first f${early[0]}, ${pct(early[0]).toFixed(0)} %)` : ""}; shown at f${seenAt} (reveal word f${sc.from})`, early.length === 0 && seenAt >= 0 && seenAt - sc.from <= 12); } }
  for (const w of s.withheld ?? []) { let early = -1; for (let F = 0; F < w.from; F++) if (w.shown(F)) { early = F; break; }
    line(`WITHHELD ${w.name}: ${early < 0 ? "not shown" : `shown at f${early} (${sec(early).toFixed(1)} s)`} before its answer at f${w.from} (${sec(w.from).toFixed(1)} s)`, early < 0); }
  lines.push(pass ? "ALL STORY CHECKS PASS" : "SOME STORY CHECKS FAIL: fix the script or the keys, then run again");
  void T; return { lines, pass };
}
