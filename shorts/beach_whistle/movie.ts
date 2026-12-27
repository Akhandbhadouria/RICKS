import * as T from 'three'
import edit from './clock_en.json'
export const film=location.hash.startsWith('#film')
export const proof=location.hash==='#film-proof'
export const width=film&&!proof?1080:540,height=width*16/9
export const frames=edit.frames
export function cue(frame){
 const sec=frame/30,i=Math.max(0,edit.knots.findLastIndex(k=>k[0]<=sec))
 const [a,x]=edit.knots[i],[b,y]=edit.knots[i+1]??[sec+.1,63.2]
 return T.MathUtils.lerp(x,y,(sec-a)/(b-a))
}
const surface=document.createElement('canvas')
surface.width=width;surface.height=height
const c=surface.getContext('2d')!
export function title(frame,source,t){
 c.drawImage(source,0,0)
 const sec=frame/30,w=edit.words.findLast(w=>w.a<=sec)
 if(!w||sec>w.b+.27)return surface
 const scale=width/1080,age=sec-w.a,pop=1+.075*Math.sin(Math.PI*Math.min(1,age/.14))
 c.save();c.scale(scale,scale)
 c.translate(540,t>52&&t<60?1560:1394)
 c.scale(pop,pop);c.font='1000 104px Arial Black, Arial';c.textAlign='center';c.lineJoin='round'
 const text=w.w.toUpperCase().replace(/[“”.,!?…]/g,'')
 c.strokeStyle='#10131d';c.lineWidth=20;c.strokeText(text,0,0,942)
 c.fillStyle='#fff';c.fillText(text,0,0,942);c.restore()
 return surface
}
