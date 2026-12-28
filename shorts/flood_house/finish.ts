import * as T from 'three'
import {RealWorld} from '../../kit/real/world'
import {ramp} from './layout'

// Physical tile 3.84 x 1.92 m. Generate once per tab, never from render order.
export function masonry(brick:boolean){
 const w=2048,h=1024,N=w*h,albedo=new Uint8Array(N*4),packed=new Uint8Array(N*4),normal=new Uint8Array(N*4)
 let seed=317
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const field=Float32Array.from({length:65536},rand)
 function noise(x:number,y:number){
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
  const a=(i&255)+256*(j&255),b=((i+1)&255)+256*(j&255)
  return (field[a]*(1-u)+field[b]*u)*(1-v)+(field[(a+256)&65535]*(1-u)+field[(b+256)&65535]*u)*v
 }
 const sat=(v:number)=>Math.min(255,Math.max(0,v))
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=4*(x+y*w),grain=rand()-.5,m=noise(x/32,y/32),p=noise(x/6,y/6),a=x+5*(p-.5),b=y+3*(noise(x/8,y/8)-.5)
  const row=Math.floor(b/64),u=a+(row&1)*128,v=b-row*64,k=Math.floor(u/256),id=field[(k&7)+8*(row&15)]
  const d=Math.min(v,64-v,128-Math.abs(u-k*256-128))+grain*2
  const t=brick?ramp(d,1,5):1
  const crack=Math.abs(x-(brick?682:275)-24*noise(x/25,y/64)-9*p)<.95&&y>260&&y<486
  const value=(.73+.27*m+.23*(p-.5)+grain*.29)*(crack?.39:1)*(rand()<.014?.5:1)
  const rgb=brick?[104+60*id,55+36*id,39+26*id]:[190,185,172]
  for(let j=0;j<3;j++)albedo[i+j]=sat((rgb[j]*t+(171-j*10)*(1-t))*value)
  albedo[i+3]=packed[i+3]=normal[i+3]=255
  packed[i]=sat(162+t*89+grain*12)
  packed[i+1]=sat(171+58*p+grain*32)
  packed[i+2]=sat((brick?44+134*ramp(d,0,7)+id*26:154)+grain*15+28*(p-.5)-(crack?65:0))
 }
 for(let i=0;i<N;i++){
  const z=(o:number)=>packed[4*((i+N+o)%N)+2]
  normal[i*4]=sat(128+.74*(z(-1)-z(1)));normal[i*4+1]=sat(128+.74*(z(-w)-z(w)));normal[i*4+2]=255
 }
 function tex(a:Uint8Array<ArrayBuffer>){
  const t=new T.DataTexture(a,w,h);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t
 }
 const map=tex(albedo),detail=tex(packed);map.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshStandardMaterial({map,normalMap:tex(normal),roughnessMap:detail,aoMap:detail,roughness:.82,displacementMap:detail,displacementScale:.008,displacementBias:-.006})
 // Combine height bumps with tangent normals explicitly. Three otherwise ignores bump when normalMap exists.
 mat.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <displacementmap_vertex>','transformed += normal * (texture2D(displacementMap,vDisplacementMapUv).b * displacementScale + displacementBias);')
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   float grit=texture2D(roughnessMap,vRoughnessMapUv).b;
   normal=normalize(normal-vec3(dFdx(grit),dFdy(grit),0.)*.44);`)
 }
 return mat
}
export function project(g:T.Object3D,...mats:T.Material[]){
 g.traverse(o=>{
  if(!(o instanceof T.Mesh)||!mats.includes(o.material))return
  const {position:p,uv,normal:n}=o.geometry.attributes
  for(let i=0;i<p.count;i++)uv.setXY(i,(Math.abs(n.getX(i))>.7?p.getZ(i):p.getX(i))/3.84,(Math.abs(n.getY(i))>.7?p.getZ(i):p.getY(i))/1.92)
 })
}
export function weather(world:RealWorld){
 const sky=world.skyDome.dome.material as T.ShaderMaterial
 sky.uniforms.rainCover={value:.92}
 sky.fragmentShader='uniform float rainCover; '+sky.fragmentShader.replace('float s = max',`
  if(h>0. && rainCover>.01){
   float tau=0.;vec3 ray=d/max(.14,h);
   for(int i=0;i<7;i++){
    vec3 p=ray*(1.2+.09*float(i))+vec3(uTime*1.7,3.,1.);
    tau+=smoothstep(.26,.78,.7*vn3(p)+.3*vn3(3.4*p))*.37;
   }
   c=mix(c,mix(vec3(.13,.18,.24),vec3(.69,.76,.81),exp(-tau)),rainCover*smoothstep(.0,.19,h));}
  float s = max`)
 const rain=world.air('rain',1.45)
 const layers=world.g.children.filter(o=>o instanceof T.Mesh&&o.material.uniforms?.uB&&o.material.vertexShader.includes('60.0')) as T.Mesh<T.BufferGeometry,T.ShaderMaterial>[]
 if(!layers.includes(rain))layers.push(rain)
 for(const r of layers){
  const m=r.material;m.uniforms.fadeRain={value:1}
  m.fragmentShader='uniform float fadeRain; '+m.fragmentShader.replace('a * vA','a * vA * fadeRain')
  m.vertexShader=m.vertexShader.replace('60.0','34.0')
 }
 return (f:number,scene:T.Scene,level:number)=>{
  const storm=1-ramp(f,806,1530),outside=1-ramp(f,420,465)+ramp(f,750,790)-ramp(f,800,820)+ramp(f,968,1000)
  sky.uniforms.rainCover.value=storm;world.skyDome.u.uC.value=.2+.8*storm
  for(const r of layers){r.visible=outside*storm>.001;r.material.uniforms.fadeRain.value=.64*storm*outside;r.material.uniforms.uF.value=level}
  if(scene.fog instanceof T.Fog){scene.fog.near=5+27*(1-storm);scene.fog.far=63+360*(1-storm)}
  scene.environmentIntensity=.89-.19*storm
  scene.traverse(l=>{if(l instanceof T.DirectionalLight){
   l.intensity*=1-.67*storm;l.color.lerp(new T.Color('#e2efff'),.83*storm);l.shadow.radius=2+3*storm
  }})
 }
}
