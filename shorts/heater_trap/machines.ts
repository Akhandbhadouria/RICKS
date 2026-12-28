import * as T from 'three'
import {Builder} from '../../kit/builder'
import {pbr,lampGlow} from '../../kit/real/pbr'
import {real} from '../../kit/real/world'
import {buildDetailedHeroCar,buildWheel} from '../../kit/real/auto'
import {sign} from '../../kit/film/sign'
import {heat,exposed,W,ramp,cut,close,drive,blast} from './layout'
const metal=pbr('steel',{wear:.16}),black=pbr('rubber',{color:'#142232'}),ivory=pbr('paint',{color:'#fbf2d9'}),glass=new T.MeshPhysicalMaterial({color:'#356588',roughness:.1,transparent:true,opacity:.16,depthWrite:false})
export function label(g:T.Group,s:string,x:number,y:number,z:number,w:number,h:number,c='#0d2334',t='#fff6df'){
 const a=sign(s,w,h,c,t);a.position.set(x,y,z);g.add(a);return a
}
function dial(g:T.Group,big:boolean,x:number,y:number,z:number){
 const a=new Builder(),r=big?.148:.072
 a.cyl(r+.018,.05,metal,0,0,0,[Math.PI/2,0,0],48)
 a.cyl(r,.052,black,0,0,.009,[Math.PI/2,0,0],48)
 for(let i=0;i<=24;i++){
 const t=-2+i/6;a.box(.012,i%3?.021:.034,.009,i>19?lampGlow('#ff251a',1.6):i<6?lampGlow('#55caff'):ivory,.83*r*Math.sin(t),.83*r*Math.cos(t),.041,.002,[0,0,-t])
 }
 const d=new T.Group(),n=new Builder()
 n.box(.014,r*.86,.013,lampGlow(big?'#ff3422':'#ffdf79',1.8),0,r*.36,.052,.003)
 n.cyl(.019,.026,metal,0,0,.055,[Math.PI/2,0,0],20)
 d.add(n.done());const housing=new T.Group();housing.add(a.done(),d);housing.position.set(x,y,z);g.add(housing);return d
}
export function auto(friend=false){
 const color=friend?'#ed5c18':'#1276ae',model=buildDetailedHeroCar({color}),g=new T.Group(),body=pbr('paint',{color,wear:.12}),B=new Builder()
 model.g.scale.set(1.18,1.24,-1.2);g.add(model.g)
 B.box(1.08,.05,1.91,body,-.23,1.76,0,.024)
 for(const s of [-1,1]){
 B.box(.08,.69,.075,body,-.77,1.43,s*.934,.014)
 B.box(.1,.04,1.84,metal,-.19,1.14,0,.01)
 if(friend){
 B.box(1.47,.1,1.98,body,-1.35,1.74,0,.04)
 B.box(.09,.79,.09,body,-2.01,1.38,s*.92,.016)
 B.box(1.15,.56,.035,glass,-1.39,1.43,s*.92,.01)
 B.box(1.95,.053,.048,black,-.88,1.86,s*.76,.02)
 for(const x of [-1.69,-.16])B.box(.07,.1,.05,black,x,1.82,s*.76,.012)
 }}
 if(friend)B.box(.07,.78,1.88,body,-2.02,1.31,0,.024)
 else B.box(.055,.75,1.82,glass,-1,1.4,0,.02,[0,0,-.54])
 const side=new T.Mesh(new T.BoxGeometry(1.1,.56,.014),glass);side.position.set(-.16,1.43,.97);g.add(side)
 const controls=new T.Group(),C=new Builder()
 C.box(.6,.4,.11,black,.45,1.36,.915,.045)
 C.box(.58,.025,.114,metal,.45,1.175,.918,.009)
 const needle=dial(controls,true,.348,1.38,.976),knob=dial(controls,false,.629,1.32,.976)
 label(controls,'40°C',.633,1.473,1.006,.174,.088,'#102335','#ffcc54')
 label(controls,'TEMP',.345,1.309,1.009,.124,.041)
 const ac=label(controls,'A/C',.63,1.207,1.012,.115,.051,'#008ce1')
 controls.add(C.done());g.add(controls,B.done())
 const core=new T.Group(),K=new Builder(),copper=pbr('brass',{color:'#e88d41',wear:.08}),fan=new T.Group(),FB=new Builder()
 K.box(1.6,.57,.1,black,.92,1.365,1.08,.046)
 for(let i=0;i<22;i++)K.box(.012,.37,.11,metal,.598+i*.018,1.37,1.184,.003)
 for(let i=0;i<7;i++)K.box(.442,.023,.04,copper,.784,1.21+i*.052,1.244,.007)
 for(const x of [.569,1.0])K.cyl(.027,.396,copper,x,1.37,1.234,[0,0,0],16)
 for(let i=0;i<2;i++){
 const y=1.245+.254*i
 K.cyl(.025,.5,i?lampGlow('#ff4b0a',1.65):lampGlow('#ffad38'),1.27,y,1.224,[0,0,1.571],16)
 for(const x of [1.09,1.4])K.cyl(.035,.042,metal,x,y,1.224,[0,0,1.571],16)
 }
 K.box(.18,.43,.16,metal,1.515,1.36,1.18,.026)
 for(let j=0;j<5;j++)K.box(.15,.029,.05,black,1.507,1.27+j*.046,1.266,.006)
 K.cyl(.177,.04,metal,.34,1.368,1.17,[1.57,0,0],40);K.cyl(.152,.04,black,.34,1.368,1.181,[1.57,0,0],40)
 FB.cyl(.041,.046,metal,0,0,0,[1.57,0,0],20)
 for(let i=0;i<8;i++){const t=Math.PI*i/4;FB.box(.048,.113,.021,ivory,.091*Math.sin(t),.091*Math.cos(t),0,.01,[.24,0,-t+.3])}
 fan.position.set(.34,1.368,1.233);fan.add(FB.done());core.add(K.done(),fan);g.add(core)
 const dots=Array.from({length:10},(_,i)=>{const m=new T.Mesh(new T.SphereGeometry(.018,10,8),lampGlow('#ffed80',2));core.add(m);return m})
 const update=(f:number)=>{
 controls.visible=friend||!exposed(f);core.visible=!controls.visible
 side.position.y=1.43-.66*ramp(f,friend?W(3,'friend'):W(10,'drop'),friend?W(3,'laughs'):W(10,'windows')+10);side.visible=side.position.y>1.03
 needle.rotation.z=2-4*(friend?.65+.35*ramp(f,W(5,'grins'),W(6,'alarm')):heat(f))
 knob.rotation.z=friend?1.7*ramp(f,W(5,'cranks'),W(5,'AC')):1.7-3.44*ramp(f,1,W(0,'heater'))
 ac.visible=friend?f>=W(5,'cranks')&&f<W(7,'down'):f<W(10,'AC')
 fan.rotation.z=-.29*f
 dots.forEach((m,i)=>m.position.set(1.046+.45*(i<5?1-((f/30+i/5)%1):(f/30+i/5)%1),i<5?1.5:1.246,1.25))
 model.wheels.forEach(w=>w.rotation.z=(w.position.z>0?1:-1)*drive(f)*31)
 }
 return {g:real(g),update,controls}
}
export function commercial(bus:boolean){
 const g=new T.Group(),B=new Builder(),panel=pbr('paint',{color:bus?'#168b87':'#f89c13',wear:.2}),end=bus?3.94:3.62,x=bus?0:2.65,w=bus?7.95:2.1
 B.box(8,.23,2.27,black,0,.59,0,.07)
 B.box(w,.89,2.35,panel,x,1.135,0,.09)
 B.box(w,.16,2.36,ivory,x,2.63,0,.075)
 B.box(.12,1.11,2.29,panel,x-w/2+.04,2.04,0,.036)
 B.box(.043,1,2.24,glass,end,2.06,0,.016)
 for(const s of [-1,1]){
 const z=1.15*s
 B.box(w,.108,.058,ivory,x,1.422,z,.017)
 B.box(.103,1.11,.105,panel,end,2.04,z,.026)
 B.box(.145,.34,.15,black,end-.17,1.88,z*1.13,.03)
 B.box(.085,.2,.34,lampGlow('#fff7d6'),end+.08,1.06,.81*s,.033)
 if(bus)for(let i=0;i<6;i++){B.box(.96,.94,.043,glass,-3.36+i*1.01,2.05,z,.018);B.box(.055,1,.068,black,-2.86+i*1.01,2.05,z,.008);B.box(.19,.72,.72,black,-3.65+i*1.04,1.8,s*.71,.063)}
 else {B.box(5.63,.14,.119,panel,-1.24,.92,z,.024);for(let i=0;i<16;i++)B.box(.145,.084,.012,ivory,-3.86+i*.34,.92,z*1.06,.004)}
 }
 if(bus)label(g,'07   CITY LOOP',-.75,1.044,1.197,2.68,.46)
 else {B.box(5.63,.145,2.42,metal,-1.24,.779,0,.025);B.box(.23,.13,1.6,lampGlow('#ff8f09',1.45),2.4,2.76,0,.03);label(g,'TOW',2.63,1.175,1.2,1.1,.35)}
 for(let i=0;i<5;i++)B.box(.085,.036,1.25,metal,end+.104,.904+i*.095,0,.009)
 B.box(.23,.21,2.43,metal,end+.061,.64,0,.046)
 const wheels:T.Group[]=[]
 for(const wx of bus?[-2.53,2.63]:[-2.96,-1.16,2.86])for(const s of [-1,1]){
 const wheel=buildWheel(.465,.28);wheel.position.set(wx,.465,s*1.13);if(s<0)wheel.rotation.y=Math.PI;g.add(wheel);wheels.push(wheel)
 }
 g.add(B.done())
 return {g:real(g),roll:(x:number)=>{g.position.set(x,.026,bus?-4.05:0);wheels.forEach(w=>w.rotation.z=-x/.465*Math.sign(w.position.z))}}
}
