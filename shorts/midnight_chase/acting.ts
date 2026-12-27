import {peopleKit,type Key} from '../../kit/film/people';
import {withLife} from '../../kit/character/life';
import {who,B_SMILE as joy,B_LAUGH as laugh,B_SURPRISED as wow,B_ANGRY as mad,B_SAD as sad,B_SQUINT as think,B_DETERMINED as focus,B_LOOK_UP as up} from './cast';
import {camAt,D_SCALE as D,drop,bill,reveal} from './layout';
export type {Actor,Prop} from '../../kit/film/acting';
const jump=(f:number)=>{const t=Math.max(0,Math.min(1,(f-313)/30));return {x:2.7*t,y:.14*t+4*t*(1-t)*1.22,z:0}};
const dance=(x:number,z:number,delay:number):Key[]=>Array.from({length:18},(_,i)=>({f:1246+delay+26*i,at:[110+x,175+z],y:99.06,yaw:-.18*x,act:(['waves','toast','tall','laugh','wave','both'] as const)[i%6],face:i%3?laugh:joy,d:12,nod:i%2?.15:-.1}));
const people:Record<string,Key[]>={
 hero:[{f:0,path:jump,face:joy,act:'listen'},{f:19,act:'waves',face:laugh},{f:46,act:'tall',face:wow},{f:85,act:'shout',face:joy},{f:127,act:'point',face:up},{f:151,act:'waves',face:laugh},{f:183,act:'search',yaw:-.7},{f:210,act:'point',face:wow},{f:252,act:'hips',face:think},{f:290,act:'thumb',face:joy,yaw:.22},{f:311,act:'knees',face:focus},{f:328,act:'waves',face:wow},{f:343,act:'ride',face:joy,yaw:0},{f:361,act:'rideFast',face:think},{f:383,act:'rideShrug',face:wow},{f:415,act:'ride',face:mad},{f:441,act:'rideFind',face:sad},{f:467,act:'rideFast',face:mad},{f:480,act:'ride',face:mad},{f:510,off:true,d:1},
 {f:1170,off:false,path:null,at:[110,175],y:99.06,act:'listen',face:think,d:1},{f:1206,act:'thumb',face:joy},{f:reveal,act:'both',face:wow},...dance(0,0,6).slice(0,2),{f:1303,act:'search',face:up},{f:1319,act:'tall',face:wow},{f:1354,act:'knees',face:focus},{f:drop,act:'wave',face:joy},...dance(0,0,6).slice(6,17),{f:1686,act:'thumb',face:joy},{f:1711,act:'wipe',face:think},{f:1731,act:'offer',face:wow},{f:bill,act:'squeeze',face:wow},{f:1773,act:'squeeze',face:sad,nod:.29},{f:1793,act:'squeeze',face:mad,nod:-.15}],
 cyclist:[{f:0,at:[-1.11,-.4],act:'hips',face:joy},{f:51,act:'toast',face:laugh},{f:96,act:'shout'},{f:134,act:'waves'},{f:182,act:'listen',face:wow},{f:238,at:[-4,-1.8],d:56,act:'point',face:up},{f:285,act:'laugh',face:laugh},{f:328,act:'search',yaw:.5},{f:362,act:'point'},{f:396,act:'wave'},{f:432,act:'laugh'},{f:459,act:'waves'},{f:514,off:true,d:1}],
 pilot:[{f:0,off:true},{f:1168,off:false,at:[111.18,173.27],y:99.06,face:joy,act:'hips',d:1},...dance(1.18,-1.73,11),{f:1720,act:'listen'},{f:1750,act:'both',face:wow},{f:1776,act:'laugh',face:laugh},{f:1800,act:'wave'}],
 dj:[{f:0,off:true},{f:1176,off:false,at:[109.34,172.62],y:99.06,face:focus,act:'listen',d:1},...Array.from({length:21},(_,i):Key=>({f:1208+i*28,act:(['listen','press','lever','tall'] as const)[i%4],face:i%4===3?laugh:joy,nod:i%2?.13:-.08}))],
};
for(const [i,id] of ['guest1','guest2'].entries()){
 const x=i?1:-1;
 people[id]=[{f:0,at:[i?.83:-.63,-1.15],face:joy,act:'wave'},{f:16,act:'both'},{f:35,act:'tall',face:laugh},{f:68,act:'waves'},{f:110,act:'laugh'},{f:150,act:'toast'},{f:189,act:'both'},{f:222,act:'point'},{f:266,act:'shrug'},{f:306,act:'laugh'},{f:341,act:'wave'},{f:379,act:'tall'},{f:416,at:[x*.5,.38],act:'waves',face:joy,d:32},{f:436+i*3,act:'shout',face:laugh},{f:457,act:'tall'},{f:509,off:true,d:1},{f:1172,off:false,at:[110+x,174.82],y:99.06,d:1,act:'stand'},...dance(x,-.18,i*10),{f:1731+i*4,act:'listen',face:wow},{f:1761+i*4,act:'laugh',face:laugh}];
}
export const P=peopleKit({people,who,dScale:D,camAt}),{personAt,sees}=P;
export const castAt=withLife(P.castAt,{dScale:D,look:(id,f)=>id==='hero'?(f>1725?[110,100.07,175.5]:camAt(f).pos as [number,number,number]):P.head('hero',f),events:[{f:151,at:[0,0],power:.6},{f:drop,at:[110,175],power:.82}],hold:(id,f)=>id==='hero'&&f>=1730?'both':null,idle:{hero:['hip','chin'],dj:['rock']}});
