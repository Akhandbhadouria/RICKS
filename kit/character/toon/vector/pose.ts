import * as T from 'three'
import {ik2} from '../../skeleton'
import {ricWalk} from '../ric/motion'
import {STEP_F} from '../../motion'
import {T_NEUTRAL} from '../faces'
import type {P,Body,Mood} from './art'
export function joint(a:P,b:P,bias:number,length:number):P{
 const d=Math.hypot(b[0]-a[0],b[1]-a[1]),l=Math.max(.508*d,length)
 const {joint:q}=ik2(new T.Vector3(...a,0),new T.Vector3(...b,0),l,l,new T.Vector3(bias,1,Math.max(.3,1.4-d/100)))
 return [q.x,q.y]
}
export const moves=['Idle','Casual','Walk','Run','Jump','Land','Sit','Crouch','Sneak','Fall','Dance','Explain','Point','Hold','Pockets','Fear','Surprise','Talk']
export function sample(action:string,yaw=0,t=0):Body{
 const s=Math.sin(yaw*Math.PI/180),r=1-.27*Math.abs(s)
 const body:Body={head:[0,-144],shoulders:[[-32*r,-73],[32*r,-73]],hands:[[-49,9],[49,9]],elbows:[],knees:[],feet:[[-24,120],[24,120]],face:{mood:'Confident',turn:yaw},yaw,lean:0,grips:['loose','loose'],hem:1.4*Math.sin(2*t),sleeve:1.7*Math.sin(2*t)}
 const b=body
 const f=(m:Mood)=>b.face.mood=m
 if(Math.abs(s)>.8){b.feet=[[-15,120],[15,120]];b.hands=[[-7,10],[8,8]]}
 function lean(a:number){
 b.lean=a
 const h=a*Math.PI/180
 const rotate=([x,y]:P):P=>[x*Math.cos(h)-y*Math.sin(h),x*Math.sin(h)+y*Math.cos(h)]
 b.head=rotate(b.head);b.shoulders=b.shoulders.map(rotate)
 }
 switch(action){
 case 'Idle':f('Neutral');b.head[1]-=1.8*Math.sin(2.3*t);break
 case 'Casual':lean(-5);b.hands=[[-42,4],[39,-9]];b.feet=[[-19,120],[39,120]];break
 case 'Walk':case 'Run':{
 const run=action==='Run',a=ricWalk((2.91+t)*STEP_F,[0,0,0],[run?6.8:5.1,0,0],0,8,T_NEUTRAL,undefined,run?.67:.51,run)
 const p=([x,y]:number[]):P=>[(x-a.hips[0])*100,(a.hips[1]-y)*100+3]
 b.feet=[p(a.footR.p),p(a.footL.p)]
 b.hands=[p(a.handR),p(a.handL)]
 if(run){b.hands[0][1]-=48;b.hands[1][1]-=36;f('Determined')}
 lean(run?12:4);break}
 case 'Jump':b.hands=[[-93,-145],[93,-145]];b.feet=[[-43,87],[38,74]];b.knees=[[-48,34],[52,28]];f('Happy');break
 case 'Land':b.feet=[[-57,84],[55,84]];b.knees=[[-59,30],[61,30]];b.hands=[[-106,-48],[103,-48]];b.squash=.038;f('Determined');break
 case 'Sit':b.feet=[[58,71],[96,66]];b.knees=[[47,7],[77,2]];b.hands=[[-36,5],[68,-6]];f('Happy');break
 case 'Crouch':b.feet=[[-35,69],[48,69]];b.knees=[[-57,12],[57,11]];b.hands=[[-69,-5],[66,-16]];f('Suspicious');break
 case 'Sneak':lean(13);b.feet=[[-56,92],[65,92]];b.knees=[[-9,49],[66,32]];b.hands=[[-62,-33],[101,-77]];f('Suspicious');break
 case 'Fall':lean(-24);b.feet=[[28,113],[90,64]];b.hands=[[-112,-9],[72,-120]];f('Shocked');break
 case 'Dance':lean(9);b.feet=[[-38,121],[56,65]];b.hands=[[-79,-141],[108,-78]];f('Laughing');break
 case 'Explain':b.hands=[[-103,-86],[64,-23]];b.grips=['wave','loose'];f('Happy');b.face.talk=.64;break
 case 'Point':b.hands[1]=[115,-75];b.grips[1]='point';b.face.turn=28;break
 case 'Hold':b.hands=[[-26,-37],[26,-37]];b.grips=['grip','grip'];break
 case 'Pockets':b.hands=[[-26,8],[26,8]];b.grips=['pocket','pocket'];b.elbows=[[-55,-31],[55,-31]];break
 case 'Fear':case 'Surprise':b.hands=action==='Fear'?[[-37,-65],[33,-67]]:[[-88,-123],[87,-128]];b.grips=['wave','wave'];b.feet=[[-33,112],[36,112]];f(action==='Fear'?'Scared':'Shocked');break
 case 'Talk':b.hands=[[-52,7],[80,-53]];f('Neutral');b.face.talk=1;break
 }
 if(action==='Turn'&&Math.abs(s)>.8){b.shoulders=[[-6,-73],[5,-73]];b.elbows=[[-10,-31],[0,-30]];b.knees=[[-7,54],[8,54]]}
 if(action==='Turn'&&Math.abs(s)>.4&&Math.abs(s)<.8){b.shoulders[0][0]*=.76;b.hands[0][0]*=.8;b.feet[0][0]-=6}
 for(let i=0;i<2;i++){
 const j=i?1:-1
 b.elbows[i]??=joint(b.shoulders[i],b.hands[i],j,45)
 b.knees[i]??=joint([j*15*r,0],b.feet[i],Math.abs(s)>.5?Math.sign(s):j,59)
 }
 return b
}
