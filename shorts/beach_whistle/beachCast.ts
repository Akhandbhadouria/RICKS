import {wrap as g,path as p,oval as o,head,layers,shoe,olive,shade,ink,white,type Mood} from '../../kit/character/toon/vector/art'
import {sample} from '../../kit/character/toon/vector/pose'
const gold='#FFBD2F',coral='#FA5751',teal='#14BAB5',hair='#382338',blue='#214563'
const fill=(d:string,c:string)=>p(d,c,0)
const stroke=(d:string,w=3.4,c=ink)=>p(d,'none',w,c)
const tube=(d:string,c:string,w=13)=>stroke(d,w+6)+stroke(d,w,c)
const flower=(s:number,x:number,y:number)=>g(Array.from({length:5},(_,i)=>g(o(0,-5,3.8,5.5,'#fff8dd'),0,0,i*72)).join('')+o(0,0,3.4,3.4,gold),x,y,17,s,s)
// In film, mount the whistle GLB at the mouth or lanyard. Only the cast sheet
// supplies studio renders of that same mesh for the two attachment previews.
export const propModels={whistle:'models/whistle.glb',shark:'models/shark.glb',remote:'models/remote.glb'}
export type Role='lead'|'sister'|'brother'
export function portrait(role:Role,mood:Mood,turn=0,blow=false,whistle=""){
 if(role==='lead')return head({mood,turn})
 const girl=role==='sister',skin=girl?'#EBA36F':'#AB6141',low=girl?'#D28057':'#884333'
 const h=head({mood,turn})
 // Share only the channel rig's facial controls. Give each sibling a distinct silhouette.
 const face=h.slice(h.indexOf('<ellipse',h.indexOf('stroke-width="3.9"')+20),h.indexOf('<g transform=',h.indexOf('stroke-width="3.9"')))
 let mouth=h.slice(h.indexOf('<g transform=',h.indexOf('stroke-width="3.9"')),h.indexOf('</g>')+4)
 let back='',front=''
 if(girl&&turn<-62)mouth=g(stroke('M3 -4 Q-6 -3 -1 0 Q-6 3 3 4',3.2),-32,21)
 if(girl){
 back=p('M-25 -37C-39 -81 -90 -71 -76 -8 Q-73 21 -89 25 Q-79 33 -68 29 L-77 39 Q-38 43 -45 -6 Q-49 -28 -25 -22Z',hair,3.8)+fill('M-68 -44Q-56 -63 -42 -43Q-61 -47 -68 -21Z','#65405b')+o(0,-8,53,48,hair,3)
 front=p('M-48 9Q-68 -54 -6 -59Q54 -61 50 7Q39 2 29 -27 Q14 -9 -30 -20 Q-27 -24 -22 -28Q-43 -23 -48 9Z',hair,3.8)+fill('M-39 -34Q-17 -62 17 -48Q-13 -48 -24 -35L-20 -41Z','#66415c')+flower(1.45,-44,-33)
 for(const j of (Math.abs(turn)>62?[-1]:[-1,1]))front+=o(47*j,18,4.6,5.6,gold,2.4)
 }else{
 const curls=[[-43,-15],[-39,-32],[-25,-42],[-10,-49],[8,-48],[24,-42],[39,-31],[44,-13]]
 front=curls.map(([x,y])=>o(x,y,13,14,'#19192a',3.4)).join('')+o(0,-31,42,19,'#19192a')+curls.map(([x,y])=>o(x,y,11.8,12.8,'#19192a')).join('')
 front+=stroke('M-51 -22Q0 -48 51 -22',11)+stroke('M-51 -22Q0 -48 51 -22',6,gold)
 for(const j of [-1,1])front+=g(o(0,0,19,12,gold,3)+o(0,0,14,8,'#43d4dc',2)+stroke('M-8 1l5 -5 M0 2l4 -4',2.5,white),j*21,-33,j*10)
 }
 if(!girl)front=g(front,0,-7)
 if(girl&&turn<0){front=g(front,0,0,0,-1,1);back=g(back,0,0,0,-1,1)}
 const skull=o(0,0,50,48,skin,3.9)+fill('M-47 -3 Q-33 54 28 37 Q-29 68 -47 -3',low)
 return back+skull+face.replaceAll('#F9B8B0',girl?'#ec7860':'#da7856')+(blow?g(whistle,turn*.35+19,21,13):mouth)+front
}
type Seat='boat'|'bench'
// Draw the cuff over the shin. Seat origin is the waist, positive y down.
export function seatedShorts(seat:Seat,cycle=1){
 const boat=seat==='boat'
 let legs='',pants=''
 for(const side of [-1,1]){
  const up=boat&&side>0
  const x=boat?25:27,y=boat?38-17*cycle*side:67
  legs+=g(stroke('M32 '+(up?0:17)+' L'+x+' '+(y-13),15)+g(shoe(1,0),x,y-5,0,.81,boat?.58:.8),0,0,0,side,1)
  pants+=g(p('M0 -10 L26 -9 Q43 -6 46 12 L44 25 Q31 31 14 28 L0 17Z',olive,3.6)
   +fill('M3 2L16 18Q30 22 43 18L42 24Q30 29 15 26Z',shade)
   +stroke('M15 22Q28 26 44 21 M21 -4L30 4',2.4),0,0,up?-27:0,side,boat?.81:1)
 }
 return legs+pants+p('M-21 -7L-15 16L0 19L15 16L21 -7',olive,0)+stroke('M0 0V12Q6 11 6 5',2.3)
}
export function body(role:Role,mood:Mood,angle=0,whistle="",pose?:{cycle?:number,carry?:boolean,gait?:number,seat?:Seat,hands?:number[][],step?:number,sit?:boolean,lean?:number,blow?:boolean}){
 if(role==='lead'){const a=sample('Turn',angle);a.face.mood=mood;const l=layers(a);return l.body+l.face+l.hands}
 const girl=role==='sister',skin=girl?'#EBA36F':'#AB6141',top=girl?-82:-64
 let legs='',arms='',reach=''
 for(const j of [-1,1]){
  const stride=(pose?.gait||0)*j
  const x=j*(girl?21:25)+(pose?.step||0)*j+stride*6
  const fy=pose?.step&&j<0?62:102-19*Math.max(0,stride);legs+=tube('M'+j*16+' 8L'+(pose?.step&&j<0?1:x)+' 44L'+x+' '+fy,skin,15)
  legs+=g(girl?p('M-9 1Q0 -4 8 0L22 7Q28 16 15 17H-9Z',skin,3)+stroke('M-8 5L8 0L13 10',5,coral)+p('M-10 11H23Q26 17 18 18H-9Z',coral,2.8):p('M-12 -6H10L13 2Q31 2 26 14L-14 14Z',gold,3)+p('M-14 10H27V18H-14Z',white,3)+stroke('M5 -2L2 3 M11 2L8 6',2.7),x,fy,pose?.step&&j<0?28:0,j,1)
  const bent=j===(girl?1:-1),end=pose?.hands?.[j<0?0:1]??(bent?[j*30,-9]:[j*52,10])
  if(pose?.carry){
   // The forearm crosses the shirt while the bucket is dipped and raised.
   const elbowX=.62*j*49+.38*end[0],elbowY=.42*end[1]-2
   reach+=tube('M'+j*37+' -32 Q'+elbowX+' '+elbowY+' '+end.join(' '),skin,12)+o(end[0],end[1],10,10,skin,2.8)
   continue
  }
  if(pose?.hands){const q=[j*36+(end[0]-j*36)*.45,(top+28)*.54+end[1]*.46+9];reach+=tube('M'+q+' L'+end,skin,12)+o(end[0],end[1],10,10,skin,2.8)}
  arms+=tube('M'+j*25+' '+(top+16)+'Q'+(pose?.hands?(end[0]*.52+j*26):j*(bent?78:44))+' '+(pose?.hands?(end[1]*.4-15):-30)+' '+end.join(' '),skin,12)+o(end[0],end[1],9,10,skin,2.8)
 }
 let outfit=''
 if(girl){
 outfit=p('M-30 -72L-13 -83Q0 -62 13 -83L30 -72L25 -29Q31 -9 48 32Q0 47 -48 32Q-34 0 -25 -29Z',coral,3.8)+fill('M-26 -58L-16 -33L-28 29L-42 31L-22 -28Z','#c73b49')+stroke('M-24 -27Q0 -21 24 -27',4,'#ffb17b')+stroke('M-42 25Q0 37 42 25',2.4,'#ffcfaa')
 for(const [x,y] of [[-12,-50],[16,-36],[5,1],[-24,13],[28,17]])outfit+=flower(.75,x,y)
 }else{
 outfit=p('M-34 -7H34L39 46L6 48L0 26L-5 48L-39 45Z',blue,3.8)+stroke('M-36 37L-7 39 M7 39L36 37',3,teal)
 if(pose?.step){
  const stride=pose.cycle===undefined?1:(1+pose.cycle)*.5
  const heel=-22-37*stride,toe=24+30*stride,up=95-33*stride
  legs=tube('M-17 21L-10 44L'+heel+' '+up,skin,15)+tube('M24 19L57 40L'+toe+' 95',skin,15)
  const boot=p('M-12 -6H10L13 2Q31 2 26 14L-14 14Z',gold,3)+p('M-14 10H27V18H-14Z',white,3)+stroke('M5 -2L2 3 M11 2L8 6',2.7)
  legs+=g(boot,heel,up,36*stride,-1,1)+g(boot,toe,95,-8)
  outfit=p('M-34 -7H34L62 25L41 51L5 29L-1 47L-36 43Z',blue,3.8)+stroke('M-34 35L-3 39 M35 45L55 21',3,teal)
 }
 outfit+=p('M-14 -66Q-45 -63 -50 -32L-33 -24L-36 8Q0 14 36 8L33 -24L50 -32Q44 -63 14 -66Z',teal,3.8)
 for(const y of [-36,-16,3])outfit+=stroke('M-30 '+y+'q30 4 60 0',7,'#e2fff4')
 outfit+=stroke('M-17 -62L0 -17L18 -62',2.6)+g(whistle,1,-13,-71,.90,.90)
 }
 if(pose?.seat&&girl){
  const boat=pose.seat==='boat'
  legs=''
  for(const j of [-1,1]){
   const y=boat?38-17*(pose.cycle??1)*j:67
   legs+=g(tube('M29 '+(boat&&j>0?0:16)+' L24 '+(y-13),skin,15)
    +g(p('M-9 1Q0 -4 8 0L22 7Q28 16 15 17H-9Z',skin,3)+stroke('M-8 5L8 0L13 10',5,coral)+p('M-10 11H23Q26 17 18 18H-9Z',coral,2.8),24,y-17),0,0,0,j,1)
  }
  const skirt=boat?'M-30 -72L-13 -83Q0 -62 13 -83L30 -72L25 -29Q40 -24 41 -13L42 4Q30 7 13 6Q0 22 -11 26Q-31 31 -42 23Q-44 4 -38 -3L-25 -29Z':'M-30 -72L-13 -83Q0 -62 13 -83L30 -72L25 -29Q29 -12 38 -4Q44 3 42 23Q29 30 11 25Q0 22 -11 26Q-31 31 -42 23Q-44 4 -38 -3L-25 -29Z'
  outfit=p(skirt,coral,3.8)
   +fill('M-26 -58L-16 -33L-34 4L-39 22L-39 5L-22 -28Z M-12 22L0 -6L'+(boat?'10 6Q0 15':'12 22Q0 17')+' -12 22','#c73b49')
   +stroke('M-24 -27Q0 -21 24 -27',4,'#ffb17b')+stroke(boat?'M-39 17Q-27 22 -12 19Q0 15 10 0Q27 2 39 -2':'M-39 17Q-27 22 -12 19Q0 15 12 19Q27 22 39 17',2.4,'#ffcfaa')
  for(const [x,y] of [[-12,-50],[16,-36],[5,-7],[-24,8],[28,boat?-11:8]])outfit+=flower(.75,x,y)
 }else if(pose?.sit)legs=g(legs,0,0,0,1,.56)
 return legs+arms+tube('M0 -120V-53',skin,13)+outfit+g(portrait(role,mood,angle,!!pose?.blow),pose?.lean||0,girl?-139:-112,0,girl?1:1.11,girl?1:1.11)+reach
}
