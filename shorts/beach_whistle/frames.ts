// @ts-nocheck
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {stage,put,V,pi,mesh,ball,box,cyl,group,rod,label,paint} from './stage'
import {daylight} from '../../kit/cinema/daylight'
import {play} from './action'
import {film,proof,width,height,frames,cue,title} from './movie'
import {sequence} from './castleMotion'
import {clock,wood} from './tide'
import {props} from './props'
import {body,seatedShorts} from './beachCast'
import {svg,layers,wrap,shoe,path,oval} from '../../kit/character/toon/vector/art'
import {sample} from '../../kit/character/toon/vector/pose'
import beats from './beats.json'
const s=new T.Scene(),cam=new T.PerspectiveCamera(41,9/16,.02,120)
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
gl.setSize(width,height);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap
gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=.94
s.environment=new T.PMREMGenerator(gl).fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.37
const sand=stage(s),P=props(s,sand)
const shadow=paint(128,128,c=>{let a=c.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#503120bb');a.addColorStop(1,'#55312000');c.fillStyle=a;c.fillRect(0,0,128,128)})
let castleTest=location.hash==='#motion',current=0;const actors=[];function actor(role,k){
 const mat=new T.MeshStandardMaterial({roughness:1,alphaTest:.38,side:T.DoubleSide})
 const m=mesh(s,new T.PlaneGeometry(340*k,400*k),mat)
 // Matte sprite normals for character previews in the same sun and sky as the props.
 mat.customProgramCacheKey=()=>role
 mat.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
 #include <normal_fragment_maps>
 vec2 local=vec2(vMapUv.x-.5,vMapUv.y-.3875)*vec2(340.,400.);
 vec2 q=(local-vec2(0.,${role==='brother'?'112.':role==='lead'?'144.':'139.'}))/vec2(58.,59.);
 vec2 slope=mix(vec2(local.x/48.,(local.y-25.)/110.),q,smoothstep(62.,91.,local.y));
 normal=normalize(normal+vec3(clamp(slope,-1.,1.)*.62,0.));
 float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.);
 diffuseColor.rgb*=mix(vec3(.82,.89,.96),vec3(1.04,1.01,.97),smoothstep(-.35,.4,dot(normal,normalize(vec3(-.6,.7,.2)))));
 diffuseColor.rgb+=vec3(.15,.093,.045)*rim*diffuseColor.rgb;
 `)
 }
 const sh=mesh(s,new T.PlaneGeometry(1.04,.55),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}));sh.rotation.x=-pi/2;sh.castShadow=false
 actors.push(m,sh);return async(x,y,z,mood,turn,action='Idle',hands=null,lean=0,blow=false)=>{
 const t=clock.value
 if(film&&!castleTest)lean+=1.8*Math.sin(t*3.3+(role==='lead'?0:1.49))
 const sit=action==='Sit',near=[2,7,31].includes(current)&&role!=='brother'
 const seat=sit&&(film||[18,19,21,30,31,32,40].includes(current))?(film?t<40?'boat':'bench':current<30?"boat":"bench"):undefined
 const hip=y+(sit?68:120)*k
 let drawing
 if(role==='lead'){
 const b=sample(action,near?25:turn)
 b.face={mood,turn:near?69:turn,roll:lean*.26,blink:action==='Sit'&&mood==='Happy'?1:0}
 b.head[0]+=lean
 if(near){b.head[0]=15;b.lean=11;b.face.roll=8}
 if(sit&&current>=30){b.head[1]=-138}
 if(action==='Crouch'){b.head=[24,-125];b.face.nod=7;b.lean=13}
 if(action==='Explain'){b.hands=[[-52,-11],[90,-75]];b.elbows=[[-48,-32],[54,-30]];b.grips=['loose','point']}
 if(action==='Run'){
 b.hands=[[-69,-78],[62,0]];b.elbows=[[-72,-40],[66,-41]]
 b.knees=[[-35,40],[28,58]];b.feet=[[-41,87],[21,115]];b.lean=6;b.head[0]=14
 }
 if(castleTest){
  const dip=(1-T.MathUtils.smootherstep(clock.value,14.42,16.42))*(film?T.MathUtils.smootherstep(clock.value,14,14.58):1)
  b.head[1]+=dip*17;b.head[0]+=dip*13;b.lean+=dip*14
  b.knees=[[-28-29*dip,48-36*dip],[34+23*dip,47-36*dip]]
  b.feet=[[-28-7*dip,114-45*dip],[29+19*dip,114-45*dip]]
 }
 if(hands){b.hands=hands;b.elbows=hands.map(([x,y],i)=>[x*.5+(i?19:-19),y*.5-20]);b.grips=['grip','grip']}
 if(sit){b.feet=[[-27,68],[28,68]];b.knees=[[-24,7],[26,7]];b.hands=[[-54,-4],[52,-4]]}
 if(film){
  b.head[1]+=1.45*Math.sin(3.5*t)
  if(!near&&action!=='Sit')b.face.blink=Math.max(0,1-Math.abs((t%3.57)-2.5)*13)
  if(action==='Run'){const d=Math.sin(t*15);b.knees=[[-26+14*d,44],[26-14*d,44]];b.feet=[[-24+20*d,111-29*Math.max(d,0)],[24-20*d,111+29*Math.min(d,0)]]}
 }
 const l=layers(b,seat?seatedShorts(seat,film?Math.sin(t*7):undefined):undefined)
 if(near){const mouth=l.face.indexOf('<g transform=',l.face.indexOf('stroke-width="3.9"'));l.face=l.face.slice(0,mouth)+wrap(path('M-3 -4 Q6 -3 1 0 Q6 3 -3 4','none',3.1),32,21)+l.face.slice(l.face.indexOf('</g>',mouth)+4)}
 drawing=l.body+l.face+l.hands
 }else drawing=body(role,mood,near?-68:turn,'',{hands,seat,
   cycle:film?Math.sin(t*(action==="Run"?16:7)):undefined,carry:role==='brother'&&castleTest,
   gait:role==='brother'&&castleTest?Math.sin(Math.PI*5*T.MathUtils.smootherstep(clock.value,19.7,21.25)):0,lean:near?-12:lean,blow,sit,step:action==='Run'?28:0})
 if(!seat&&sit&&current>=18&&current<=23&&current!==20){
  let legs=''
  for(const j of [-1,1]){
   const foot=54-j*(current===19?-9:9)
   const h=role==='lead'?15:20
   const d='M'+j*24+' 0 L'+j*26+' '+(foot-14)
   legs+=path(d,'none',h+2)+path(d,'none',h-4,role==='lead'?'#000000':'#EBA36F')
   legs+=wrap(role==='lead'?shoe(j,0):oval(0,0,17,9,'#FA5751',3),26*j,foot,0,.83,.78)
  }
  drawing+=legs
 }
 const img=new Image();img.src=URL.createObjectURL(new Blob([svg(wrap(drawing,170,245),'0 0 340 400',1020,1200)],{type:'image/svg+xml'}));await img.decode()
 mat.map?.dispose();mat.map=new T.Texture(img);mat.map.colorSpace=T.SRGBColorSpace;mat.map.needsUpdate=true;mat.needsUpdate=true
 URL.revokeObjectURL(img.src)
 m.visible=true;m.position.set(x,hip+45*k,z)
 const tilt=castleTest&&role==='lead'?-.21*(1-T.MathUtils.smootherstep(clock.value,14.42,16.42))*(film?T.MathUtils.smootherstep(clock.value,14,14.58):1):action==='Crouch'?-.21:action==='Jump'?.22:action==='Run'?-.14:-lean*.004
 m.rotation.z=tilt;m.position.x+=Math.sin(tilt)*45*k
 sh.visible=y===0;sh.position.set(x,.006,z)
 }
}
const A=actor('lead',.006),B=actor('sister',.00592),C=actor('brother',.00488)
const render=daylight(gl,s,cam,[actors[0],actors[2],actors[4]],width,height)
const plank=wood(0xffb978),rail=wood(0xffaa64),post=wood(0xa75b33)
const keys=[
[0,1.32,0,4.38,.66],[0,1.56,0,2.99,.17],[.91,1.19,.36,2.52,.25],[.11,1.32,.18,5.54,.6],
[-.04,1.18,.22,4.32,.41],[.01,1.24,.28,4.48,.27],[.19,1.36,.04,5.01,.56],[.05,1.49,.24,4.12,.33],[-.216,1.47,.23,2.76,.15],
[-.2,.78,.16,4.08,1.36],[0,.82,.04,6.85,2.48],[0,1.03,.25,5.45,.88],[1.58,.83,-1.74,3.34,.87],[.72,1.01,0,6.83,2.06],[.47,1.12,.39,8.02,.86],[.47,.81,.31,8.12,1.52],
[2.23,1,-1.66,7.15,2.33],[1.14,.83,-4.68,6.41,2.31],[0,1.21,-7.7,4.62,.83],[1.63,1.05,-1.1,2.52,.57],
[.67,.40,-4.12,6.95,2.15],[.23,.65,-6.92,6.46,1.6],[-.55,1.11,-7.5,8.23,1.1],[-1.32,.37,-7.4,4.73,1.23],
[.03,1.15,0,4.65,.89],[-.12,1.26,.2,3.88,.35],[.04,1.12,.18,4.65,.62],[.04,1.16,.1,4.58,.59],[1.28,1,.12,4.06,.83],
[0,.95,.09,4.3,1.01],[0,1.27,.04,3.43,.33],[.29,1.19,.23,3.34,.29],[.65,1.02,.24,.85,.09],[2.42,1.02,-.32,3.54,.22],[.65,1.02,.24,.85,.09],[.65,.98,.24,.8,.04]]
 const extra=[[37.2,"You swim for the beach.",[-.893,.6,-4.8,5.89,2.31]],[38.06,"You stomp out of the water.",[-.61,1.03,-1.2,4.85,.86]],[60.6,"He pulls out a second whistle.",[2.52,1,-.3,2.57,.27]],[61.6,"One more blast. Here we go again.",[.25,1.12,.3,5.71,.75]]]
const pathKeys=[...beats.map(([t],i)=>[t,keys[i]]),...extra.map(([t,,pose])=>[t,pose])].sort((a,b)=>a[0]-b[0])
export function cameraAt(t){
 const i=Math.max(0,pathKeys.findLastIndex(v=>v[0]<=t)),[t0,a]=pathKeys[i],[t1,b]=pathKeys[i+1]??[63,a]
 const f=T.MathUtils.smoothstep(t,t0,t1)
 const [x,y,z,d,h]=a.map((v,j)=>v+(b[j]-v)*f)
 cam.position.set(x,y+h,z+d);cam.lookAt(x,y,z);cam.updateMatrixWorld()
}
function verifyPath(){
 let pos,rot,step=0,degrees=0
 for(let frame=0;frame<=1848;frame++){
  cameraAt(frame/30)
  if(pos){step=Math.max(step,pos.distanceTo(cam.position));degrees=Math.max(degrees,rot.angleTo(cam.quaternion)*180/pi)}
  pos=cam.position.clone();rot=cam.quaternion.clone()
 }
 if(!(step<2&&degrees<7))throw Error('Camera discontinuity')
 console.log('Camera PASS',step,degrees)
}
async function run(){
 verifyPath()
 const [shark,remote,whistle]=await Promise.all(['shark','remote','whistle'].map(async n=>{
 const a=(await new GLTFLoader().loadAsync('/'+n+'.glb')).scene;a.traverse(o=>{if(o.isMesh)o.castShadow=true});s.add(a);return a}))
 const {castle,boat,cone,bucket,slip,phone}=P
 const stand=group(s,2.88,0,-1.38)
 for(const j of [-1,1])cyl(stand,.46*j,.77,0,.04,.04,1.54,0xb55c34)
 box(stand,0,1.36,0,1.19,.37,.08,0xa24b27)
 label(stand,0,1.36,.046,1.12,.32,'BOAT RENTAL','#106b82','#fffde2')
 const iceStand=group(s,-1.52,0,-.28)
 box(iceStand,0,.49,0,.95,.79,.58,0xf75a55)
 label(iceStand,0,.54,.30,.88,.32,'ICE CREAM','#fff3cf','#d63140')
 for(const j of [-1,1])cyl(iceStand,.42*j,1.56,0,.024,.024,1.48,0xf1eee3)
 for(let j=0;j<7;j++)box(iceStand,-.54+j*.18,2.26,0,.19,.11,.92,j%2?0xff4045:0xfff0df).rotation.x=.18
 const effect=group(s)
 let rand=4;const r=()=>((rand=rand*16807%2147483647)/2147483647)
 function drops(x,y,z,w,h,count=55,col=0x86e9ff){
 for(let i=0;i<count;i++){const q=.012+.038*r();ball(effect,x+w*(r()-.5),y+h*r(),z+r()*.4,q,2*q,q,i%3?col:0xfffbeb).rotation.z=r()*1.5-.75}
 }
 function show(obj,x,y,z,k=1,rx=0,ry=0,rz=0){obj.visible=true;obj.position.set(x,y,z);obj.scale.setScalar(k);obj.rotation.set(rx,ry,rz)}

 const motion=location.hash==='#motion'
 const sequenceAt=motion||film?sequence(s,sand):null
 const started=performance.now()
 for(let frame=0;frame<(film?frames:motion?315:40);frame++){
 const jobs=[]
 if(film){
  if(location.hash==='#film-bench'&&(frame<1380||frame>1415))continue
  if(location.hash==='#film-patch'&&!(frame>=303&&frame<=418||frame>=730&&frame<=777||frame>=1165&&frame<=1244||frame>=1355&&frame<=1436))continue
  if(proof&&frame%27!==0&&frame!==frames-1)continue
  const t=cue(frame)
  current=t<2.68&&t>1.35?2:t>9.37&&t<10.76?7:t>49.28&&t<50.73?31:t<14?1:t<25?10:t<38.42?18:t<47.38?29:40
  clock.value=t
  s.getObjectByName("castleFX").visible=false
  castleTest=t>=14&&t<25
  actors.forEach(o=>o.visible=false)
  effect.traverse(o=>{if(o.isMesh&&!o.userData.borrowed){
   o.geometry.dispose()
   if(![plank,rail,post].includes(o.material))o.material.dispose()
  }})
  effect.clear()
  for(const a of [castle,boat,cone,bucket,slip,phone,remote,shark,whistle,stand,iceStand])a.visible=false
 
  // Keep the phone readable until the reply and follow the spare whistle back.
  let ct=t
  if(t>=53.6&&t<57.6)ct=t<54.63?53.6:t<55.42?53.6+1.9*(t-54.63)/.79:t<56.16?55.5:55.5+2.1*(t-56.16)/1.44
  if(t>=59.6&&t<61.6)ct=t<60.09?59.6:t<60.62?59.6+(t-60.09)/.53:t<60.91?60.6:60.6+(t-60.91)/.69
  cameraAt(ct)
  if(t>=45.64&&t<48.1){
   const hold=T.MathUtils.smootherstep(t,45.64,46.58)*(1-T.MathUtils.smootherstep(t,47.29,48.1))
   const x=1.32+.52*T.MathUtils.smoothstep(t,46.16,47.64)
   const start=cam.quaternion.clone()
   cam.position.lerp(V(x,1.58,4.32),hold)
   cam.lookAt(cam.position.x,cam.position.y-.58,cam.position.z-4.32);cam.quaternion.slerp(start,1-hold)
  }
  if(t>53.6&&t<61.6){
   const q=Math.sin(Math.PI*T.MathUtils.clamp((ct-53.6)/1.9,0,1))**2+Math.sin(Math.PI*T.MathUtils.clamp((ct-55.5)/2.1,0,1))**2+Math.sin(Math.PI*T.MathUtils.clamp(ct-59.6,0,1))**2
   cam.position.z+=3.65*q
  }
  const cam0=cam.position.clone(),q0=cam.quaternion.clone()
  const k=Math.max(0,pathKeys.findLastIndex(v=>v[0]<=ct)),[ta,a]=pathKeys[k],[tb,b]=pathKeys[k+1]??[64,a]
  let focus=T.MathUtils.lerp(a[3],b[3],T.MathUtils.smoothstep(ct,ta,tb))
  if(castleTest){
   const w=T.MathUtils.smoothstep(t,14,14.3)*(1-T.MathUtils.smoothstep(t,24.16,25))
   const shift=T.MathUtils.smootherstep(t,24.03,25)
   const entry=T.MathUtils.smootherstep(t,14,14.62)
   const walk=(actor,x1)=>(x,y,z,mood,turn,act,hands,lean)=>actor(
     T.MathUtils.lerp(x,x1,shift),y*entry+.035*Math.abs(Math.sin(shift*13)),T.MathUtils.lerp(.16+(z-.16)*entry,-1.2,shift),
     shift>.64?'Happy':mood,turn,act,hands.map(([hx,hy])=>[hx,hy*(1-shift)]),lean)
   const d=sequenceAt(t,cam,castle,bucket,walk(A,1.25),walk(B,2.11),
     (x,y,z,...rest)=>boy(x+3.8*shift,y,z,...rest),jobs)
   bucket.position.x+=3.8*shift
   castle.position.y=-.49*(1-entry)-.54*shift
   s.getObjectByName('castleFX').position.y=-.35*(1-entry)-.49*shift
   if(t>24){
    stand.visible=true;stand.position.set(3.035+3*(1-shift),0,-1.65);stand.scale.y=1.59
    show(boat,1.68,-1.6*(1-shift),-3.13)
   }
   cam.position.lerp(cam0,1-w);cam.quaternion.slerp(q0,1-w);focus=T.MathUtils.lerp(focus,d,w)
  }else play(t,{A,B,boy,jobs,P,remote,shark,stand,iceStand,effect,show,whistle,plank,rail,post})
  await Promise.all(jobs)
  render(focus)
  const jpg=await new Promise(r=>title(frame,gl.domElement,t).toBlob(r,'image/jpeg',.968))
  const reply=await fetch('/'+frame,{method:'POST',body:jpg});if(!reply.ok)throw Error('frame '+frame)
  continue
 }
 const i=motion?10:frame+1
 current=i;const t=motion?14+frame/30:i<=36?beats[i-1][0]:extra[i-37][0]
 clock.value=t
 if(i<=36)cameraAt(t)
 else{const [x,y,z,d,h]=extra[i-37][2];cam.position.set(x,y+h,z+d);cam.lookAt(x,y,z);cam.updateMatrixWorld()}
 actors.forEach(o=>o.visible=false);effect.clear();for(const a of [castle,boat,cone,bucket,slip,phone,remote,shark,whistle])a.visible=false
 stand.visible=i===17;iceStand.visible=i===5

 if(i===8||i===9){box(effect,.36,.17,.5,.46,.34,.49,0xfb9034);box(effect,.36,.315,.5,.488,.03,.52,0xffeb6e)}
 if(i===15||i===16)ball(effect,1.74,.01,.58,.455,.32,.31,sand)
 if(i===5||i===6){stand.visible=false;iceStand.visible=true;iceStand.position.x=-1.04;iceStand.position.z=-.57}
 if(i===17){stand.position.set(3,0,-1.19);stand.scale.y=1.59}
 if(i===18||i===19||i===21){
  for(const j of [-1,1])for(let n=0;n<14;n++)ball(effect,(i===18?1.14:0)+j*(1.1+n*.038),.041,(i===18?-4.7:-7.7)-n*.133,.068+r()*.124,.032+r()*.068,.17,0xedffff)
 }
 if(!motion&&i===10)for(let n=0;n<37;n++)ball(effect,-.32+r()*.44,.18+r()*.28,1.075,.024,.03,.033,sand)
 if(i>=30&&i!==34&&i!==37&&i!==38){
 for(let j of [-1,1])box(effect,j*.77,.163,-.2,.11,.326,.24,post)
 box(effect,0,.32,-.244,1.88,.121,.414,rail)
 for(let h=0;h<2;h++)box(effect,0,.58+h*.18,-.37,1.94,.143,.08,plank)
 }

 function boy(x,y,z,face,turn=0,hands=null,blow=false,act='Idle'){
 jobs.push(C(x,y,z,face,turn,act,hands,0,blow))
 show(whistle,x+(blow?turn*.0018+.048:0),y+(blow?1.02:.647),z+.093,.044,.22,blow?-.34:0,blow?-.08:1.28)
 }
 function couple(lean=false,face='Happy',x=0,y=0,z=0,sit=false){
 jobs.push(A(x-(lean?.46:.448),y,z,face,36,sit?'Sit':'Idle',null,lean?9:1),B(x+.448,y,z,'Happy',-36,sit?'Sit':'Idle',null,lean?-9:0))
 }
 let focus
 if(motion){
  focus=sequenceAt(t,cam,castle,bucket,A,B,boy,jobs)
 }else if(i===37){
 show(boat,-.48,0,-7.67)
 jobs.push(A(-.89,-1.1,-4.82,'Scared',12,'Surprise'),B(-.09,.316,-7.28,'Shocked',-20,'Sit'))
 drops(-.86,0,-4.64,1.24,.33,38)
 }else if(i===38){
 jobs.push(A(-.62,0,-1.33,'Angry',26,'Run'))
 drops(-.64,0,-1.28,.82,.29,29)
 }else if(i>=39){
 const end=i===40,x=end?1.03:2.51
 if(end)jobs.push(A(-.49,0,0,'Shocked',32,'Sit',null,4),B(.31,0,0,'Laughing',27,'Sit'))
 boy(x,0,end?.35:-.31,end?'Determined':'Confident',end?-21:22,end?[[-9,-90],[61,-23]]:[[-45,-54],[76,-88]],false)
 const second=whistle.clone();effect.add(second);show(second,end?1.034:2.899,end?1.026:1.036,end?.464:-.173,.057,.31,-.15,end?0:.63)
 if(!end)box(effect,2.32,.864,-.148,.155,.258,.044,0x166d84).rotation.z=.21
 }else if(i<=4){
 if(i<3)couple(i===2)
 else jobs.push(A(-.69,0,0,'Shocked',24,'Surprise'),B(.15,0,-.01,'Confused',31))
 boy(i<=2?1.45:.91,0,.34,'Determined',-21,[[-9,-88],[51,7]],i>=3)
 }else if(i<=9){
 const hit=i>=8,pass=i<=6
 const bx=pass?.526:hit?.354:.951
 jobs.push(A(pass?-.59:-.38,0,.16,hit?'Shocked':i===5?'Confident':'Happy',24,hit?'Fear':'Idle',i===5?[[-57,4],[88,-61]]:null,i===7?5:0))
 jobs.push(B(pass?1.6:hit?1.62:.41,0,-.18,hit?'Laughing':'Happy',-30,'Idle',null,i===7?-10:0))
 boy(bx,hit?.35:0,.49,hit?'Laughing':'Confident',-27,hit?[[-75,-106],[71,-57]]:[[-67,-38],[-49,-51]])
 if(i<=7)show(cone,i===5?-.054:bx-.30,i===5?1.14:.936,.61,.98,0,0,i===7?.22:.14)
 else{
 show(cone,-.161,1.477,.62,.85,0,0,1.31)
 for(let j=0;j<14;j++)ball(effect,-.356+.21*(r()-.5),1.435+.12*(r()-.5),.56,.07,.04+r()*.072,.047,[0xff7398,0xffedb0,0xe9a562][j%3])
 drops(-.28,1.28,.55,.82,.59,15,0xff87a5)
 }
 }else if(i<=16){
 const building=i<=11
 if(i!==13){
 show(castle,0,0,0);castle.scale.set(1.085,i===10?.28:i===16?.17:1.31,1.08)
 }
 if(building){
 jobs.push(A(-.32,i===10?-.216:0,i===10?.888:.24,'Determined',30,i===10?'Crouch':'Idle',i===10?[[18,36],[68,25]]:[[-84,-65],[48,-40]]),B(.42,0,.19,'Happy',-28))
 for(let j=0;j<6;j++)ball(effect,-.34+r()*.42,i===10?.161:.13,i===10?1.05:.8,.217,r()*.235,.205,sand)
 }else{
 jobs.push(A(-.392,i===16?0:i===12?-.42:-.269,.021,i>=15?'Shocked':'Happy',30,i>=15?'Surprise':'Idle'),B(.392,i===12?-.42:-.176,0,i>=15?'Scared':'Happy',-26))
 }
 if(i===13){boy(1.44,-.2,-2.1,'Determined',22,[[31,35],[89,40]]);show(bucket,1.74,.125,-2.21,1,-.15,0,-.6);drops(1.8,0,-2.14,.67,.32,18)}
 if(i>=14){
 const tip=i>=15
 boy(1.712,tip?.25:0,.6,tip?'Laughing':'Confident',-29,tip?[[-98,-136],[-50,-128]]:[[-59,-49],[5,-28]])
 show(bucket,tip?1.294:1.52,tip?1.4:.72,.9,1,0,0,tip?2.21:.12)
 if(tip){
 for(let j=0;j<42;j++){let v=j/41;ball(effect,1.09-v*.91,1.39-.89*v*v,.872,.08+.046*r(),.098,.1,0x5ad5f2)}
 drops(.42,.28,.92,1.8,1.16,98)
 if(i===16)for(let j=0;j<29;j++)ball(effect,r()*2.6-1.3,r()*.42,.73,r()*.18,.1,.168,sand)
 }}
 }else if(i<=24){
 const bx=i===17?1.68:i===18?1.14:0,bz=i===17?-3.13:i===18?-4.72:-7.7
 show(boat,bx,0,bz)
 if(i===17){
 stand.position.x=3.035;stand.position.z=-1.65
 jobs.push(A(1.25,0,-1.2,'Confident',22,'Point'),B(2.11,0,-1.2,'Happy',-22))
 box(effect,1.933,1.176,-1.06,.297,.156,.02,0xffce42)
 label(effect,1.93,1.18,-1.042,.29,.15,'TICKET','#ffe38a','#114369')
 }
 else{
 jobs.push(B(bx+.394,.316,bz+.397,i>=22?'Shocked':'Happy',-28,'Sit'))
 if(i<23)jobs.push(A(bx-.395,.316,bz+.397,i===22?'Scared':'Happy',20,i===22?'Surprise':'Sit'))
 if(i===23)jobs.push(A(-1.49,.84,-7.38,'Shocked',18,'Jump'))
 if(i===24){jobs.push(A(-1.54,-1.18,-7.23,'Scared',15,'Surprise'));for(const j of [-1,1])drops(-1.5+j*.489,.02,-7.02,.49,1.11,56);drops(-1.54,.018,-7.01,.965,.197,29)}
 }
 if(i===20){boy(1.61,0,-1.1,'Confident',0,[[-57,-37],[57,-37]]);show(remote,1.61,.78,-.94,.132,.95,0,0)}
 if(i>=21){
 const x=i===21?.79:i===22?.59:1.36,z=i===21?-4.03:-5.81
 show(shark,x,i===22?-.215:.029,z,.315,0,-.63,.03)
 drops(x+.55,0,z,.68,.219,23)
 }
 }else if(i<=29){
 jobs.push(A(-.536,0,.07,'Angry',28,i===25?'Pockets':i===28?'Explain':'Idle',i>=26&&i<=27?[[-52,0],[95,-67]]:null),B(-1.58,0,-.34,'Neutral',39))
 const bx=i===29?1.26:.609
 boy(bx,0,.12,i>=27?'Laughing':'Confused',i===29?33:-27,i===29?[[-67,-41],[56,-75]]:i===28?[[-57,-42],[4,-32]]:i>=27?[[-77,-81],[22,-22]]:null,false,i===29?'Run':'Idle')
 if(i>=26)show(slip,i===29?1.588:i===28?.381:i===26?-.105:.124,i===29?.98:i===28?.835:1.096,.36,1,0,0,i===29?.4:-.14)
 }else{
 if(i===30||i===31)couple(i===31,'Happy',0,0,0,true)
 else jobs.push(A(-.449,0,0,'Happy',32,'Sit',null,16),B(.441,0,0,'Confident',-11,'Sit',[[20,-84],[47,-80]]))
 if(i>=32){
 show(phone,.65,1.02,.24,1,-.08,0,0);P.chat(i===32?0:i===33?1:i===34?2:i===35?3:5)
 if(i===34){
 boy(2.52,0,-.31,'Laughing',-9,[[-45,-54],[69,-87]])
 show(slip,2.81,.962,-.127,.86,.1,0,.26)
 const cell=box(effect,2.32,.864,-.148,.155,.258,.044,0x166d84);cell.rotation.z=.21
 }
 }}
 if(i>=32&&i<=36&&i!==34){
  // Thumb over the phone edge.
  ball(effect,.568,.886,.263,.027,.022,.018,0xe79e6b)
  ball(effect,.737,.91,.254,.017,.036,.015,0xe79e6b)
 }
 
 await Promise.all(jobs)
 if(location.hash==="#fit"&&![10,11,12,14,15,16,18,19,21,29,30,31,32,40].includes(i))continue
 clock.value=t
 render(motion?focus:i<=36?keys[i-1][3]:extra[i-37][2][3])
 const jpg=await new Promise(r=>gl.domElement.toBlob(r,'image/jpeg',.962))
 await fetch('/'+(motion?frame:i),{method:'POST',body:jpg})
 }
 console.log('Review seconds', (performance.now()-started)/1000)
 await fetch('/done',{method:'POST',body:JSON.stringify([...beats,...extra.map(v=>v.slice(0,2))])})
}
run().catch(e=>fetch('/error',{method:'POST',body:String(e)+' '+e.stack}))
