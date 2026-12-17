// azure_outage · THE ACTING: who is where and their pose, as a PURE function of the frame (kit/film/acting.ts).
// YOU move along layout.ts WALKS (heroAt is the same function the camera's keys read). Hands that touch the set (the socket,
// the robot, the lever, the cloud's bolt) are computed from the same numbers the set uses.
import { actingKit, type Actor, type Prop } from "../../kit/film/acting";
import { faceChange, ramp } from "../../kit/character/motion";
import { toonDrop } from "../../kit/character/toon/build_toon";
import type { V3 } from "../../kit/character/skeleton";
import { YOU, COWORKER, CUSTOMERS, AGENT, PASSENGERS, T_SURPRISED, T_HAPPY, T_SERIOUS, T_ANGRY, T_LAUGHING, T_CONFUSED, T_EXCITED, T_LOOK_UP, T_SAD } from "./cast";
import {
  PLACES, D_SCALE, SENT, LAND, OFFICE, SOCKET, ROUTER, BENCH, TINY_CLOUD, MY_RACK, DESK, wordOf, camAt, WALKS, walkEnd, heroAt,
  robotAt, MY_ROBOT_F, SPUTTER_F, PAUSE_F, HATCH_F, JUNK_F, RESTART_F, leverHandle, checkinDownAt, smokeAt, GANTRY_F0,
} from "./layout";
export type { Actor, Prop };
const { D, camTurn, towards, stance, walker, actor } = actingKit({ places: PLACES, dScale: D_SCALE, camAt });
const W = (p: V3): V3 => [D(p[0]), D(p[1]), D(p[2])];
const on = (F: number, a: number, b: number) => F >= a && F < b;
/** a hand position (world D, drawn toonDrop() lower) as a prop anchor in world metres */
const handM = (h: V3): V3 => [h[0] * D_SCALE, (h[1] - toonDrop() + 0.1) * D_SCALE, h[2] * D_SCALE];
/** a world-metre point as a hand target (world D) */
const handAt = (m: V3): V3 => [D(m[0]), D(m[1]), D(m[2])];   // exact: these poses set handsWorld
const PI = Math.PI;

function you(F: number, A: Actor[], props: Prop[]) {
  const p = heroAt(F), floor = p[1], pD = W(p);
  // walking?
  for (const w of WALKS) if (F >= w.f0 && F < walkEnd(w)) {
    const face = F > wordOf(8, "some") && F < PAUSE_F ? T_SERIOUS : F > wordOf(14, "and") ? T_HAPPY : YOU.face;
    A.push(actor("you", walker(F, W(w.a), W(w.b), w.f0, w.steps, face), YOU.style, D(w.a[1])));
    return;
  }
  let face = YOU.face, turn = camTurn(F, pD) * 0.7, handR: V3 | undefined, handL: V3 | undefined, hR: V3 | undefined, hL: V3 | undefined;
  let gripR: "fist" | "point" | "open" | undefined, crouch = 0, head: { tilt: number; dy: number } | undefined;
  if (F < SENT[2]) {
    // the office: worried at the map, then watching the coworker
    face = faceChange(faceChange(faceChange(T_SERIOUS, T_SURPRISED, ramp(F, wordOf(0, "suddenly") - 4, wordOf(0, "suddenly") + 4)), T_CONFUSED, ramp(F, SENT[1], SENT[1] + 10)), T_SERIOUS, ramp(F, wordOf(1, "so"), wordOf(1, "so") + 8));
    const shrug = ramp(F, wordOf(1, "wrong") - 6, wordOf(1, "wrong")); handR = [0.45, 0.35 + 0.35 * shrug, 0.25 * shrug + 0.1]; handL = [-0.45, 0.35 + 0.35 * shrug, 0.25 * shrug + 0.1];
    if (F > SENT[1] - 10 && F < wordOf(1, "so")) turn = towards([pD[0], pD[2]], [D(SOCKET.x), D(SOCKET.z)]) * 0.6 + camTurn(F, pD) * 0.4;
  } else if (F < wordOf(4, "so")) {
    // the workbench: connect the cable, the files fly in, the tiny cloud; the crowd, the smoke
    const plug = ramp(F, wordOf(3, "connect") - 8, wordOf(3, "connect")) * (1 - ramp(F, wordOf(3, "internet") + 4, wordOf(3, "internet") + 12));
    if (plug > 0.01) hR = handAt([BENCH.x + 0.5 * plug + (1 - plug) * -0.3, LAND + BENCH.h + 0.25, BENCH.z - 0.1]);
    face = faceChange(faceChange(faceChange(T_SERIOUS, T_HAPPY, ramp(F, wordOf(3, "files"), wordOf(3, "files") + 8)), T_LOOK_UP, ramp(F, wordOf(3, "tiny") - 6, wordOf(3, "tiny") + 2)), T_EXCITED, ramp(F, wordOf(3, "cloud"), wordOf(3, "cloud") + 8));
    face = faceChange(face, T_SURPRISED, smokeAt(F));
    if (F > wordOf(3, "tiny") - 6 && F < SENT[4]) head = { tilt: -0.3, dy: 0 };
    const cheer = ramp(F, wordOf(3, "congratulations") - 4, wordOf(3, "congratulations") + 4) * (1 - ramp(F, SENT[4] - 6, SENT[4] + 4));
    if (cheer > 0.01) { handR = [0.4, 0.4 + 0.6 * cheer, 0.15]; handL = [-0.4, 0.4 + 0.6 * cheer, 0.15]; gripR = "fist"; }
  } else if (F < wordOf(9, "websites")) {
    // your rack: tinker with a drill (one server at a time), lift your robot onto it, watch the robots, then it fails
    turn = PI + 0.15; const myR = robotAt(MY_RACK);
    if (F < MY_ROBOT_F - 22) { const t = Math.sin(F * 0.45); hR = handAt([MY_RACK.x + 0.15 + 0.04 * t, LAND + 0.75, MY_RACK.z + 0.6]); hL = handAt([MY_RACK.x - 0.2, LAND + 1.0, MY_RACK.z + 0.58]); crouch = 0.1;
      face = faceChange(T_SERIOUS, T_SAD, ramp(F, wordOf(5, "forever") - 8, wordOf(5, "forever"))); props.push({ kind: "drill", a: handM(hR) }); }
    else if (F < MY_ROBOT_F + 6) { const k = ramp(F, MY_ROBOT_F - 22, MY_ROBOT_F - 8), drop = 1 - ramp(F, MY_ROBOT_F - 6, MY_ROBOT_F + 4);
      const top: V3 = [myR[0], myR[1] + 0.45 * drop, myR[2]]; hR = handAt([top[0] + 0.2, top[1] - 0.02 + (1 - k) * -0.4, top[2] + 0.05]); hL = handAt([top[0] - 0.2, top[1] - 0.02 + (1 - k) * -0.4, top[2] + 0.05]); face = T_HAPPY; }
    else { face = faceChange(faceChange(T_HAPPY, T_EXCITED, ramp(F, wordOf(6, "host") - 4, wordOf(6, "host") + 4)), T_SURPRISED, ramp(F, SPUTTER_F - 4, SPUTTER_F + 4));
      face = faceChange(face, T_SAD, ramp(F, wordOf(8, "unavailable"), wordOf(8, "unavailable") + 10));
      turn = F < SENT[6] ? PI + 0.15 : F < SPUTTER_F - 6 ? camTurn(F, pD) * 0.8 : PI + 0.1;
      if (F > SPUTTER_F) { const g = ramp(F, SPUTTER_F, SPUTTER_F + 8); handR = [0.35, 0.3 + 0.55 * g, 0.2 + 0.2 * g]; handL = [-0.35, 0.3 + 0.55 * g, 0.2 + 0.2 * g]; head = { tilt: -0.15, dy: 0 }; } }
  } else if (F < wordOf(10, "problem")) {
    // the lever: pull it toward you on "pause"
    turn = PI; const g = ramp(F, PAUSE_F - 14, PAUSE_F - 6) * (1 - ramp(F, PAUSE_F + 30, PAUSE_F + 40));
    if (g > 0.01) { const h = leverHandle(F); hR = handAt([h[0] + 0.06, h[1], h[2] + 0.03]); hL = handAt([h[0] - 0.06, h[1], h[2] + 0.03]); gripR = "fist"; }
    face = faceChange(T_SERIOUS, T_ANGRY, ramp(F, PAUSE_F - 6, PAUSE_F)); crouch = 0.05 * ramp(F, PAUSE_F - 6, PAUSE_F);
  } else if (F < wordOf(14, "imaginary")) {
    // your robot: open the hatch, shake out the junk, press restart; then the endless rows; then the gantry
    turn = PI + 0.1; const myR = robotAt(MY_RACK);
    if (F > HATCH_F - 14 && F < RESTART_F + 16) { const shake = F > JUNK_F - 4 && F < JUNK_F + 18 ? 0.05 * Math.sin(F * 1.3) : 0, press = ramp(F, RESTART_F - 8, RESTART_F) * (1 - ramp(F, RESTART_F + 6, RESTART_F + 14));
      hR = handAt([myR[0] + 0.08 + shake, myR[1] - 0.02 + 0.06 * press, myR[2] + 0.22 - 0.06 * press]); hL = handAt([myR[0] - 0.2, myR[1] + 0.05 + shake, myR[2] + 0.12]); gripR = press > 0.3 ? "point" : "open";
      face = faceChange(T_SERIOUS, T_HAPPY, ramp(F, RESTART_F + 6, RESTART_F + 14)); }
    else if (F >= RESTART_F + 16 && F < GANTRY_F0) { face = faceChange(T_HAPPY, T_SAD, ramp(F, wordOf(12, "every"), wordOf(12, "every") + 10)); turn = PI / 2 + 0.3; head = { tilt: 0.05, dy: 0 }; }
    else if (F >= GANTRY_F0) { face = faceChange(T_LOOK_UP, T_EXCITED, ramp(F, wordOf(13, "groups"), wordOf(13, "groups") + 8)); turn = PI / 2 + 0.2 + 0.9 * ramp(F, wordOf(13, "groups"), wordOf(13, "servers")); head = { tilt: -0.25, dy: 0 };
      const ch = ramp(F, wordOf(13, "servers"), wordOf(13, "servers") + 6); handR = [0.4, 0.4 + 0.6 * ch, 0.15]; handL = [-0.4, 0.4 + 0.6 * ch, 0.15]; gripR = ch > 0.5 ? "fist" : undefined; }
  } else {
    // back at the workbench: tighten the bolt in the tiny cloud, then the grin to camera
    face = T_HAPPY; turn = camTurn(F, pD) * 0.85;
    const fix = ramp(F, wordOf(17, "cloud") - 14, wordOf(17, "cloud") - 4) * (1 - ramp(F, wordOf(17, "someone") - 8, wordOf(17, "someone")));
    if (fix > 0.01) { const bolt: V3 = [TINY_CLOUD[0], TINY_CLOUD[1] - 0.5, TINY_CLOUD[2]], t = 0.03 * Math.sin(F * 0.8);
      hR = handAt([bolt[0] + 0.06 + t, bolt[1] - 0.08 * fix - 0.3 * (1 - fix), bolt[2] + 0.12]); turn = towards([pD[0], pD[2]], [D(bolt[0]), D(bolt[2])]) * 0.6 + camTurn(F, pD) * 0.4;
      head = { tilt: -0.3 * fix, dy: 0 }; face = faceChange(T_HAPPY, T_LOOK_UP, fix); props.push({ kind: "drill", a: handM(hR) }); }
    face = faceChange(face, T_LAUGHING, ramp(F, wordOf(17, "someone"), wordOf(17, "fix")));
  }
  const st = stance({ p: pD, turn, f: F, face, handR, handL, handRAt: hR, handLAt: hL, crouch, head, seed: 1 });
  A.push(actor("you", { ...st, gripR, handsWorld: !!(hR || hL) } as typeof st, YOU.style, D(floor)));
}

export function castAt(F: number): { actors: Actor[]; props: Prop[] } {
  const A: Actor[] = [], props: Prop[] = [];
  you(F, A, props);

  // ---------- the coworker in the office: checks the plug on "power", the router on "connected", shrugs on "wrong" ----------
  { const p = W([SOCKET.x + 0.25, LAND + OFFICE.floor, SOCKET.z + 0.8]), pw = wordOf(1, "power"), cn = wordOf(1, "connected"), wr = wordOf(1, "wrong");
    const plug = ramp(F, pw - 12, pw - 4) * (1 - ramp(F, pw + 14, pw + 22)), cab = ramp(F, cn - 14, cn - 6) * (1 - ramp(F, cn + 12, cn + 20)), shrug = ramp(F, wr - 6, wr) * (1 - ramp(F, SENT[2] + 20, SENT[2] + 30));
    const facing = F > wr - 14 && F < SENT[2] + 30 ? camTurn(F, p) * 0.8 : PI + 0.15;
    let face = faceChange(faceChange(COWORKER.face, T_SERIOUS, plug), T_CONFUSED, shrug);
    const st = stance({ p, turn: facing, f: F, face, crouch: 0.22 * plug, seed: 7,
      handRAt: plug > 0.01 ? handAt([SOCKET.x + 0.02 + 0.02 * Math.sin(F * 1.2), SOCKET.y, SOCKET.z + 0.12]) : cab > 0.01 ? handAt([ROUTER.x - 0.15 + 0.02 * Math.sin(F * 1.1), ROUTER.y - 0.05, ROUTER.z + 0.24]) : undefined,
      handR: [0.45, 0.35 + 0.45 * shrug, 0.1 + 0.2 * shrug], handL: [-0.45, 0.35 + 0.45 * shrug, 0.1 + 0.2 * shrug] });
    A.push(actor("coworker", { ...st, gripR: plug > 0.5 ? "fist" : undefined, handsWorld: plug > 0.01 || cab > 0.01 } as typeof st, COWORKER.style, D(LAND + OFFICE.floor)));
    void face; }

  // ---------- the customers in front of your workbench (they wait there the whole film) ----------
  const spots: [number, number][] = [[1.55, 0.05], [1.75, 1.0], [2.5, 0.45], [2.7, 1.45], [3.3, -0.3]];   // to the bench's right: the front stays open for the camera
  CUSTOMERS.forEach((c, i) => {
    const p = W([BENCH.x + spots[i][0], LAND, BENCH.z + spots[i][1]]), toss = ramp(F, wordOf(3, "let") - 4 + i * 3, wordOf(3, "let") + 4 + i * 3) * (1 - ramp(F, wordOf(3, "it") + 4, wordOf(3, "it") + 14));
    const crowd = ramp(F, wordOf(4, "millions") - 6, wordOf(4, "customers")) * (1 - ramp(F, SENT[5], SENT[5] + 20));
    const cheer = ramp(F, wordOf(17, "fix") - 6, wordOf(17, "fix") + 2);
    let face = faceChange(faceChange(c.face, T_SURPRISED, smokeAt(F)), T_ANGRY, crowd * (i % 2));
    face = faceChange(face, T_HAPPY, cheer);
    const look = towards([p[0], p[2]], [D(BENCH.x), D(BENCH.z)]);
    const up = Math.max(toss, cheer), hR: V3 = [0.4, 0.35 + 0.6 * up, 0.15 + 0.3 * toss];
    A.push(actor(`cust${i}`, { ...stance({ p, turn: look + (i - 2) * 0.05, f: F, face, handR: hR, handL: [-0.4, 0.35 + 0.6 * cheer, 0.15], seed: 20 + i }), gripR: toss > 0.3 ? "open" : undefined }, c.style, D(LAND)));
  });

  // ---------- the airport: the check-in agent behind the desk, the passengers in the queue ----------
  { const ck = checkinDownAt(F), p = W([DESK.x + 0.2, LAND, DESK.z - 0.75]);
    A.push(actor("agent", stance({ p, turn: 0, f: F, face: faceChange(AGENT.face, T_SURPRISED, ck), handR: [0.4, 0.5 + 0.35 * ck, 0.3], handL: [-0.4, 0.5 + 0.35 * ck, 0.3], seed: 31 }), AGENT.style, D(LAND)));
    PASSENGERS.forEach((c, i) => { const q = W([DESK.x - 0.35, LAND, DESK.z + 1.35 + i * 1.05]), angry = ramp(F, wordOf(9, "check-in") + i * 4, wordOf(9, "check-in") + 8 + i * 4) * ck;
      const face = faceChange(c.face, i % 2 ? T_ANGRY : T_CONFUSED, angry), arms = i === 1 ? angry : 0;
      A.push(actor(`pax${i}`, stance({ p: q, turn: PI + (i % 2 ? 0.25 : -0.15), f: F, face, handR: [0.4, 0.35 + 0.65 * arms, 0.2], handL: [-0.4, 0.35 + 0.65 * arms, 0.2], seed: 40 + i }), c.style, D(LAND))); });
  }
  return { actors: A, props };
}
void [T_LAUGHING];
