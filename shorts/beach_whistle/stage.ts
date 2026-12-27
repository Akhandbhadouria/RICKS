import {beachFloor,foam,water,frond} from './tide'
import {scatter} from '../../kit/cinema/studio'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export const V=(...p)=>new T.Vector3(...p),pi=Math.PI
export function put(g,a,x=0,y=0,z=0){a.position.set(x,y,z);g.add(a);return a}
export const group=(g,...p)=>put(g,new T.Group(),...p)
export function mesh(g,geo,col,...p){
 const m=put(g,new T.Mesh(geo,col?.isMaterial?col:new T.MeshStandardMaterial({color:col,roughness:.64})),...p)
 m.castShadow=true;m.receiveShadow=true;return m
}
export const box=(g,x,y,z,w,h,d,c,r=.03)=>mesh(g,new RoundedBoxGeometry(w,h,d,3,r),c,x,y,z)
export function ball(g,x,y,z,w,h,d,c){let a=mesh(g,new T.SphereGeometry(1,28,20),c,x,y,z);a.scale.set(w,h,d);return a}
export const cyl=(g,x,y,z,r,b,h,c)=>mesh(g,new T.CylinderGeometry(r,b,h,40),c,x,y,z)
export function rod(g,a,b,r,col){let A=V(...a),B=V(...b),d=B.clone().sub(A),m=cyl(g,...A.lerp(B,.5).toArray(),r,r,d.length(),col);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m}
export function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
export function label(g,x,y,z,w,h,words,bg,fg){
 const map=paint(768,384,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='900 165px Arial';c.fillText(words,W/2,H/2,710)})
 return mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
}
export function stage(s){
 let seed=528;const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 s.fog=new T.FogExp2(0xb4e5ed,.026)
 const sky=paint(8,1024,(c,w,h)=>{let a=c.createLinearGradient(0,0,0,h);for(const [i,col] of [[0,'#008ad3'],[.45,'#15a8ed'],[.505,'#fffcde'],[1,'#abe0e2']])a.addColorStop(i,col);c.fillStyle=a;c.fillRect(0,0,w,h)})
 sky.mapping=T.EquirectangularReflectionMapping
 s.background=sky
 const key=put(s,new T.DirectionalLight(0xffeed7,2.05),-5,9,5);key.castShadow=true;key.shadow.mapSize.setScalar(2048)
 Object.assign(key.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.01,far:40});key.shadow.normalBias=.012;key.shadow.bias=-.0002
 put(s,new T.HemisphereLight(0xe2faff,0xffdbbe,1.48),0,5,0)
 put(s,new T.DirectionalLight(0xffedba,1.15),4,5,-6)
 const grain=paint(512,512,(c,w,h)=>{c.fillStyle='#edbe84';c.fillRect(0,0,w,h);for(let i=0;i<85000;i++){c.fillStyle=rnd()>.45?'#ad633641':'#fff9bdab';c.fillRect(rnd()*w,rnd()*h,1.7,1.7)}})
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(15,10)
 beachFloor(s,grain)
 const sand=new T.MeshStandardMaterial({map:grain.clone(),bumpMap:grain.clone(),bumpScale:.012,color:0xdba678})
 sand.map.repeat.set(1,1);sand.bumpMap.repeat.set(1,1)
 const sea=new T.PlaneGeometry(120,82,280,260);sea.rotateX(-pi/2)
 const v=sea.attributes.position,colors=[]
 for(let i=0;i<v.count;i++){
  let x=v.getX(i),z=v.getZ(i)-42.62,d=Math.max(0,-z-1.65),f=Math.sin(z*11+Math.sin(3*x))+Math.sin(z*21-x*3)
  v.setY(i,.025*f*Math.min(1,d*.5)+.045*Math.sin(x*2+z*6))
  const c=new T.Color(0x43ebcc).lerp(new T.Color(0x0063ad),1-Math.exp(-d*.091)).multiplyScalar(.87+.105*f)
  colors.push(c.r,c.g,c.b)
 }
 sea.setAttribute('color',new T.Float32BufferAttribute(colors,3));sea.computeVertexNormals()
 const ocean=mesh(s,sea,new T.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.06}),0,-.04,-42.62);ocean.castShadow=false
 water(ocean.material)
 const spots=[]
 for(let i=0;i<840;i++){
  const x=rnd()*31-15,z=i<470?-1.97+.1*Math.sin(x*3)-rnd()*.35:-2.5-rnd()*17
  spots.push([x,z,.04+rnd()*.23,.009+rnd()*.017,.012+rnd()*.046])
 }
 foam(s,spots)
 const shells=scatter(105,20,4,.24,97)
 for(let i=0;i<105;i++){
  rnd();rnd()
  const x=shells[i][0]-10,z=shells[i][1]-1.8
  let a=ball(s,x,.009,z,.017+rnd()*.043,.01,.023+rnd()*.034,[0xffe6cf,0xe18c59,0xe6aa63][i%3]);a.rotation.y=x
 }
 function palm(x,z,h,lean){
 const p=group(s,x,0,z);p.rotation.z=lean
 for(let i=0;i<14;i++)cyl(p,0,h*i/14,0,.14-.004*i,.18-.004*i,h/13,i%2?0x945534:0xb6693a)
 for(let i=0;i<13;i++){
 const a=group(p,0,h-.16,0);a.rotation.y=i*2.4
 const l=1.7+rnd()*.8,b=.6+rnd()
 frond(a,l,b,[0x176b44,0x499a38,0x76b736][i%3])
 }
 }
 palm(-4.7,-1.29,3.28,-.19);palm(5.9,-1.1,3.7,.15);palm(-6,-1,4,.15)
 for(const x of [-2.55,4.86,6.7]){
 const a=group(s,x,0,-.9)
 cyl(a,0,.88,0,.025,.026,1.75,0xf0dfc3)
 for(let j=0;j<12;j++)mesh(a,new T.ConeGeometry(1,.42,6,1,true,j*pi/6,pi/6),j%2?0xfff2ce:x<0?0xff5432:0xfbb827,0,1.64,0).material.side=T.DoubleSide
 box(a,0,.21,0,1.34,.09,.54,0xfff6df);box(a,-.48,.46,0,.7,.08,.54,0xf36842).rotation.z=-1
 }
 for(let i=0;i<20;i++)ball(s,Math.sign(i%2-.5)*(5+rnd()*16),-.52,-21-rnd()*8,2+rnd()*4,1+rnd()*2,2,i%3?0x428e7b:0x387479)
 for(let i=0;i<8;i++){
 const p=group(s,rnd()*44-22,3+rnd()*5,-24)
 for(let j=0;j<10;j++)ball(p,rnd()*4-2,rnd()*.58,0,.6+rnd()*.8,.3+rnd()*.7,.82,0xfffcf0).castShadow=false
 }
 for(const x of [-3.63,3.51]){
 const a=group(s,x,0,-14)
 ball(a,0,.057,0,.59,.127,.24,0xc84325)
 cyl(a,0,.79,0,.018,.018,1.56,0xb09976)
 for(let j of [-1,1]){
 const sail=new T.BufferGeometry();sail.setAttribute('position',new T.Float32BufferAttribute([.045*j,1.54,0,.045*j,.29,0,j*.53,.29,0],3));sail.computeVertexNormals()
 mesh(a,sail,j>0?0xfff1d9:0xffab23).material.side=T.DoubleSide}
 }
 // Small atoll and a far palm line.
 const island=group(s,-2.3,0,-17)
 ball(island,0,-.46,0,3.7,.736,1.66,0xe9ad6a)
 for(let i=0;i<20;i++)ball(island,rnd()*4.4-2.2,.15,rnd()*.7,.56,.23+rnd()*.33,.46,i%2?0x467a45:0x6d9935)
 palm(-3.8,-17,2.35,.13);palm(-2.4,-17,2.69,-.2);palm(-1.5,-17,1.82,-.23)
 const towel=group(s,-1.79,0,-.52);towel.rotation.y=.46
 box(towel,0,.015,0,.785,.026,1.9,0x068b9f)
 for(const z of [-.8,-.71,.71,.8])box(towel,0,.032,z,.774,.009,.052,0xfff9cf)
 const beachball=group(s,-1.53,.203,-1.35)
 for(let j=0;j<8;j++)mesh(beachball,new T.SphereGeometry(.204,10,25,j*pi/4,pi/4),[0xff4b39,0xfffbee,0x16adba,0xffbb22][j%4])
 beachball.rotation.z=1.11
 return sand
}
