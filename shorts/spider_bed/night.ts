// @ts-nocheck
import * as T from 'three'
import {contact,finish,scatter,seeded,surfaceCanvas} from '../../kit/cinema/studio'
export function bedroom({s,c,gl,box,put,line,ball,glow,wall,sky,fill,key,metal,blanket,beddingBase,trim,spider,actor,bottle,duvet}){
 const rng=seeded(913),brass=0xf0b663
 const tint=(kind,hex,id=2)=>{const m=finish(kind,id).clone();m.color.set(hex);return m}
 const walnut=tint('oak',0x985a42),panel=tint('oak',0x42567a),gold=tint('steel',brass),linen=tint('cloth',0x129fbb,8)
 s.traverse(o=>{
 if(!o.isMesh||!o.material?.color)return
 const k=o.material.color.getHex()
 if([0xa95739,0xb76340].includes(k)){
 o.material=tint('oak',rng()>.5?0xc88a68:0xd69873,1+Math.floor(4*rng()))
 for(const tex of ['map','bumpMap']){const m=o.material[tex]=o.material[tex].clone();m.repeat.set(5,.41);m.offset.set(rng(),rng());m.needsUpdate=true}
 }else if(k===0xba6940||k===0xe99151)o.material=tint('oak',k===0xba6940?0xb46846:0xe79d62)
 else if(k===0x7583ae)o.material=tint('plaster',0x61658a)
 else if(k===0x633e8f||k===0x8450a0){o.material=tint('cloth',k===0x633e8f?0x653461:0x8e496f);o.scale.y=2.96;o.position.y=3.73}
 })
 metal.copy(finish('steel'));metal.color.set(0xbfdcef)
 wall.material=finish('plaster').clone()
 sky.material.map=surfaceCanvas(768,768,d=>{
 const g=d.createLinearGradient(0,0,0,768);g.addColorStop(0,'#071642');g.addColorStop(.58,'#346caf');g.addColorStop(1,'#ffa699');d.fillStyle=g;d.fillRect(0,0,768,768)
 for(const [x,y] of scatter(190,768,460,14)){d.fillStyle='#bedaff';d.fillRect(x,y,1+rng()*2,2)}
 for(let j=0;j<3;j++){
 d.fillStyle=['#415888','#253466','#101932'][j]
 for(let x=0;x<768;x+=4){
 const y=416+j*95+Math.sin(.013*x+j*4)*47+Math.cos(x*.027)*18+rng()*9
 d.fillRect(x,y,5,768-y)
 if(j>0&&rng()<.33){const h=32+70*rng();for(let k=0;k<5;k++){d.beginPath();d.moveTo(x,y-h+k*h*.16);d.lineTo(x-7-k*2,y-h*.57+k*h*.16);d.lineTo(x+7+k*2,y-h*.57+k*h*.16);d.fill()}}
 }}
 })
 for(const o of s.children)if(o.position.z===-3.22)o.visible=false
 for(let i=-7;i<=7;i++){box(i*.78,.95,-3.29,.76,1.78,.08,panel);box(i*.78+.385,.94,-3.21,.056,1.74,.058,panel)}
 box(0,1.85,-3.22,13,.12,.21,walnut);box(0,1.92,-3.2,13,.024,.14,brass)
 box(1,1.98,-3.03,4.26,.17,.76,walnut)
 line([-1.64,6.72,-2.92],[3.67,6.72,-2.92],.055,gold)
 for(const j of [-1,1]){
 ball(1+2.67*j,6.72,-2.92,.106,.106,.106,gold)
 for(let i=0;i<6;i++)ball(1+j*(1.62+i*.14),6.63,-2.96,.061,.14,.063,gold)
 }
 for(let i=-4;i<=4;i++)if(Math.abs(i)>1)box(i*1.9,7.66,0,.093,.13,17,panel)
 box(0,7.49,-3.2,17,.31,.25,panel)
 for(let i=0;i<3;i++){
 const x=-3.16+i*.91,y=4.95+.32*(i%2)
 box(x,y,-3.27,.79,1.12,.09,walnut)
 box(x,y,-3.21,.69,1.02,.05,0xffdfb5)
 box(x,y,-3.173,.56,.87,.03,[0x22455e,0x468797,0xa65b4b][i])
 ball(x+.08,y+.17,-3.145,.136,.136,.017,brass)
 for(let j=0;j<3;j++)box(x-.17+.17*j,y-.25,-3.14,.16,.18+j*.1,.03,panel)
 }
 for(let i=0;i<5;i++){box(-2.2,.34+i*.56,-.278,1.04,.31,.025,walnut);ball(-2.2,.34+i*.56,-.19,.088,.088,.089,gold)}
 box(-2.2,3,-1,1.48,.085,1.38,walnut)
 for(let i=0;i<3;i++){const x=-1.94+i*.036;box(x,3.086+i*.114,-.56,.56,.111,.38,[0x9a3540,0x39787b,0xb47b42][i]).rotation.y=i*.092;box(x,3.086+i*.114,-.362,.48,.058,.017,0xffdeb0)}
 // A clock and a fallen book give the floor pass a scale reference.
 ball(-2.6,3.29,-.47,.21,.21,.08,gold);ball(-2.6,3.29,-.396,.178,.178,.023,0xffefc5)
 for(const [x,y] of [[-.083,.04],[.013,.15]])line([-2.6,3.29,-.364],[-2.6+x,3.29+y,-.364],.012,0x171e38)
 box(-.81,.064,.74,.73,.112,1.02,0x506276).rotation.y=-.34
 box(-.81,.129,.74,.64,.024,.92,0xf0be8d).rotation.y=-.34
 const rug=box(0,.015,-.13,3.41,.024,2.85,tint('cloth',0x563851),.01)
 for(const j of [-1,1])for(const r of [1.28,1.22])box(0,.032,-.13+j*r,3.31,.008,.033,brass)
 for(const x of [-1,1])for(const z of [-1.55,1.55])put(contact(.64,.51),x,.006,z)
 for(let i=0;i<4;i++)box(0,2.4+i*.057,1.769,2.26,.012,.012,i%2?walnut:brass,.004,beddingBase)
 blanket.material=linen;linen.side=T.DoubleSide;duvet.material=tint('cloth',0x137f96);trim.material=tint('cloth',0xf3c678)
 const label=box(0,0,.107,.197,.163,.009,0x22444e,.004,bottle)
 ball(0,0,.116,.042,.057,.008,brass,bottle)
 const shadow=put(contact(.83,.56),0,.009,0)
 const lamp=s.children.find(o=>o.isPointLight);lamp.position.set(-2.03,3.91,-.31);lamp.intensity=13
 key.position.set(3.8,7.15,3.97);key.intensity=1.59;key.shadow.mapSize.setScalar(gl.domElement.width>=720?2048:1024);key.shadow.radius=3;key.shadow.bias=-.00018;key.shadow.normalBias=.012;key.shadow.camera.updateProjectionMatrix()
 fill.intensity=.94;s.environmentIntensity=.29
 const rim=put(new T.DirectionalLight(0x75cfff,2.43),2.6,5.3,-3.25)
 put(new T.PointLight(0xff9957,3.8,5),-1.8,1.32,2.74)
 s.fog=new T.FogExp2(0x3a527a,.031)
 const dots=new T.BufferGeometry()
 dots.setAttribute('position',new T.Float32BufferAttribute(scatter(160,6,7,.23).flatMap(([x,y])=>[x-3,y,3*rng()-1.5]),3))
 const dust=put(new T.Points(dots,new T.PointsMaterial({size:.012,color:0xffefcf,depthWrite:false,transparent:true,opacity:.43})),0,0,0)
 actor.userData.vqSkip=true
 return (t,sun)=>{
 wall.material.color.set(0x344a73).lerp(new T.Color(0xeba579),sun);sky.material.color.setScalar(1.23)
 dust.position.x=.13*Math.sin(t*.93);dust.position.y=.04*t
 shadow.position.set(spider.position.x,.006,spider.position.z)
 shadow.material.opacity=.86*Math.max(0,1-spider.position.y*2)
 }
}
