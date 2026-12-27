import {WORDS as W,SENT as S,TOTAL} from './timing'
import {pathAt,type CamKey} from '../../kit/camera_path'
export const WIDTH=1080,HEIGHT=1920,FPS=30,D_SCALE=.56
const rate=W[0].f0===6&&TOTAL===2631?.748:1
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
[4,'heavy',2,.29,0,2.08,-.12,.08,'Wheels stay planted'],
[5,'neighbor',3.7,1.53,-1.96,2.28,.28,.11,'Neighbor leans out'],
[5,'wheels',3.7,1.6,-1.96,1.56,-.07,.04,'She laughs and points'],
[6,'lightweight',1.85,.91,0,2.83,.35,.2,'Swap in a paper tube'],
[7,'up',2,1.95,0,2.16,-.28,-.28,'Tube rises'],
[7,'zigzags',2.8,2.28,-.6,2.7,-.38,.08,'Balloon veers toward glass'],
[7,'smacks',3.36,1.54,-1.48,2.35,-.24,.2,'Impact at the pane'],
[7,'window',3.49,1.48,-1.58,2.94,.06,.16,'Neighbor recoils'],
[8,'powerful',1.85,.96,0,3.07,.44,.18,'Engine bell replaces balloon'],
[8,'engine',2,1.18,0,3.25,.32,-.08,'Ignition'],
[8,'tumbles',2,3.2,0,3.9,-.48,-.5,'Tube tumbles'],
[8,'end',2,4,0,3.56,-.2,.25,'Engine swings overhead'],
[9,'fins',2,4.06,0,2.59,.85,-.55,'Three fins extend'],
[9,'straight',2,6,0,3.1,.45,-.38,'Straight climb'],
[10,'out',2,9,0,3.52,-.65,.16,'Plume sputters'],
[10,'space',2,10,0,4.52,.3,.55,'Coasting without power'],
[11,'bigger',2,10,0,6,.91,.22,'Wider tanks expand'],
[11,'tanks',2,12,0,7,.6,-.44,'Thrust resumes'],
[12,'empty',2,16,0,5.7,-.48,.18,'Fuel level falls'],
[12,'weight',2,18,0,6.8,.55,.32,'Hauling empty shells'],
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
[19,'earth',7,48,0,6.5,-.55,.45,'Cabin separates'],
[19,'hot',11,37,0,6.45,.67,-.95,'Reentry glow'],
[19,'atmosphere',13,30,0,5.36,-.35,-.21,'Pilot sees sparks'],
[20,'shield',15,24,0,6.78,.86,-1.85,'Shield faces the heat'],
[20,'parachute',18,17,0,12.7,-.68,.24,'Canopy opens'],
[20,'for',19,11,0,11.92,.72,.5,'Lines pull taut'],
[20,'gentle',21,4.4,0,11.8,-.55,.18,'Water approaches'],
[20,'splashdown',21.5,.83,0,6.54,.48,.62,'Spray around capsule'],
[21,'rocket',21.5,1.22,0,5.65,.07,.39,'Relieved pilot'],
[21,'toy',21.5,.41,1.95,2.69,.19,.28,'Reveal floating toy'],
[21,'car',21.5,.27,1.95,2.11,.29,.18,'Match the opening']]
export const at=marks.map(([n,w],i)=>i?wordOf(n-1,w)+(i===38?-4:i===39?4:0):0)
export const LAND=2, PAD=33, BAY=155
// One map. The launch site, high cloud deck and splash zone use the same flight path as the vehicles.
export const pathX=[0,-.08,0,2,2,2,7.25,7.25,1.85,2,4.53,6.96,7.2,...Array(19).fill(PAD),46,56,64,69,75,85,111,128,140,149,152,154,155,155,155,155]
export const pathY=[.61,.65,.67,1,.98,.96,1.54,1.6,.95,1.88,2.58,1.52,1.53].map(y=>y+LAND).concat([4.3,5.3,10,13,16,23,32,37,39,43,53,62,67,72,79,91,98,104,111,174,178,180,180,180,176,139,105,76,39,26,6.2,1,1.14,.46,.33])
export const pathZ=marks.map((m,i)=>[6,7,11,12].includes(i)?.35:i===10?1.88:i===9?1.05:m[4])
const distances=[2.55,2.84,2.73,3.5,3.33,3.24,4.65,2.1,3.18,3.8,5.7,3.5,4.12,13,9,10,9,7.5,7.3,6.5,6.8,8,8.9,7.8,9,8,9,8.2,8.25,9,10,6.2,7.2,5.6,6.9,5.35,4.9,7.4,7.2,6.5,7.1,13.5,13.8,14,8.8,6,3.35,2.69]
const rise=[.13,.26,.08,.34,.17,.12,.5,.08,.35,-.15,.55,.24,.18,3.5,.45,-1.2,-.5,1.4,3.1,3.4,3.8,2.1,1.7,1.1,.8,1.2,1.1,1.2,1,.96,1.75,-.41,-.62,.18,.05,.12,.18,.7,-.62,.42,-1.5,1.3,2,1.6,1,.32,.48,.38]
const offsets:Record<number,number>={0:.76,1:-.94,2:-.36,3:-.9,4:.72,5:.54,6:1.2,7:-.24,10:-1,13:-4,14:-3,15:2,16:-1,17:-2,18:1.4,19:1.8,20:-1.6,22:1.8,30:-1.6,32:-1,33:.24,39:1.2,41:-1.8}
export const CAM_KEYS:CamKey[]=marks.map((m,i)=>({f:at[i],pos:[pathX[i]+(offsets[i]??m[6]),pathY[i]+rise[i],pathZ[i]+distances[i]],target:[pathX[i],pathY[i],pathZ[i]],fov:50}))
export function span(f:number){let i=0;while(i<at.length-2&&at[i+1]<=f)i++;return [i,ramp(f,at[i]+(i===12?13:0),at[i+1])]}
export function track(f:number,v:number[],start=0){const [i,u]=span(f),j=Math.max(0,Math.min(v.length-1,i-start));return i<start?v[0]:v[j]+((v[j+1]??v[j])-v[j])*u}
export function camAt(f:number){
 const mix=(v:number[])=>track(f,v)
 const target:[number,number,number]=[mix(pathX),mix(pathY),mix(pathZ)]
 const pos=target.map((v,j)=>v+mix(CAM_KEYS.map(k=>k.pos[j]-k.target[j]))) as typeof target
 pos[0]+=.016*Math.sin(f*.041);pos[1]+=.012*Math.sin(f*.05)
 return {pos,target,fov:50,roll:.29*Math.sin(f*.037)}
}
export const nightAt=(f:number)=>0
export const inSpace=(f:number)=>ramp(f,at[28],at[32])*(1-ramp(f,at[37],at[40]))
import type {Beat,BeatKind,Secret} from '../../kit/film/story'
export const SWEEPS:{f0:number,f1:number}[]=[{f0:at[40],f1:at[44]}]
const turns:Record<number,BeatKind>={0:'hook',2:'context',4:'attempt',6:'stakes',7:'mock',8:'attempt',11:'rehook',15:'rehook',17:'attempt',19:'rehook',21:'attempt',23:'headfake',25:'question',26:'reveal',29:'mechanism',32:'rehook',33:'question',34:'rehook',38:'rehook',41:'rehook',47:'payoff'}
export const STORY:Beat[]=Object.entries(turns).map(([k,kind])=>{const i=+k,m=marks[i];return {kind,f:at[i],s:m[0]-1,word:m[1],note:m[8]}})
export const SECRETS:Secret[]=[{name:'Booster joint',at:[PAD,72,0],radius:.37,from:at[26],visibleFrom:at[26]}]
export const WITHHELD=[{name:'Stage split',from:at[26],shown:(f:number)=>f>=at[26]},{name:'Heat shield',from:wordOf(19,'heat'),shown:(f:number)=>f>=wordOf(19,'heat')}]
