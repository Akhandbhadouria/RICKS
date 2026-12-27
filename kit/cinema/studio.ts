import * as T from 'three'
import {PostChain,type FX} from '../film/postfx'
export const nightFX:FX={
 toneMapping:T.ACESFilmicToneMapping,exposure:1.08,
 ao:{radius:.24,distanceFalloff:1,thickness:.085,scale:1,blend:.44,charShaders:true},
 bloom:{strength:.125,radius:.38,threshold:.96},
 dof:{aperture:.0018,maxblur:.005,bgOnly:true},
 grade:{sat:.99,vib:.07,contrast:.12,lift:[.01,.009,.027],gain:[1,.995,.994],shadowTint:[-.022,.004,.055],hiTint:[.04,.014,-.028],split:.57,vignette:.21,vigColor:[.039,.034,.11],gamma:1.015}
}
export function studio(gl:T.WebGLRenderer,s:T.Scene,c:T.PerspectiveCamera,w:number,h:number,fx=nightFX){
 gl.toneMapping=fx.toneMapping!;gl.toneMappingExposure=fx.exposure!
 const chain=new PostChain(gl,s,c,w,h,fx)
 return (distance:number)=>chain.render(distance)
}
export function seeded(seed:number){return ()=>((seed=seed*16807%2147483647)/2147483647)}
export function scatter(n:number,w:number,h:number,min:number,seed=13){
 const rnd=seeded(seed),p:number[][]=[]
 for(let i=0;i<40*n&&p.length<n;i++){
 const x=rnd()*w,y=rnd()*h
 if(!p.some(([a,b])=>(a-x)**2+(b-y)**2<min*min))p.push([x,y])
 }
 return p
}
export function surfaceCanvas(w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void){
 const el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d')!)
 const m=new T.CanvasTexture(el);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;m.wrapS=m.wrapT=T.RepeatWrapping;return m
}
const cache=new Map<string,T.MeshStandardMaterial>()
export function finish(kind:'oak'|'cloth'|'plaster'|'steel',seed=1){
 const id=kind+seed;if(cache.has(id))return cache.get(id)!
 const rng=seeded(seed),oak=kind==='oak',cloth=kind==='cloth',steel=kind==='steel'
 const map=surfaceCanvas(512,512,c=>{
 c.fillStyle=oak?'#dcb391':cloth?'#ebefed':'#dedfe4';c.fillRect(0,0,512,512)
 const p=c.getImageData(0,0,512,512)
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
 const yy=y+6*Math.sin(.02454*x+seed)+3*Math.sin(.049*x+.07*y)
 const g=oak?13*Math.sin(yy*.41)+6*Math.cos(yy*2.2)+7*Math.sin(yy*.084):cloth?10*Math.cos(x*1.57)+12*Math.sin(y*1.57):steel?8*Math.sin(y*2):6*Math.cos(.03*x+.04*y)
 for(let k=0;k<3;k++)p.data[4*(y*512+x)+k]+=g+(rng()-.5)*26
 }
 c.putImageData(p,0,0)
 if(oak||steel)for(let i=0;i<280;i++){c.fillStyle=i%4?'#33132424':'#ffefd947';c.fillRect(rng()*512,rng()*512,rng()*85,.3+rng())}
 if(cloth&&seed===8)for(const y of [16,31,480,495]){c.fillStyle='#f5fee1';c.fillRect(0,y,512,6)}
 })
 const bump=map.clone();bump.colorSpace=T.NoColorSpace;bump.needsUpdate=true
 const m=new T.MeshStandardMaterial({map,bumpMap:bump,bumpScale:steel?.002:cloth?.009:.014,metalness:steel?.84:0,roughness:steel?.28:oak?.52:.91})
 cache.set(id,m);return m
}
export function contact(width:number,depth:number){
 const map=surfaceCanvas(128,128,c=>{const g=c.createRadialGradient(64,64,1,64,64,64);g.addColorStop(0,'#190e27ed');g.addColorStop(.55,'#190e2768');g.addColorStop(1,'#190e2700');c.fillStyle=g;c.fillRect(0,0,128,128)})
 const o=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.73}))
 o.rotation.x=-Math.PI/2;return o
}
