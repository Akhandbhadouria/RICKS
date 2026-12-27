import {WORDS as W,SENT as S,TOTAL} from './timing'
import {pathAt,type CamKey} from '../../kit/camera_path'
export const WIDTH=1080,HEIGHT=1920,FPS=30,D_SCALE=.56
const rate=W[0].f0===6&&TOTAL===2623?.735:1
export const time=(n:number)=>Math.round(n*rate)
export const SENT=S.map(time),FRAMES=time(TOTAL),WORDS=W.map(w=>({...w,f0:time(w.f0),f1:time(w.f1)}))
export function wordOf(s:number,t:string){const w=WORDS.find(q=>q.s===s&&q.t.toLowerCase().replace(/[^a-z]/g,'')===t);if(!w)throw Error(s+' '+t);return w.f0}
export const ramp=(f:number,a:number,b:number)=>{const u=Math.max(0,Math.min(1,(f-a)/(b-a)));return u*u*(3-2*u)}
// time, eye target, distance, orbit, elevation, action
export const marks:[number,string,number,number,number,number,number,number,string][]=[
[1,'if',0,.56,0,2.17,.29,.12,'Balloon neck above the racer'],
[1,'car',-.08,.58,0,2.28,-.2,.22,'Hero checks the strap'],
[2,'backward',0,.53,0,2.19,.12,.08,'Air streams left'],
[2,'floor',2,.28,0,2.12,.27,.24,'Track the wheels'],
[3,'down',2,.36,0,1.87,-.32,.12,'Outlet rotates down'],
[3,'heavy',2,.29,0,2.08,-.12,.08,'Wheels stay planted'],
[4,'neighbor',3.7,1.53,-1.96,2.28,.28,.11,'Neighbor leans out'],
[4,'wheels',3.7,1.6,-1.96,1.56,-.07,.04,'She laughs and points'],
[5,'lightweight',1.85,.91,0,2.83,.35,.2,'Swap in a paper tube'],
[6,'up',2,1.95,0,2.16,-.28,-.28,'Tube rises'],
[6,'sideways',2.8,2.28,-.6,2.7,-.38,.08,'Balloon veers toward glass'],
[6,'smacks',3.36,1.54,-1.48,2.35,-.24,.2,'Impact at the pane'],
[6,'window',3.49,1.48,-1.58,2.94,.06,.16,'Neighbor recoils'],
[7,'powerful',1.85,.96,0,3.07,.44,.18,'Engine bell replaces balloon'],
[7,'engine',2,1.18,0,3.25,.32,-.08,'Ignition'],
[8,'tumbles',2,3.2,0,3.9,-.48,-.5,'Tube tumbles'],
[8,'end',2,4,0,3.56,-.2,.25,'Engine swings overhead'],
[9,'fins',2,4.06,0,2.59,.85,-.55,'Three fins extend'],
[9,'straight',2,6,0,3.1,.45,-.38,'Straight climb'],
[10,'sputters',2,9,0,3.52,-.65,.16,'Plume sputters'],
[10,'clouds',2,10,0,4.52,.3,.55,'Coasting without power'],
[11,'tanks',2,10,0,6,.91,.22,'Wider tanks expand'],
[11,'again',2,12,0,7,.6,-.44,'Thrust resumes'],
[12,'empty',2,16,0,5.7,-.48,.18,'Fuel level falls'],
[12,'upward',2,18,0,6.8,.55,.32,'Hauling empty shells'],
[13,'you',2,18.45,0,5.9,.12,.14,'Pause over the joint'],
[14,'stages',2,19,0,7.55,-.72,.1,'Stage collar locks in'],
[14,'engine',2,20.2,0,7.6,.62,.28,'Inside the upper stage'],
[15,'fuel',2,23.25,0,7.15,.36,-.4,'Lower engine cuts off'],
[15,'drops',2,24,0,7.55,-.52,.32,'Booster falls away'],
[15,'all',2,24.4,0,9.1,-.92,.38,'Gap opens between stages'],
[16,'engine',2,29,0,5.3,.41,-.22,'Upper engine fires'],
[16,'space',3,47,0,6.6,-.45,-.6,'Blue horizon and stars'],
[17,'sit',4,48,0,4.5,.41,.34,'No room in the nose'],
[18,'capsule',5,49,0,6.1,-.41,.13,'Crew capsule docks'],
[18,'seat',5.5,49.12,.1,4.56,.25,.12,'Seated pilot'],
[18,'oxygen',6.22,49.08,.15,3.9,-.09,.04,'Breathing supply beside seat'],
[19,'home',7,48,0,6.5,-.55,.45,'Cabin separates'],
[19,'hot',11,37,0,6.45,.67,-.95,'Reentry glow'],
[19,'atmosphere',13,30,0,5.36,-.35,-.21,'Pilot sees sparks'],
[20,'shield',15,24,0,6.78,.86,-1.85,'Shield faces the heat'],
[20,'parachute',18,17,0,12.7,-.68,.24,'Canopy opens'],
[20,'slows',19,11,0,11.92,.72,.5,'Lines pull taut'],
[20,'gentle',21,4.4,0,11.8,-.55,.18,'Water approaches'],
[20,'splashdown',21.5,.83,0,6.54,.48,.62,'Spray around capsule'],
[21,'rocket',21.5,1.22,0,5.65,.07,.39,'Relieved pilot'],
[21,'toy',21.5,.41,1.95,2.69,.19,.28,'Reveal floating toy'],
[21,'car',21.5,.27,1.95,2.11,.29,.18,'Match the opening']]
export const at=marks.map(([n,w],i)=>i?wordOf(n-1,w):0)
export const CAM_KEYS:CamKey[]=marks.map(([n,w,x,y,z,d,a,b],i)=>({f:at[i],pos:[x+a,y+b,z+d],target:[x,y,z],fov:50}))
export function span(f:number){let i=0;while(i<at.length-2&&at[i+1]<=f)i++;return [i,ramp(f,at[i],at[i+1])]}
export function track(f:number,v:number[],start=0){const [i,u]=span(f),j=Math.max(0,Math.min(v.length-1,i-start));return i<start?v[0]:v[j]+((v[j+1]??v[j])-v[j])*u}
export function camAt(f:number){
 const c=pathAt(CAM_KEYS,f),d=track(f,marks.map(m=>Math.hypot(...m.slice(5,8) as number[])))
 // Match the displacement of the moving vehicle during rapid climbs and descent.
 if(f>=at[30])for(let j=0;j<2;j++)c.pos[j]=track(f,CAM_KEYS.map(k=>k.pos[j]))
 c.pos[0]+=.009*Math.sin(f*.041);c.pos[1]+=.008*Math.sin(f*.05)
 c.target=c.target.map((q,i)=>c.pos[i]+(q-c.pos[i])*d/10) as typeof c.target
 return {...c,roll:.004*Math.sin(f*.037),d}
}
import type {Beat,BeatKind,Secret} from '../../kit/film/story'
export const SWEEPS:{f0:number,f1:number}[]=[]
const turns:Record<number,BeatKind>={0:'hook',2:'context',4:'attempt',6:'stakes',7:'mock',8:'attempt',11:'rehook',15:'rehook',17:'attempt',19:'rehook',21:'attempt',23:'headfake',25:'question',26:'reveal',29:'mechanism',32:'rehook',33:'question',34:'rehook',38:'rehook',41:'rehook',47:'payoff'}
export const STORY:Beat[]=Object.entries(turns).map(([k,kind])=>{const i=+k,m=marks[i];return {kind,f:at[i],s:m[0]-1,word:m[1],note:m[8]}})
export const SECRETS:Secret[]=[{name:'Booster joint',at:[2,19,0],radius:.37,from:at[26],visibleFrom:at[26]}]
export const WITHHELD=[{name:'Stage split',from:at[26],shown:(f:number)=>f>=at[26]},{name:'Heat shield',from:wordOf(19,'heat'),shown:(f:number)=>f>=wordOf(19,'heat')}]
