// @ts-nocheck
import {jumper} from "./jumper"
import {bedding} from "./bedding"
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {buildToon} from '../../kit/character/toon/build_toon'
import * as F from '../../kit/character/toon/faces'
import {animator,ease} from './motion'
export function draw(s,c,gl,n,early=false){
const {add,mark,group,crawl,run}=animator(s,n)

const day=n>=16, V=(...a)=>new T.Vector3(...a),ink=0x21182e,blue=0x1599ac,wood=0xba6940,cream=0xffefda,red=0xf53440
gl.toneMapping=T.NeutralToneMapping
s.environment=gl.roomMap??=new T.PMREMGenerator(gl).fromScene(new RoomEnvironment()).texture;s.environmentIntensity=.38
function put(o,x,y,z,g=s){o.position.set(x,y,z);g.add(o);return o}
function shape(geo,m,x,y,z,g){let o=put(new T.Mesh(geo,m.isMaterial?m:new T.MeshStandardMaterial({color:m})),x,y,z,g);o.castShadow=o.receiveShadow=true;return o}
const box=(x,y,z,w,h,d,m,r=.02,g=s)=>shape(new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z,g)
function ball(x,y,z,a,b,d,m,g=s){let o=shape(new T.SphereGeometry(1,24,16),m,x,y,z,g);o.scale.set(a,b,d);return o}
function line(a,b,r,m,g=s){let v=V(...b).sub(V(...a)),o=shape(new T.CylinderGeometry(r,r,v.length(),12),m,...V(...a).lerp(V(...b),.5).toArray(),g);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
const glow=color=>new T.MeshBasicMaterial({color}),metal=new T.MeshStandardMaterial({color:0xddeaff,metalness:.93,roughness:.19})
put(new T.HemisphereLight(day?0xffefcc:0xb5d5ff,0x99647a,1.15),0,8,0)
let key=put(new T.DirectionalLight(day?0xffdc99:0xa3caff,2.25),5,8,4);key.castShadow=true;Object.assign(key.shadow.camera,{left:-6,right:6,top:8,bottom:-5});key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.008
put(new T.PointLight(0xff9343,17,8),-2.3,3.8,1.6)
box(0,4,-3.5,20,12,.2,day?0xfbb778:0x345385)
box(0,7.8,0,25,.2,25,0x7583ae)
for(let i=-8;i<12;i++)box(0,-.08,i*.58,22,.16,.575,i%2?0xa95739:0xb76340)
box(0,.2,-3.3,20,.4,.15,cream)
box(1,4,-3.29,3.6,4,.1,glow(day?0xffe590:0x173377))
ball(1.8,5,-3.2,.49,.49,.03,glow(0xfff8d0))
for(let i=0;i<60;i++)ball(-.7+(i*.879)%3.4,2.15+(i*1.321)%3.7,-3.22,.018,.018,.01,glow(cream))
for(let i=-1;i<=1;i++){box(1+1.8*i,4,-3.1,.11,4.2,.14,cream);box(1,4+i*2,-3.1,3.75,.12,.14,cream)}
for(let j of [-1,1])for(let i=0;i<6;i++)ball(1+j*(1.62+i*.14),4,-3+.08*(i%2),.15,2.65,.15,i%2?0x633e8f:0x8450a0)
box(-2.2,1.48,-1,1.35,2.96,1.25,wood)
for(let i=0;i<5;i++){box(-2.2,.34+i*.56,-.35,1.24,.5,.12,0xe99151);ball(-2.2,.34+i*.56,-.22,.08,.08,.08,0xffcf60)}
ball(-2.2,3.22,-1,.24,.31,.24,0x188886);shape(new T.CylinderGeometry(.32,.53,.64,28),glow(0xffce70),-2.2,3.74,-1)
for(let x of [-1,1])for(let z of [-1.55,1.55]){
 line([x,0,z],[x,2.45,z],.08,metal);line([x,0,z],[x,.09,z],.17,ink);line([x,2.22,z],[x,2.39,z],.13,metal)}
box(0,2.48,0,2.42,.28,3.53,wood,.075)
box(0,2.77,0,2.35,.34,3.48,cream,.16)
box(0,3,-1.75,2.43,1.23,.14,wood,.07)
let pillow=box(0,3.11,-1.07,1.84,.42,1.11,cream,.2);pillow.rotation.x=.19
box(0,3.09,-1.07,1.86,.055,1.09,red).rotation.x=.19
let sleep=[1,4,5,15].includes(n),oil=n===2,high=n===6
let y=n===17?3.95:sleep?3.55:3.43
if(n===9){bedding(s)}else{
box(0,3.05,.72,2.43,.4,2.14,blue,.18)
const quilt=mark();box(0,(y+3.04)/2,-.15,2.34,.31+y-3.04,.51,blue,.14)
box(0,y,-.24,2.39,.16,.32,0x70e5d7,.07)
if(n===17){const edge=group(quilt,0,3.07,0);add(u=>edge.scale.y=1-.52*(1-ease((u-.13)/.68)))}
for(let i=0;i<6;i++)box(0,3.249,.31+i*.25,2.25,.008,.027,0x50c7cc)
}
let face=[F.T_HAPPY,F.T_HAPPY,F.T_SERIOUS,F.T_SURPRISED,F.T_HAPPY,F.T_SURPRISED,F.T_LOOK_UP,F.T_HAPPY,F.T_LOOK_UP,F.T_SERIOUS,F.T_HAPPY,F.T_ANGRY,F.T_CONFUSED,F.T_SERIOUS,F.T_THINKING,F.T_HAPPY,F.T_CONFUSED,F.T_SURPRISED,F.T_SURPRISED,F.T_SURPRISED][n]
if(sleep&&n!==5)face={...face,eyes:'arc',mouthOpen:.1}
// The rig faces +Z. Its anatomical right is screen left.
// Convert prop contacts back into the unscaled character coordinate system.
const atNet=[9,12,13].includes(n)
const anchor=new T.Group()
anchor.scale.setScalar(.64)
anchor.position.set(oil?.18:0,oil?0:high?2.96:atNet?2.49:2.68,oil?1.48:atNet?1.39:-.82)
anchor.rotation.y=oil?.76:0
if(sleep){
 anchor.rotation.x=-1.09
 anchor.position.set(0,3.58-1.4*Math.cos(1.09),-.93+1.4*Math.sin(1.09))
}
const local=(x,y,z)=>anchor.worldToLocal(V(x,y,z)).toArray()
const rest=[[-.41,1.33,.27],[.41,1.33,.27]]
const tuck=[[-.23,1.55,.41],[.23,1.55,.41]]
const panic=[[-.66,2.58,.29],[.67,2.48,.31]]
const poses={
 0:[[-.42,1.57,.23],[.42,1.57,.23]],
 2:[local(.53,1.32,1.83),local(.71,1.35,1.67)],
 5:panic,
 6:[local(.31,4.1,-.44),local(.31,4.45,-.44)],
 8:[[-.41,1.38,.33],[.52,2.25,.31]],
 9:[local(-.045,4.21,1.85),local(.045,3.84,1.85)],
 10:[[-.15,1.67,.42],[.15,1.67,.42]],
 11:[[-.51,2.18,.34],[.45,1.49,.32]],
 12:[local(-.34,4.04,1.86),local(.34,4.01,1.86)],
 13:[local(-.065,4.02,1.85),local(.036,3.71,1.94)],
 14:[local(-.28,3.68,-.39),local(.39,3.91,-.45)],
 16:[local(-.36,3.595,-.01),local(.36,3.595,-.01)],
 17:[local(-.32,4.117,-.01),local(.32,4.117,-.01)],
 18:panic,19:panic
}
const [handR,handL]=poses[n]??(sleep?tuck:rest)
const bend=high||atNet||oil||n===17||n===14
const hero=buildToon({hips:[0,1.21,0],turn:0,
 footR:{p:[-.22,.034,0],heading:0},footL:{p:[.22,.034,0],heading:0},
 handsWorld:true,handR,handL,
 elbowPoleR:bend?[-.55,-1,0]:[-1,-.27,.08],
 elbowPoleL:bend?[.55,-1,0]:[1,-.27,.08],face},
 {look:'ric',skin:'#fff4df',hair:'swoop',hairColor:'#46251e',outfit:'hoodie',seed:5})
anchor.add(hero);s.add(anchor)
const arms=hero.children.filter(o=>o.geometry?.type==='TubeGeometry').slice(0,2)
function reach(arm,dy,dx=0){
 const i=hero.children.indexOf(arm)
 const hand=hero.children.slice(i+2,i+6)
 const a=arm.geometry.attributes.position,base=a.array.slice(),origin=hand.map(o=>o.position.clone())
 add((u,t)=>{
  const y=dy(u,t)/.64,x=(typeof dx==='function'?dx(u,t):dx)/.64
  for(let j=0;j<a.count;j++){
    const f=Math.floor(j/11)/16
    a.setXYZ(j,base[j*3]+x*f,base[j*3+1]+y*f,base[j*3+2])
  }
  a.needsUpdate=true
  hand.forEach((o,j)=>o.position.copy(origin[j]).add(V(x,y,0)))
 })
}
if(n===17)arms.forEach(arm=>reach(arm,u=>-.54*(1-ease((u-.13)/.68))))
if(n===13)reach(arms[1],u=>-.36*(1-ease(u/.8)))
if(n===12)arms.forEach((arm,i)=>reach(arm,()=>0,u=>(i?-1:1)*.28*(1-ease(u/.31))))
if(n===11||n===19||n===5)arms.forEach((arm,i)=>reach(arm,(u,t)=>.058*Math.sin(11*t+2*i)))
if(n===9)reach(arms[0],u=>.27*(1-ease(u)))
if(n===14)reach(arms[1],(u,t)=>.085*Math.sin(t*5))

if(high)line([.31,4.04,-.44],[.31,6.03,-.44],.036,metal)
function bug(x,y,z,k,rot=0,fly=false){
if(!fly&&n<18){const spider=put(jumper(),x,y,z);spider.scale.setScalar(k);spider.rotation.z=rot;return}
let g=put(new T.Group(),x,y,z);g.scale.setScalar(k);g.rotation.z=rot;crawl(g,fly)
ball(0,0,0,.61,.55,.6,ink,g);ball(0,.29,-.56,.65,.66,.66,ink,g)
for(let j of [-1,1]){
ball(.23*j,.1,.52,.24,.28,.13,0xffffff,g);ball(.21*j,.07,.64,.102,.14,.05,ink,g)
if(fly)ball(j*.83,.83,-.24,.35,1,.1,0xb7f6ff,g).rotation.z=-j*.64
for(let i=0;i<(fly?3:4);i++){let b=[j*(1.17-i*.07),.91-i*.34,.14*i-.48];line([0,0,0],b,.069,ink,g);line(b,[j*(1.5-i*.11),.3-i*.29,.18*i-.48],.051,ink,g)}
}
if(fly)line([0,0,.5],[-.23,-1,1],.055,ink,g)
}
if(n===0)bug(.1,.23,2,.25)
if(n===1)bug(1,1.43,1.75,.185,2.93)
if(oil||n===3){for(let i=0;i<7;i++){const drip=ball(1+.07*Math.cos(i),1.43-i*.13,1.62,.023,.14,.023,0xffa012);add(u=>{if(oil){drip.visible=u>.17+i*.07;drip.position.y=1.5-i*.13-.13*u}})}
if(oil){box(.694,1.39,1.78,.22,.46,.18,0xffa014,.06).rotation.z=-1;line([.86,1.5,1.77],[1,1.55,1.61],.043,red)}
else{bug(1,.58,1.79,.18,.28);for(let i=0;i<4;i++)line([.82+i*.12,.79,1.83],[.82+i*.12,1.04+i*.08,1.83],.007,cream)}}
if(n===4)bug(.03,7.45,-.4,.25,3.14)
if(n===5||n===7){let a=n===5?4.64:6.37;const silk=line([0,7.7,-.68],[0,a,-.68],.006,glow(0xffffff));bug(0,a,-.68,.17)
const spider=s.children[s.children.length-1]
add(()=>{const v=spider.position.clone().sub(V(0,7.7,-.68));silk.position.copy(spider.position).addScaledVector(v,-.5);silk.scale.y=v.length()/(7.7-a);silk.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())})}
if(n>=6&&n<16&&!early){const top=mark();
for(let i=0;i<12;i++){let a=i*Math.PI/6;shape(new T.CylinderGeometry(.01,2.38,.92,6,1,false,a,Math.PI/6),i%2?red:0xff653e,0,5.74,0);line([0,6.2,0],[2.38*Math.sin(a),5.28,2.38*Math.cos(a)],.016,0xffcb73)}
line([0,6.18,0],[0,6.37,0],.055,metal)
if(n===6){const cap=group(top,0,6.2,0);add(u=>{let f=.1+.9*ease((u-.1)/.37);cap.scale.set(f,1.05-.05*f,f)})}
if(n===8)bug(.04,5.24,2.44,.19,-.88)
}
if(n>=9&&n<18&&!early){const net=mark();
const mesh=new T.MeshBasicMaterial({color:0xfffaff,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide})
for(let j of [-1,1]){
box(j*1.34,3.85,0,.01,2.9,3.74,mesh)
const panel=mark();let gap=n===12?.34:0
if(n!==17)box(j*(.67+gap/2),3.85,1.87,1.34-gap,2.9,.012,mesh)
if(n!==17)line([gap*j,2.4,1.87],[gap*j,5.3,1.87],.021,cream)
for(let k of [-1,1])line([j*1.34,2.4,k*1.87],[j*1.34,5.3,k*1.87],.041,cream)
if(n===9||n===12||n===13){
for(let i=1;i<32;i++)line([j*gap,2.44+i*.088,1.87],[j*1.34,2.44+i*.088,1.87],.002,cream)
for(let i=1;i<15;i++)line([j*(gap+i*(1.34-gap)/15),2.44,1.87],[j*(gap+i*(1.34-gap)/15),5.29,1.87],.002,cream)
}
if(n===12){const cloth=group(panel,j*1.34,0,0);add(u=>cloth.scale.x=1+.28*(1-ease(u/.31)))}
for(let i=1;i<33;i++)line([j*1.34,2.44+i*.085,-1.87],[j*1.34,2.44+i*.085,1.87],.003,cream)
}
if(n===9){const mesh=group(net,0,5.3,0);add(u=>mesh.scale.y=.04+.96*ease(u/.48))}
if(n===13){const zip=mark();box(0,3.83,1.9,.13,.22,.08,metal);box(0,3.71,1.96,.07,.21,.04,red);const pull=group(zip);add(u=>pull.position.y=-.36*(1-ease(u/.8)))}
if(n===11||n===12)bug(n===11?.29:0,3.81,n===11?.22:2.04,.114,.39,true)
if(n===14){const light=mark();line([.35,3.85,-.48],[.59,4.17,-.29],.059,ink);ball(.59,4.17,-.29,.105,.11,.11,glow(0xffed99));put(new T.PointLight(0xffdd66,2,2),.7,4.3,-.21);const lamp=group(light);add((u,t)=>lamp.position.y=.085*Math.sin(t*5))}
}
if(n===16||n===17){let lump=ball(.32,3.23,.66,.31,.18,.33,blue);add((u,t)=>{lump.position.x=.46*Math.sin(7*u);lump.scale.y=.035+.17*ease(u*4)*(.7+.3*Math.cos(t*12))})}
if(n>=18){
box(.19,3.54,.57,1.57,.59,.99,cream,.26).rotation.z=.15
ball(.23,3.58,1.037,.65,.144,.078,ink).rotation.z=.15
for(let i=0;i<65;i++){let x=(i*.417%1.12)-.33;ball(x,3.55+x*.15+.075*Math.sin(i*8),1.11+.04*Math.cos(i),.049,.06,.05,0xffeab5)}
for(let i=0;i<(n===18?6:95);i++)bug((i*.371%1.57)-.65, i<6?3.52+.09*Math.sin(i):3.3+.033*Math.sin(i),i<6?1.21:1.22+i*.419%.54,.046,i*.64)
}
let [x,h,z,a,b,d]=[
[2.8,1.18,8.5,0,2.31,0],[1.36,.74,3.21,.99,1.57,1.6],[2.26,1.57,4.45,.52,1.15,1.63],[1.21,.65,3.22,1,.68,1.67],
[.5,5.98,4.9,0,5.78,0],[.43,5.88,.8,0,3.98,-.54],[2,3.86,9.85,0,4.36,0],[.34,7.24,2.25,0,6.54,0],[.8,5.17,4.9,0,5.06,2.16],
[3.6,4.6,8.51,0,3.89,0],[.5,4.44,1.68,0,4,-.75],[.47,4.01,1.74,.1,3.96,-.12],[.15,4.08,4.08,0,3.96,1.76],[.34,4.04,3.57,0,3.89,1.81],[-.16,4.08,2.48,.15,4.12,-.62],[.63,5.72,.44,0,3.57,-.91],
[1,5.22,3.34,0,3.81,0],[.05,4.48,1.93,0,4.18,-.52],[.36,4.1,2.14,.23,3.56,1.1],[.34,4.46,3.58,0,3.88,.21]][n]
c.position.set(x,h,z);c.lookAt(a,b,d);c.updateProjectionMatrix();return run(c,anchor,hero)
}
