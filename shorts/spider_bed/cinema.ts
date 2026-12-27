import {createComposite} from '../../kit/character/toon/vector/composite'
import {studio} from '../../kit/cinema/studio'
import * as T from 'three'
import {draw} from './take'
import words from './words_en.json'
const times=[0,5.14,7.45,9.55,11.93,14,15.5,19.7,22.7,24.93,27.4,32,34.07,37.12,40.25,41.15,42.34,44.5,49.1,51.72,57.14,60]
const shots=[0,15,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19]
async function movie(){
 const mode=location.hash.slice(1),up=mode!=='control',test=mode==='lighttest',relit=mode==='relit'||test,revised=mode==='revised'||mode==='relit',testNet=mode==='netcheck'||test,film=revised||testNet||mode==='final'||mode==='staging',vector=film||mode==='mascot'||mode==='gasp',natural=vector||mode==='natural'||mode==='dismount',W=revised||testNet||mode==='final'?1080:mode==='staging'?540:natural||mode==='preview'?720:540,H=W*16/9
 const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.setSize(W,H)
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
 const ctx=canvas.getContext('2d')!
 ctx.scale(W/1080,W/1080)
 const grad=ctx.createRadialGradient(540,900,390,540,900,1210)
 grad.addColorStop(0,'rgba(20,9,45,0)');grad.addColorStop(1,'rgba(12,4,39,.36)')
 const s=new T.Scene(),c=new T.PerspectiveCamera(45,9/16,.025,80)
 const pose=draw(s,c,gl,0,false,up,natural,vector,film),trace=[],post=up?studio(gl,s,c,W,H):null
 const paint=vector?createComposite(gl,s,c,W,H,relit):null
 const frames=test?[329,534,976,1153,1216,1329,1345,1363,1498,1755,2000,2001,2002,2003,2004]:testNet?[0,198,329,534,882,918,946,976,1002,1072,1105,1129,1153,1172,1216,1236,1330,1498,1755]:revised?Array.from({length:1800},(_,i)=>i):film?Array.from({length:mode==='final'?1800:60},(_,i)=>mode==='final'?i:15+30*i):mode==='gasp'?Array.from({length:66},(_,i)=>504+i):vector?Array.from({length:300},(_,i)=>270+i):mode==='dismount'?Array.from({length:570},(_,i)=>i).filter(i=>{const t=i*1.012/30;return (t>=8.35&&t<=9.71)||(t>=13.9&&t<=15.52)}):natural?Array.from({length:570},(_,i)=>i):mode==='preview'?Array.from({length:590},(_,i)=>i):[0,69,131,198,216,258,313,336,401,464,523,549]
 for(const f of frames){
 const t=(test&&f>=2000?976:f)/30*(natural&&!film?1.012:1),n=shots[times.findLastIndex(a=>a<=t)],start=performance.now()
 const state=pose(t)
 // Fixed pose diagnostics only. Never change the lights in a film frame.
 if(test&&f>=2000){
  s.traverse(o=>{
   if(o instanceof T.Mesh&&o.geometry.parameters?.radiusBottom===2.38)o.castShadow=f===2001
   if(o instanceof T.PointLight)o.intensity=f===2002?13:0
   if(o instanceof T.DirectionalLight)o.intensity=o.castShadow?(f===2004?.05:1.59):0
   if(o instanceof T.HemisphereLight)o.intensity=f===2004?.09:.94
  })
  if(f===2003)s.children.filter(o=>o instanceof T.DirectionalLight).forEach(o=>o.color.set(0xffdc99))
 }
 if(relit)paint!.ground()
 if(post)post(c.userData.focus);else gl.render(s,c)
    const joints=paint?await paint(t,film):undefined
    ctx.drawImage(gl.domElement,0,0,1080,1920)
    if(!up){ctx.fillStyle=grad;ctx.fillRect(0,0,1080,1920)}
    const word=words.findLast(w=>w.a<=t+.012)
    if(word&&t<word.b+.29){
      let label=word.w.replace(/[.,!?…]/g,'').toUpperCase()
      const pop=1+.1*Math.sin(Math.PI*Math.min(1,Math.max(0,(t-word.a)*7)))
      ctx.save();ctx.translate(540,up?1580:1530);ctx.scale(pop,pop)
      ctx.font='116px Impact, Arial Black, sans-serif';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=19;ctx.strokeStyle='#181124'
      ctx.shadowColor='#150e28';ctx.shadowOffsetY=7;ctx.shadowBlur=5
      ctx.strokeText(label,0,0,900);ctx.shadowColor='transparent'
      ctx.fillStyle=['EGGS','HATCHED','SPIDER','SPIDERS','SAFE','MOSQUITO','HUNDREDS'].includes(label)?'#ffda45':'#fffdf6'
      ctx.fillText(label,0,0,900);ctx.restore()
    }
    const jpg=await new Promise<Blob>(resolve=>canvas.toBlob(b=>resolve(b!),'image/jpeg',.945))
    trace.push({f,state,joints,ms:performance.now()-start,focus:c.userData.focus})
 await fetch('/'+(film?(revised||testNet||mode==='final'?f:(f-15)/30):vector?f-270:f),{method:'POST',body:jpg})
 }
 await fetch('/stats',{method:'POST',body:JSON.stringify(trace)})
}
movie().catch(e=>fetch('/error',{method:'POST',body:String(e)+' '+e.stack}))
