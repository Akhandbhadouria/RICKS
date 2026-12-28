// car_heater · ACTING: every person keyed to narration words + withLife (nobody freezes or jumps).
import type { Actor, Prop } from "../../kit/film/acting";
import { peopleKit, stressed, type Key } from "../../kit/film/people";
import { withLife } from "../../kit/character/life";
import {
  who, B_NEUTRAL as NEU, B_SMILE as SMI, B_LAUGH as LAU, B_SURPRISED as SUR,
  B_SAD as SAD, B_SQUINT as SQU, B_ANGRY as ANG, B_DETERMINED as DET,
} from "./cast";
import {
  camAt, D_SCALE as D, SENT as S, WORDS, wordOf as W,
  carAt, carYaw, friendAt, floorAt, FRAMES,
} from "./layout";
export type { Actor, Prop };

const heroCarPath = (F: number) => {
  const c = carAt(F);
  return { x: c[0] - 0.15, y: 0.52, z: c[2] - 0.42 };
};
const friendPath = (F: number) => {
  const p = friendAt(F);
  return { x: p[0], y: p[1], z: p[2] };
};

const JUMP_OUT = W(6, "jumps");
const SPLASH_F = W(7, "splash");
const KNOCK_F = W(7, "knocks");
const IN_TOW = W(18, "flatbed") - 30;
const DRIVE_F0 = W(16, "drops") + 15;

const PEOPLE: Record<string, Key[]> = {
  hero: [
    { f: 0, path: heroCarPath, yaw: Math.PI / 2, act: "ridePick", face: DET },
    { f: W(0, "steam"), act: "ride", face: SUR },
    { f: W(1, "slams"), act: "rideShrug", face: SUR },
    { f: W(2, "friend"), act: "rideFind", face: SQU },
    { f: W(3, "AC"), act: "ride", face: NEU },
    { f: W(4, "cold"), act: "rideShrug", face: SMI },
    { f: W(4, "hits"), act: "ridePick", face: SMI },
    { f: W(5, "warning"), act: "rideShrug", face: SUR },
    { f: W(5, "chime"), act: "ridePick", face: SUR },
    { f: W(5, "thicker"), act: "rideBack", face: SUR },
    { f: W(5, "steam"), act: "rideWave", face: SUR },
    { f: W(5, "blasts"), act: "rideFind", face: SUR },
    { f: W(6, "jumps"), act: "rideFind", face: SUR },
    { f: W(6, "bottle"), act: "rideWave", face: SUR },
    { f: W(6, "pops"), act: "rideFind", face: SUR },
    { f: W(7, "One"), act: "rideShrug", face: SUR },
    { f: W(7, "hits"), act: "rideWave", face: SUR },
    { f: W(7, "geyser"), act: "rideBack", face: SUR },
    { f: W(7, "knocks"), act: "rideShrug", face: SUR },
    { f: W(7, "backward."), act: "ridePick", face: SUR },
    { f: W(8, "Traffic"), act: "rideFast", face: ANG },
    { f: W(8, "ahead"), act: "rideBack", face: ANG },
    { f: W(9, "kill"), act: "ridePick", face: DET },
    { f: W(9, "crank"), act: "ridePick", face: DET },
    { f: W(10, "oven"), act: "rideShrug", face: SAD },
    { f: W(11, "how"), act: "rideFind", face: SQU },
    { f: W(12, "dashboard"), act: "ride", face: NEU },
    { f: W(13, "coolant"), act: "ridePick", face: DET },
    { f: W(13, "pipes"), act: "rideShrug", face: SUR },
    { f: W(14, "fan"), act: "rideFind", face: SMI },
    { f: W(14, "pulls"), act: "ridePick", face: DET },
    { f: W(14, "dumps"), act: "rideWave", face: SMI },
    { f: W(15, "AC"), act: "rideShrug", face: SQU },
    { f: W(15, "baking"), act: "rideWave", face: ANG },
    { f: W(15, "main"), act: "rideBack", face: SUR },
    { f: W(16, "needle"), act: "ridePick", face: DET },
    { f: W(16, "drops"), act: "rideWave", face: SMI },
    { f: DRIVE_F0, act: "rideFast", face: SMI, yaw: carYaw(DRIVE_F0) },
    { f: W(16, "hood"), act: "rideFind", face: SMI },
    { f: W(17, "workshop"), act: "ride", face: LAU, yaw: carYaw(W(17, "workshop")) },
    { f: W(18, "flatbed"), act: "rideFind", face: SMI },
    { f: W(19, "SUV"), act: "rideWave", face: LAU },
    { f: FRAMES - 12, act: "rideShrug", face: LAU },
  ],
  friend: [
    { f: 0, path: friendPath, yaw: Math.PI / 2, act: "ride", face: SQU },
    { f: 16, act: "rideFind", face: SQU },
    { f: W(0, "heater"), act: "rideShrug", face: SQU },
    { f: W(0, "forty-degree"), act: "ridePick", face: SQU },
    { f: W(0, "steam"), act: "rideFind", face: SUR },
    { f: W(0, "pouring"), act: "rideWave", face: SUR },
    { f: W(0, "out."), act: "rideBack", face: SUR },
    { f: W(1, "needle"), act: "rideBack", face: SUR },
    { f: W(1, "shakes."), act: "rideShrug", face: SUR },
    { f: W(2, "sweat:"), act: "wipe", face: ANG, y: 0.52 },
    { f: W(2, "roast"), act: "rideCall", face: LAU },
    { f: W(3, "slams"), act: "ridePick", face: SMI },
    { f: W(3, "freezing"), act: "rideCall", face: SMI },
    { f: W(4, "For"), act: "rideWave", face: LAU },
    { f: W(4, "seconds,"), act: "ridePick", face: LAU },
    { f: W(4, "cold"), act: "rideFind", face: SMI },
    { f: W(4, "hits"), act: "rideShrug", face: LAU },
    { f: W(4, "he"), act: "rideWave", face: LAU },
    { f: W(4, "grins."), act: "ride", face: LAU },
    { f: W(5, "warning"), act: "rideBack", face: SUR },
    { f: W(5, "thicker"), act: "rideShrug", face: SUR },
    { f: W(5, "blasts") + 12, act: "rideFind", face: SUR },
    { f: JUMP_OUT - 8, act: "stand", face: DET, yaw: Math.PI / 2, d: 8 },
    { f: JUMP_OUT + 18, act: "lever", face: DET, yaw: -2.2, d: 8 },
    { f: SPLASH_F, act: "pour", face: DET, yaw: -2.2, d: 6 },
    { f: KNOCK_F, act: "back", face: SUR, yaw: -2.0, d: 4 },
    { f: KNOCK_F + 18, act: "sit", face: SAD, yaw: -2.0, d: 10 },
    { f: IN_TOW, act: "ride", face: SAD, yaw: -Math.PI / 2, d: 1 },
    { f: W(19, "cab,"), act: "rideWave", face: SAD, yaw: -Math.PI / 2, d: 8 },
    { f: FRAMES - 25, act: "rideShrug", face: SAD, yaw: -Math.PI / 2, d: 8 },
  ],
};

export const P = peopleKit({ people: PEOPLE, who, dScale: D, camAt, floorAt });
export const { personAt, sees } = P;
type V3 = [number, number, number];
const lens = (F: number) => camAt(F).pos as V3;

const look = (id: string, F: number): V3 | null => {
  if (id === "hero") {
    if (F < W(2, "friend")) return [1.5, 1.0, 0];
    if (F < W(5, "thicker")) return P.head("friend", F);
    if (F < W(10, "oven")) return [1.5, 1.0, 0];
    if (F < W(12, "dashboard")) return lens(F);
    if (F < W(17, "roll")) return [0.92, 0.88, 0.12];
    if (F < W(18, "flatbed")) return [44, 1.2, -6];
    return P.head("friend", F);
  }
  if (F < W(3, "AC")) return P.head("hero", F);
  if (F < JUMP_OUT) return [0.7, 0.9, 0];
  if (F < IN_TOW) return [1.6, 1.0, 0];
  return P.head("hero", F);
};

export const castAt = withLife(P.castAt, {
  dScale: D,
  look,
  speech: [
    { id: "friend", f0: W(2, "Cool"), f1: W(2, "us!") + 8, beats: stressed(WORDS, W(2, "Cool"), W(2, "us!")), hand: "R" },
  ],
  events: [
    { f: W(5, "thicker"), at: [1.8, 0], power: 0.7 },
    { f: W(7, "geyser"), at: [1.8, 0], power: 1.0 },
  ],
  idle: { hero: ["hip", "rub"], friend: ["chin", "rock"] },
  energy: { hero: 1.6, friend: 1.6 },
});
