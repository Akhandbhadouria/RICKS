import * as T from 'three'
import {ball,box,label} from './stage'
import {seeded} from '../../kit/cinema/studio'
const m=T.MathUtils.lerp
export function play(t,ctx){
 const {A,B,boy,jobs,P,remote,shark,stand,iceStand,effect,show,whistle,plank,rail,post}=ctx
 const {cone,boat,phone,slip}=P
 const s=(a,b)=>T.MathUtils.smootherstep(t,a,b),sin=Math.sin
 const rng=seeded(42)
 const spray=(x,y,z,r,h,count,col=0xa2edff)=>{
  for(let j=0;j<count;j++){
   const f=(t*1.86+rng())%1,u=rng()-.5,k=.012+.026*rng()
   ball(effect,x+u*r*(.2+f),y+4*f*(1-f)*h*(.4+rng()*.6),z+.28*rng(),k,k*1.6,k,j%5?col:0xfffdf1).rotation.z=u*1.9
  }
 }
 if(t<14){
  const kiss=s(.58,1.94)-s(2.66,3.32)+s(8.64,9.91)-s(10.41,11.04)
  const startle=s(3.67,4.08)-s(4.68,5.76),give=s(5.12,6.28),take=s(6.93,8.09)
  const hit=s(10.45,11.77),recover=s(12.95,13.98),reach=give*(1-take)
  const ax=-.45-.22*startle-.14*give+.21*take+.06*recover
  const x=1.42-.51*s(1.88,3.15)-.38*s(4.7,6.39)+.42*s(8.34,9.72)-.6*s(10.1,11.34)+1.85*recover
  const gy=s(4.88,6.32)-s(8.15,9.62)+s(10.2,11.43)-recover
  const blow=s(2.84,3.84)-s(5.07,5.74)
  const cx=m(m(-.055,x-.3,take),-.161,hit),cy=m(1.14-.204*take,1.477,hit)
  jobs.push(A(ax,0,.16*give,hit>.71||startle>.6?'Shocked':reach>.35?'Confident':'Happy',24,startle>.45?'Surprise':hit>.64?'Fear':'Idle',reach>.02?[[-55,3],[52+36*reach,-3-60*reach]]:null,10*kiss-7*hit))
  jobs.push(B(.448+1.14*gy-.29*startle,0,-.18*give+.34*recover,hit>.71?'Laughing':startle>.55?'Confused':'Happy',startle>.55?31:-35,'Idle',null,-11*kiss))
  const rise=s(10.11,10.91)*(1-recover)
  const grip=s(10.23,10.58)*(1-s(12.59,12.94))
  const angle=.14+1.17*hit
  const holdX=(cx+.075*Math.sin(angle)-x)/.00488,holdY=120-(cy-.075*Math.cos(angle)-.35*rise)/.00488
  box(effect,.36,-.37+.54*rise,.5,.46,.34,.49,0xfb9034)
  box(effect,.36,-.225+.54*rise,.5,.488,.03,.52,0xffeb6e)
  boy(x,.35*rise,.34+.15*give,hit>.6?'Laughing':give>.5?'Confident':'Determined',-24,
   [[m(-49+40*blow-19*give,holdX,grip),m(-4-84*blow-36*give-66*hit,holdY,grip)],[51-98*take+118*hit,7-59*take-5*hit]],blow>.73)
  whistle.position.y+=blow>.73?0:.34*blow
  iceStand.visible=t>=4.16&&t<9.8;iceStand.position.set(-1.79,0,-.58)
  if(give>0){
   show(cone,cx,cy-.43*(1-give)-1.78*recover,.61,.96*give*(1-.12*hit),0,0,.14+1.17*hit)
   if(hit>.68)for(let j=0;j<16;j++){
    let q=rng()
    ball(effect,-.356+.28*(rng()-.5),1.43+.14*(rng()-.5)-q*(.06*(t-11)+2.85*recover),.56,.07,.04+.07*rng(),.047,[0xff7398,0xffedb0,0xe9a562][j%3])
   }
  }
 }else if(t<38.42){
  const leave=s(25.81,29.34),board=s(25.47,26.98),bounce=.021*sin(t*4.2)
  const x=m(1.68,0,leave),z=m(-3.13,-7.7,leave)
  const scare=s(34.1,34.98),jump=s(34.83,36.58),swim=s(36.6,38.4)
  show(boat,x,bounce,z,1,.008*sin(3*t),0,.015*sin(3*t))
  stand.visible=true;stand.position.set(3.035,0,-1.65);stand.scale.y=1.59
  const by=board*(.316+bounce)+.17*sin(Math.PI*board)+(board<.5?0:.312*(1-s(26.26,27.05)))
  const bz=m(-1.2,z+.397,board)
  jobs.push(B(m(2.11,x+.394,board),by,bz,scare>.41?'Shocked':'Happy',-28,board>.5?'Sit':'Idle',null,-6*scare))
  const h=4*jump*(1-jump)
  if(t<36.53)jobs.push(A(x-.395-jump*1.15,by+1.15*h-1.41*jump**5,bz+.38*jump,scare>.34?'Scared':board<.5?'Confident':'Happy',22,board<.5?'Point':jump>.03?'Jump':scare>.5?'Surprise':'Sit',null,6*scare))
  else{
   const px=-1.54+1.004*swim,pz=-7.32+7.38*swim,out=s(37.67,38.44)
   const stroke=sin(t*16)
   jobs.push(A(px,-1.22*(1-out)+.042*stroke,pz,out>.44?'Angry':'Scared',24,out>.44?'Run':'Idle',out>.44?null:[[-76,-63+stroke*42],[78,-63-stroke*42]]))
   spray(px,-.15*out,pz+.21,1.48,(.92-.74*s(36.57,37.14))*(1-out),56)
  }
  if(leave>.01)for(let j of [-1,1])spray(x+j*1.13,.025,z-.63,.56,.13,21,0xdfffff)
  if(t>29.45){
   const press=s(30.16,30.97)
   boy(1.61,0,-1.1,'Confident',0,[[-57,-10-27*press],[57,-10-27*press]])
   show(remote,1.61,.62+.16*press,-.94,.132,.95+.08*sin(t*5),0,0)
   const chase=s(31.02,34.91)
   const sx=1.41-1.04*chase+1.85*s(34.53,36.63),sz=-2.96-3.39*chase
   if(t>31.01){
    show(shark,sx,.014-.232*s(32.65,33.84)+.027*sin(t*6),sz,.315,0,-.63+.14*sin(t*5),.03)
    spray(sx+.54,.01,sz,.8,.16,25)
   }
  }
 }else if(t<47.96){
  const money=s(39.36,40.3),pass=s(40.85,42.77),exit=s(45.64,48.04)
  const back=s(38.42,39.55)
  if(back<1){
   const drift=4*back
   show(boat,drift,0,-7.7)
   jobs.push(B(.394+drift,.316,-7.303,'Shocked',-28,'Sit'))
  }
  const x=.609+1.4*exit+1.62*(1-back),run=exit>.005
  const settle=s(47.23,47.96)
  if(settle>0){
   const off=-.95*(1-s(46.41,47.18))
   for(let j of [-1,1])box(effect,j*.77,.163+off,-.2,.11,.326,.24,post)
   box(effect,0,.32+off,-.244,1.88,.121,.414,rail)
   for(let h=0;h<2;h++)box(effect,0,.58+h*.18+off,-.37,1.94,.143,.08,plank)
  }
  jobs.push(A(-.536+.087*settle,0,.07*(1-settle),settle>.55?'Happy':'Angry',28,settle>.73?'Sit':t<38.59?'Run':t<39.44?'Pockets':t>43?'Explain':'Idle',t>39.44&&t<43?[[-52,0],[52+43*money,-7-60*money]]:null,5*sin(t*2)))
  if(back>=1)jobs.push(B(-1.58+.36*s(46,47.38)+1.668*s(46.3,47.89),0,-.34*(1-s(46.65,47.22)),settle>.55?'Happy':'Neutral',39,settle>.73?'Sit':'Idle'))
  boy(x,run?.045*Math.abs(sin(t*13)):0,.12,pass>.35?'Laughing':'Confused',run?33:-27,run?[[-67,-41],[56,-75]]:[[-52-25*pass,-14-67*pass],[42,-22]],false,run?'Run':'Idle')
  if(money>.01)show(slip,m(-.106,.382,pass)+1.94*exit,.63+.466*money-.205*pass+.08*exit,.36,money,0,0,-.14+.54*exit)
 }else{
  const lean=s(48.42,49.91)-s(50.4,51.55),lift=s(50.77,51.82),blast=s(60.97,61.7)
  for(let j of [-1,1])box(effect,j*.77,.163,-.2,.11,.326,.24,post)
  box(effect,0,.32,-.244,1.88,.121,.414,rail)
  for(let h=0;h<2;h++)box(effect,0,.58+h*.18,-.37,1.94,.143,.08,plank)
  jobs.push(A(-.449-.04*blast,0,0,blast>.55?'Shocked':'Happy',32,'Sit',null,1+9*lean+14*lift-20*blast))
  jobs.push(B(.448-.14*blast,0,0,blast>.5?'Laughing':lift>.45?'Confident':'Happy',-36+25*lift+38*blast,'Sit',lift>.01&&blast<.5?[[20,-8-76*lift],[47,-6-74*lift]]:null,-9*lean))
  if(lift>0&&blast<.6){
   const py=.41+.61*lift-.65*blast
   show(phone,.65,py,.24,1,-.08,0,0);P.chat(t<52.96?0:t<55.11?1:t<57.2?2:t<59.21?3:5)
   for(let j of [-1,1])ball(effect,.65+j*.084,py-.116,.264,.02,.029,.017,0xe79e6b)
  }
  if(t>53.1){
   const reveal=s(59.89,60.61),x=2.52-1.49*blast
   boy(x,0,-.31+.66*blast,reveal>.2?'Determined':'Laughing',-9,[[-45+36*blast,-54-36*blast],[69-8*blast,-87+110*blast]])
   if(reveal<.9){
    show(slip,2.81,.962-.6*reveal,-.127,.86,.1,0,.26)
    box(effect,2.32,.864,-.148,.155,.258,.044,0x166d84).rotation.z=.21
   }
   if(reveal>.01){
    const spare=whistle.clone();spare.traverse(o=>o.userData.borrowed=true);effect.add(spare)
    show(spare,x+.38*(1-blast),.53+.51*reveal,-.17+.64*blast,.057*reveal,.31,-.15,.63*(1-blast))
   }
  }
 }
}
