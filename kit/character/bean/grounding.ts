// Contact shadows under the feet. Sole formula from NoCodeHack model.frag.glsl: .47 exp(-71 r) + .32 exp(-10 r) around the heel-toe segment.
import * as T from "three";
const frag = `varying vec2 p;uniform vec4 seg;uniform float lift;uniform vec3 tint;
void main(){vec2 a=seg.xy,d=seg.zw-a,q=p-a;q-=d*clamp(dot(q,d)/max(.0001,dot(d,d)),0.,1.);float r=dot(q,q)+2.*lift*lift;
 float o=.62*exp(-r*71.)+.36*exp(-r*10.);o*=smoothstep(.62,.3,length(p));if(o<.004)discard;gl_FragColor=vec4(tint,o);}`;
export function soleShadows() {
  const group = new T.Group(), geo = new T.PlaneGeometry(1.3, 1.3).rotateX(-Math.PI / 2);
  const m = [0, 1].map(() => { const o = new T.Mesh(geo, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, toneMapped: false, uniforms: { seg: { value: new T.Vector4() }, lift: { value: 0 }, tint: { value: new T.Color("#1b1026") } }, vertexShader: "varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: frag })); o.renderOrder = -1; group.add(o); return o; });
  /** ground = height of the surface under the feet, metres */
  const update = (g: T.Object3D, ground = 0) => { group.visible = true; g.updateWorldMatrix(true, false); const k = g.getWorldScale(new T.Vector3()).x;
    (g.userData.soles as { heel: T.Vector3; toe: T.Vector3 }[]).forEach((s, i) => { const h = g.localToWorld(s.heel.clone()), t = g.localToWorld(s.toe.clone()), c = h.clone().lerp(t, 0.5), o = m[i]; o.position.set(c.x, ground + 0.009, c.z); o.scale.setScalar(k); o.updateMatrixWorld(); const u = o.material.uniforms; u.seg.value.set((h.x - c.x) / k, (h.z - c.z) / k, (t.x - c.x) / k, (t.z - c.z) / k); u.lift.value = Math.max(0, (Math.min(h.y, t.y) - ground) / k); }); };
  return { group, update };
}
