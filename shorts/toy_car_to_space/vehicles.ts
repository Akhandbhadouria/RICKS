import {makeJet,makePlasma} from './exhaust'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {plain,glow,surface} from '../../kit/env/surface'
import {realModel} from '../../kit/real/real3d'
import model from '../../kit/real/models/racer.json'
import {seeded} from '../../kit/cinema/studio'
import {at,track,ramp,wordOf,pathX,pathY,LAND,PAD,BAY} from './layout'
import {cabin} from './acting'
type Obj=T.Object3D
type M=T.Material|string
const pi=Math.PI, V=T.Vector3
function add<A extends Obj>(p:Obj,o:A,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p:Obj,x=0,y=0,z=0)=>add(p,new T.Group(),x,y,z)
function mesh(p:Obj,g:T.BufferGeometry,m:M,x:number,y:number,z:number){const o=add(p,new T.Mesh(g,typeof m==='string'?plain(m):m),x,y,z);o.castShadow=o.receiveShadow=true;return o}
const box=(p:Obj,m:M,x:number,y:number,z:number,w:number,h:number,d:number,r=0)=>mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
const ball=(p:Obj,m:M,x:number,y:number,z:number,w:number,h=w,d=w)=>{const o=mesh(p,new T.SphereGeometry(1,32,22),m,x,y,z);o.scale.set(w,h,d);return o}
const cyl=(p:Obj,m:M,y:number,r:number,h:number,b=r,x=0,z=0)=>mesh(p,new T.CylinderGeometry(r,b,h,48),m,x,y,z)
const rod=(p:Obj,m:M,a:number[],b:number[],r:number)=>{const v=new V(...a),w=new V(...b),o=cyl(p,m,0,r,v.distanceTo(w));o.position.lerpVectors(v,w,.5);o.quaternion.setFromUnitVectors(new V(0,1,0),w.sub(v).normalize());return o}
const ring=(p:Obj,m:M,x:number,y:number,z:number,r:number,t:number)=>mesh(p,new T.TorusGeometry(r,t,10,64),m,x,y,z)
const red='#ec3923',navy='#142b46',gold='#ffab25',white='#fff7e2',silver=plain('#a9c2d1',.32,.58),dark=plain('#253348',.4,.35),paper='#ffe9b6'
export function vehicles(root:Obj,house:Obj){
 const rnd=seeded(2407),s=group(root,0,LAND+.008,0)
 const car=group(s),racer=add(car,realModel(model),-.34,.003,0);racer.scale.setScalar(.17)
 const straps=group(car)
 for(const x of [-.17,.12]){box(straps,gold,x,.215,0,.045,.11,.15);box(straps,navy,x,.274,0,.06,.02,.17)}
 const gas=group(s),latex=new T.MeshPhysicalMaterial({color:'#ff3424',roughness:.24,clearcoat:.6})
 ball(gas,latex,0,0,0,.32,.235,.235);rod(gas,latex,[-.22,0,0],[-.4,0,0],.052);ring(gas,red,-.4,0,0,.054,.012).rotation.y=pi/2
 const air=Array.from({length:8},(_,i)=>rod(gas,'#e7fdff',[-.47,-.04+i*.012,0],[-.58-rnd()*.21,-.15+i*.045,0],.005))
 const tube=group(s);cyl(tube,paper,0,.087,.61);for(let i=-2;i<=2;i++)cyl(tube,i===0?navy:red,i*.112,.089,.043)
 const impact=group(house,-.45,1.28,.034)
 for(let j=0;j<9;j++){const a=j*.698;rod(impact,gold,[.16*Math.sin(a),.16*Math.cos(a),0],[.38*Math.sin(a),.38*Math.cos(a),0],.013)}
 const craft=rocket(root),pod=capsule(root)
 return (f:number)=>{
 const R=(a:number,b:number)=>ramp(f,at[a],at[b]),t=f/30
 car.visible=f<at[8]||f>=at[45];straps.visible=f<at[8]
 car.position.set(2*R(2,3)+1.8*R(6,8),0,0)
 if(f>=at[44]){car.position.set(BAY+2.5*(1-R(45,46)),.032-LAND+.028*Math.sin(t*5),1.95);car.rotation.z=.046*Math.sin(t*5)}
 gas.visible=f<at[13];gas.position.set(2*R(2,3),.51-.13*R(2,3)+.19*R(3,4)-.17*R(4,5),.01);gas.rotation.z=pi*.5*R(3,4)
 const size=1-.58*R(2,3)+.58*R(3,4)-.51*R(4,5)+.51*R(6,8)
 gas.scale.setScalar(size);air.forEach((v,i)=>{v.visible=(f>=at[2]&&f<at[3])||(f>=at[4]&&f<at[5])||f>=at[9];v.position.x=-.17*((f+i*4)%11)/11})
 tube.visible=f>=at[7]&&f<at[13]
 if(f>=at[7]){
 const X=track(f,[2,2,4.53,6.81,6.72],8),Y=track(f,[.35,1.7,2.28,1.26,.98,.2],8),Z=track(f,[0,1.05,1.88,.68,.93,1.24],8)
 tube.position.set(X,Y,Z);tube.rotation.set(1.54*R(10,11)-1.03*R(11,12),0,-1.36*R(9,10)*(1-R(10,11))+.22*Math.sin(f*.22)*R(8,9))
 gas.position.copy(tube.position).add(new V(0,.53,0).applyEuler(tube.rotation));gas.rotation.x=tube.rotation.x;gas.rotation.z=pi/2+tube.rotation.z+.32*Math.sin(f*.31);gas.scale.setScalar(.85-.56*R(9,12))
 }
 impact.visible=f>=at[11]&&f<at[11]+12;impact.scale.setScalar(.6+ramp(f,at[11],at[11]+12))
 craft(f);pod(f)
 }
}
function rocket(s:Obj){
 const craft=group(s),bottom=group(craft),upper=group(craft),nose=group(upper),fins=group(bottom),seam=group(craft)
 const stages=[bottom,upper].map((p,i)=>{
 const h=i?1.16:1.65,r=.36
 const skin=mesh(p,new T.CylinderGeometry(r,r,h,64,1,false,.65,2*pi-1.3),plain(white),0,h/2,0);skin.material.side=T.DoubleSide
 const door=mesh(p,new T.CylinderGeometry(r,r,h,64,1,false,-.65,1.3),white,0,h/2,0)
 cyl(p,navy,h/2,.309,h-.06)
 for(const y of [.03,.14,h-.12,h-.04])cyl(p,y===.14||y===h-.12?red:dark,y,.369,.07)
 for(let j=0;j<16;j++){let a=j*pi/8;for(const y of [.03,h-.04])ball(p,silver,Math.cos(a)*.37,y,Math.sin(a)*.37,.013)}
 for(const x of [-.23,.23])rod(p,silver,[x,.14,.29],[x,h-.14,.29],.018)
 const fuel=group(p,0,.18,0);cyl(fuel,glow(i?'#31dbff':'#ff9422',1.25),(h-.36)/2,.324,h-.36)
 for(let k=0;k<9;k++)box(p,white,-.145,.24+k*(h-.48)/8,.302,.054,.012,.015)
 const engine=group(p)
 cyl(engine,silver,-.125,.26,.23,.14)
 cyl(engine,dark,-.36,.13,.28,.285)
 for(let j=0;j<8;j++)cyl(engine,silver,-.22-j*.04,.14+j*.022,.012)
 for(const x of [-.26,.26])rod(engine,gold,[x,0,0],[x*.62,-.31,0],.029)
 const flame=makeJet(engine,i===1)
 return {h,door,fuel,engine,flame}
 })
 upper.position.y=1.65;nose.position.y=1.16
 cyl(nose,white,.19,.25,.38,.36);cyl(nose,red,.61,.022,.5,.26);ball(nose,red,0,.855,0,.026)
 const logo=group(upper,0,.58,.365);ball(logo,navy,0,0,0,.165,.165,.025);ring(logo,silver,0,0,.02,.153,.014);ball(logo,'#3e9dcb',0,0,.021,.122,.122,.019);ball(logo,white,-.046,.044,.04,.034,.017,.005)
 for(let j=0;j<3;j++){
 const g=group(fins);g.rotation.y=j*2*pi/3-.56
 const shape=new T.Shape();shape.moveTo(.33,.77);shape.lineTo(.77,.08);shape.lineTo(.77,-.2);shape.lineTo(.33,-.04);shape.closePath()
 mesh(g,new T.ExtrudeGeometry(shape,{depth:.045,bevelSize:.012,bevelThickness:.012,bevelSegments:2}),red,0,0,-.02)
 rod(g,white,[.35,.63,.047],[.715,.065,.047],.019)
 }
 cyl(seam,gold,1.65,.386,.085)
 return (f:number)=>{
 const R=(a:number,b:number)=>ramp(f,at[a],at[b])
 craft.visible=f>=at[12]+9&&f<at[38];if(!craft.visible)return
 const large=R(20,21),scale=.88+.28*large,drop=ramp(f,at[29]-5,at[31]),extend=R(25,26)
 const altitude=Math.max(4.375,track(f,pathY))
 craft.position.set(Math.max(PAD,track(f,pathX)),altitude-1.64*scale-1.45*drop-1.57*R(33,34)-7*R(36,37),0)
 craft.scale.setScalar(scale)
 craft.rotation.z=2*pi*R(14,17)+.045*Math.sin(f*.11)*(1-R(17,18))
 if(f<at[17]){const y=craft.rotation.z;craft.position.x+=1.64*scale*Math.sin(y);craft.position.y+=1.64*scale*(1-Math.cos(y))}
 fins.scale.setScalar(.001+.999*ramp(f,at[17]-4,at[17]))
 seam.visible=f>=at[26]&&f<at[29]
 upper.position.y=1.65+.54*extend;bottom.position.y=-2.13*drop-7.17*R(30,31);bottom.position.x=-1.25*drop;bottom.rotation.z=.39*drop;bottom.visible=f<at[32]
 nose.scale.y=1-.98*ramp(f,at[34]-10,at[34])
 stages.forEach(({door,engine,flame,fuel},i)=>{
 door.visible=i?f<at[26]||f>at[28]:f<at[22]||f>at[29];logo.visible=stages[1].door.visible
 fuel.scale.y=i?1-.95*R(31,32):1-.97*R(22,23)+.97*R(25,27)-.98*R(27,28)
 engine.visible=!i||f>=at[26]-15;flame(f)
 })
 }
}
function capsule(s:Obj){
 const pod=group(s),heat=group(pod),chute=group(pod),oxygen=group(pod,.63,-.33,.03)
 const shell=mesh(pod,new T.CylinderGeometry(.77,1.26,2.12,64,1,false,1.05,2*pi-2.1),new T.MeshStandardMaterial({color:'#e4eaf0',side:T.DoubleSide}),0,0,0)
 for(const sign of [-1,1]){
 rod(pod,silver,[sign*.67,1.05,.385],[sign*1.09,-1.05,.63],.068)
 rod(pod,navy,[sign*.59,1.05,.36],[sign*1,-1.05,.59],.042)
 }
 cyl(pod,navy,-1.015,1.26,.19);cyl(pod,gold,-.89,1.23,.075)
 cyl(pod,white,1.05,.7,.16,.8);cyl(pod,red,1.18,.52,.13,.69);cyl(pod,navy,1.29,.45,.09,.46)
 box(pod,'#23567b',0,-.03,-.52,.84,1.53,.23,.12);box(pod,navy,0,-.60,-.13,.84,.16,.78,.055)
 for(const x of [-.38,.38]){box(pod,navy,x,-.32,.06,.135,.32,.66,.048);box(pod,red,x,-.14,.26,.09,.042,.08,.01)}
 cyl(oxygen,'#0fa2c3',0,.149,.82);for(const y of [-.28,.3])cyl(oxygen,white,y,.152,.09)
 ball(oxygen,'#0fa2c3',0,.4,0,.147,.1,.147);cyl(oxygen,silver,.51,.045,.11);cyl(oxygen,red,.57,.08,.035)
 ring(oxygen,silver,0,.42,.153,.098,.018);ball(oxygen,white,0,.42,.155,.09,.09,.012);rod(oxygen,red,[0,.42,.18],[.05,.47,.18],.008)
 const pipe=new T.CatmullRomCurve3([new V(.62,.2,0),new V(.55,.49,-.1),new V(.4,.47,-.3),new V(.33,.12,-.23)])
 mesh(oxygen,new T.TubeGeometry(pipe,32,.028,8),navy,-.63,.33,-.03)
 const shield=group(pod,0,-1.16)
 cyl(shield,dark,0,1.29,.19,1.15);ball(shield,'#612e22',0,-.075,0,1.19,.15,1.19)
 for(let i=1;i<6;i++)ring(shield,'#ec7838',0,-.226+.004*i*i,0,i*.201,.014).rotation.x=pi/2
 const plasma=makePlasma(heat)
 for(let j=0;j<16;j++){const a=j*pi/8
 const cloth=new T.MeshStandardMaterial({color:j%2?white:red,side:T.DoubleSide})
 const o=mesh(chute,new T.SphereGeometry(2.62,9,22,a,pi/8,0,pi/2),cloth,0,4.3,0);o.scale.y=.64
 rod(chute,white,[.46*Math.cos(a),1.31,.46*Math.sin(a)],[2.62*Math.cos(a),4.3,2.62*Math.sin(a)],.014)
 }
 return (f:number)=>{
 const {x,y}=cabin(f);pod.visible=f>=at[34]-5;pod.position.set(x,y,0)
 oxygen.visible=f>=at[36]-4;shield.visible=f>=wordOf(19,'heat');plasma(f,wordOf(18,'scorching'))
 const k=ramp(f,at[41]-11,at[41]+1),collapse=ramp(f,at[44],at[45]);chute.visible=k>0;chute.scale.set(k,k,k);chute.rotation.z=.039*Math.sin(f*.15)+collapse*1.7;chute.position.z=-collapse*3
 }
}
