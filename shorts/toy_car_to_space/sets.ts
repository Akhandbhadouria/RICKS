import * as T from 'three'
import {Environment,landFor,keepClear,surface,plain,type PlacePlan} from '../../kit/env'
import {peaks} from '../../kit/env/nature'
import {buildLand} from '../../kit/land'
import {Builder} from '../../kit/builder'
import {cubeHouse,gableHouse,win,lamp} from '../../kit/town/modern'
import {buildFx} from '../../kit/film/fx'
import {vehicles} from './vehicles'
import {LAND,PAD,BAY,at,inSpace} from './layout'
import ENV from './env.json'
const plan=(id:string)=>(ENV.places as PlacePlan[]).find(p=>p.id===id)!
function neighborWindow(root:T.Group,env:Environment){
 const home=new T.Group(),B=new Builder()
 root.add(home);home.position.set(7.25,LAND,.3)
 const stucco=surface('plaster',{paint:'#ffca7c',grime:.1}),trim=plain('#fffcdf'),paint=surface('planks',{paint:'#127d84',metres:1.8}),tile=surface('brick',{paint:'#c75834'})
 for(const side of [-1,1]){
  B.box(2.5,3.85,.22,stucco,side*2.05,1.9,-.21,.028)
  B.box(.115,1.62,.23,trim,side*.8,1.51,0,.012)
  B.box(.54,1.61,.08,paint,side*1.16,1.51,-.01,.025)
  for(let i=0;i<12;i++)B.box(.44,.064,.07,plain('#47aea9'),side*1.16,.84+i*.122,.056,.009,[.34,0,0])
  win(B,side*2.33,1.58,-.095,1.1,1.62,{transom:true})
  lamp(B,side*1.61,2.06,-.1)
  B.box(.14,3.85,4,stucco,side*3.22,1.91,-2.1)
 }
 B.box(1.6,.77,.22,stucco,0,.385,-.21);B.box(1.6,1.55,.22,stucco,0,3.04,-.21)
 for(const y of [.78,2.27])B.box(1.87,.14,.38,trim,0,y,0,.023)
 B.box(6.92,.18,4.7,trim,0,3.82,-1.94,.03)
 B.box(6.94,.22,4.77,tile,0,4,-1.94,.06)
 B.box(6.62,.17,.19,trim,0,.13,-.035,.014)
 B.box(1.72,.23,.35,surface('planks',{paint:'#b45731'}),0,.57,.14,.032)
 B.box(1.8,.05,.39,trim,0,.69,.14,.01)
 B.box(6.44,3.8,.13,surface('plaster',{paint:'#78b8c1',outdoors:false}),0,1.9,-4)
 home.add(B.done())
 env.prop('floorlamp',[-1.14,0,-2.6],0,9,home)
 env.prop('shelf',[1.05,0,-3.8],0,8,home)
 env.lamp([-.65,2.68,-1.5],'#ffdfaf',{power:1.8,reach:4,to:home})
 for(const kind of ['daisy','poppy','grass'] as const)env.plants({kind,at:[7.25,LAND+.7,.46],x:[-.8,.8],z:[-.12,.12],density:1,scale:kind==='grass'?.74:.59,gap:.089,seed:kind.length*23})
 const glass=new T.Mesh(new T.PlaneGeometry(1.49,1.37),new T.MeshPhysicalMaterial({color:'#87dcff',transparent:true,opacity:.07,roughness:.09,depthWrite:false}))
 glass.position.set(0,1.51,.01);glass.userData.vqSkip=true;home.add(glass)
 return home
}
export function mountSets(root:T.Group){
 const env=new Environment(root,{weather:'clear'})
 const far=landFor('yard',{x:[-56,70],z:[-75,-21],seed:29,density:.88})
 const land=buildLand({bounds:{x:[-65,75],z:[-100,24]},height:LAND-.1,shore:'+x',grass:far.grass,trees:[...(far.trees??[]),['oak',8,11,-4,7],['linden',4,2,-14,7],['birch',1,13,-2,9],['poplar',2,44,-7,12]],bushes:[[12,4.3,1.1,1.05,true],[9,9.6,.75,1.2],[13,10,1.6,.98]],poles:{from:[-12,-12],to:[52,-12]}})
 root.add(land.g)
 const ridge=peaks({x:[-96,106],z:[-134,-65],height:24,seed:81,snow:0});root.add(ridge)
 const clear=keepClear([{box:[-3.3,4.15,-5.6,1.1],r:.2},{box:[4.1,10.6,-4,.22],r:0},{path:[[1,.75],[4.2,1.7],[7.18,1.1]],r:.45}])
 env.place(plan("workshop"),{at:[.5,LAND,-2.24],w:7.1,d:6.1,stage:2.25,seed:32})
 env.place(plan("yard"),{at:[0,LAND-.04,0],x:[-15,15],z:[-15,10],clear,seed:31,density:.95})
 const house=neighborWindow(root,env)
 for(let i=0;i<3;i++){const g=(i===1?cubeHouse({w:6.2,d:5,floors:2,seed:i+3}):gableHouse({w:6.35,d:6,seed:7+i})).group;g.position.set(-3+8*i,LAND-.05,-9);root.add(g)}
 env.place(plan("launchpad"),{at:[PAD,LAND,0],x:[-18,23],z:[-21,14],clear:keepClear([{box:[-16,15,-14,4],r:1}]),seed:23})
 env.place(plan("sky"),{at:[PAD,76,0],x:[-90,165],z:[-155,-59],y:[-24,23],size:32,density:.85,deck:true,clear:keepClear([{path:[[0,0],[121,0]],r:6}]),seed:28})
 env.clouds({at:[PAD,0,0],x:[-55,147],z:[-84,-28],y:[13,36],size:22,seed:6,density:.93})
 env.place(plan("space"),{at:[69,180,0],planet:{dir:[.16,-.75,-.79],size:40},when:inSpace,seed:17})
 env.place(plan("sea"),{at:[BAY,0,0],seed:27,density:1.05,clear:keepClear([{at:[0,0],r:7}])})
 // Sea stacks and a partly submerged ridge make the coastal approach readable against the horizon.
 const islands=peaks({x:[93,221],z:[-124,-78],height:13,seed:12,snow:0})
 islands.position.y=-4;root.add(islands)
 for(const [x,z,size,seed] of [[-6,-16,2.3,6],[5,-21,3.35,1],[6.8,-19,1.4,4],[-4.6,-14,.82,7]]){
   const stack=rock(seed,[size,size*.83,size*.8],'#606e74')
   stack.position.set(BAY+x,-.1,z);root.add(stack)
 }
 env.decal("leaves",{at:[6,LAND-.022,1.15],size:1.2,alpha:.42,seed:13})
 env.clouds({at:[PAD,0,0],x:[-74,154],z:[-38,-22],y:[41,97],size:13,seed:26,density:.8})
 const control=vehicles(root,house)
 const fx=buildFx(root,[{kind:'steam',p:[PAD,LAND+.56,0],n:30,power:1.15,f:at[14]-4},{kind:'splash',p:[BAY,.05,0],n:350,power:1.07,f:at[44]-6},{kind:'ripples',p:[BAY,.08,0],n:7,power:1.2,f:at[44]-4}],.06)
 return {update:(f:number,n:number,cam:T.Camera)=>{land.update(f,n,cam);env.update(f,n,cam);control(f);fx.update(f)}}
}

import {rock} from '../../kit/set_dressing'
