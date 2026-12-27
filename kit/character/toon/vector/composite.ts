import type {Performance} from './channel'
import {lighting,shade} from './lighting'
import * as T from 'three'
import type {ToonPose} from '../build_toon'
import {layers,svg,wrap,type P,type Body,type Mood} from './art'

import {contact} from '../../../cinema/studio'
const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const inkDepth=new T.MeshDepthMaterial({colorWrite:false,side:T.DoubleSide})
// Rasterize only at display time. Each layer has a screen-space plane with a depth
// determined by its actual 3D attachment. The scene depth tests foreground props.
export function createComposite(gl:T.WebGLRenderer,s:T.Scene,c:T.PerspectiveCamera,w:number,h:number,lit=true,act?:(seconds:number)=>Performance){
 const rig=lighting(s,c,gl)
 const overlay=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const quad=new T.PlaneGeometry(2,2)
 // The base image already includes the cloth. Reapply only its foreground
 // contribution to the SVG pixels, never to the rest of the room.
 const net=s.getObjectByName('MosquitoNet')
 const mask=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h),minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const netScene=new T.Scene()
 const patches:{source:T.Mesh,copy:T.Mesh<T.BufferGeometry,T.ShaderMaterial>}[]=[]
 net?.traverse(node=>{
  if(!(node instanceof T.Mesh))return
  const map=node.material.map
  const m=new T.ShaderMaterial({
   uniforms:{cloth:{value:map||null},fade:{value:0}},
   vertexShader:'varying vec2 tex;void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 tex;uniform sampler2D cloth;uniform float fade;
    void main(){
     float coverage=${map?'max(0.,texture2D(cloth,tex*vec2('+map.repeat.x+'.,'+map.repeat.y+')).a-24./255.)':'.66'};
     float opacity=coverage*fade;
     if(opacity<.002)discard;
     gl_FragColor=vec4(opacity,0.,0.,1.);
    }`,
   side:T.DoubleSide,depthWrite:true,toneMapped:false
  })
  const copy=new T.Mesh(node.geometry,m);copy.matrixAutoUpdate=false
  patches.push({source:node,copy});netScene.add(copy)
 })
 const masked={value:false}
 const cards=Array.from({length:3},(_,i)=>{
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d')!,texture=new T.CanvasTexture(canvas)
 texture.generateMipmaps=false;texture.minFilter=T.LinearFilter
 const mat=new T.ShaderMaterial({
 uniforms:{...rig.u,origin:{value:new T.Vector2()},unit:{value:1},layer:{value:i},masked,maskMap:{value:mask.texture},netZ:{value:mask.depthTexture},bias:{value:0},image:{value:texture},z:{value:0},slope:{value:0},y0:{value:0}},
 transparent:true,depthTest:true,depthWrite:false,toneMapped:false,
 vertexShader:'varying vec2 st;uniform float z,slope,y0;void main(){st=uv;gl_Position=vec4(position.xy,z+slope*(position.y-y0),1.);}',
 fragmentShader:`uniform sampler2D image,maskMap,netZ;uniform bool masked;uniform float bias;varying vec2 st;
 ${lit?shade:''}
 void main(){
  vec4 art=texture2D(image,st);
  if(art.a==0.)discard;
  ${lit?"art.rgb=lit(art.rgb,st);":""}
  if(masked && art.a>0. && texture2D(netZ,st).r<gl_FragCoord.z+bias){
   art.rgb=mix(art.rgb,vec3(.99,.975,1.),texture2D(maskMap,st).r);
  }
  gl_FragColor=art;
 }`})
 const mesh=new T.Mesh(quad,mat);mesh.frustumCulled=false;mesh.renderOrder=i;overlay.add(mesh)
 return {ctx,texture,mat,img:new Image()}
 })
 const shadows=[contact(.54,.32),contact(.54,.32)]
 shadows.forEach(o=>s.add(o))
 const ground=()=>{
  const g=s.getObjectByName('VectorMascot')!
  ;[g.userData.lR,g.userData.lL].forEach((l,i)=>{
   const foot=g.localToWorld(l.tip.clone()),o=shadows[i]
   const lift=Math.max(0,foot.y-.012)
   o.position.set(foot.x,.008,foot.z)
   o.material.opacity=.79*(1-T.MathUtils.smoothstep(lift,0,.21))
   o.scale.setScalar(1+Math.min(.3,lift*2))
   o.visible=o.material.opacity>.001
  })
 }
 const paint=async(t:number,film=false)=>{
 const g=s.getObjectByName('VectorMascot')!,head=g.getObjectByName('ricHead')!,p=g.userData.pose as ToonPose
 g.updateWorldMatrix(true,true);c.updateMatrixWorld()
 const world=(v:T.Vector3)=>g.localToWorld(v.clone())
 const {hips,shR,shL,aR,aL,lR,lL}=g.userData
 const hip=world(hips),hc=head.getWorldPosition(V(0,0,0))
 const project=(v:T.Vector3)=>v.clone().project(c)
 const root=project(hip),crown=project(hc)
 const scale=g.getWorldScale(V(0,0,0)).x*h/(200*Math.tan(c.fov*Math.PI/360)*-hip.clone().applyMatrix4(c.matrixWorldInverse).z)
 const point=(v:T.Vector3):P=>[(v.x-root.x)*w*.5/scale,(root.y-v.y)*h*.5/scale]
 const rel=(v:T.Vector3)=>point(project(world(v)))
 const dir=c.position.clone().sub(hip).applyQuaternion(g.getWorldQuaternion(new T.Quaternion()).invert())
 const yaw=Math.atan2(dir.x*-1,dir.z)*180/Math.PI
 const shoulders=[shR,shL].map(rel)
 const wh=[world(aR.tip),world(aL.tip)]
 const hands=wh.map(q=>point(project(q)))
 const wf=[world(lR.tip),world(lL.tip)]
 const feet=wf.map(q=>point(project(q)))
 const e=(a:number,b:number)=>T.MathUtils.smoothstep(t,a,b)
 const asleep=e(14.27,15.57)-e(17.51,18.19),shock=e(17.54,17.79)
 
 const b:Body={head:point(crown),yaw,shoulders,hands,feet,
 elbows:[aR,aL].map(a=>rel(a.joint)),
 knees:[lR,lL].map(a=>rel(a.joint)),
 face:{mood:'Scared',to:'Shocked',weight:shock,blink:Math.max(asleep,p.face?.eyes==='arc'&&asleep<.15?1:0),turn:yaw+head.rotation.y*57,roll:-head.rotation.z*57,nod:Math.sin(head.rotation.x)*7,hair:head.children[0].rotation.z*35,talk:shock*(1-e(18.13,18.8))*.6},
 lean:Math.atan2(shoulders[0][0]+shoulders[1][0],-shoulders[0][1]-shoulders[1][1])*57,
 hem:head.children[0].position.y*55,sleeve:head.children[0].rotation.z*11,squash:1-head.scale.y,
 grips:t>9.5&&t<12.22?['grip','grip']:t>17.6?['wave','wave']:['loose','loose']}
 if(act){
  const {face,grips,...details}=act(t)
  const {turn,roll,nod,hair}=b.face
  b.face={turn,roll,nod,hair,...face}
  b.grips=grips
  Object.assign(b,details)
 }else{
 if(asleep>.01&&t<17.55){
 b.face.to='Neutral';b.face.weight=asleep
 b.face.blink=asleep
 }
 if(film){
 const pulse=(a:number,d:number,l:number,r:number)=>e(a,d)-e(l,r)
 const sleep=pulse(5.64,6.64,8.13,8.7)+pulse(14.7,15.49,17.53,17.74)+pulse(42.56,43.39,45.91,46.33)
 const relief=pulse(31.81,32.53,33.84,34.43)
 const alert=pulse(17.54,17.79,18.48,19.91)+pulse(34.42,34.83,35.42,36.55)+pulse(45.82,46.17,46.41,47.15)+e(57.6,57.99)
 const focus=pulse(9.88,10.51,11.41,12.32)+pulse(19.96,20.61,21.87,22.79)+pulse(27.84,28.71,30.66,31.8)+pulse(37.05,37.68,40.8,41.4)
 const blink=[2.41,5.32,10.92,13.56,19.39,22.12,28.06,30.78,35.94,40.99,42.18,46.45,48.84,52.54,56.68].reduce((v,a)=>v+pulse(a,a+.065,a+.091,a+.167),0)
 b.face.to=sleep>0?'Neutral':relief>0?'Happy':focus>0?'Determined':'Shocked'
 b.face.weight=Math.max(sleep,relief,alert,.65*focus)
 b.face.blink=Math.max(blink,sleep)
 b.face.talk=.52*pulse(17.6,17.94,18.16,18.8)+.42*pulse(57.78,58.11,58.53,59.55)
 const grip=(t>9.5&&t<12.22)||(t>19.92&&t<22.42)||(t>28.83&&t<31.6)||(t>37.12&&t<40.93)||(t>49.1&&t<57.47)
 b.grips=grip?['grip','grip']:alert>.54?['wave','wave']:['loose','loose']
 b.hem=(b.hem||0)+1.6*Math.sin(t*1.96+.34)+2*alert
 b.sleeve=(b.sleeve||0)+1.2*Math.sin(2*t-.4)+1.8*alert
 }
 }
 const parts=layers(b)
 const trace=[hips,shR,shL,aR.joint,aL.joint,aR.tip,aL.tip,lR.joint,lL.joint,lR.tip,lL.tip,head.position].flatMap(v=>world(v).toArray())
 const x=(root.x+1)*w/2,y=(1-root.y)*h/2
 const anchors=[root,crown,project(wh[0].clone().lerp(wh[1],.5))]
 const floor=project(wf[0].clone().lerp(wf[1],.5))
 if(!lit)wf.forEach((f,i)=>{shadows[i].position.set(f.x,.008,f.z);shadows[i].visible=f.y<.09})
 if(film&&[root,crown,...anchors].every(a=>a.y < -1-100*scale/h || a.z>1))return trace
 if(lit){
  rig.update(t,hip,hc,b,[world(shR),world(shL),world(aR.joint),world(aL.joint),...wh,world(lR.joint),world(lL.joint),...wf,hc,hip],b.face.turn!*Math.PI/180)
 }
 const size=[scale,scale*T.MathUtils.clamp(hip.distanceTo(c.position)/hc.distanceTo(c.position),.9,1.13),scale]
 // Keep the face centred at its own pivot when head depth differs from hip depth.
 await Promise.all([parts.body,parts.face,parts.hands].map(async(part,i)=>{
 const {img,ctx,texture,mat}=cards[i]
 const u=mat.uniforms,a=anchors[i]
 u.unit.value=size[i]
 u.origin.value.set(x+(scale-size[i])*b.head[0],h-y-(scale-size[i])*b.head[1])
 u.bias.value=i===2?.0005:0
 u.z.value=a.z-(i===2?.001:0);u.y0.value=a.y
 u.slope.value=i===0&&Math.abs(floor.y-root.y)>.08?T.MathUtils.clamp((floor.z-root.z)/(floor.y-root.y),-.01,.01):0
 const drawScale=w>=1000?1.25:2
 const str=svg(wrap(part,x+(scale-size[i])*b.head[0],y+(scale-size[i])*b.head[1],0,size[i],size[i]),'0 0 '+w+' '+h,w*drawScale,h*drawScale)
 const uri=URL.createObjectURL(new Blob([str],{type:'image/svg+xml'}))
 try{img.src=uri;await img.decode();ctx.clearRect(0,0,w,h);ctx.drawImage(img,0,0,w,h);texture.needsUpdate=true}finally{URL.revokeObjectURL(uri)}
 }))
 masked.value=!!net?.visible
 if(masked.value){
  // The side, rear and open front panels all inherit the source transforms.
  for(const {source,copy} of patches){
   copy.matrix.copy(source.matrixWorld)
   copy.matrixWorldNeedsUpdate=true
   copy.material.uniforms.fade.value=(source.material as T.Material).opacity
  }
  const rt=gl.getRenderTarget()
  gl.setRenderTarget(mask);gl.render(netScene,c);gl.setRenderTarget(rt)
 }
 const hidden:T.Object3D[]=[]
 s.traverseVisible(o=>{if(o===net||(o as T.Points).isPoints||((o as T.Mesh).material as T.Material)?.transparent){hidden.push(o);o.visible=false}})
 const auto=gl.autoClear,bg=s.background,sh=gl.shadowMap.enabled,prev=s.overrideMaterial
 try{
 gl.autoClear=false;gl.shadowMap.enabled=false;s.background=null
 gl.clearDepth();s.overrideMaterial=inkDepth;gl.render(s,c);gl.render(overlay,lens)
 }finally{gl.autoClear=auto;gl.shadowMap.enabled=sh;s.overrideMaterial=prev;s.background=bg;hidden.forEach(o=>o.visible=true)}
 return trace
 }
 return Object.assign(paint,{ground,hideGround:()=>shadows.forEach(o=>o.visible=false)})
}
