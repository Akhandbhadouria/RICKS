import * as T from 'three'
import {draw} from './board'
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
 let index=0
 for(let j=0;j<shots.length;j++){
  const s=new T.Scene(),c=new T.PerspectiveCamera(45,9/16,.01,100),n=shots[j]
  const pose=draw(s,c,gl,n,j===1)
  const first=Math.round(times[j]*30),end=Math.round(times[j+1]*30)
  const frames=sample?[.17,.78].map(p=>first+Math.floor(p*(end-first))):Array.from({length:end-first},(_,i)=>first+i)
  for(const f of frames){
    const t=f/30,u=(f-first)/(end-first)
    pose(u,(f-first)/30)
    gl.render(s,c)
    ctx.drawImage(gl.domElement,0,0,1080,1920)
    ctx.fillStyle=grad;ctx.fillRect(0,0,1080,1920)
    const word=words.findLast(w=>w.a<=t+.012)
    if(word&&t<word.b+.29){
      let label=word.w.replace(/[.,!?…]/g,'').toUpperCase()
      const pop=1+.1*Math.sin(Math.PI*Math.min(1,Math.max(0,(t-word.a)*7)))
      ctx.save();ctx.translate(540,n===3||n===1?1630:n===18?1510:n===19?1100:n===11?1560:1370);ctx.scale(pop,pop)
      ctx.font='116px Impact, Arial Black, sans-serif';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=19;ctx.strokeStyle='#181124'
      ctx.shadowColor='#150e28';ctx.shadowOffsetY=7;ctx.shadowBlur=5
      ctx.strokeText(label,0,0,900);ctx.shadowColor='transparent'
      ctx.fillStyle=['EGGS','HATCHED','SPIDER','SPIDERS','SAFE','MOSQUITO','HUNDREDS'].includes(label)?'#ffda45':'#fffdf6'
      ctx.fillText(label,0,0,900);ctx.restore()
    }
    const jpg=await new Promise<Blob>(resolve=>canvas.toBlob(b=>resolve(b!),'image/jpeg',.945))
    await fetch('/'+index++,{method:'POST',body:jpg})
  }
  s.traverse((o:any)=>{o.geometry?.dispose();o.material?.dispose?.()})
 }
}
movie().catch(e=>fetch('/error',{method:'POST',body:String(e)+' '+e.stack}))
