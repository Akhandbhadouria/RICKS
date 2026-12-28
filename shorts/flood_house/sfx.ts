// Supplemental physical sounds only. Both supplied tracks already contain music and reactions.
import {wordOf,WORDS} from './layout'
export type Cue={f:number,sound:string,db:number,note:string,seed:number,dur?:number}
const rows=[
 'sandbags:thunk save:cloth house:gust pulls:sift out:cloth',
 'river:brook pours:pour gap:swirl',
 'run:step over:step last:cloth bag:thunk waves:cloth',
 'laughs:cloth saving:gust rainy:brook',
 'own:rumble wall:creak bursts:roar',
 'start:lever pump:hum power:tick cuts:snap',
 'drag:creak sofa:cloth halfway:step upstairs:step stuck:thunk',
 'water:brook lifts:swirl off:plank steps:tap',
 'grab:clink teacup:swirl floats:brook nose:cloth',
 'call:tick help:cloth climb:step roof:plank',
 'water:gust watching:tick dry:cloth',
 'moved:creak upstairs:step',
 'waves:cloth same:gust window:creak',
 'room:cloth dry:brook',
 'well:whoosh town:gust houses:rumble hollow:creak boxes:thunk',
 'floodwater:brook fills:pour underneath:swirl house:creak floats:rumble boat:brook',
 'keeps:gust drifting:swirl',
 'steel:brass posts:tap guide:creak down:tick',
 'kitchen:plank window:cloth rises:creak roof:step',
 'reaches:cloth fills:pour cup:clink',
 'carried:cloth cup:clink river:brook house:gust']
export const SFX:Cue[]=[{f:0,sound:'own/thunk',db:-17,note:'sandbag',seed:22},...rows.flatMap((row,s)=>row.split(' ').map((q,i)=>{
 const [word,fx]=q.split(':'),f=wordOf(s,word)
 return {f,sound:'own/'+fx,db:fx==='roar'?-19:-24,note:word,seed:100*s+i}
}))]
