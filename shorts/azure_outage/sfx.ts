// azure_outage · SOUND EFFECTS (earshot, audio/sfx_earshot.py): every cue is computed from the SAME frame numbers as the animation
// and the camera, so a sound can never drift off its action. Levels (db) are against the voice: hits -8..-12, actions -13..-17,
// steps -17..-20, whooshes -18..-22, beds -24..-30. Frame 0 must land with a sound. Find sounds: `earshot sounds --search WORDS`.
//   npx tsx scripts/export_cues.ts azure_outage && .venv312/bin/python -I audio/sfx_earshot.py --cues shorts/azure_outage/sfx_cues.json --voice public/azure_outage/voice_en.wav --out out/azure_outage/azure_outage_mix.wav
import {
  FRAMES, FPS, CAM_KEYS, SENT, wordOf, WALKS, RACKS, GROUP_X, ROWS, rackUpAt, MY_ROBOT_F, ROBOTS_F0, ROBOTS_F1, robotInAt, SPUTTER_F, FAIL_F0, FAIL_F1, failAt, fails,
  PAUSE_F, HATCH_F, JUNK_F, RESTART_F, GANTRY_F0, GANTRY_F1, groupFixAt, recoverAllAt, RACKS_F0, RACKS_F1,
} from "./layout";
import { STEP_F } from "../../kit/character/motion";

export type Cue = { f: number; sound: string; db?: number; dur?: number; events?: number; seed?: number; rate?: number; pitch?: number; pan?: number; fade_in?: number; fade_out?: number; note?: string };
const s = (f: number) => f / FPS;
/** a whoosh sized to the camera move that starts at f */
const moveDur = (f: number) => { const i = CAM_KEYS.findIndex((k) => k.f >= f); const a = CAM_KEYS[Math.max(0, i - 1)], b = CAM_KEYS[i] ?? a; return Math.max(0.5, s(b.f - a.f)); };
const whoosh = (f: number, db = -20, note = "camera move"): Cue => ({ f, sound: "whoosh/soft", dur: Math.min(2.5, moveDur(f + 2) * 0.9), db, note });

/** the first frame on which f(F) passes 0.5 between a and b */
const when = (fn: (F: number) => number, a: number, b: number) => { for (let F = a; F <= b; F++) if (fn(F) >= 0.5) return F; return b; };
const steps: Cue[] = WALKS.flatMap((w, k) => Array.from({ length: w.steps }, (_, i) => ({ f: Math.round(w.f0 + STEP_F * (i + 0.7)), sound: "step/gravel", seed: k * 20 + i, db: -21, note: "your steps" })));
/** the racks pop up group by group (one pop per group of the 16) */
const rackPops: Cue[] = ROWS.flatMap((_, row) => GROUP_X.map((_, g) => { const r = RACKS.find((x) => x.row === row && x.g === g)!;
  return { f: when((F) => rackUpAt(F, r), RACKS_F0, RACKS_F1 + 20), sound: "pop/soft", db: -19 - row, seed: row * 4 + g, rate: 1 + 0.06 * g - 0.08 * row, note: "a group of racks pops up" }; }));
/** the robots pop on along the rows (a blip per group's first robot) */
const robotBlips: Cue[] = ROWS.flatMap((_, row) => GROUP_X.map((_, g) => { const r = RACKS.find((x) => x.row === row && x.g === g && x.i === 2)!;
  return { f: when((F) => robotInAt(F, r), ROBOTS_F0, ROBOTS_F1 + 10), sound: "blip/soft", db: -21 - row, seed: 50 + row * 4 + g, rate: 1.1 + 0.05 * g, note: "robots switch on" }; }));
/** the failure spreads: a power-down for some of the failing racks (sampled so it reads as a wave, not a wall) */
const downs: Cue[] = RACKS.filter((r) => fails(r) && r.i === 1).map((r, k) => ({ f: when((F) => failAt(F, r), FAIL_F0, FAIL_F1 + 30), sound: "power_down/synth", db: -20 - (k % 3), seed: 80 + k, rate: 0.9 + 0.03 * (k % 5), note: "a robot slumps" }));
/** the gantry resets the groups as it passes */
const resets: Cue[] = GROUP_X.map((_, g) => ({ f: when((F) => groupFixAt(F, g), GANTRY_F0, GANTRY_F1 + 20), sound: "success/done", db: -16, rate: 1 + 0.12 * g, note: "a group of racks comes back" }));

export const SFX: Cue[] = [
  { f: 0, sound: "countdown/beep", db: -12, note: "frame 0 lands with a sound: the wall map's alarm" },
  { f: 0, sound: "wind/trees", dur: s(FRAMES), db: -30, fade_in: 0.3, fade_out: 2, note: "land ambience" },
  { f: 0, sound: "space_hum/ship", dur: s(SENT[2]), db: -30, fade_in: 0.2, fade_out: 1, note: "the office's machine hum" },
  { f: wordOf(0, "suddenly") - 2, sound: "glitch/short", db: -14, note: "the map's dots go dark" },
  { f: wordOf(0, "responding") + 4, sound: "power_down/fall", db: -15 },
  { f: wordOf(1, "power") - 6, sound: "switch/electronic", db: -16, note: "the coworker jiggles the plug" },
  { f: wordOf(1, "connected") - 6, sound: "click/cursor", db: -16, note: "the router cable" },
  { f: wordOf(1, "wrong") - 2, sound: "pop/pluck", db: -18, note: "the shrug" },
  whoosh(wordOf(2, "understand") - 6, -20),
  ...steps,
  { f: wordOf(3, "connect") - 2, sound: "toggle/key_down", db: -15, note: "plug in" },
  { f: wordOf(3, "let"), sound: "cards/shuffle", db: -19, note: "the files flutter in" },
  { f: wordOf(3, "tiny") - 8, sound: "teleport/in", db: -14, note: "the tiny cloud puffs up" },
  { f: wordOf(4, "millions") - 2, sound: "cafe/busy", dur: 2.4, db: -24, fade_in: 0.3, fade_out: 0.6, note: "the crowd" },
  { f: wordOf(4, "customers") - 4, sound: "slapstick/crack", db: -15, note: "the computer smokes" },
  whoosh(wordOf(4, "thousands") - 18, -18, "the pull-back to the hall"),
  ...rackPops,
  { f: RACKS_F1, sound: "space_hum/ship", dur: s(FRAMES - RACKS_F1), db: -28, fade_in: 1, fade_out: 2, note: "the hall's hum" },
  { f: wordOf(5, "individually"), sound: "drill/electric", dur: 1.6, db: -18, fade_out: 0.2, note: "you fix one server by hand" },
  { f: MY_ROBOT_F + 3, sound: "metal/drop", db: -15, note: "your robot lands on the rack" },
  { f: MY_ROBOT_F + 8, sound: "startup/rise", db: -17 },
  ...robotBlips,
  { f: SPUTTER_F, sound: "glitch/short", db: -12, note: "your robot sputters" },
  { f: SPUTTER_F + 10, sound: "shine/match", db: -16, note: "sparks" },
  { f: SPUTTER_F + 22, sound: "power_down/chip", db: -13 },
  ...downs,
  whoosh(wordOf(8, "unavailable") - 12, -19),
  whoosh(wordOf(9, "websites") - 26, -18, "the flight to the town"),
  { f: wordOf(9, "websites") - 2, sound: "error/knock", db: -15, note: "the billboard stalls" },
  { f: wordOf(9, "databases") - 4, sound: "chain/rattle", db: -15, note: "the shutter comes down" },
  { f: wordOf(9, "databases") + 10, sound: "slam/title", db: -17 },
  { f: wordOf(9, "airline") - 4, sound: "glitch/short", db: -15, note: "the check-in screens go red" },
  { f: wordOf(9, "check-in"), sound: "timer/done", db: -17 },
  whoosh(wordOf(9, "disruptions") + 4, -17, "the long flight back to the lever"),
  { f: PAUSE_F - 2, sound: "switch/industrial", db: -11, note: "the lever" },
  { f: PAUSE_F, sound: "stop/tape", db: -16, note: "the belt grinds to a stop" },
  { f: HATCH_F, sound: "lock/latch", db: -15, note: "the hatch opens" },
  { f: JUNK_F, sound: "chain/rattle", db: -18, rate: 1.4, note: "the junk shaken out" },
  { f: RESTART_F - 2, sound: "toggle/key_down", db: -14, note: "restart button" },
  { f: RESTART_F + 4, sound: "startup/rise", db: -14, note: "your robot wakes, the rack stays lit" },
  { f: wordOf(11, "server") - 4, sound: "blip/soft", db: -17, note: "the rack's lights stay on" },
  { f: wordOf(12, "every") - 4, sound: "whoosh/soft", dur: 1.2, db: -21, note: "the camera turns to the endless rows" },
  { f: wordOf(12, "manually"), sound: "tick/metal", db: -18 },
  { f: wordOf(12, "forever") - 6, sound: "lose/descend", db: -20 },
  { f: GANTRY_F0, sound: "washing_machine/spin", dur: s(GANTRY_F1 - GANTRY_F0), db: -24, fade_in: 0.3, fade_out: 0.4, note: "the gantry runs" },
  ...resets,
  { f: when(recoverAllAt, GANTRY_F1 - 10, GANTRY_F1 + 30), sound: "success/rise", db: -14, note: "all back" },
  whoosh(wordOf(14, "imaginary") - 14, -19),
  { f: wordOf(15, "december") - 6, sound: "clock/ticktock", dur: s(wordOf(15, "lasting") - wordOf(15, "december") + 6), db: -18, fade_out: 0.2 },
  { f: wordOf(15, "lasting"), sound: "whoosh/fast", db: -17, note: "the hands spin eleven hours" },
  { f: wordOf(15, "hours") + 6, sound: "clock/tick", db: -14 },
  { f: wordOf(16, "unreachable") - 2, sound: "glitch/short", db: -14, note: "the cable breaks" },
  whoosh(wordOf(16, "unreachable") + 20, -18, "back to the workbench"),
  { f: wordOf(17, "cloud") - 4, sound: "ratchet/wrench", dur: 1.4, db: -15, note: "you tighten the cloud's bolt" },
  { f: wordOf(17, "fix") - 2, sound: "crowd/cheer", dur: 1.6, db: -22, fade_out: 0.4, note: "the customers cheer" },
];
