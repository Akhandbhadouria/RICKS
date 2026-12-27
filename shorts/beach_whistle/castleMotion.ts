import * as T from 'three'
import {ball,group} from './stage'
import {seeded} from '../../kit/cinema/studio'

const smooth=(t,a,b)=>T.MathUtils.smootherstep(t,a,b)
const mix=T.MathUtils.lerp
const stops=[
 [14,-.17,.84,.43,4.43,1.2],[16.3,0,1.02,.23,7.65,1.8],
 [18,0,1.06,.25,5.7,1.1],[19.62,2.02,.84,-2.05,4.82,1.16],
 [21.1,.79,1.04,.1,7.4,1.52],[22.6,.48,1.14,.37,8.05,.88],[24.5,.48,.81,.29,8.2,1.33]]
function track(t,cam){
 const i=Math.min(stops.length-2,stops.findLastIndex(p=>p[0]<=t))
 const a=stops[i],b=stops[i+1],duration=b[0]-a[0],u=(t-a[0])/duration
 const values=a.slice(1).map((v,index)=>{
  const j=index+1
  function speed(k){
   if(k===0||k===stops.length-1)return 0
   const p=stops[k-1],q=stops[k],r=stops[k+1]
   const l=(q[j]-p[j])/(q[0]-p[0]),h=(r[j]-q[j])/(r[0]-q[0])
   return l*h<=0?0:2*l*h/(l+h)
  }
  return mix(v,b[j],u*u*(3-2*u))+duration*u*(1-u)*((1-u)*speed(i)-u*speed(i+1))
 })
 const [x,y,z,d,h]=values
 cam.position.set(x+.14*Math.sin((t-14)*1.05),y+h,z+d)
 cam.lookAt(x,y,z);cam.updateMatrixWorld()
 return Math.hypot(d,h)
}
export function sequence(scene,sand){
 const particles=group(scene),rng=seeded(31)
 particles.name="castleFX";particles.visible=false
 ball(particles,1.79,-.07,.65,.384,.27,.33,sand)
 const pieces=Array.from({length:110},(_,i)=>{
  const radius=.019+rng()*.028
  const obj=ball(particles,0,0,0,radius,radius*1.45,radius,i%4?0x4bc6ef:0xf7fcff)
  return {obj,offset:rng(),dx:rng()-.5,h:rng(),z:rng()}
 })
 const stream=Array.from({length:36},()=>ball(particles,0,0,0,.085,.086,.092,0x40c6eb))
 const piles=Array.from({length:42},()=>({obj:ball(particles,0,0,0,.105+rng()*.16,.06+rng()*.15,.16,sand),x:rng()*2-1,z:rng(),h:rng()}))
 return function(t,cam,castle,bucket,A,B,boy,jobs){
  particles.visible=true
  const focus=track(Math.min(24.49,t),cam)
  const build=smooth(t,14.42,16.42),duck=smooth(t,16.92,18.04),lift=smooth(t,19.56,20.32)
  const walk=smooth(t,19.7,21.25),reach=smooth(t,21.14,22.12),pour=smooth(t,21.93,22.45)
  const fall=smooth(t,22.93,23.86),shock=smooth(t,22.4,22.79),recover=smooth(t,23.42,24.32)
  castle.visible=true;castle.scale.set(1.085,(.215+1.095*build)*(1-.89*fall),1.08)
  const scoop=Math.sin((t-14)*8)*(1-build),hiding=duck*(1-recover)
  const face=t<15.73?'Determined':t<22.53?'Happy':'Shocked'
  const raise=shock*(1-.32*recover)
  jobs.push(A(-.32-.06*build,-.253*(1-build)-.35*hiding+.067*Math.sin(shock*Math.PI),1.15-1.12*build,
   face,30,'Idle',[[18-75*build-17*raise,39-58*build-83*raise+6*scoop],[62-16*build+27*raise,39-69*build-70*raise-8*scoop]],11*(1-build)+3*Math.sin(t*2)))
  jobs.push(B(.436, -.32*hiding,.19-.16*build,t<22.48?'Happy':'Scared',-29+54*smooth(t,21.29,22.2),
   'Idle',[[-49,-2-77*raise],[38,-18-67*raise]],-5+3*Math.sin(t*2.3)))
  const stride=walk*5*Math.PI,hop=Math.sin(stride)**2
  const x=2.04-.28*walk+.042*Math.sin(stride),z=-2.66+3.30*walk,y=-.2*(1-lift)+.033*hop+.18*smooth(walk,.88,1)
  const bx=x+mix(.17,-.156,lift)-.155*reach,by=.06+.67*lift+.73*reach-.09*pour+.033*hop+.10*smooth(walk,.88,1)-.37*recover
  bucket.visible=true;bucket.position.set(bx,by,z+.31);bucket.rotation.set(-.12,0,-.55*(1-lift)+2.18*pour-1.32*recover)
  const hand=(side)=>[(bx-x+side*.231*Math.cos(bucket.rotation.z))/.00488,120-(by-y+side*.231*Math.sin(bucket.rotation.z))/.00488]
  boy(x,y,z,t<20?'Determined':t<22.32?'Confident':'Laughing',-24,[hand(-1),hand(1)])
  const flow=smooth(t,22.15,22.74)
  stream.forEach((m,i)=>{
   const f=i/35
   m.visible=f<flow&&f>smooth(t,23.54,24.03)-.001
   m.position.set(bx-.23*Math.sin(bucket.rotation.z)-f*.96,by+.23*Math.cos(bucket.rotation.z)+.25*f-1.26*f*f,.99+f*.06)
  })
  pieces.forEach(({obj,offset,dx,h,z},i)=>{
   const fill=t<21
   const life=((t*1.61+offset)%1)
   obj.visible=fill?t>19.11&&t<20.02&&i<42:t>22.57+offset*.36&&t<23.8+offset*.45
   obj.position.set((fill?bx:.3)+dx*(.4+life*(fill?.52:2.9)),(fill?.04:.24)+4*life*(1-life)*(.1+h*(fill?.35:1.24)),fill?-2.54+z*.35:.91+z*.38)
   obj.rotation.z=dx*(life-.5)*3
  })
  piles.forEach(({obj,x,z,h},i)=>{
   obj.visible=i<7||fall>0
   const toss=Math.sin(Math.PI*fall)
   obj.position.set(mix(-.12+.27*x,x*1.47,fall),.076+.13*h*(1-build)+toss*h*.88,.82+.31*z)
   obj.scale.y=(.07+h*.105)*(i<7?1:fall)
  })
  return focus
 }
}
