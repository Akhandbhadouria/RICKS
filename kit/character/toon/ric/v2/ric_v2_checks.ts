// Isolated R&D: Automated Character Quality & Validation Checks
// Adapted from https://github.com/nocodehack/animation-engine (engine/checks/__init__.py & tests/test_engine.py).
// Validates: (1) Heel+toe screen-space foot slip (< 2.0 px at 1080x1920), (2) Limb stretch/distortion,
// (3) Sitting posture grounding & forward knee projection, (4) Transition smoothness (no velocity spikes).
import * as THREE from "three";
import { ricJointV2 } from "./ric_v2_model";
import {
  blendPoseV2,
  ricJumpV2,
  ricRunV2,
  ricSitV2,
  ricStandV2,
  ricTurnInPlaceV2,
  ricWalkV2,
  type RicPoseV2,
} from "./ric_v2_motion";
import { MOOD_FACES } from "./ric_v2_face";
import { V5 } from "../../look5";
import type { V3 } from "../../../skeleton";

const v3 = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);

function projectTo1080x1920(p: THREE.Vector3, cam: THREE.PerspectiveCamera): [number, number] {
  const ndc = p.clone().project(cam);
  return [(ndc.x * 0.5 + 0.5) * 1080, (1 - (ndc.y * 0.5 + 0.5)) * 1920];
}

export interface CheckReport {
  pass: boolean;
  footSlipMaxPx: number;
  footSlipPass: boolean;
  limbMaxStretch: number;
  limbMinRatio: number;
  limbDistortionPass: boolean;
  sitHipError: number;
  sitKneeForwardMin: number;
  sitFootGroundError: number;
  sitPosturePass: boolean;
  maxHipJumpPerFrame: number;
  transitionSmoothPass: boolean;
  details: string[];
}

/**
 * Evaluates a full 17-second (510-frame) test animation sequence with zero-slip turns and smooth blends.
 */
export function buildShowcasePoseAt(frame: number): RicPoseV2 {
  // 0..74 (2.5s): Idle + expressions + wave + point at [-1.6, 0, 0] facing +0.15
  if (frame < 75) {
    const face =
      frame < 20
        ? MOOD_FACES.neutral
        : frame < 42
          ? MOOD_FACES.smile
          : frame < 58
            ? MOOD_FACES.surprised
            : MOOD_FACES.determined;
    const wave = frame >= 20 && frame < 46 ? Math.sin(((frame - 20) / 26) * Math.PI) : 0;
    const pointR = frame >= 50 && frame < 72 ? Math.sin(((frame - 50) / 22) * Math.PI) : 0;
    return ricStandV2(frame, [-1.6, 0, 0], 0.15, face, {
      wave,
      pointR,
      autoBlink: true,
    });
  }
  // 75..90: Zero-slip 2-step turn from +0.15 to +PI/2 (facing right)
  if (frame < 90) {
    return ricTurnInPlaceV2(frame, [-1.6, 0, 0], 0.15, Math.PI / 2, 75, 15, MOOD_FACES.smile);
  }
  // 90..192 (3.4s): Walk across from x=-1.6 to x=1.4 (6 steps, 17 frames/step = 102 frames)
  if (frame < 192) {
    return ricWalkV2(frame, [-1.6, 0, 0], [1.4, 0, 0], 90, 6, MOOD_FACES.smile, {
      faceTurn: Math.PI / 2,
      stepFrames: 17,
    });
  }
  // 192..210: Zero-slip 2-step 180-degree turn from +PI/2 to -PI/2 (facing left)
  if (frame < 210) {
    return ricTurnInPlaceV2(frame, [1.4, 0, 0], Math.PI / 2, -Math.PI / 2, 192, 18, MOOD_FACES.determined);
  }
  // 210..294 (2.8s): Run back from x=1.4 to x=-1.5 (7 fast steps, 12 frames/step = 84 frames)
  if (frame < 294) {
    return ricRunV2(frame, [1.4, 0, 0], [-1.5, 0, 0], 210, 7, MOOD_FACES.determined, {
      faceTurn: -Math.PI / 2,
      stepFrames: 12,
    });
  }
  // 294..310: Zero-slip 2-step 180-degree turn from -PI/2 to +PI/2 (facing right)
  if (frame < 310) {
    return ricTurnInPlaceV2(frame, [-1.5, 0, 0], -Math.PI / 2, Math.PI / 2, 294, 16, MOOD_FACES.determined);
  }
  // 310..366 (1.9s): 4-phase cartoon jump from x=-1.5 to x=-0.1 facing +PI/2
  if (frame < 366) {
    const face = frame < 324 ? MOOD_FACES.determined : frame < 352 ? MOOD_FACES.surprised : MOOD_FACES.smile;
    return ricJumpV2(frame, [-1.5, 0, 0], [-0.1, 0, 0], 310, 56, 1.05, face, Math.PI / 2);
  }
  // 366..414 (1.6s): Walk straight along +X from [-0.1, 0, 0] to [0.9, 0, 0] (3 steps, 16f/step = 48f)
  if (frame < 414) {
    return ricWalkV2(frame, [-0.1, 0, 0], [0.9, 0, 0], 366, 3, MOOD_FACES.neutral, {
      faceTurn: Math.PI / 2,
      stepFrames: 16,
    });
  }
  // 414..428: Zero-slip turn from +PI/2 to 0 (facing camera in front of bench)
  if (frame < 428) {
    return ricTurnInPlaceV2(frame, [0.9, 0, 0], Math.PI / 2, 0, 414, 14, MOOD_FACES.smile);
  }
  // 428..448: Smooth sit-down transition onto bench at [0.9, 0, -0.45], seatH = 0.62
  const sitFace = frame < 470 ? MOOD_FACES.smile : MOOD_FACES.talk;
  const sitWave = frame >= 455 && frame < 502 ? Math.sin(((frame - 455) / 47) * Math.PI) : 0;
  const pSit = ricSitV2(frame, [0.9, 0, -0.45], 0, 0.62, sitFace, { wave: sitWave });
  if (frame < 448) {
    const pStandAtBench = ricStandV2(frame, [0.9, 0, 0], 0, MOOD_FACES.smile);
    return blendPoseV2(pStandAtBench, pSit, (frame - 428) / 20, 0.04);
  }
  return pSit;
}

export function runKinematicChecks(): CheckReport {
  const cam = new THREE.PerspectiveCamera(32, 1080 / 1920, 0.1, 100);
  cam.position.set(0, 1.5, 8.2);
  cam.lookAt(0, 1.05, 0);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();

  let footSlipMaxPx = 0;
  let limbMaxStretch = 1.0;
  let limbMinRatio = 1.0;
  let sitHipError = 0;
  let sitKneeForwardMin = 999;
  let sitFootGroundError = 0;
  let maxHipJumpPerFrame = 0;
  const details: string[] = [];

  let prevPose: RicPoseV2 | null = null;
  const down = new THREE.Vector3(0, -V5.drop, 0);

  for (let f = 0; f < 510; f++) {
    const pose = buildShowcasePoseAt(f);

    // 1. Foot slip check on consecutive planted frames (skip intentional blend windows)
    if (prevPose && pose.contacts && prevPose.contacts) {
      for (const side of ["R", "L"] as const) {
        const plantedNow = side === "R" ? pose.contacts.contactR : pose.contacts.contactL;
        const plantedPrev = side === "R" ? prevPose.contacts.contactR : prevPose.contacts.contactL;
        if (plantedNow && plantedPrev) {
          const hNow = projectTo1080x1920(v3(side === "R" ? pose.contacts.heelR : pose.contacts.heelL), cam);
          const hPrev = projectTo1080x1920(v3(side === "R" ? prevPose.contacts.heelR : prevPose.contacts.heelL), cam);
          const tNow = projectTo1080x1920(v3(side === "R" ? pose.contacts.toeR : pose.contacts.toeL), cam);
          const tPrev = projectTo1080x1920(v3(side === "R" ? prevPose.contacts.toeR : prevPose.contacts.toeL), cam);
          const dH = Math.hypot(hNow[0] - hPrev[0], hNow[1] - hPrev[1]);
          const dT = Math.hypot(tNow[0] - tPrev[0], tNow[1] - tPrev[1]);
          const slip = Math.max(dH, dT);
          if (slip > footSlipMaxPx) footSlipMaxPx = slip;
        }
      }
    }

    // 2. Limb stretch / distortion check
    const hips = v3(pose.hips).add(down);
    const [ax, az] = pose.lean ?? [0, 0];
    const dir = new THREE.Vector3(Math.sin(ax), Math.cos(ax) * Math.cos(az), Math.sin(az) * Math.cos(ax)).normalize();
    const g = pose.turn;
    const front = new THREE.Vector3(Math.sin(g), 0, Math.cos(g));
    const right = new THREE.Vector3(-Math.cos(g), 0, Math.sin(g));
    const along = (h: number) => hips.clone().addScaledVector(dir, h);
    const shR = along(0.872).addScaledVector(front, 0.034).addScaledVector(right, V5.shoulderX);
    const shL = along(0.872).addScaledVector(front, 0.034).addScaledVector(right, -V5.shoulderX);
    const hpR = along(0.08).addScaledVector(right, V5.hipX);
    const hpL = along(0.08).addScaledVector(right, -V5.hipX);
    const dn = new THREE.Vector3(0, -0.35, 0);
    const pER = front.clone().multiplyScalar(-0.4).addScaledVector(right, 0.8).add(dn);
    const pEL = front.clone().multiplyScalar(-0.4).addScaledVector(right, -0.8).add(dn);
    const pKR = pose.kneePoleR ? v3(pose.kneePoleR) : front.clone().addScaledVector(right, 0.22);
    const pKL = pose.kneePoleL ? v3(pose.kneePoleL) : front.clone().addScaledVector(right, -0.22);

    const limbs = [
      ricJointV2(shR, v3(pose.handR).add(down), pER, false, true),
      ricJointV2(shL, v3(pose.handL).add(down), pEL, false, true),
      ricJointV2(hpR, v3(pose.footR.p).add(new THREE.Vector3(0, 0.007, 0)), pKR, true, !pose.contacts?.contactR),
      ricJointV2(hpL, v3(pose.footL.p).add(new THREE.Vector3(0, 0.007, 0)), pKL, true, !pose.contacts?.contactL),
    ];
    for (const lb of limbs) {
      if (lb.stretchRatio > limbMaxStretch) limbMaxStretch = lb.stretchRatio;
      if (lb.stretchRatio < limbMinRatio) limbMinRatio = lb.stretchRatio;
    }

    // 3. Sitting posture check (frames 430..509)
    if (f >= 450 && pose.sitting && pose.seatH !== undefined) {
      const hipErr = Math.abs(pose.hips[1] - pose.seatH);
      if (hipErr > sitHipError) sitHipError = hipErr;
      const kFwdR = limbs[2].joint.clone().sub(hpR).dot(front);
      const kFwdL = limbs[3].joint.clone().sub(hpL).dot(front);
      const kMin = Math.min(kFwdR, kFwdL);
      if (kMin < sitKneeForwardMin) sitKneeForwardMin = kMin;
      const fErr = Math.max(Math.abs(pose.footR.p[1] - 0.034), Math.abs(pose.footL.p[1] - 0.034));
      if (fErr > sitFootGroundError) sitFootGroundError = fErr;
    }

    // 4. Transition smoothness check
    if (prevPose) {
      const dh = v3(pose.hips).distanceTo(v3(prevPose.hips));
      if (dh > maxHipJumpPerFrame) maxHipJumpPerFrame = dh;
    }

    prevPose = pose;
  }

  const footSlipPass = footSlipMaxPx < 2.0;
  const limbDistortionPass = limbMaxStretch <= 1.12 && limbMinRatio >= 0.55;
  const sitPosturePass = sitHipError < 0.05 && sitKneeForwardMin > 0.25 && sitFootGroundError < 0.015;
  const transitionSmoothPass = maxHipJumpPerFrame < 0.25;

  details.push(`Foot slip max (1080x1920): ${footSlipMaxPx.toFixed(3)} px (limit < 2.0 px) -> ${footSlipPass ? "PASS" : "FAIL"}`);
  details.push(`Limb stretch ratio: [${limbMinRatio.toFixed(3)}, ${limbMaxStretch.toFixed(3)}] (limit [0.55, 1.12]) -> ${limbDistortionPass ? "PASS" : "FAIL"}`);
  details.push(`Sitting posture: hipErr=${sitHipError.toFixed(3)}, kneeFwdMin=${sitKneeForwardMin.toFixed(3)}, footGndErr=${sitFootGroundError.toFixed(3)} -> ${sitPosturePass ? "PASS" : "FAIL"}`);
  details.push(`Transition smoothness: maxHipDelta=${maxHipJumpPerFrame.toFixed(3)}/frame (limit < 0.25) -> ${transitionSmoothPass ? "PASS" : "FAIL"}`);

  return {
    pass: footSlipPass && limbDistortionPass && sitPosturePass && transitionSmoothPass,
    footSlipMaxPx,
    footSlipPass,
    limbMaxStretch,
    limbMinRatio,
    limbDistortionPass,
    sitHipError,
    sitKneeForwardMin,
    sitFootGroundError,
    sitPosturePass,
    maxHipJumpPerFrame,
    transitionSmoothPass,
    details,
  };
}

// Allow direct CLI execution via `npx tsx experiments/char_upgrade_rd/upgraded/ric_v2_checks.ts`
if (typeof process !== "undefined" && process.argv?.[1] && import.meta.url === `file://${process.argv[1]}`) {
  const report = runKinematicChecks();
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.pass ? 0 : 1);
}
