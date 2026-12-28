import {WORDS,SENT,TOTAL} from "./timing"
import {shot,clock,tidy,filmCamera} from "../../kit/film/direct"
import {storyBeats,type BeatKind} from "../../kit/film/story"
import {track,sm} from "../../kit/film/acts"
export {WORDS,SENT}
export const FPS=30,WIDTH=1080,HEIGHT=1920,D_SCALE=.56,FRAMES=TOTAL,nightAt=(f:number)=>0
export const {wordOf,wordF}=clock(WORDS)
export const W=wordOf,S=SENT,PLACES={street:[0,0,0],workshop:[7,.12,-13]} as const
export type V=[number,number,number]
export const ramp=(f:number,a:number,b:number)=>sm((f-a)/(b-a))
export const drive=(f:number)=>ramp(f,W(17,"moves"),W(18,"off"))
export function car(f:number):V{const t=drive(f);return [7*Math.sin(t*1.57),.02+.11*ramp(t,.68,.9),-10*(1-Math.cos(t*1.57))]}
export const bus=(f:number)=>4+2*ramp(f,0,W(1,"blocks"))+Math.max(0,f-W(17,"bus")+12)*.24
export const tow=(f:number)=>7+Math.max(-40,(f-W(20,"front"))*.092)
export const suv=(f:number)=>4.2+1.05*ramp(f,W(6,"hood"),W(7,"over"))
export const cut=W(13,"dashboard"),close=W(16,"lightens"),exposed=(f:number)=>f>=cut&&f<close
export const heat=track([[0,.57],[W(0,"climbs"),.76,90],[W(2,"red"),.81,140],[W(9,"red"),1,30],[W(17,"dips"),.68,16],[W(18,"engine"),0,13]])
export const exit=W(7,"grabs"),blast=W(8,"blast"),load=W(15,"dryer")
const anchors="heater blocks workshop laughs roasting AC steam bottle backward red fan budge heater dashboard coolant lap load dips workshop SUV bill".split(" ")
const kinds="hook rehook stakes mock mock attempt rehook attempt rehook stakes attempt headfake question reveal mechanism mechanism mechanism rehook rehook rehook payoff".split(" ")
export const STORY=storyBeats(W,anchors.map((word,s)=>({word,s,kind:kinds[s] as BeatKind,note:WORDS.filter(q=>q.s===s).map(q=>q.t).join(" ")})))
export const OPENING={threat:{name:"coolant temperature needle",at:():V=>[.36,1.38,.93],radius:.13},trouble:W(0,"climbs")}
export const SECRETS=[{name:"heater core",at:[.68,1.28,.99] as V,radius:.18,from:cut,visibleFrom:cut}]
export const WITHHELD=[{name:"exposed pipes",from:cut,shown:exposed},{name:"towing bill",from:W(20,"fanning"),shown:(f:number)=>f>=W(20,"fanning")}]
const keys:ReturnType<typeof shot.at>[]=[], add=(f:number,t:V,d:number,h=.2,x=0,v=54)=>keys.push(shot.at(f,[t[0]+x,t[1]+h,t[2]+d],t,v))
const gauge=(f:number,d=1.05)=>add(f,[.39,1.36,.95],d,.1,-.12)
const lead=(f:number,d=2)=>add(f,[.03,1.33,.61],d,.32,.37,56)
const pal=(f:number,d=2.3)=>add(f,[-.12,1.48,suv(f)+.59],d,.17,.24)
const wide=(f:number)=>add(f,[2.7,1,-3.3],10,12,7,61)
const pod=(f:number,x:number,d:number)=>add(f,[x,1.31,1.1],d,.12,.07,60)
gauge(0,1.34);gauge(W(0,"blast"),.94);lead(W(0,"heater"),2.16);lead(W(0,"heat"),1.88);lead(W(0,"temperature"),1.92);gauge(W(0,"climbs"),.87)
wide(W(1,"blocks"));add(W(1,"out"),[4,1,-3],10,9,8,61);add(W(2,"workshop"),[6,1.6,-8],13,7,3,60);lead(W(2,"needle's"),2.35);gauge(W(2,"red"))
add(S[3]+8,[0,1,2.5],6,5,5,62);pal(W(3,"laughs"));pal(W(3,"SUV"),3.9);pal(S[4],2.45);pal(W(4,"roasting"),1.75);pal(S[5])
add(W(5,"AC"),[.4,1.31,5.18],1.05,.12,-.14);pal(W(5,"grins"),1.82);pal(W(5,"hair"),1.52);pal(W(6,"alarm"),2.25)
add(W(6,"steam"),[1,1.43,4.7],4.2,.84,2.4);add(W(6,"hood"),[.7,1.28,4.5],6,2.5,4,58)
pal(W(7,"over"),4.8);pal(W(7,"down"),3.5);add(W(7,"bottle"),[.55,1.26,7.12],3,.25,.6)
add(W(8,"open"),[1.35,1.39,7],2.6,.13,.48);add(blast,[1.76,1.4,6.25],4.8,.5,1.9)
add(W(8,"steam"),[1.23,1.55,6.36],5.5,.48,2.1);add(W(8,"backward"),[.72,1.1,6.46],6.7,.83,3)
add(S[9],[1,1,2],5,5,4,60);lead(W(9,"needle"));gauge(W(9,"red"));lead(S[10]);gauge(W(10,"AC"));lead(W(10,"windows"),2.53);gauge(W(10,"fan"),1.25);lead(W(10,"up"));lead(W(11,"burns"),1.66);gauge(W(11,"budge"),.88)
lead(W(12,"heater"));lead(W(12,"engine"),2.36);gauge(S[13],1.35)
pod(cut,.54,1.93);pod(W(13,"radiator"),.52,1.38);pod(W(14,"coolant"),.42,2.48);pod(W(14,"heat"),.45,3.1)
pod(W(14,"engine"),1.13,1.74);pod(W(14,"it"),.67,2.14);pod(W(15,"fan"),.42,2.5);pod(W(15,"air"),.39,1.52);pod(W(15,"blasting"),.39,2.45)
lead(W(15,"lap"),2.63);lead(load,1.9);pod(W(16,"AC"),.6,2.87);lead(W(16,"load"));gauge(W(17,"dips"))
wide(W(17,"moves"));add(W(18,"pull"),[5,1,-4],10,10,6,61);add(W(18,"workshop"),[7,1,-8.8],10,5,4,61)
add(W(18,"engine"),[7,1.1,-9.8],7.7,2.1,4,58)
const truck=(f:number)=>add(f,[tow(f)-.52,1.45,0],12,3.3,6.5,61)
truck(W(19,"flatbed"));truck(W(19,"past"));truck(W(19,"SUV"))
for(const f of [W(20,"front"),W(20,"friend's"),W(20,"roasting"),W(20,"fanning"),W(20,"towing"),W(20,"bill"),TOTAL-1])add(f,[tow(f)+2.67,2.03,.5],f<S[20]+12?5.8:2.75-(f-W(20,"front"))*.007,.19,.57)
export const CAM_KEYS=tidy(keys),camAt=filmCamera(CAM_KEYS,FPS),SWEEPS:{f0:number;f1:number}[]=[]
