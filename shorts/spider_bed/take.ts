// @ts-nocheck
import {follow,pin,grip} from '../../kit/cinema/acting'
import {bedroom} from './night'
import {walker} from "./walker"
import {bedding} from "./bedding"
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {buildToon,disposeToon} from '../../kit/character/toon/build_toon'
import * as F from '../../kit/character/toon/faces'
import {animator,ease} from './motion'
export function draw(s,c,gl,n,early=false,cinema=false,natural=false,vectorPreview=false,film=false){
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
const fill=put(new T.HemisphereLight(day?0xffefcc:0xb5d5ff,0x99647a,1.15),0,8,0)
let key=put(new T.DirectionalLight(day?0xffdc99:0xa3caff,2.25),5,8,4);key.castShadow=true;Object.assign(key.shadow.camera,{left:-6,right:6,top:8,bottom:-5});key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.008
put(new T.PointLight(0xff9343,17,8),-2.3,3.8,1.6)
const wall=box(0,4,-3.5,20,12,.2,day?0xfbb778:0x345385)
box(0,7.8,0,25,.2,25,0x7583ae)
for(let i=-8;i<12;i++)box(0,-.08,i*.58,22,.16,.575,i%2?0xa95739:0xb76340)
box(0,.2,-3.3,20,.4,.15,cream)
const sky=box(1,4,-3.29,3.6,4,.1,glow(day?0xffe590:0x173377))
ball(1.8,5,-3.2,.49,.49,.03,glow(0xfff8d0))
for(let i=0;i<60;i++)ball(-.7+(i*.879)%3.4,2.15+(i*1.321)%3.7,-3.22,.018,.018,.01,glow(cream))
for(let i=-1;i<=1;i++){box(1+1.8*i,4,-3.1,.11,4.2,.14,cream);box(1,4+i*2,-3.1,3.75,.12,.14,cream)}
for(let j of [-1,1])for(let i=0;i<6;i++)ball(1+j*(1.62+i*.14),4,-3+.08*(i%2),.15,2.65,.15,i%2?0x633e8f:0x8450a0)
box(-2.2,1.48,-1,1.35,2.96,1.25,wood)
for(let i=0;i<5;i++){box(-2.2,.34+i*.56,-.35,1.24,.5,.12,0xe99151);ball(-2.2,.34+i*.56,-.22,.08,.08,.08,0xffcf60)}
ball(-2.2,3.22,-1,.24,.31,.24,0x188886);shape(new T.CylinderGeometry(.32,.53,.64,28),glow(0xffce70),-2.2,3.74,-1)
const legs=mark();for(let x of [-1,1])for(let z of [-1.55,1.55]){
 line([x,0,z],[x,2.45,z],.08,metal);line([x,0,z],[x,.09,z],.17,ink);line([x,2.22,z],[x,2.39,z],.13,metal)}
const supports=group(legs);const bedMark=mark();box(0,2.48,0,2.42,.28,3.53,wood,.075)
box(0,2.77,0,2.35,.34,3.48,cream,.16)
box(0,3,-1.75,2.43,1.23,.14,wood,.07)
const pillowMark=mark();let pillow=box(0,3.11,-1.07,1.84,.42,1.11,cream,.2);pillow.rotation.x=.19
box(0,3.09,-1.07,1.86,.055,1.09,red).rotation.x=.19
const cushion=group(pillowMark,0,3.11,-1.07)
const opening=ball(0,0,.53,.76,.17,.06,ink,cushion)
const eggs=Array.from({length:210},(_,i)=>{
 const a=i*2.4,r=Math.sqrt(i/210)
 return ball(.704*r*Math.cos(a),.136*r*Math.sin(a),.59+.032*(1-r),.028,.036,.031,i%4?0xffe7ae:cream,cushion)
})
const beddingBase=group(bedMark)
const duvet=box(0,3.064,.56,2.4,.38,2.48,blue,.17)
const blanket=shape(new T.PlaneGeometry(2.46,2.18,52,48),new T.MeshStandardMaterial({color:blue,side:T.DoubleSide}),0,0,0)
blanket.frustumCulled=false
const trim=box(0,3.3,0,2.35,.095,.13,0x70e5d7,.042)
const spider=put(walker(),0,0,0);spider.scale.setScalar(.16)
const climber=line([0,0,0],[0,1,0],.006,glow(cream))
const silk=line([0,0,0],[0,1,0],.009,glow(cream))
const bottle=put(new T.Group(),0,0,0)
box(0,0,0,.24,.5,.19,0xffa014,.055,bottle);box(0,0,.097,.22,.21,.01,cream,.003,bottle)
line([0,.23,0],[0,.41,0],.046,red,bottle)
const drops=Array.from({length:12},()=>ball(0,0,0,.033,.1,.022,0xffaf14))
const canopy=put(new T.Group(),0,0,0)
for(let i=0;i<12;i++){
 const a=i*Math.PI/6
 const wedge=shape(new T.CylinderGeometry(.01,2.38,.92,6,1,true,a,Math.PI/6),i%2?red:0xff653e,0,-.46,0,canopy)
 wedge.material.side=T.DoubleSide
 line([0,0,0],[2.38*Math.sin(a),-.92,2.38*Math.cos(a)],.018,0xffcb73,canopy)
}
line([0,0,0],[0,.16,0],.048,metal,canopy)
const pole=line([0,0,0],[0,1,0],.034,metal)
const net=put(new T.Group(),0,5.28,0),panels=[]
net.name='MosquitoNet'
const tex=document.createElement('canvas');tex.width=tex.height=128
const ctx=tex.getContext('2d');ctx.fillStyle='#ffffff18';ctx.fillRect(0,0,128,128);ctx.strokeStyle='#ffffffaa';ctx.lineWidth=4;ctx.strokeRect(0,0,128,128)
const mesh=new T.CanvasTexture(tex);mesh.wrapS=mesh.wrapT=T.RepeatWrapping;mesh.repeat.set(14,26)
for(const j of [-1,1]){
 const g=put(new T.Group(),1.32*j,0,1.83,net);panels.push(g)
 const m=new T.MeshBasicMaterial({map:mesh,transparent:true,depthWrite:false,side:T.DoubleSide})
 for(const [obj,w,x,z,r] of [[g,1.32,-.66*j,0,0],[net,3.66,j*1.32,0,1.571],[net,1.32,.66*j,-1.83,0]]){
 const cloth=shape(new T.PlaneGeometry(w,2.83),m,x,-1.415,z,obj);cloth.rotation.y=r;cloth.castShadow=false}
 line([0,0,0],[0,-2.83,0],.02,cream,g);line([-1.32*j,0,0],[-1.32*j,-2.83,0],.012,cream,g)
 line([0,-2.83,0],[-1.32*j,-2.83,0],.023,cream,g)
}
const fly=put(new T.Group(),0,0,0),wings=[]
ball(0,0,0,.048,.056,.126,ink,fly);ball(0,0,.099,.064,.054,.054,ink,fly)
for(const j of [-1,1]){
 ball(j*.037,.014,.128,.026,.028,.028,red,fly)
 wings.push(ball(.076*j,.064,-.043,.047,.12,.016,0xc4fcff,fly))
 for(let i=0;i<3;i++)line([0,0,.04*i],[.112*j,-.083,.1*i-.11],.005,ink,fly)
}
line([0,0,.14],[0,-.06,.246],.008,ink,fly)
const brood=Array.from({length:82},(_,i)=>{
 const g=put(new T.Group(),0,0,0)
 for(const [x,y,z,r] of [[0,.03,-.027,.045],[0,.029,.028,.037],[0,.069,-.034,.014]])shape(new T.SphereGeometry(r,8,6),r<.02?cream:ink,x,y,z,g)
 for(let j=0;j<4;j++)line([-.085,0,.035*j-.05],[.085,0,.06-.036*j],.006,ink,g)
 return g
})
const actor=put(new T.Group(),0,0,0);actor.scale.setScalar(.64)
let hero
function connect(o,a,b){
 const delta=b.clone().sub(a);o.position.copy(a).lerp(b,.5);o.scale.y=Math.max(.001,delta.length());o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize())
}
const detail=cinema?bedroom({s,c,gl,box,put,line,ball,glow,wall,sky,fill,key,metal,blanket,beddingBase,trim,spider,actor,bottle,duvet}):null
return t=>{
const {sin,cos,PI}=Math,E=(a,b)=>ease((t-a)/(b-a)),window=(a,b,d,e)=>E(a,b)-E(d,e)
const [x,y,z,u,v,w]=track(cinema?dolly:camera,t)
c.userData.focus=Math.hypot(x-u,y-v,z-w);c.position.set(x,y,z);c.lookAt(u,v,w);c.updateProjectionMatrix()
const sun=E(44.32,45.43)
for(const [obj,night,morning] of [[key,0xa3caff,0xffdc99],[fill,0xb5d5ff,0xffefcc],[sky.material,0x173377,0xffe590],[wall.material,0x345385,0xfbb778]])obj.color.set(night).lerp(new T.Color(morning),sun)
const shift=-1.88+1.88*E(.32,2.32)
supports.scale.y=1+shift/2.45;beddingBase.position.y=shift
const slumber=(film?window(42.34,43.64,45.79,46.63):0)+(natural?window(5.25,6.84,8.04,8.92)+window(14.27,15.57,17.51,18.19):window(5.72,6.86,8.64,9.09)+window(14.27,15.25,17.46,17.93)+window(42.47,43.53,45.84,46.55))
const down=natural?window(8.36,9.69,13.91,15.51):window(8.82,9.7,14.11,15.38),install=window(19.66,20.48,24.93,26.48)
const front=window(27.62,29.19,31.12,32.47)+window(36.5,37.63,40.96,42.43)
const gap=.55*window(37.48,38.16,40.24,40.85)
const raise=window(49.47,51.42,51.65,52.44),reveal=E(51.68,53.98),hatch=E(57.64,58.09)
const fear=(1-slumber)*(1-.76*window(31.9,32.58,33.91,34.43))
const recoil=(film?window(34.39,34.87,35.16,36.55)+window(57.64,58.06,58.26,59.94):0)+(natural?window(17.55,17.97,18.16,19.68):window(17.45,17.74,18.16,19.48)+window(34.42,34.81,35.19,36.46)+window(57.67,57.96,58.17,59.82))
const breath=natural?.014*sin(t*1.92)+.005*fear*sin(t*3.43):.026*sin(t*2.9)+.017*fear*sin(t*8)
duvet.position.y=3.064+shift;duvet.position.z=.56+.55*reveal;duvet.scale.z=1-.43*reveal
const lift=3.39+(cinema?.27*window(17.78,18.09,19.59,19.96):0)+.76*raise+.019*sin(t*3)+shift
trim.position.set(0,lift,-.53+.44*raise+1.31*reveal)
const pos=blanket.geometry.attributes.position
for(let i=0;i<pos.count;i++){
 const a=(i%53)/52,b=Math.floor(i/53)/48,X=(a-.5)*2.46,Z=trim.position.z*(1-b)+1.81*b
 const hump=.36*window(46.36,47,50.09,51.34)*Math.exp(-18*((X-.52*sin(t*4))**2+(Z-.73-.16*cos(t*7))**2))
 pos.setXYZ(i,X,3.26+shift+(lift-3.26-shift)*(1-b)**3-.24*Math.abs(2*a-1)**12*Math.min(1,b*8)+.024*cos(a*38+b*3+t*.43)+hump,Z)
}
pos.needsUpdate=true;blanket.geometry.computeVertexNormals();blanket.geometry.computeBoundingSphere()
cushion.position.set(.36*sin(PI*reveal),3.11+.48*reveal+.84*sin(PI*reveal),-1.07+1.49*reveal)
cushion.rotation.set(-.32*reveal,.39*sin(PI*reveal),.16*sin(reveal*5)+hatch*.026*sin(29*t))
opening.visible=reveal>.25;opening.scale.y=.17*E(53.39,54.42)
eggs.forEach((o,i)=>{o.visible=t>53.46;o.scale.set(.028,.036,.031).multiplyScalar(E(53.5,54.55)*(1-.91*E(57.68+i%11*.058,58.35+i%11*.058)))})
brood.forEach((o,i)=>{
 const p=E(57.69+i%14*.064,59.47+i%8*.075)
 o.visible=p>0;if(!o.visible)return
 const a=i*2.4;o.scale.setScalar(Math.min(1,p*12));o.position.set(.56*cos(a)*(1-p)+1.09*sin(a)*p,3.73-.444*p+.035*sin(i+t*23)+.09*sin(PI*p),1+.67*p*cos(i*7)+.12*p)
 o.rotation.y=a+.28*sin(33*t+i)
})
const [sx,sy,sz,pitch,yaw]=track(cinema?rail:route,t)
spider.visible=t<30
spider.position.set(sx,sy+.005*sin(t*25),sz)
if(cinema){
 spider.position.y+=natural?.74*window(17.55,18.13,18.24,19.62):.83*window(17.50,17.98,18.19,19.62)
 spider.position.z+=.24*window(17.27,17.75,18.11,18.96)
}
spider.rotation.set(pitch,yaw,.035*sin(t*11),'YXZ')
spider.children.forEach(o=>{if(o.name==='leg'){
 const {k,j}=o.userData,a=27*t+PI*(j+(k>0?1:0))
 o.rotation.y=k*.148*sin(a);o.rotation.z=k*.15*Math.max(0,cos(a))
}})
climber.visible=t>13.6&&t<15.12;connect(climber,V(1.44,7.68,.15),spider.localToWorld(V(0,.61,.49)))
silk.visible=t>15.27&&t<23.48
connect(silk,V(.15,7.69,-.72),spider.localToWorld(V(0,.76,-.99)))
const coat=window(9.76,10.42,11.49,12.06)
bottle.position.set(.39+.35*coat,1.36+.17*coat+.085*sin(8*t),1.82);bottle.rotation.z=-1.15*coat;bottle.scale.setScalar(window(9.77,10.04,11.72,12.09))
if(cinema){
 bottle.position.set(.51+.205*coat,1.11+.19*coat+(natural?.019*sin(3.2*t):.054*sin(7*t)),1.782)
 bottle.scale.multiplyScalar(.81)
 bottle.rotation.z=-1.33*coat
}
drops.forEach((o,i)=>{
 const a=t-10.28-i*.115;o.visible=a>=0&&a<3.65
 o.position.set(1+.058*sin(i*3),(cinema?1.37:1.72)-.64*a,1.654);
 if(cinema){o.position.y=Math.max(.035,o.position.y);o.position.z+=.06*Math.exp(-10*Math.max(0,a));o.scale.x=.019+.014*Math.sin(i)**2}o.scale.y=cinema?.03+.046*ease(a*1.8):.044+.11*ease(a*1.8)
})
const deploy=E(20.63,21.35),rise=E(19.98,20.77)
canopy.position.set(.36*(1-deploy),4.13+2.07*rise,-.47+.47*deploy)
canopy.scale.set(.025+.975*deploy,rise,.025+.975*deploy);canopy.visible=t>19.98
connect(pole,V(.34,4.03,-.46),canopy.position);pole.visible=t>19.99
pole.scale.y*=1-E(22.39,23.27);pole.position.lerp(canopy.position,E(22.39,23.27))
net.scale.y=E(27.91,29.46);net.visible=t>27.91
panels.forEach(g=>{
 g.scale.x=1-gap/1.32
 g.children.forEach(o=>{o.material.transparent=true;o.material.opacity=(.99-.97*window(41.82,43,61,62))*ease((z-1.91)/1.07);o.castShadow=false})
})
const escape=E(38.83,40.18)
fly.visible=t>33.82&&t<40.18
fly.position.set((.39*sin(t*6)+.12*cos(t*11))*(1-E(37,38.8))+2.41*escape**5,4.06+.21*cos(t*8)+.32*escape,.13+.96*E(35.87,37.9)+2.35*escape)
fly.scale.setScalar(E(33.82,34.29));fly.rotation.y=.91*sin(8*t);wings.forEach((o,i)=>o.rotation.z=(i?1:-1)*(.85+.68*sin(t*97)))
const scan=window(41,41.28,42,42.42),up=window(17.52,18,30.41,31.49)
const tremble=natural?.006*recoil:fear*(.013+.019*recoil)
actor.position.set(.054*sin(t*4)+tremble*sin(25*t)+.38*down+1.59*sin(PI*down),2.65+shift+breath-2.65*down+.3*install+.214*slumber+.09*front+.09*recoil,-.87+1.99*front+2.42*down+.89*sin(PI*down)+1.41*slumber-.145*recoil-.22*reveal)
actor.rotation.set(-1.11*slumber-.12*recoil+.064*sin(t*4)*fear,.87*down+.088*sin(t*3)+.25*scan*sin(7*t),.053*sin(t*3.8)+tremble*sin(23*t))
if(cinema){
 if(natural){
  const brace=window(.42,1.42,2.36,3.46),watch=window(3.09,4.52,5.1,6.15)
  actor.position.x=.012*sin(t*1.38)+.038*watch+.38*down-1.49*sin(PI*down)-.052*recoil
  actor.rotation.set(-1.11*slumber-.088*recoil-.038*brace+.024*watch,.87*down+.044*watch,.012*sin(t*1.45)+.028*recoil)
 }
 actor.position.x-=.046*down
 actor.rotation.y-=.54*down
 actor.position.y-=.18*window(17.96,18.24,19.46,19.9)+.11*slumber+.12*window(0,5.61,5.7,6.8)
 actor.position.z-=.155*slumber
}
// Breath and balance in the pauses. Intentional changes of support lead the reach.
const air=sin(t*1.96+.35*sin(.96*t))
const prep=window(19.35,19.84,20.03,20.71)+window(27.09,27.55,27.71,28.34)+window(48.63,49.38,49.61,50.63)
const relax=window(31.75,32.66,33.87,34.43)
const wary=window(46.15,47.11,48.85,50.88)
const search=window(41.02,41.31,41.45,41.72)-window(41.49,41.8,41.95,42.43)
const trackFly=window(34.22,34.82,36.74,37.41)
const settle=window(18.12,18.56,19.12,19.81)+window(35.06,35.46,35.77,36.23)+window(58.13,58.68,59.18,60.18)
const anticipation=window(57.18,57.59,57.69,57.99)
const balance=.056*window(.28,1.14,1.93,3.66)-.046*window(3.36,4.81,5.18,6.24)+.034*window(9.86,10.56,11.65,12.54)-.059*window(12.39,13.13,13.45,13.98)+.062*install-.062*window(25.27,26.78,27.39,28.25)+.052*search+.067*trackFly*sin(4.6*t)+.049*wary*sin(3.08*t)
if(film){
 actor.position.y-=.13*front+.094*install
 actor.position.x+=balance+.011*air*(1-slumber)
 actor.position.y+=.009*air-.053*prep-.045*relax-.036*settle-.048*anticipation
 actor.rotation.z+=-.41*balance+.021*prep-.026*settle
 actor.rotation.x+=.043*prep+.065*wary+.051*anticipation-.031*relax
 actor.rotation.y+=.087*search-.083*recoil
}
const local=p=>actor.worldToLocal(p.clone()).toArray()
const hands=[-1,1].map(j=>{
 const hand=natural?V(j*(.43+.054*window(.48,1.29,2.44,3.65)+.045*recoil),1.59+.26*window(.45,1.45,2.67,3.8)+.18*window(3.16,4.1,5.03,6.21)+.03*j+.02*sin(t*1.9+j),.42):V(j*(.51+.13*sin(t*4+j)),1.77+.26*sin(5*t+j)+.56*recoil,.48)
 if(film){
  const inspect=window(2.19,3.01,4.18,5.39),flinch=window(12.02,12.65,13.57,14.04)
  hand.x+=j*(.078*inspect+.146*flinch+.091*prep+.124*trackFly+.109*settle)
  hand.y+=.054*air+.16*prep+.31*flinch+.14*inspect+.36*recoil+.18*wary-.11*relax
  hand.z+=.122*prep+.17*wary
  if(j===1)hand.y+=.35*window(25.12,25.98,26.73,27.61)+.56*trackFly+.28*window(41.07,41.36,41.72,42.17)
  else hand.y+=.25*window(3.34,4.17,4.61,5.51)+.24*window(46.04,46.63,47.22,47.95)
  hand.lerp(V(j*.72,2.64+.08*j,.52),window(57.55,58.04+j*.05,59.08,60.68))
 }
 const aim=(p,f)=>hand.lerp(V(...local(p)),f)
 hand.lerp(V(j*.21,1.52,.4),slumber)
 if(cinema)hand.lerp(V(j*.46,1.82,.4),slumber)
 hand.lerp(V(j*.63,2.61+(natural?.03*sin(t*4+j):.17*sin(t*15+j)),.47),natural?window(17.58,18.13+j*.044,18.5,20.28):window(17.47,17.85,19.1,20)+window(57.58,57.92,60.1,61))
 if(cinema){
 const gripWeight=natural?window(9.33,9.91,11.84,12.66):window(9.51,9.92,11.87,12.27)
 hand.lerp(V(...grip(actor,bottle,V(j*.096,j*.134,.1))),gripWeight)
 }else aim(bottle.position.clone().add(V(j*.083,.085*j,.085)),window(9.52,9.77,12.09,12.34))
 aim(V(.34,4.12+.17*j+.18*rise,-.46),window(19.62,20.1,22.04,22.63))
 aim(V(j*(.056+gap),4.06+.12*j+.79*(1-net.scale.y)+.23*sin(PI*gap/.55),1.8),front)
 aim(V(j*.42,lift+.043,trim.position.z+.066),window(47.49,49.42,51.52,52.03))
 aim(cushion.position.clone().add(V(j*.79,.03,.12)),window(51.66,52.38,56.98,57.74))
 hand.y+=tremble*sin(t*29+j)
 if(film)hand.y+=.048*window(47.45,49.05,51.52,52.06)
 return hand.toArray()
})
const look=(film?.34*search+.20*trackFly*sin(5.4*t)+.115*wary*sin(3.72*t)+.13*window(25,25.76,26.62,27.46)-.15*window(26.62,26.99,27.3,27.99):0)+(natural?.15*window(2.41,4.01,5.05,6.21)+.055*down-.06*recoil:scan*.88*sin((t-41.07)*6)+.27*sin(t*6)*window(34.1,34.48,36.97,37.44)+.16*sin(t*3))
let face=slumber>.58?{...F.T_HAPPY,eyes:'arc',mouthOpen:.09}:fear<.5?F.T_HAPPY:{...F.T_SURPRISED,look:[look,up?-.7:.48],mouthOpen:Math.round((.39+.18*sin(t*8)+.64*recoil+.34*hatch)*10)/10}
if(cinema){
 if(slumber<.58&&t<17.47)face={...face,brows:{ang:-.28,height:.042},mouth:'dfrown',mouthOpen:.19,look:[down?.81:.36,.68]}
 if([2.54,5.61,10.94,18.34].some(a=>t>a&&t<a+.088))face={...face,eyes:'arc'}
}
if(natural&&t>17.57)face={...F.T_SURPRISED,look:[0,-.81],mouthOpen:Math.round(10*(.34+.84*window(17.59,17.92,18.16,18.83)))/10}
const foot=j=>{
 const a=[j*.24,.034+.51*front,-.83*front-.22*slumber]
 if(!cinema)return a
 return V(...a).lerp(V(...pin(actor,.34+j*.162,.009,1.57-j*.064)),natural?window(9.62,9.75,13.88,14.03):window(9.63,9.75,14.1,14.19)).toArray()
}
if(hero){actor.remove(hero);disposeToon(hero)}
hero=buildToon({hips:[0,1.21+(natural?.009*sin(t*2):.032*sin(t*5)),0],turn:0,footR:{p:foot(-1),heading:0},footL:{p:foot(1),heading:0},
 handsWorld:true,handR:hands[0],handL:hands[1],elbowPoleR:[-1,-.48,.08],elbowPoleL:[1,-.48,.08],face,
 head:{turn:look,tilt:natural?.024*sin(1.56*t)+.047*recoil:.065*sin(6*t)+.11*recoil},nod:.39*up-.08*(1-up)+(natural?.019*cos(t*1.81):.065*cos(t*6))+.26*slumber},
 {vectorPreview,look:'ric',skin:'#fff4df',hair:'swoop',hairColor:'#46251e',outfit:'hoodie',seed:5})
actor.add(hero)
if(cinema){
 detail(t,sun)
 const head=hero.getObjectByName('ricHead')
 head.rotation.y+=.28*down+.15*window(0,4.34,5.09,5.93)
 head.rotation.x+=.15*window(2.21,3.49,4.99,5.87)-.17*recoil
 head.rotation.z+=(natural?.021:.085)*sin(12*(t-17.53))*recoil
 if(film){
  head.rotation.z+=.045*relax+.069*wary+.072*search-.055*anticipation+.032*settle
  head.rotation.x+=.096*prep+.18*wary-.13*trackFly+.126*reveal-.082*hatch
  const hits=[17.68,20.97,29.44,34.74,40.69,46.17,51.4,57.86]
  follow(head,t,hits.findLast(h=>t>=h)??17.68,breath*20)
 }else follow(head,t,natural?17.68:17.5,breath*20)
 const squash=.054*window(17.31,17.57,17.69,17.95)-.035*recoil
 head.scale.multiply(V(1+squash*.5,1-squash,1+squash*.5))
}
return [...c.position.toArray(),...c.quaternion.toArray(),...actor.position.toArray(),...spider.position.toArray(),...fly.position.toArray()]
}
}
// Shape-preserving cubic interpolation with common tangents at adjoining keys.
export function track(keys,t){
 const i=Math.max(0,Math.min(keys.length-2,keys.findLastIndex(k=>k[0]<=t)))
 const a=keys[i],b=keys[i+1],dt=b[0]-a[0],p=Math.min(1,Math.max(0,(t-a[0])/dt))
 return a.slice(1).map((x,k)=>{
 const j=k+1,slope=h=>(keys[h+1][j]-keys[h][j])/(keys[h+1][0]-keys[h][0])
 function tangent(h){if(!h||h===keys.length-1)return 0
 const l=slope(h-1),r=slope(h);return l*r>0?2*l*r/(l+r):0}
 return x+(b[j]-x)*ease(p)+dt*p*(1-p)*((1-p)*tangent(i)-p*tangent(i+1))
 })
}
const route=[
[0,-1.68,.01,2.89,0,2],[3.3,-.36,.01,2.41,0,2],[4.96,.67,.01,1.9,0,2.31],[7.4,1,.04,1.65,0,3.14],[7.75,1,.31,1.65,-1.57,3.14],[9.36,1,1.48,1.65,-1.57,3.14],[11.82,1,1.59,1.65,-1.57,3.14],[12.4,1,1.63,1.65,-1.57,3.14],[13.49,1,.06,1.74,-.23,3.14],
[13.98,1.46,.02,1.16,0,2.58],[14.42,1.6,3.94,.19,-1.57,3.14],[14.96,1.13,7.66,-.58,-3.14,3.14],[15.45,.15,7.66,-.72,-3.14,3.14],[15.86,.15,7.12,-.72,-4.59,0],[17.58,0,3.951,-1.02,-5.02,0],[18.09,.03,4.38,-.69,-5.12,0],[19.72,.13,7.25,-.68,-4.9,0],[22.6,.04,7.29,-.55,-5.04,0],[23.46,.04,6.09,-.59,-6.39,0],[24.75,.51,5.96,.38,-5.94,.34],[25.92,.55,5.3,2.29,-5.91,.56],[26.84,-.21,5.28,2.38,-6.08,-1.63],[28.76,-2.22,5.29,.74,-6.1,-2.68],[30,-.54,5.29,-2.3,-6.14,-3.15]]
export const camera=[
[0,4.9,2.18,7.43,0,1.33,0],[2.39,3.92,2.09,7.89,0,2,0],[3.39,1.32,.78,5.15,.04,.51,2],[4.43,.98,.48,3.41,.53,.24,1.96],
[5.43,1.87,3.34,4.98,0,3.4,-.36],[6.77,.56,4.73,1.63,0,3.66,-.78],[7.64,1.77,1.31,3.97,1,.72,1.59],[8.83,1.54,1.26,3.38,1,1.31,1.65],[10.17,1.24,1.67,4.31,.67,1.63,1.64],[11.51,1.43,1.97,4.21,.78,1.74,1.64],[12.43,1.58,1.32,3.6,1,1.47,1.65],[13.47,1.76,.48,3.93,1,.55,1.61],
[14.42,3,3.51,5.42,1.47,3.98,.19],[15.15,1.4,6.68,2.12,.42,7.41,-.63],[15.83,.77,6.58,1.32,.15,6.91,-.72],[17.55,.57,4.99,.92,0,3.97,-.99],[18.57,-.26,4.49,1.89,0,4.51,-.71],[19.89,-1.63,4.37,5.82,0,4.98,0],
[21.74,1.09,4.98,10.74,0,4.96,0],[22.48,2.88,6.53,6.34,.04,6.22,0],[23.53,1.12,7.26,1.44,.05,6.21,-.39],[24.53,.17,6.78,1.86,.46,6.16,.22],[25.93,1.06,5.95,3.86,.54,5.32,2.29],[26.82,.03,5.42,4.21,-.21,5.21,2.3],
[28.87,-2.63,4.64,8.66,0,3.9,0],[30.91,.43,4.21,5.23,0,4.02,1.51],[32.86,.24,4.26,1.67,0,4.02,-.69],[34.57,-.16,4.23,1.89,0,4.07,-.42],[36.11,.43,4.08,2.62,.05,4.01,-.06],[37.98,.25,4.37,4.81,0,4,1.58],[39.6,-.29,4.21,4.69,.06,4.18,1.89],[40.81,.47,4.27,4.22,0,4.01,1.77],[41.72,-.56,4.31,3.38,0,4.11,.33],
[43.53,-.42,4.96,1.52,0,3.67,-.76],[45.3,.8,4.87,2.46,0,3.79,-.57],[46.53,.29,4.41,2.02,0,3.96,-.6],[47.96,-.31,4.55,3.51,0,3.91,.26],[49.36,.67,4.75,3.74,0,3.91,.06],[51.43,.22,4.56,3.62,0,3.98,.03],[52.91,1.08,4.68,4.16,.14,3.92,.09],[54.4,.47,4.04,2.79,0,3.7,.8],[56.4,-.12,4.08,2.44,0,3.72,.97],[57.68,.16,4.03,2.49,0,3.7,.97],[58.61,-.39,4.43,4.26,0,3.87,.44],[60,.58,4.81,5.38,0,3.83,.37]]

const dolly=camera.map(row=>({
 0:[0,3.57,2.35,7.36,0,1.31,0],
 2.39:[2.39,3.36,2.29,8.7,0,2.11,0],
 3.39:[3.39,.89,.84,5.32,-.26,.51,2.32],
 4.43:[4.43,.96,.36,3.85,.438,.225,2.05],
 5.43:[5.43,1.47,3.86,5.36,0,3.43,-.36],
 6.77:[6.51,.69,5.14,1.88,0,3.74,-.84],
 7.64:[7.78,1.32,.94,3.84,1,.43,1.66],
 8.83:[8.78,1.21,1.09,3.48,1,1.16,1.65],
 10.17:[10.17,.85,1.61,4.91,.644,1.31,1.59],
 11.51:[11.51,1.12,1.55,4.77,.655,1.31,1.59],
 12.43:[12.43,1.5,1.24,3.78,1,1.43,1.65],
 13.47:[13.47,1.51,.36,3.64,1,.17,1.89],
 15.83:[15.83,.52,6.38,1.13,.15,6.91,-.72],
 17.55:[17.55,.39,4.92,1.24,0,3.89,-1.01],
 18.57:[18.57,-.25,4.77,2.72,0,4.81,-.71]
}[row[0]]||row)).concat([[7.07,2.32,3.84,5.87,.46,2.5,.61],[7.42,1.86,1.69,4.67,.89,.99,1.58],[13.2,1.64,.65,3.97,1,.54,1.79],[17.99,.08,4.96,1.95,0,4.55,-.79]]).sort((a,b)=>a[0]-b[0])

const rail=route.map(r=>r[0]===13.49?[13.49,1,.012,1.98,-.06,.56]:r[0]===13.98?[13.98,1.46,.02,1.16,0,2.58]:r)
