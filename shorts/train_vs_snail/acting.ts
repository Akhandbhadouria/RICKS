import type { Actor, Prop } from "../../kit/film/acting"; import { peopleKit, stressed, type Key } from "../../kit/film/people"; import { withLife } from "../../kit/character/life";
import { who, B_NEUTRAL as NEU, B_SMILE as SMI, B_LAUGH as LAU, B_SURPRISED as SUR, B_LOOK_UP as UP, B_SAD as SAD, B_SQUINT as SQU } from "./cast";
import {camAt, D_SCALE as D, WORDS,train,deck,chapel,ramp} from './layout'
export type {Actor,Prop}
const ride=(x:number,y=1.36)=>(f:number)=>({x:x+train(f),y,z:1})
function passenger(x:number,i:number):Key[]{return [
 {f:0,path:ride(x),face:SMI,act:'stand'},
 {f:527+i*6,act:'wave',face:LAU},{f:566,act:'cup',face:SMI},
 {f:694+i*4,act:'both',face:LAU},{f:721+i*5,act:'wave',yaw:.14},{f:751+i*5,act:'waves',yaw:-.2},{f:784+i*6,act:'wave',yaw:.25},
 {f:822+i*6,act:'search',face:SQU},{f:873+i*5,act:'hips',face:SUR},{f:998,act:'point',yaw:.5},{f:1048,act:'shrug',face:SAD},
 {f:1143,act:'fear',face:SUR},{f:1185,act:'listen',yaw:.12},{f:1438,act:'search',face:SQU},
 {f:1766,act:'brace',face:SUR},{f:1796+i*3,act:'waves',face:LAU},{f:1831,act:'wave',yaw:-.1},
 {f:1888,path:null,at:[7.52+1.37*i,-9.61],y:chapel,d:1,act:'stand',face:SMI},{f:1925,act:'wave'},{f:1963,act:'both',face:LAU},{f:2011,act:'search',face:SUR},{f:2070,act:'point'},{f:2103,act:'laugh',face:LAU},{f:2138,act:'belly'}]}
const PEOPLE:Record<string,Key[]>={
hero:[{f:0,at:[-1.75,-.51],y:deck,act:'pour',face:SMI,hold:'pail'},{f:32,act:'pour',nod:.26,face:SQU},{f:65,act:'offer',face:SMI},{f:101,act:'cup',face:UP},{f:127,act:'offer',face:SMI},{f:263,act:'offer',yaw:-.17},{f:302,act:'cup',face:SQU},{f:347,act:'offer',face:SUR},{f:392,act:'offer',face:SAD},{f:414,face:UP},
{f:445,path:ride(-5.12,1.53),act:'search',face:UP,hold:'',yaw:.24,d:1},{f:502,act:'fear',face:SUR},{f:539,act:'point',face:SQU},{f:577,act:'lever',face:SMI},{f:606,act:'pull',face:SQU},{f:636,act:'brace',face:LAU},{f:683,act:'search',face:SUR},{f:824,act:'hips',face:SQU},{f:919,act:'wipe',face:SAD},{f:1071,act:'search',face:SUR},{f:1152,act:'shrug'},{f:1186,act:'listen',face:SAD},{f:1440,act:'search'},{f:1547,act:'point',face:SMI},{f:1593,act:'lever'},{f:1627,act:'pull',face:SQU},{f:1766,act:'brace',face:SUR},{f:1797,act:'wave',face:LAU},{f:1834,act:'hips'},
{f:1889,path:null,at:[9.37,-8],y:chapel,d:1,act:'stand',face:SMI,yaw:-.61},{f:1933,act:'cup'},{f:1963,act:'offer',yaw:-1.05},{f:1995,act:'search',yaw:.36,face:SUR},{f:2036,act:'shrug'},{f:2087,act:'point',face:SQU},{f:2120,act:'laugh',face:LAU}],
man:[{f:0,at:[-2.68,-.46],y:deck,yaw:.46,act:'search',face:SQU},{f:54,act:'point',face:SUR},{f:93,act:'hips'},{f:132,act:'listen'},{f:260,act:'point'},{f:286,act:'search',face:SQU},{f:316,act:'laugh',face:LAU},{f:345,act:'jab',face:SMI},{f:375,act:'shrug',face:LAU},{f:401,act:'belly'},{f:420,face:UP},
{f:445,path:ride(-7.95),d:1,act:'stand',yaw:0,face:SMI},{f:535,act:'wave'},{f:572,act:'hips'},{f:701,act:'waves',face:LAU},{f:738,act:'wave'},{f:772,act:'both'},{f:806,act:'listen',face:SQU},{f:845,act:'search'},{f:883,act:'point',face:SUR},{f:932,act:'fear'},{f:1008,act:'cup',face:SQU},{f:1030,act:'wipe'},{f:1046,act:'jab'},{f:1063,act:'search',nod:.42,face:SUR},{f:1149,act:'shrug',nod:0},{f:1193,act:'search'},{f:1767,act:'fear'},{f:1797,act:'wave',face:LAU},{f:1832,act:'waves'},
{f:1888,path:null,at:[10.42,-7.13],y:chapel,d:1,act:'offer',face:SMI,hold:'pail'},{f:1947,act:'cup'},{f:1984,act:'offer',face:UP},{f:2026,act:'kneel',d:27,face:SMI},{f:2057,act:'kneel',nod:.16,face:SQU},{f:2086,nod:.34},{f:2118,face:LAU,nod:0},{f:2138,face:SQU,nod:.26}],
bride:[{f:0,at:[8.49,-8],y:chapel,act:'stand',yaw:.29,face:SMI},{f:165,act:'search'},{f:207,act:'hips',face:SQU},{f:245,act:'listen'},{f:443,act:'stand',face:UP},{f:477,act:'fear',face:SUR},{f:1440,act:'search'},{f:1490,act:'point'},{f:1885,act:'wave',face:LAU},{f:1924,act:'cup',face:SMI},{f:1958,act:'offer',yaw:1.04},{f:1994,act:'listen',face:SQU},{f:2037,act:'shrug',face:SUR},{f:2074,act:'point'},{f:2113,act:'laugh',face:LAU},{f:2142,act:'belly'}],
aunt:passenger(-9.3,0),guest:passenger(-10.55,1),uncle:passenger(-11.85,2)}
export const P=peopleKit({people:PEOPLE,who,dScale:D,camAt}),{personAt,sees}=P;
const live=withLife(P.castAt,{dScale:D,look:(id,f)=>id==='man'&&f<322?P.head('hero',f):id==='hero'&&f>268&&f<414?P.head('man',f):id==='bride'&&f>1940?P.head(f<1990?'hero':'man',f):camAt(f).pos as [number,number,number],speech:[{id:'man',f0:321,f1:393,beats:stressed(WORDS,321,393),hand:'L'}],hold:(id,f)=>personAt(id,f)?.hold?'both':null,idle:{hero:['hip','peek'],man:['chin','rock']},energy:{hero:1.1,man:1.15}})
export function castAt(f:number){
 const c=live(f)
 c.actors=c.actors.filter(a=>{
 const p=personAt(a.id,f)!
 const pose=a.pose as import('../../kit/character/bean/style').BeanPose3,m=pose.move!
 const sway=.043*Math.sin(.147*f+a.id.length)
 m.hips[0]+=sway
 pose.hips=m.hips
 if(p.hold){
 const pour=a.id==='hero'?(1-ramp(f,45,70)):0,kiss=a.id==='man'?ramp(f,2024,2068):0
 for(const i of [0,1]){
 const u=(i?1:-1)*.31
 m.hands[i]=[p.x/D+u+sway*.32,m.hips[1]+.57+.32*pour+.28*kiss+.038*Math.sin(f*.17),p.z/D+.63+.66*kiss]
 }
 pose.handR=m.hands[0];pose.handL=m.hands[1]
 }
 if((a.id==='hero'||a.id==='bride')&&f>=1920){
 const t=ramp(f,1925,1964)*(1-ramp(f,1977,1994)),i=a.id==='hero'?0:1
 const hand=i?pose.handL:pose.handR
 for(let j=0;j<3;j++)hand[j]+=([8.93,4.41,-7.77][j]/D-hand[j])*t
 }
 if(a.id==='hero'&&f>566&&f<629){
 const t=ramp(f,566,581)*(1-ramp(f,606,629)),z=-.58+1.14*ramp(f,581,606),hand=pose.handL
 for(let j=0;j<3;j++)hand[j]+=([-4.97-.57*Math.sin(z),2.07+.57*Math.cos(z),1.36][j]/D-hand[j])*t
 }
 if(a.id==='man'&&f>=1004&&f<=1063){
 const t=ramp(f,1004,1023)*(1-ramp(f,1049,1063)),h=pose.handR
 for(let j=0;j<3;j++)h[j]+=([-8.1+.19*Math.sin(f*.24),2.61+.1*Math.cos(f*.24),1.31][j]/D-h[j])*t
 }
 const center={x:m.hips[0]*D,y:m.hips[1]*D-.75,z:m.hips[2]*D}
 return [-3,-2,-1,0,1,2,3].some(i=>sees(f+i,center)||sees(f+i,p))
 })
 return c
}
