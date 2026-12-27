import * as T from 'three'
import type {Body,P} from './art'
import {nightFX} from '../../../cinema/studio'

// An object-space, matte normal tile. Each articulated region maps into this
// texture independently, so outlines and facial lines never emboss the surface.
function normalTile(){
 const n=128,a=new Uint8Array(n*n*4)
 for(let i=0;i<n*n;i++){
  const v=new T.Vector3((i%n+.5)/64-1,(Math.floor(i/n)+.5)/64-1,0)
  v.z=Math.sqrt(Math.max(.09,1-v.lengthSq()));v.normalize()
  a.set([...v.toArray().map(x=>Math.round(127.5*(1+x))),255],4*i)
 }
 const map=new T.DataTexture(a,n,n);map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 return map
}
export function lighting(s:T.Scene,c:T.PerspectiveCamera,gl:T.WebGLRenderer){
 const vec=()=>new T.Vector3(),color=()=>new T.Color(0)
 const dirs=s.children.filter(o=>o instanceof T.DirectionalLight) as T.DirectionalLight[]
 const key=dirs.find(o=>o.castShadow)
 const points=s.children.filter(o=>o instanceof T.PointLight) as T.PointLight[]
 // A second, short-range depth pass resolves occlusion of indirect skylight
 // by nearby objects even when the room shell fully blocks the sun.
 const local=new T.WebGLRenderTarget(512,512,{depthTexture:new T.DepthTexture(512,512)})
 const localCam=new T.OrthographicCamera(-3,3,3,-3,.01,12)
 const depthMat=new T.MeshDepthMaterial({side:T.DoubleSide,colorWrite:false})
 function nearby(center:T.Vector3){
  const rt=gl.getRenderTarget(),bg=s.background,override=s.overrideMaterial,sh=gl.shadowMap.enabled
  const hidden:T.Object3D[]=[]
  localCam.position.copy(center).addScaledVector(u.sunDir.value[0],6)
  localCam.lookAt(center);localCam.updateMatrixWorld()
  u.localMatrix.value.multiplyMatrices(localCam.projectionMatrix,localCam.matrixWorldInverse)
  try{
   s.traverseVisible(o=>{
    if(o instanceof T.Points||o instanceof T.Mesh&&(!o.castShadow||o.material.transparent||
     (o.geometry.boundingSphere?.radius??0)>10)){
      hidden.push(o);o.visible=false
    }
   })
   s.background=null;s.overrideMaterial=depthMat;gl.shadowMap.enabled=false
   gl.setRenderTarget(local);gl.render(s,localCam)
  }finally{
   hidden.forEach(o=>o.visible=true);gl.setRenderTarget(rt)
   s.background=bg;s.overrideMaterial=override;gl.shadowMap.enabled=sh
  }
 }
 const u={
  localZ:{value:local.depthTexture},localMatrix:{value:new T.Matrix4()},
  tile:{value:normalTile()},cameraBasis:{value:new T.Matrix3()},unproject:{value:new T.Matrix4()},
  keyDepth:{value:null as T.Texture|null},keyMatrix:{value:new T.Matrix4()},texel:{value:0},
  sky:{value:color()},ground:{value:color()},bounce:{value:color()},toneMappingExposure:{value:1},
  lampPos:{value:[vec(),vec()]},lampRGB:{value:[color(),color()]},fall:{value:[new T.Vector2(),new T.Vector2()]},
  sunDir:{value:[vec(),vec()]},sunRGB:{value:[color(),color()]},
  turn:{value:new T.Vector2()},bones:{value:Array.from({length:12},vec)},
  splitDark:{value:vec().fromArray(nightFX.grade!.shadowTint)},splitLight:{value:vec().fromArray(nightFX.grade!.hiTint)}
 }
 // Fixed world-space diffuse probe rays. Only nearby opaque set surfaces can
 // bounce light. Smooth changing surface footprints without delaying key light.
 const rays=Array.from({length:18},(_,i)=>{
  const y=(i+.5)/9-1,r=Math.sqrt(1-y*y)
  return new T.Vector3(Math.cos(i*2.4)*r,y,Math.sin(i*2.4)*r)
 })
 const ray=new T.Raycaster(undefined,undefined,.035,2.6)
 let last=-100
 function update(t:number,hip:T.Vector3,hc:T.Vector3,b:Body,depths:T.Vector3[],headTurn:number){
  u.cameraBasis.value.setFromMatrix4(c.matrixWorld)
  u.unproject.value.multiplyMatrices(c.matrixWorld,c.projectionMatrixInverse)
  u.toneMappingExposure.value=gl.toneMappingExposure
  u.turn.value.set(Math.sin(headTurn),Math.sin(b.yaw*Math.PI/180))
  const depth=(v:T.Vector3)=>-v.clone().applyMatrix4(c.matrixWorldInverse).z
  const joints:P[]=[...b.shoulders,...b.elbows,...b.hands,...b.knees,...b.feet,b.head,[0,0]]
  joints.forEach(([x,y],i)=>u.bones.value[i].set(x,-y,depth(depths[i])))
  const surfaces:T.Mesh[]=[]
  u.sky.value.setScalar(0);u.ground.value.setScalar(0)
  s.traverseVisible(o=>{
   if(o instanceof T.HemisphereLight||o instanceof T.AmbientLight){
    u.sky.value.add(o.color.clone().multiplyScalar(o.intensity))
    u.ground.value.add((o instanceof T.HemisphereLight?o.groundColor:o.color).clone().multiplyScalar(o.intensity))
   }
   if(o instanceof T.Mesh&&o.material.color&&!o.material.transparent&&o.castShadow)surfaces.push(o)
  })
  const probe=hip.clone().lerp(hc,.63),sum=color()
  for(const r of rays){
   ray.set(probe,r)
   const hit=ray.intersectObjects(surfaces,false)[0]
   if(hit)sum.add((hit.object as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>).material.color.clone().multiplyScalar((1-hit.distance/2.6)/rays.length))
  }
  u.bounce.value.lerp(sum,t>last&&t-last<.16?1-Math.exp(-10*(t-last)):1);last=t
  if(key?.shadow.map){
   u.keyDepth.value=key.shadow.map.texture;u.keyMatrix.value.copy(key.shadow.matrix)
   u.texel.value=1/key.shadow.mapSize.x
  }
  ;[key,dirs.find(o=>o!==key)].forEach((o,i)=>{
   if(!o)return
   u.sunDir.value[i].subVectors(o.getWorldPosition(vec()),o.target.getWorldPosition(vec())).normalize()
   u.sunRGB.value[i].copy(o.color).multiplyScalar(o.visible?o.intensity:0)
  })
  if(key)nearby(probe)
  points.slice(0,2).forEach((o,i)=>{
   o.getWorldPosition(u.lampPos.value[i])
   u.lampRGB.value[i].copy(o.color).multiplyScalar(o.visible?o.intensity:0)
   u.fall.value[i].set(o.distance,o.decay)
  })
 }
 return {u,update}
}
export const shade=`
#include <packing>
#include <tonemapping_pars_fragment>
uniform sampler2D tile,keyDepth,localZ;
uniform mat4 localMatrix;
uniform mat4 unproject,keyMatrix;
uniform mat3 cameraBasis;
uniform vec3 sky,ground,bounce,sunDir[2],sunRGB[2],lampPos[2],lampRGB[2],bones[12],splitDark,splitLight;
uniform vec2 turn,fall[2],origin;
uniform float texel,unit;
uniform int layer;
float shadowAt(vec3 p){
 if(texel==0.)return 1.;
 vec3 q=(keyMatrix*vec4(p,1.)).xyz;
 if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return 1.;
 float light=0.;
 for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){
  float d=unpackRGBAToDepth(texture2D(keyDepth,q.xy+vec2(i,j)*texel*1.6));
  light+=smoothstep(-.00008,.00008,d-q.z+.00018);
 }
 return light/25.;
}
vec3 segment(vec2 p,vec3 a,vec3 b){
 vec2 d=b.xy-a.xy;
 return mix(a,b,clamp(dot(p-a.xy,d)/max(.01,dot(d,d)),0.,1.));
}
vec3 lit(vec3 art,vec2 uv){
 vec2 p=(gl_FragCoord.xy-origin)/unit;
 vec3 anchor=bones[11];
 vec2 coord=(p-vec2(0.,42.))/vec2(39.,62.);
 float ink=max(art.r,max(art.g,art.b)),limb=0.;
 if(layer==1){
  anchor=bones[10];p-=anchor.xy;
  bool hair=art.r>art.b*1.65;
  coord=hair?(p-vec2(0.,24.))/vec2(61.,52.):p/vec2(54.,54.);
  coord.x+=turn.x*.19;
 }else{
  coord.x+=turn.y*.2;
  float best=1e4;
  for(int i=0;i<2;i++){
   for(int j=0;j<3;j++){
    int k=i+(j==2?6:2*j);
    vec3 a=segment(p,bones[k],bones[k+2]);
    float d=length(p-a.xy);
    if(d<best&&(layer==2||d<7.3)){
     best=d;anchor=a;coord=(p-a.xy)/(layer==2?15.:8.);
     limb=1.-smoothstep(4.,7.2,d);
    }
   }
  }
 }
 vec3 local=normalize(texture2D(tile,clamp(coord*.48+.5,.005,.995)).xyz*2.-1.);
 vec3 N=normalize(cameraBasis*vec3(local.xy*.74,local.z+.20));
 vec3 V=cameraBasis[2];
 vec4 farP=unproject*vec4(uv*2.-1.,1.,1.);
 
 // The overlay uses an orthographic camera. Recover the perspective eye
 // from the original inverse view-projection instead of the overlay.
 vec4 eye=unproject*vec4(0.,0.,1.,0.);
 vec3 E=eye.xyz/eye.w,ray=farP.xyz/farP.w-E;
 vec3 pos=E+ray*anchor.z/max(.01,-dot(ray,V));
 vec3 ambient=mix(ground,sky,.63+.32*N.y);
 vec3 irradiance=.46*ambient+.30*bounce*(sky+ground);
 vec3 edge=vec3(0.);
 float vis=shadowAt(pos);
 vec3 q=(localMatrix*vec4(pos,1.)).xyz*.5+.5;
 float openSky=0.;
 for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){
  float dz=texture2D(localZ,q.xy+vec2(i,j)*.005).r-q.z;
  openSky+=smoothstep(-.003,.001,dz)/25.;
 }
 irradiance*=mix(.74,1.,openSky);
 // Diffuse fill follows the key hue, with far less energy than direct sun.
 vis+=.34*(1.-vis)*openSky;
 for(int i=0;i<4;i++){
  vec3 L,C;
  if(i<2){L=sunDir[i];C=sunRGB[i]*(i==0?vis:1.);}
  else{
   int j=i-2;
   vec3 delta=lampPos[j]-pos;
   float d=max(.45,length(delta));L=delta/d;
   float a=fall[j].x>0.?pow(max(0.,1.-pow(d/fall[j].x,4.)),2.):1.;
   C=lampRGB[j]*a/pow(d,fall[j].y);
  }
  float nd=dot(N,L);
  float cel=.44*max(nd,0.)+.56*smoothstep(-.12,.49,nd);
  irradiance+=C*(.046+.45*cel);
  edge+=C*smoothstep(.04,.62,-dot(V,L))*smoothstep(.32,.9,nd)*smoothstep(.42,.86,length(coord));
 }
 vec3 light=sRGBTransferOETF(vec4(ACESFilmicToneMapping(irradiance*1.22),1.)).rgb;
 vec3 tone=art*min(vec3(1.18),light*1.085);
 // Lift dark textile and hair midtones only where the light actually reaches them.
 tone+=smoothstep(.035,.14,ink)*(1.-smoothstep(.46,.75,ink))*.058*max(light-.67,0.)*3.;
 float y=dot(tone,vec3(.213,.715,.072));
 tone+=.23*art*(splitDark*(1.-smoothstep(0.,.55,y))+splitLight*smoothstep(.45,1.,y));
 tone+=.055*min(edge,vec3(1.))*smoothstep(.02,.22,ink);
 tone+=limb*(1.-smoothstep(.0,.05,ink))*(.025*light+.018*min(edge,vec3(1.)));
 return clamp(tone,0.,1.);
}
`
