import * as T from 'three'
export const sat=(v:number)=>Math.min(1,Math.max(0,v))
export function ease(t:number){t=sat(t);return t*t*(3-2*t)}
export function animator(s:T.Scene,n:number){
 const updates:Function[]=[]
 const add=(fn:Function)=>updates.push(fn)
 const mark=()=>s.children.length
 function group(i:number,x=0,y=0,z=0){
   const g=new T.Group();g.position.set(x,y,z)
   for(const child of s.children.slice(i)){child.position.sub(g.position);g.add(child)}
   s.add(g);return g
 }
 let index=0
 function crawl(g:T.Group,fly:boolean){
  const {x,y,z}=g.position,theta=g.rotation.z,k=g.scale.x,id=index++
  const legs=g.children.filter((o:any)=>o.geometry.type==='CylinderGeometry')
  const wings=g.children.filter(o=>o.scale.y===1&&o.scale.x===.35)
  add((u:number,t:number)=>{
   const p=ease(u),wave=Math.sin(t*14+id*32)
   g.rotation.z=theta+.055*wave
   for(let i=0;i<legs.length;i++)legs[i].rotation.x=.22*Math.sin(t*23+Math.floor(i/2)*2.5)
   wings.forEach((w,i)=>w.rotation.z=(i===0?1:-1)*(.76+.55*Math.sin(t*65)))
   if(n===0)g.position.set(.08+.83*p,y+.018*wave,2.45-.8*p)
   if(n===1)g.position.set(x+.027*wave,.72+1.47*p,z)
   if(n===3){g.position.y=1.28-.94*ease((u-.1)/.72);g.rotation.z=.22+Math.sin(u*10)*.24+ease((u-.7)/.25)*1.1}
   if(n===4)g.position.x=-1.02+1.2*p
   if(n===5||n===7){
    const q=ease(u/.76),lift=(n===5?.89:.92)*(1-q)
    g.position.y=y+lift+(n===7?.105:0)*Math.abs(Math.sin(23*Math.max(0,u-.76)))*(1-u)*4
    g.position.x=.085*Math.sin(8*u)*(1-q)
    g.rotation.z=.16*Math.sin(t*5)
   }
   if(n===8){g.position.x=-.56+1.04*p;g.position.y=5.53-.48*p;g.rotation.z=-.4-2.4*ease(u)}
   if(n===11)g.position.set(.18+.19*Math.sin(7*u),3.9+.13*Math.cos(12*u),.23+.07*Math.sin(14*u))
   if(n===12)g.position.set(.085*Math.sin(10*u)+.54*ease((u-.72)/.27),3.84+.12*Math.sin(12*u)+.62*p,1.62+1.36*p)
   if(n>=18){
    const q=ease((u-(id%13)*.034)/.55)
    g.scale.setScalar(k*(.08+.92*q));g.position.set(x+.13*Math.sin(id*3.6)*q,y+.016*wave+(id<6?-.15*q:0),id<6?z+.19*q:1.14+(z-1.14)*q-.12*q)
    g.rotation.z=theta+.24*wave
   }
  })
 }
 function run(c:T.PerspectiveCamera,anchor:T.Group,hero:T.Group){
  const head=hero.getObjectByName('ricHead')!,base=head.rotation.clone(),start=c.position.clone(),q=c.quaternion.clone()
  const pos=anchor.position.clone(),sleep=[1,4,15].includes(n)
  return (u:number,t:number)=>{
   const p=ease(u),breath=Math.sin(3.6*t),panic=n===19||n===5
   anchor.position.copy(pos);anchor.position.y+=.009*breath
   head.rotation.copy(base)
   head.rotation.y+=(sleep?.016:n===14?.45:.115)*Math.sin(t*(n===14?4.3:2.45))
   head.rotation.x+=.045*breath+(n===16||n===17?.32*p:0)
   head.rotation.z+=(panic?.098:.033)*Math.sin(t*(panic?19:3.1))
   if(n===19)anchor.position.y+=.18*Math.sin(Math.PI*ease(u/.45))
   c.position.copy(start);c.quaternion.copy(q)
   c.translateX((p-.5)*(n===0?.44:n===9?.54:.085))
   c.translateZ((.5-p)*([0,6,9].includes(n)?1.05:n===19?-.46:.21))
   if(n===1)c.position.y+=.81*(p-.5)
   if(n===3)c.position.y+=.64*(.5-p)
   if(n===5)c.position.y+=.57*(1-p)
   if(n===7)c.position.y+=.37*(1-p)
   if(n===19)c.rotateZ(.05*Math.sin(t*33)*Math.exp(-t*3))
   for(const f of updates)f(u,t)
  }
 }
 return {add,mark,group,crawl,run}
}
