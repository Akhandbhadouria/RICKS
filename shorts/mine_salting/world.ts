// Mine Salting · THE WORLD: 4 sets + 3 lights + ink outlines + characters group (scaled to D_SCALE).
import * as THREE from "three";
import { staticFile } from "remotion";
import { inkOutline, INK } from "../../kit/ink";
import { texBase, texturesReady } from "../../kit/materials";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import { mountLights, skyUrls, type Lights } from "./lights";
import { buildSets, type Sets } from "./sets";
import { D_SCALE, hourAt, type Hour } from "./layout";

export type World = ReturnType<typeof mountWorld>;

export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  texBase(staticFile("tex/"));
  gl.toneMapping = THREE.NeutralToneMapping;
  gl.toneMappingExposure = 1.0;
  gl.localClippingEnabled = true;

  const root = new THREE.Group();
  const L: Lights = mountLights(scene, gl);
  const sets: Sets = buildSets();
  root.add(sets.root);
  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).receiveShadow = true;
  });
  inkOutline(sets.root, { width: 0.014, min: 2.0, max: 6.0 });
  scene.add(root);

  const chars = new THREE.Group();
  chars.scale.setScalar(D_SCALE);
  root.add(chars);

  return {
    root,
    L,
    sets,
    chars,
    load: async () => {
      await L.load(skyUrls(staticFile));
      await texturesReady();
    },
    update: (F: number, cam: THREE.PerspectiveCamera, overrideHour?: Hour) => {
      sets.update(F);
      const h: Hour = overrideHour ?? hourAt(F);
      // 6-frame cross-fade into night at f353
      const mix = !overrideHour && F >= 353 && F < 359
        ? L.blend("afternoon", "night", (F - 353) / 6)
        : L.blend(h, h, 0);
      L.light.fit(cam, 14, 10);
      scene.userData.camera = cam;
      const kN = h === "night" ? 1 : 0;
      INK.color.set("#24120a").lerp(new THREE.Color("#070b1e"), kN);
      return { ...mix, night: kN };
    },
    siteLight: (group: THREE.Object3D, e: { character: { color: string; ambient: string }; night: number }, F: number) => {
      const lamps: Lamp[] = [];
      if (F < 740 && e.night > 0.01) {
        const p = group.worldToLocal(sets.shackLantern.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, -0.82, 0)));
        lamps.push({ pos: [p.x, p.y, p.z], color: "#ffb048", strength: 1.4 * e.night, reach: 4 / D_SCALE });
      }
      applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, lamps });
    },
  };
};
