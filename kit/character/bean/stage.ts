// The beans of one film: keeps their materials between frames, rebuilds their meshes per frame, lights them and grounds their feet.
// The main character (style LEAD, or a cast.json person with bean.main) is drawn by kit/character/lead/lead.ts instead, on the same poses, faces and shadows.
// kit/film/Short.tsx uses it; a custom three.js film does the same:
//   const cast = new BeanStage(scene, gl);                                         // once, after the lights
//   cast.frame(camera, dScale, [{ id: "ren", style: LEAD, pose: perform(hero, F, face), ground: 0 }]); post(focus);   // every frame
import * as T from "three";
import { Bean } from "./actor"; import { Lead, OUTFITS } from "../lead/lead"; import { NINETIES } from "./fabric"; import { soleShadows } from "./grounding"; import { faceOf, toMove, type BeanPose3, type BeanStyle } from "./style";
export interface BeanCue { id: string; style: BeanStyle; pose: BeanPose3; /** floor under the feet, D */ ground?: number; /** contact shadow 0..1 */ shadow?: number }
export interface BeanLight { /** direction to the key light */ dir?: T.Vector3; /** [dawn, storm] */ air?: readonly [number, number]; /** ACES afterwards? default: read from the renderer */ aces?: boolean; /** lifts everyone (waves), metres */ lift?: number }
type Entry = { bean?: Bean; lead?: Lead; soles: ReturnType<typeof soleShadows>; key: string };
export class BeanStage {
  private all = new Map<string, Entry>(); group = new T.Group();
  constructor(private scene: T.Scene, private gl: T.WebGLRenderer, parent: T.Object3D = scene) { this.group.name = "beans"; this.group.userData.vqSkip = true; parent.add(this.group); }
  frame(cam: T.Camera, dScale: number, cues: BeanCue[], o: BeanLight = {}) {
    this.group.clear(); this.group.position.y = o.lift ?? 0; this.group.updateWorldMatrix(true, false); const e = this.group.worldToLocal(cam.getWorldPosition(new T.Vector3())).divideScalar(dScale), eye0: [number, number, number] = [e.x, e.y, e.z];
    for (const c of cues) { const size = c.style.bean.main ? 1 : c.style.bean.size ?? 1, eye: [number, number, number] = [eye0[0] / size, eye0[1] / size, eye0[2] / size], key = JSON.stringify(c.style.bean); let a = this.all.get(c.id); if (a && a.key !== key) { this.drop(a); a = undefined; } if (!a) this.all.set(c.id, a = { ...(c.style.bean.main ? { lead: new Lead(undefined, OUTFITS[c.style.bean.main], !!c.style.bean.look?.strands, !!c.style.bean.look?.fabric, NINETIES.includes(c.style.bean.look?.top ?? "tee") ? c.style.bean : undefined) } : { bean: new Bean(c.style.bean) }), soles: soleShadows(), key });
      const root = (a.lead ?? a.bean!).root; root.scale.setScalar(dScale * size); this.group.add(root);
      if (a.lead) { a.lead.rig.air = c.style.air ?? o.air ?? [0, 0]; if (a.lead.wear) a.lead.rig.light(this.gl, this.scene, o.dir, o.aces); a.lead.set(toMove(c.pose), faceOf(c.pose.face), cam); root.name = "bean_" + c.style.bean.name; root.userData = { ...a.lead.rig.root.userData, vqSkip: true }; }
      else { const b = a.bean!; b.air = c.style.air ?? o.air ?? [0, 0]; b.set(toMove(c.pose), faceOf(c.pose.face), eye); b.light(this.gl, this.scene, o.dir, o.aces); }
      root.updateWorldMatrix(true, true);
      if ((c.shadow ?? 1) > 0.05) { this.group.add(a.soles.group); a.soles.update(root, (c.ground ?? 0) * dScale * size + 0.004); } }
  }
  bean(id: string) { return this.all.get(id)?.bean; }
  /** the main character's figure: headBone and bodyBone carry glasses, bags and the like */
  lead(id: string) { return this.all.get(id)?.lead; }
  private drop(a: Entry) { a.bean?.dispose(); a.lead?.dispose(); a.soles.group.traverse((q) => { const m = q as T.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as T.Material).dispose(); } }); }
  dispose() { this.all.forEach((a) => this.drop(a)); this.all.clear(); this.group.removeFromParent(); }
}
