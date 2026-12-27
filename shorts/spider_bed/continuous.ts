import * as T from 'three'
import {draw} from './take'
import words from './words_en.json'
const times=[0,5.14,7.45,9.55,11.93,14,15.5,19.7,22.7,24.93,27.4,32,34.07,37.12,40.25,41.15,42.34,44.5,49.1,51.72,57.14,60]
const shots=[0,15,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19]
async function movie(){
 const sample=location.hash==='#test',W=sample?540:1080,H=W*16/9
 const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.setSize(W,H)
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
 const ctx=canvas.getContext('2d')!
 ctx.scale(W/1080,W/1080)
 const grad=ctx.createRadialGradient(540,900,390,540,900,1210)
 grad.addColorStop(0,'rgba(20,9,45,0)');grad.addColorStop(1,'rgba(12,4,39,.36)')
 const pickup=location.hash==='#pickup';let index=pickup?264:0
 const s=new T.Scene(),c=new T.PerspectiveCamera(45,9/16,.015,100)
 const pose=draw(s,c,gl,0),trace=[]
 for(const f of pickup?Array.from({length:108},(_,i)=>264+i):sample?Array.from({length:60},(_,i)=>15+30*i):Array.from({length:1800},(_,i)=>i)){
 const t=f/30,n=shots[times.findLastIndex(a=>a<=t)]
 trace.push(pose(t))
 if(pickup&&index===371)await fetch('/patch',{method:'POST',body:JSON.stringify(trace)})
 if(index===(sample?59:1799))await fetch('/trace',{method:'POST',body:JSON.stringify(trace)})
     gl.render(s,c)
    ctx.drawImage(gl.domElement,0,0,1080,1920)
    ctx.fillStyle=grad;ctx.fillRect(0,0,1080,1920)
    const word=words.findLast(w=>w.a<=t+.012)
    if(word&&t<word.b+.29){
      let label=word.w.replace(/[.,!?…]/g,'').toUpperCase()
      const pop=1+.1*Math.sin(Math.PI*Math.min(1,Math.max(0,(t-word.a)*7)))
      ctx.save();ctx.translate(540,t>46&&t<52?1610:n===19?1120:1530);ctx.scale(pop,pop)
      ctx.font='116px Impact, Arial Black, sans-serif';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=19;ctx.strokeStyle='#181124'
      ctx.shadowColor='#150e28';ctx.shadowOffsetY=7;ctx.shadowBlur=5
      ctx.strokeText(label,0,0,900);ctx.shadowColor='transparent'
      ctx.fillStyle=['EGGS','HATCHED','SPIDER','SPIDERS','SAFE','MOSQUITO','HUNDREDS'].includes(label)?'#ffda45':'#fffdf6'
      ctx.fillText(label,0,0,900);ctx.restore()
    }
    const jpg=await new Promise<Blob>(resolve=>canvas.toBlob(b=>resolve(b!),'image/jpeg',.945))
    await fetch('/'+index++,{method:'POST',body:jpg})
  }
}
movie().catch(e=>fetch('/error',{method:'POST',body:String(e)+' '+e.stack}))
