// SVG drawing layer of the toon rig. One model unit = 100 drawing units.
export type P=[number,number]
export const ink='#000000',white='#FFFFFF',chestnut='#6B3E26',umber='#4E2C1A',tee='#26282A',fold='#18191B',olive='#626B4B',shade='#4D553B',blush='#F9B8B0'
const gray='#E4E8EA'
export const wrap=(content:string,x=0,y=0,a=0,sx=1,sy=1)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+sx+' '+sy+')">'+content+'</g>'
export const path=(d:string,f='none',w=3.6,s=ink)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const solid=(d:string,f:string)=>path(d,f,0,'none')
export const oval=(x:number,y:number,rx:number,ry:number,f:string,w=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="black" stroke-width="'+w+'"/>'
export const svg=(body:string,v:string,w:number,h:number)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="'+v+'" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>'
// eye height, inner brow heights, outer-to-inner slopes, mouth half-width,
// midline curvature, opening, corner asymmetry, lid arc, head roll.
export const expression={
 Neutral:[9,-14,-14,0,0,8,1,0,0,0,0],
 Confident:[9,-12,-19,5,-3,17,9,7,-3,0,-3],
 Happy:[8,-18,-18,0,0,15,10,8,0,1,2],
 Laughing:[7,-20,-20,0,0,19,8,18,0,1,-7],
 Angry:[7,-9,-9,9,9,13,-5,4,0,0,5],
 Scared:[10,-22,-22,-7,-7,11,-4,3,0,0,-6],
 Shocked:[12,-24,-24,-2,-2,7,0,15,0,0,0],
 Sad:[8,-18,-18,-8,-8,10,-7,0,0,0,6],
 Confused:[9,-10,-21,4,-4,9,0,1,-5,0,10],
 Suspicious:[5,-8,-13,6,2,9,-1,0,-2,0,-6],
 Exhausted:[4,-10,-10,-2,-2,7,-2,5,1,-1,8],
 Determined:[8,-10,-10,7,7,12,1,4,-1,0,-1],
 Crying:[6,-20,-20,-8,-8,13,-5,13,0,-1,4],
 Embarrassed:[7,-17,-14,-5,-4,10,4,1,2,0,6]
}
export type Mood=keyof typeof expression
export type FaceControl={mood:Mood,to?:Mood,weight?:number,blink?:number,talk?:number,turn?:number,roll?:number,nod?:number,hair?:number,brows?:P,eyes?:P,cheeks?:P}
export function head(f:FaceControl){
 const a=expression[f.mood],b=expression[f.to||f.mood]
 const [eye,left,right,ls,rs,width,bend,gap,smirk,arc,roll]=a.map((v,i)=>v+(b[i]-v)*(f.weight??0))
 const rad=(f.turn??0)*Math.PI/180,side=Math.sin(rad),rear=Math.cos(rad)<-.24,profile=Math.abs(side)>.89
 const h=f.hair||0
 let skull=oval(0,0,50,48,white)
 skull+=solid('M-47 -8 Q-42 41 22 42 C-14 59 -57 29 -47 -8',gray)
 skull+=oval(0,0,50,48,'none',3.9)
 const cut='M-48 -3 Q-55 -11 -49 -22 L-59 -24 L-48 -32 L-58 -38 Q-48 -42 -40 -41 Q-41 -48 -45 -54 Q-30 -54 -22 -48 Q-10 -62 11 '+(-65+h)+' L4 -56 Q25 -58 43 '+(-69+h)+' Q41 -57 33 -51 L56 '+(-55+h)+' Q55 -44 43 -38 Q55 -26 48 -4 L41 3 Q41 -13 34 -22 Q19 -32 14 -29 Q-6 -22 -31 -28 Q-40 -24 -41 3 Z'
 let hair=path(cut,chestnut,3.9)+solid('M-48 -20 Q-38 -39 -17 -34 Q13 -28 36 -40 Q23 -31 12 -29 Q-4 -24 -31 -30 Q-39 -28 -42 -10 L-44 -3 Q-48 -8 -48 -20 M32 -27 Q43 -22 45 -6 L43 -3 Q42 -17 32 -27',umber)
 if(rear||profile){
 const cap=rear&&Math.abs(side)>.4?'M-49 -19 Q-57 16 -31 35 L-26 30 Q-12 39 9 31 L16 35 Q34 20 33 -8 L41 -2 L43 -25':rear?'M-49 -19 Q-58 23 -29 36 L-25 30 Q-6 39 12 32 L19 36 Q52 25 49 -21':'M-48 -24 Q-59 16 -27 36 L-21 29 Q-8 22 -5 -5 L2 0 L4 -30'
 const back=path(cap,chestnut,3.8)+solid(rear&&Math.abs(side)>.4?'M-42 5 Q-10 34 30 7 Q26 20 15 31 L10 28 Q-9 35 -25 26 L-30 31 Z':rear?'M-44 5 Q0 40 45 6 Q40 23 20 32 L13 29 Q-8 35 -25 27 L-29 33 Z':'M-45 0 Q-36 23 -10 13 L-27 32 Q-42 23 -45 0',umber)
 const bridge=rear?'M-46 -18 L-42 -37 Q0 -42 45 -34 L47 -17 L43 0 L-42 0Z':'M-46 -19 L-32 -34 L6 -34 L1 -17 L-35 -5Z'
 hair=wrap(hair+back+solid(bridge,chestnut),0,0,0,side<0?-1:1)
 }
 let face=''
 if(rear&&Math.abs(side)>.4)skull+=oval(0,0,50,48,white,3.9)
 if(!rear){
 const drift=profile?29*side:side*23
 const spread=profile?0:17*(1-.26*Math.abs(side))
 for(const sign of (profile?[side>0?-1:1]:[-1,1])){
 const idx=sign===-1?0:1,x=drift+sign*spread,y=3+(f.nod??0)
 const e=Math.max(.02,eye*(1-(f.blink||0))*(f.eyes?.[idx]??1))
 const brow=Math.max(-18,(idx?right:left))+(f.brows?.[idx]||0)+(f.nod||0),slope=idx?rs:ls
 face+=oval(x+sign*(profile?10:8),y+11,7.1*(f.cheeks?.[idx]??1)*(f.mood==='Embarrassed'?1.5:1),4,blush)
 face+=Math.abs(arc)>.5||e<1.4?path('M'+(x-6)+' '+y+'q6 '+(-9*arc)+' 12 0','none',3.8):oval(x,y,4.9,e,ink)
 face+=path('M'+(x+sign*9)+' '+(brow-slope)+'q'+(-sign*9)+' '+(slope*.5-(idx===1?5:3))+' '+(-sign*17)+' '+slope,'none',4.8)
 if(f.mood==='Crying')face+=path('M'+x+' 10 q-6 13 0 13 q6 0 0 -13','#99DBEF',1.4)
 }
 const m=width*(profile?.48:1),open=gap+(f.talk||0)*8,y=24+(f.nod||0)-.28*open
 const d='M'+(-m)+' 0 Q0 '+bend+' '+m+' '+smirk
 let mouth=open<1.2?path(d,'none',3.2):path(d+' Q'+(m*.81)+' '+(open+bend*.95)+' 0 '+(open+bend*.82)+' Q'+(-m*.9)+' '+(open+bend*.88)+' '+(-m)+' 0 Z',open>8.4?ink:white,2.9)
 if(open>9)mouth+=oval(0,bend*.8+open*.76,m*.52,open*.17,'#E97C7D')
 if(f.to==='Shocked'&&open>3){
 const e=Math.min(1,(open-3)/9)
 mouth=oval(0,-1,m*(1-.17*e),open*.51,ink,1.9)
 if(e>.3)mouth+=oval(0,open*.26,m*.44,open*.103,'#E97C7D')
 }
 face+=wrap(mouth,profile?side*29:drift,y)
 }
 return wrap(skull+face+hair,0,0,roll+(f.roll||0))
}
const line=(d:string)=>path(d,'none',14.8,ink)
export function shoe(sign:number,side:number){
 const facing=Math.abs(side)>.45?Math.sign(side):sign
 return wrap(path('M-13 -23 Q-15 -29 -9 -29 L6 -29 Q11 -29 10 -22 L15 -13 Q30 -12 30 -2 Q32 6 23 6 L-11 6 Q-16 6 -15 1 Z',white)+
 solid('M-11 -20 L-3 -20 L-4 -10 Q-4 -4 7 -2 L-12 -2 Z',gray)+
 path('M-14 -1 Q9 1 30 -1 M-12 -22 Q-4 -18 9 -22 M13 -12 Q19 -11 19 -2','none',1.75)+
 [-19,-14,-9].map((y,i)=>path('M'+(-2+i*2)+' '+y+'h12','none',4.5)+path('M'+(-2+i*2)+' '+y+'h12','none',1.75,white)).join(''),0,0,0,facing*(.92+.08*Math.abs(side)),1)
}
export type Hand='loose'|'grip'|'point'|'pocket'|'wave'
export function glove(type:Hand,sign:number,curls:number[]=[]){
 if(type==='pocket')return ''
 let g=oval(0,0,9.3,9.2,ink,3.2)
 for(let i=0;i<3;i++){
 const x=-5+i*5,l=type==='point'&&i===0?17:type==='grip'?2:type==='wave'?10:4
 const d='M'+x+' 4 l'+((i-1)*(type==='wave'?3:.35))+' '+Math.max(1,l-(curls[i]||0))
 g+=path(d,'none',7.6)+path(d,'none',4.1,ink)
 }
 g+=solid('M-7 -3 H7 V6 H-7 Z',ink)
 return wrap(g+path('M-6 -4 Q-14 -2 -10 5 Q-7 8 -5 2',ink,2.5),0,0,type==='point'?-90*sign:type==='wave'?180:0,sign,1)
}
export type Body={head:P,shoulders:P[],hands:P[],elbows:P[],knees:P[],feet:P[],face:FaceControl,yaw:number,lean:number,grips:Hand[],hem?:number,sleeve?:number,curl?:number[][],squash?:number,handAngle?:number[]}
const angle=(a:P,b:P)=>Math.atan2(a[0]-b[0],b[1]-a[1])*180/Math.PI
export function layers(b:Body, lowerOverride?:string){
 const side=Math.sin(b.yaw*Math.PI/180),rear=Math.cos(b.yaw*Math.PI/180)<-.24,wide=1-.27*Math.abs(side)
 const near=side>0?0:1,order=[1-near,near],off=b.hem||0
 let lower='',back='',front='',hands=''
 for(const i of order){
 const j=i?1:-1,k=b.knees[i],p=b.feet[i],hip:P=[j*15*wide,-2]
 const L=Math.max(34,Math.hypot(k[0]-hip[0],k[1]-hip[1]))
 const trouser=path('M-17 -6 L17 -6 L18 '+L+' Q0 '+(L+5)+' -18 '+L+' Z',olive)+
 solid('M-15 2 L-8 7 L-4 '+(L-4)+' H-16 Z',shade)+
 path('M-19 '+(L-7)+' q18 4 38 0 v10 q-19 4 -38 0 Z',olive,2.9)+path('M-17 '+(L-4)+' q17 4 34 0','none',1.4)
 lower+=line('M'+k+' L'+[p[0],p[1]-16])+wrap(shoe(j,side),p[0],p[1]-2)+wrap(trouser,hip[0],hip[1],angle(hip,k))
 // Armholes follow the shirt transform. Keep the solved elbow and grip untouched.
 const r=b.lean*Math.PI/180,cs=Math.cos(r),sn=Math.sin(r)
 const e=b.elbows[i],w=b.hands[i],pivot=b.shoulders[i]
 const localX=(pivot[0]*cs+pivot[1]*sn)/wide
 const localY=-pivot[0]*sn+pivot[1]*cs
 const sx=j*Math.min(30,Math.max(19,j*localX))*wide,sy=Math.max(-73,Math.min(-61,localY))
 const shoulder:P=[sx*cs-sy*sn,sx*sn+sy*cs]
 const mid=(p:P,q:P):P=>[p[0]*.86+q[0]*.14,p[1]*.86+q[1]*.14]
 const bend='M'+shoulder+' L'+mid(e,shoulder)+' Q'+e+' '+mid(e,w)+' L'+w
 const arm=line(bend)
 const hand=wrap(glove(b.grips[i],j,b.curl?.[i]),...w,b.handAngle?.[i]||0)
 if(Math.abs(side)>.48&&i!==near){back+=arm+hand}
 else{front+=arm;hands+=hand}
 }
 const shorts=wrap(path('M-33 -14 H33 L34 12 L29 19 L-28 19 L-34 12Z',olive,0)+
 path('M-33 16 L-33 -9 H33 L33 16 M-31 16 L-18 3 M31 16 L18 3','none',2.5)+
 path('M-23 -7 v10 h5 v-10 M23 -7 v10 h-5 v-10 '+(rear?'M-24 11h16 M8 11h16':'M-2 1v17 q8 -1 7 -14'),'none',1.8),0,0,0,wide,1)
 const shirt=wrap(path('M-11 -86 Q-23 -86 -33 -76 L-31 -45 L-35 -12 L-32 -10 L-36 '+off+' Q-5 '+(off+6)+' 35 '+off+' L32 -12 L35 -15 L30 -38 L32 -75 Q23 -85 11 -86 Z',tee)+
 solid('M-29 -53 Q-20 -26 -23 -19 L-11 -13 L-28 -13 Q-12 -5 28 -8 L33 '+(off-2)+' Q-3 '+(off+4)+' -33 '+(off-2)+' L-29 -11 L-33 -14 Z',fold)+
 path('M-31 -10 Q-18 -6 -6 -7 M32 -13 L20 -10 M-28 -39 L-21 -46 M-33 '+(off-5)+' Q0 '+(off+1)+' 33 '+(off-5),'none',1.8)+
 path('M-16 -85 Q0 -59 16 -85 L12 -88 Q0 -74 -12 -88Z',fold,2),0,0,b.lean,wide,1)
 const neck=path('M'+b.head+' L'+[b.head[0]*.58,-86],'none',20)+path('M'+b.head+' L'+[b.head[0]*.58,-86],'none',13,white)
 const q=b.squash||0
 return {body:back+(lowerOverride??(lower+shorts))+neck+shirt+front,face:wrap(head(b.face),...b.head,0,1+q*.5,1-q),hands}
}
