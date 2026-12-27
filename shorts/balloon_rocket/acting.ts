import {Performer} from '../../kit/character/bean/moves'
import {perform,B_SMILE,B_LAUGH,B_SURPRISED,B_DETERMINED,B_SAD,B_SQUINT,B_NEUTRAL} from '../../kit/character/bean/style'
import {at,track,ramp,D_SCALE as D,camAt} from './layout'
import {who} from './cast'
import type {BeanCue} from '../../kit/character/bean/stage'
const sec=(i:number)=>at[i]/30
const hero=new Performer([-.28/D,-.47/D],.34).crouch(-.5,0,.82,.45).look(0,-.25,.24).hand({side:1,t0:0,t1:sec(2),local:()=>[.53,-.06,.75]}).look(sec(2),.5,.1).go(sec(2)+.4,sec(4)-.2,[1.53/D,-.45/D],{face:0}).look(sec(4),-.17,.3).look(sec(5),.65,-.35).look(sec(8),0,.25).look(sec(9),.43,-.5).look(sec(13),0,.3).look(sec(14),.32,-.46)
const neighbor=new Performer([3.79/D,-2.17/D],-.31).look(0,-.11,.23).hand({side:-1,t0:sec(6),t1:sec(7)+.45,local:()=>[-.89,.25,.52]}).look(sec(10),0,-.1).hand({side:1,t0:sec(11),t1:sec(13),local:()=>[.7,1,.35]}).hand({side:-1,t0:sec(11),t1:sec(13),local:()=>[-.7,1,.35]})
export function cabin(f:number){
 const x=track(f,[5,5.5,6,7,11,13,15,18,19,21,21.5],34)
 const y=track(f,[49,49,49,48,37,30,24,15,9,2.1,.78,1,1,1],34)+.08*Math.sin(f*.13)*ramp(f,at[44],at[44]+12)
 return {x,y}
}
export function castAt(f:number):BeanCue[]{
 const cue=(id:string,p:Performer,face:typeof B_SMILE,y=0,shadow=1)=>({id,style:who(id).style,pose:perform(p,f,{...face,...(f%113<3&&f>4?{blink:1}: {})},y/D),ground:y/D,shadow})
 if(f<at[20])return [cue('hero',hero,f<at[2]?B_DETERMINED:f<at[4]?B_SMILE:f<at[6]?B_SAD:f<at[9]?B_DETERMINED:f<at[13]?B_SURPRISED:f<at[15]?B_SMILE:B_SQUINT),cue('parent',neighbor,f<at[6]?B_NEUTRAL:f<at[11]?B_LAUGH:f<at[12]?B_SURPRISED:B_SAD)]
 if(f<at[34]-5)return []
 const {x,y}=cabin(f),pilot=new Performer([x/D,.55],0).sit(0,.5,{x:x/D,z:-.16/D,top:.59}).look(sec(35),.32,.15).look(sec(37),0,-.12).look(sec(43),-.2,.25)
 for(const side of [-1,1] as const)pilot.hand({side,t0:1,t1:80,local:()=>[side*.5,.39,.62]})
 return [cue('hero',pilot,f<at[37]?B_SMILE:f<at[40]?B_SURPRISED:f<at[42]?B_DETERMINED:f<at[44]?B_SMILE:f<at[44]+8?B_SQUINT:B_LAUGH,y-.852,0)]
}
