// desk_hole · MULTI-CHARACTER 2D VECTOR-ON-3D COMPOSITOR
// Composites ALL approved 2D bold-outline vector characters (Lead + Teacher + Principal + Classmates)
// onto their 3D ric skeletons inside the Three.js WebGL scene with real 3D depth testing and shadows!
import * as THREE from "three";
import type { ToonPose } from "../../kit/character/toon/build_toon";
import { contact } from "../../kit/cinema/studio";
import {
  VECTOR_PROFILES,
  renderVectorLayers,
  svg,
  wrap,
  type Body,
  type FaceControl,
  type Hand,
  type P,
  type VectorRole,
} from "./vector_cast";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const inkDepth = new THREE.MeshDepthMaterial({ colorWrite: false, side: THREE.DoubleSide });

export interface VectorActorInput {
  id: string;
  role: VectorRole;
  group: THREE.Object3D;
  face: FaceControl;
  grips: [Hand, Hand];
  visible?: boolean;
  /** Optional scale multiplier for visual clarity */
  scaleBoost?: number;
  /** Floor Y for ground contact shadow (default 0, or -2.18 inside dirt room) */
  groundY?: number;
}

interface Slot {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
  mat: THREE.ShaderMaterial;
  mesh: THREE.Mesh;
  img: HTMLImageElement;
}

function makeSlot(w: number, h: number, overlay: THREE.Scene, quad: THREE.PlaneGeometry): Slot {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.colorSpace = THREE.SRGBColorSpace;

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      image: { value: texture },
      z: { value: 0 },
      tint: { value: new THREE.Color("#ffffff") },
    },
    transparent: true,
    depthTest: true,
    depthWrite: false,
    toneMapped: false,
    vertexShader: `
      varying vec2 st;
      uniform float z;
      void main() {
        st = uv;
        gl_Position = vec4(position.xy, z, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D image;
      uniform vec3 tint;
      varying vec2 st;
      void main() {
        vec4 art = texture2D(image, st);
        if (art.a < 0.02) discard;
        gl_FragColor = vec4(art.rgb * tint, art.a);
      }
    `,
  });

  const mesh = new THREE.Mesh(quad, mat);
  mesh.frustumCulled = false;
  overlay.add(mesh);
  return { canvas, ctx, texture, mat, mesh, img: new Image() };
}

export function createMultiVectorCompositor(
  gl: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  w: number,
  h: number
) {
  const overlay = new THREE.Scene();
  const lens = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const quad = new THREE.PlaneGeometry(2, 2);

  // Pool of 6 slots (Lead, Teacher, Principal, Maya, Leo, Sam)
  const slots: Slot[] = Array.from({ length: 6 }, () => makeSlot(w, h, overlay, quad));
  const shadows = Array.from({ length: 6 }, () => {
    const sh = contact(0.68, 0.42);
    sh.visible = false;
    scene.add(sh);
    return sh;
  });

  // Update ground contact shadows BEFORE world render so they receive scene shading cleanly
  const updateShadows = (actors: VectorActorInput[]) => {
    shadows.forEach((s) => (s.visible = false));
    actors.forEach((a, idx) => {
      if (idx >= shadows.length || a.visible === false || !a.group.visible) return;
      a.group.updateWorldMatrix(true, true);
      const { lR, lL } = a.group.userData;
      if (!lR || !lL) return;
      const fR = a.group.localToWorld(lR.tip.clone());
      const fL = a.group.localToWorld(lL.tip.clone());
      const gy = a.groundY ?? 0;
      const lift = Math.max(0, Math.min(fR.y, fL.y) - gy - 0.02);
      const sh = shadows[idx];
      sh.position.set((fR.x + fL.x) * 0.5, gy + 0.009, (fR.z + fL.z) * 0.5);
      sh.material.opacity = 0.55 * (1 - THREE.MathUtils.smoothstep(lift, 0, 0.35));
      sh.visible = sh.material.opacity > 0.01;
    });
  };

  // Composite all visible 2D vector characters into the rendered WebGL frame with 3D depth testing
  const composite = async (actors: VectorActorInput[]) => {
    camera.updateMatrixWorld();

    // Sort actors back-to-front by camera distance
    const active = actors
      .filter((a) => a.visible !== false && a.group.visible)
      .map((a) => {
        a.group.updateWorldMatrix(true, true);
        const hip = a.group.localToWorld(a.group.userData.hips.clone());
        const camSpace = hip.clone().applyMatrix4(camera.matrixWorldInverse);
        return { a, hip, depthDist: -camSpace.z };
      })
      .filter((item) => item.depthDist > 0.25) // in front of camera
      .sort((x, y) => y.depthDist - x.depthDist);

    slots.forEach((s) => (s.mesh.visible = false));

    await Promise.all(
      active.slice(0, slots.length).map(async ({ a, hip, depthDist }, idx) => {
        const slot = slots[idx];
        const g = a.group;
        const headObj = g.getObjectByName("ricHead");
        if (!headObj) return;

        const { hips, shR, shL, aR, aL, lR, lL } = g.userData;
        const p = g.userData.pose as ToonPose;
        const world = (v: THREE.Vector3) => g.localToWorld(v.clone());
        const hc = headObj.getWorldPosition(V(0, 0, 0));
        const project = (v: THREE.Vector3) => v.clone().project(camera);
        const root = project(hip);
        const crown = project(hc);

        // Skip if completely off-screen
        if (Math.abs(root.x) > 1.7 && Math.abs(crown.x) > 1.7) return;
        if (root.z > 1 || crown.z > 1) return;

        const boost = a.scaleBoost ?? 1.0;
        const scale =
          (g.getWorldScale(V(0, 0, 0)).x * boost * h) /
          (200 * Math.tan((camera.fov * Math.PI) / 360) * depthDist);
        const point = (v: THREE.Vector3): P => [
          ((v.x - root.x) * w * 0.5) / scale,
          ((root.y - v.y) * h * 0.5) / scale,
        ];
        const rel = (v: THREE.Vector3) => point(project(world(v)));
        const dir = camera.position
          .clone()
          .sub(hip)
          .applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()).invert());
        const yaw = (Math.atan2(-dir.x, dir.z) * 180) / Math.PI;

        const shoulders = [shR, shL].map(rel);
        const hands = [aR.tip, aL.tip].map(rel);
        const feet = [lR.tip, lL.tip].map(rel);

        const body: Body = {
          head: point(crown),
          yaw,
          shoulders,
          hands,
          feet,
          elbows: [aR.joint, aL.joint].map(rel),
          knees: [lR.joint, lL.joint].map(rel),
          face: {
            turn: yaw + (p?.head?.turn ?? 0) * 57.3,
            roll: -(p?.head?.tilt ?? 0) * 57.3,
            nod: Math.sin(headObj.rotation.x) * 7,
            hair: 0,
            ...a.face,
          },
          lean:
            (Math.atan2(shoulders[0][0] + shoulders[1][0], -shoulders[0][1] - shoulders[1][1]) *
              180) /
            Math.PI,
          grips: a.grips,
        };

        const profile = VECTOR_PROFILES[a.role];
        const parts = renderVectorLayers(body, profile);
        const cx = ((root.x + 1) * w) / 2;
        const cy = ((1 - root.y) * h) / 2;

        // Subtle warm/underground lighting tint based on vertical height
        const inDirtRoom = hip.y < -0.35;
        slot.mat.uniforms.tint.value.set(inDirtRoom ? "#FFECD6" : "#FFFDF9");
        // Use the closer of hip/head NDC z (slight forward bias so character doesn't z-fight own shadow)
        slot.mat.uniforms.z.value = Math.min(root.z, crown.z) - 0.0025;
        slot.mesh.renderOrder = idx + 1;

        const drawScale = 1.0;
        const svgStr = svg(
          wrap(parts.body + parts.face + parts.hands, cx, cy, 0, scale, scale),
          `0 0 ${w} ${h}`,
          Math.round(w * drawScale),
          Math.round(h * drawScale)
        );
        const uri = URL.createObjectURL(new Blob([svgStr], { type: "image/svg+xml" }));
        try {
          slot.img.src = uri;
          await slot.img.decode();
          slot.ctx.clearRect(0, 0, w, h);
          slot.ctx.drawImage(slot.img, 0, 0, w, h);
          slot.texture.needsUpdate = true;
          slot.mesh.visible = true;
        } finally {
          URL.revokeObjectURL(uri);
        }
      })
    );

    // Depth-tested overlay pass: write 3D world geometry into depth buffer (hiding invisible rig placeholders & transparent FX)
    const hidden: THREE.Object3D[] = [];
    scene.traverseVisible((o) => {
      if (
        o.userData?.vectorRig ||
        (o as THREE.Points).isPoints ||
        ((o as THREE.Mesh).material as THREE.Material)?.transparent
      ) {
        hidden.push(o);
        o.visible = false;
      }
    });

    const auto = gl.autoClear,
      bg = scene.background,
      sh = gl.shadowMap.enabled,
      prev = scene.overrideMaterial;
    try {
      gl.autoClear = false;
      gl.shadowMap.enabled = false;
      scene.background = null;
      gl.clearDepth();
      scene.overrideMaterial = inkDepth;
      gl.render(scene, camera);
      gl.render(overlay, lens);
    } finally {
      gl.autoClear = auto;
      gl.shadowMap.enabled = sh;
      scene.overrideMaterial = prev;
      scene.background = bg;
      hidden.forEach((o) => (o.visible = true));
    }
  };

  return { updateShadows, composite };
}
