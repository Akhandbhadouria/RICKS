import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {pbrSet} from '../../kit/materials'
import {floodFlow} from './flow'
import {masonry,project,weather} from './finish'
import {dewateringPump} from './pump'
import * as T from 'three'
import {Builder} from '../../kit/builder'
import {keepClear} from '../../kit/env'
import {RealWorld,planOf,real,steam} from '../../kit/real/world'
import {pbr,lampGlow} from '../../kit/real/pbr'
import {buildFx} from '../../kit/film/fx'
import {base,water,section,dawnAt,ramp,type V3} from './layout'
import {personAt} from './acting'
import ENV from './env.json'
const plan=planOf(ENV),pi=Math.PI
const model=(draw:(b:Builder)=>void)=>{const b=new Builder();draw(b);const g=new T.Group();g.add(b.done());return real(g)}
const line=(b:Builder,m:T.Material,r:number,...points:V3[])=>b.put(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),32,r,12,false),m)
const wood=(color:string)=>pbr('timber',{color,axis:'x',wear:.13}),coat=(color:string)=>pbr('paint',{color,wear:.075})
export function mountSets(root:T.Group){
 const world=new RealWorld(root,{weather:'rain',storm:f=>.76-.73*ramp(f,806,1530),dawn:dawnAt,far:'plain',outside:f=>1-ramp(f,450,475)+ramp(f,744,790)-ramp(f,800,820)+ramp(f,970,1010)-ramp(f,1430,1540)})
 const climate=weather(world)
 const clear=keepClear([{at:[0,0],r:10}])
 world.place(plan("village"),{at:[0,0,0],x:[-26,26],z:[-26,23],clear})
 world.place(plan("home"),{at:[-3.2,.27,-2.45],w:6,d:4.9,ceiling:false,h:3.94,stage:2.6,paint:'#787e79',without:['sofa']})
 const floating=new T.Group();world.g.add(floating)
 const kitchen=world.place(plan("kitchen"),{at:[3.65,0,-2.5],w:6.4,d:5,h:3.07,stage:2.9,paint:'#e8dcca'}) as T.Group
 floating.add(kitchen)
 const steel=pbr('steel'),dark=pbr('rubber'),gold=pbr('brass'),ivory=pbr('stone',{color:'#e9dfce',wear:.035}),blue=coat('#20313a'),yellow=coat('#b79255'),teal=wood('#1e4946'),walnut=wood('#793b22'),oak=wood('#d39154'),brick=masonry(true),stone=masonry(false),tile=pbr('stone',{color:'#3b434b'}),light=lampGlow('#ffd681',2)
 const fixed=model(b=>{
 b.box(6.39,.28,5.18,brick,-3.2,.13,-2.45,.03)
 // Brass-trimmed stair stringer, turned spindles and landing.
 for(let i=0;i<19;i++){
 const x=-4.54+i*.274,y=.28+(i+1)*.204
 b.box(.282,y,1.52,walnut,x,y/2,-.76,.01)
 b.box(.318,.064,1.59,oak,x,y-.032,-.76,.012)
 b.box(.286,.021,.028,gold,x,y-.086,.012,.004)
 b.cyl(.021,.89,gold,x,y+.44,-1.47)
 b.cyl(.041,.14,walnut,x,y+.56,-1.47)
 }
 line(b,walnut,.055,[-4.54,1.38,-1.47],[.4,5.05,-1.47])
 for(let i=0;i<19;i++)b.box(.36,.19,i<12?5.14:3.34,i%2?oak:walnut,-6.27+i*.35,4.3,i<12?-2.46:-3.36,.018)
 for(let i=0;i<11;i++)b.box(2.1,.17,.22,oak,-.02,4.315,.19+i*.215,.013)
 b.box(2.16,.21,.12,ivory,-.02,4.25,2.47,.02)
 for(const x of [-6.27,-5.65]){
 b.box(.22,4.22,.28,brick,x,2.1,.05,.018)
 b.box(.29,.22,.34,ivory,x,4.03,.08,.018)}
 for(let i=0;i<24;i++){
 const x=-6.3+i*.269
 b.box(.26,.47,1.95,tile,x,4.51,-3.98,.04,[.28,0,0])
 b.box(.26,.47,1.95,tile,x,4.51,-2.14,.04,[-.28,0,0])}
 for(let i=0;i<6;i++)b.box(.69,.22,.71,brick,-5.4,4.65+i*.2,-3,.01)
 b.box(.83,.13,.85,ivory,-5.4,5.85,-3,.02)
 for(let i=0;i<10;i++){
 const x=-5.83+i*.58
 b.box(.044,2.96,.063,gold,x,1.84,-4.75,.007)
 b.box(.55,.04,.063,gold,x+.28,3.29,-4.75,.004)}
 for(const x of [.39,6.23]){
 b.cyl(.118,6.36,steel,x,3.18,.24)
 b.cyl(.155,.12,yellow,x,6.37,.24)
 for(let j=0;j<18;j++)b.cyl(.123,.055,j%2?gold:dark,x,1+j*.29,.24)}
 })
 world.g.add(fixed)
 // Section of the waterside facade slides out of the way for the interior tracking shot.
 const trim=pbr('brass',{wear:.1,rough:.29}),frame=pbr('iron',{wear:.08}),glaze=new T.MeshPhysicalMaterial({color:'#4e6470',roughness:.16,metalness:.32,clearcoat:1,transparent:true,opacity:.44,depthWrite:false}),warm=lampGlow('#ffcd87',1.65)
 const front=model(b=>{
 const panel=(w:number,h:number,d:number,x:number,y:number)=>{
 b.box(w,h,d,brick,x,y,.12,.009)
 b.put(new T.PlaneGeometry(w,h,Math.ceil(w*60),Math.ceil(h*60)),brick,[x,y,.12+d/2+.007])
 }
 for(const x of [-5.9,-3.86,-1.82,-.38]){
 b.box(.35,1,.36,stone,x,.52,.15,.015)
 for(const y of [1.02,3.45,3.56,3.97])b.box(.43,.068,.41,stone,x,y,.16,.009)
 b.box(.12,.43,.082,frame,x,2.32,.32,.013)
 b.box(.084,.31,.09,warm,x,2.32,.34,.009)
 for(const a of [-1,1])b.box(.153,.046,.14,trim,x,2.32+a*.173,.34,.007)
 }
 for(const y of [3.74,3.81,4.0])b.box(6.45,.05,.45,stone,-3.16,y,.15,.008)

 for(const x of [-5.93,-3.86,-1.82,-.38])panel(.53,4.08,.27,x,2.1)
 for(const x of [-4.92,-2.83,-1.1]){
 const w=x===-1.1?1.05:1.61
 panel(w,1.05,.23,x,.55)
 panel(w,1.02,.23,x,3.62)
 for(const y of [1.08,3.1])b.box(w+.17,.13,.36,ivory,x,y,.16,.017)
 b.box(w,1.98,.04,pbr('timber',{color:'#6f4a32'}),x,2.09,.037,.006)
 for(const a of [-1,1])for(let j=0;j<7;j++){
 const xx=x+a*(w*.434-.042*j)
 b.cyl(.036,1.9,pbr('cloth',{color:j%2?'#c7af85':'#e1cdac'}),xx,2.09,.108+.012*Math.sin(j*2),[0,0,a*.013],12)
 }
 b.box(.019,.44,.024,trim,x,2.79,.103,.003)
 b.cyl(.143,.155,lampGlow('#ffcc86',1.24),x,2.506,.108,[0,0,0],32,.082)
 b.box(w*.66,.065,.102,walnut,x,1.39,.105,.008)
 
 for(const side of [-1,1])for(const row of [-1,1])b.box(w*.41,.87,.016,glaze,x+side*w*.221,2.09+row*.462,.19,.003)
 for(const a of [-1,1]){
 b.box(.06,2,.14,frame,x+a*w*.47,2.09,.212,.006)
 b.box(.023,1.94,.07,trim,x+a*w*.425,2.09,.233,.004)
 b.box(w,.044,.12,frame,x,2.09+a*.94,.23,.005)
 b.box(w,.03,.094,frame,x,2.09+a*.55,.23,.004)
 }
 b.box(w,.055,.09,frame,x,2.09,.23,.006);b.box(.054,2,.08,frame,x,2.09,.24,.006)
 b.box(w+.13,.17,.36,stone,x,.947,.175,.011)
 b.box(w+.19,.052,.44,trim,x,1.02,.172,.006)
 for(let i=0;i<10;i++)b.box(w*.097,.238,.29,brick,x+w*(i-4.5)/10,3.292,.136,.005)
 
 }
 b.box(6.5,.24,.37,ivory,-3.18,4.14,.1,.022)
 })
 world.g.add(front)
 const supports=model(b=>{
 for(const x of [-1,.963]){
 b.cyl(.104,4.28,walnut,x,2.12,1.26)
 for(const y of [3.83,4.09])b.cyl(.134,.084,gold,x,y,1.26)
 b.box(.13,1.14,.16,walnut,x,3.77,.88,.015,[-.76,0,0])}
 })
 world.g.add(supports)
 const house=model(b=>{
 for(let i=0;i<28;i++){
 const x=.36+i*.235
 b.box(.045,.52,.039,walnut,x,.31,.08,.005)
 b.box(.048,.42,.055,walnut,x,2.82,.075,.004)
 }
 for(const y of [.59,2.58,3.075])b.box(6.79,.034,.198,trim,3.65,y,.081,.006)
 for(const x of [.76,2.3,2.83,5.45])b.box(.045,1.71,.053,trim,x,1.56,.193,.004)
 for(let i=0;i<4;i++){
 const x=1.3+i*1.44
 b.cyl(.107,.038,frame,x,2.87,-.46);b.cyl(.09,.022,warm,x,2.84,-.46)
 }
 b.box(6.76,.097,.36,frame,3.65,3.02,.142,.013)
 b.box(6.72,.026,.15,warm,3.65,2.977,.16,.005)
 
 b.box(6.75,.21,5.38,stone,3.65,-.14,-2.42,.02)
 b.box(6.7,.17,5.22,stone,3.65,-1.36,-2.42,.02)
 for(const x of [.4,6.9,2.55,4.76])b.box(.14,1.18,5.16,stone,x,-.77,-2.44,.02)
 b.box(6.56,1.24,.16,stone,3.65,-.76,-4.98,.02)
 for(const x of [.39,6.23]){
 b.cyl(.22,.43,blue,x,-.26,.24)
 for(const y of [-.45,-.1])b.cyl(.238,.047,gold,x,y,.24)
 }
 for(let i=0;i<18;i++){
 const y=.09+.175*i
 if(i<4||i>13)b.box(6.8,.19,.105,teal,3.65,y,0,.011,[-.09,0,0])
 else for(const [x,w] of [[.52,.46],[2.58,.56],[6.25,1.6]])b.box(w,.19,.105,teal,x,y,0,.009)
 }
 for(const [x,w] of [[1.53,1.59],[4.15,2.64]]){
 for(const s of [-1,1]){
 b.box(.102,1.98,.18,blue,x+s*w/2,1.56,.085,.018)
 b.box(.034,1.86,.19,ivory,x+s*(w/2-.069),1.56,.092,.006)
 for(let j=0;j<5;j++)b.cyl(.044+j*.004,1.69,pbr('cloth',{color:j%2?'#99785b':'#bb9b75'}),x+s*(w/2+.025*j),1.56,-.155,[.013,0,.023*s],12)
 }
 b.box(w+.21,.114,.29,yellow,x,.71,.094,.018)
 b.box(w+.27,.158,.21,blue,x,2.46,.08,.021)
 b.box(w+.19,.04,.22,ivory,x,2.38,.088,.01)
 }
 for(const x of [.39,2.57,6.76]){
 b.box(.134,3.1,.137,ivory,x,1.54,.076,.018)
 b.cyl(.108,.29,light,x,2,.21)
 for(const y of [1.83,2.16])b.cyl(.142,.05,gold,x,y,.21)}
 b.box(7.12,.19,5.72,ivory,3.65,3.15,-2.4,.02)
 for(let j=0;j<26;j++)for(let i=0;i<8;i++)for(const s of [-1,1]){
 const u=i*.355;b.box(.278,.105,.47,tile,.175+j*.278,3.29+u*.51,-2.4+s*(2.84-u),.039,[s*.48,0,0])}
 // Twin zinc-clad dormers with recessed glass and copper flashings.
 for(const x of [1.61,5.49]){
 b.box(1.21,.72,1.04,frame,x,3.91,-.64,.014)
 b.box(1.34,.066,1.21,trim,x,4.307,-.62,.009)
 b.box(1.41,.072,1.27,tile,x,4.355,-.62,.012)
 for(const a of [-1,1]){
 b.box(.47,.525,.055,ivory,x+a*.272,3.935,-.097,.009)
 b.box(.416,.471,.055,pbr('glass',{color:'#31404a'}),x+a*.272,3.935,-.061,.007)
 b.box(.418,.022,.04,trim,x+a*.272,3.946,-.026,.003)
 }
 b.box(1.29,.05,.18,trim,x,3.628,-.077,.008)
 }
 b.cyl(.062,7.16,trim,3.65,3.26,.46,[0,0,pi/2],24)
 for(let j=0;j<14;j++)b.cyl(.069,.034,frame,.32+j*.512,3.26,.46,[0,0,pi/2])
 b.cyl(.151,7.25,tile,3.65,4.78,-2.4,[0,0,pi/2])
 for(let i=0;i<8;i++)b.box(6.94,.172,5.33-i*.685,teal,3.65,3.28+i*.173,-2.4,.015)
 for(const x of [1.18,5.8]){
 b.box(.7,.16,.9,walnut,x,1.83,-4.34,.018)
 for(let j=0;j<5;j++)b.cyl(.049,.23+j*.018,j%2?blue:ivory,x-.25+j*.116,2.02,-4.21)}
 })
 floating.add(house)
 const shutter=model(b=>{b.box(6.67,1.19,.13,stone,0,0,0,.021);for(let i=0;i<13;i++)b.cyl(.036,.038,steel,-3+i*.5,.42,.076,[pi/2,0,0])})
 floating.add(shutter)
 world.lamp([3.8,1.85,-1.86],'#ffdc9d',{power:1.35,to:floating})
 world.lamp([-2,3.32,-1.88],'#ffda94',{power:1.3})
 // Two upholstery sets, one in motion and one on the buoyant floor.
 const sofa=(color:string)=>model(b=>{
 const fabric=pbr('cloth',{color}),welt=pbr('cloth',{color:'#f2c584'})
 b.box(1.89,.28,.82,fabric,0,.22,0,.082)
 b.box(1.85,.78,.26,fabric,0,.55,-.31,.099,[-.09,0,0])
 for(const s of [-1,1]){
 b.box(.744,.16,.62,fabric,s*.38,.397,.084,.065)
 b.box(.2,.48,.82,fabric,s*.859,.44,0,.09)
 for(const a of [-1,1])b.cyl(.042,.15,walnut,s*.77,.081,a*.29)
 for(let j=0;j<3;j++)b.cyl(.022,.03,welt,s*(.15+j*.24),.74,-.144,[pi/2,0,0])}
 })
 const couch=sofa('#995736'),seat=sofa('#31544c');seat.position.set(4,0,-1.34);floating.add(seat);world.g.add(couch)
 const television=model(b=>{
 for(let j=0;j<4;j++)b.box(.14,.029,.68-j*.096,ivory,0,.83+.08*j,.1,.005)
 b.cyl(.139,.143,yellow,0,1.18,-.22,[0,0,pi/2],32)
 b.box(.13,.79,1.21,dark,0,1.02,0,.045);b.box(.136,.711,1.13,lampGlow('#87cfff',.78),0,1.03,0,.018)
 b.cyl(.032,.59,steel,0,.4,0);b.box(.49,.09,.69,dark,0,.08,0,.029)})
 television.position.set(5.15,0,-.78);television.rotation.y=.62;floating.add(television)
 const updateWater=floodFlow(world)
 const fx=buildFx(world.g,[{kind:"splash",p:[-2.18,.68,3.45],f:-4,power:.78,n:76},{kind:'splash',p:[2,.68,3],f:134,power:.72,n:72},{kind:'splash',p:[-2,.8,3],f:370,power:1.12,n:195},{kind:'splash',p:[-2.86,2.2,-.48],f:568,power:.64,n:70}],0)
 const linen=pbrSet('rough_linen'),thread=pbr('rope')
 const sackMat=new T.MeshStandardMaterial({map:linen.col,normalMap:linen.nor,roughnessMap:linen.rough,color:'#f5c68b',roughness:.94})
 const fabric=new RoundedBoxGeometry(.854,.268,.465,5,.12)
 const pos=fabric.attributes.position
 for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),t=Math.abs(x)/.427
 const fold=.009*Math.sin(x*51+y*27+z*3)+.006*Math.sin(x*92-y*21)
 pos.setXYZ(i,x+.008*Math.sin(z*34),y*(1-.65*t**4)+.016*Math.sin(8*x)+fold*.6,z*(1-.26*t**4)+fold)
 }
 fabric.computeVertexNormals()
 sackMat.normalScale.set(1.4,1.4)
 const sack=model(b=>{
 b.put(fabric,sackMat)
 for(const s of [-1,1]){
 b.box(.043,.027,.254,sackMat,.414*s,.005,0,.011,[s*.06,.015,.08])
 line(b,thread,.005,[-.371,.012,.163*s],[-.207,-.008,.226*s],[0,.002,.232*s],[.24,.012,.223*s],[.371,.012,.163*s])
 }
 })
 const bags:{g:T.Group,x:number,y:number,j:number}[]=[]
 for(let i=-10;i<=9;i++)for(let j=0;j<4;j++){
 const x=i*.8+.4+(j%2?.005:.32)
 if(i===2&&j===3)continue
 const g=sack.clone();g.scale.set(1,.98+.06*Math.sin(x*7+j),1+.075*Math.sin(x*12+j));world.g.add(g);bags.push({g,x,y:.112+.225*j,j})}
 const loose=sack.clone();world.g.add(loose)
 world.held(sack.clone(),f=>f<154?{at:[-2.63,.16,2.36]}:f<252?{bean:'hero',hand:'both',yaw:personAt('hero',f)!.yaw,off:[0,.035,.09]}:{at:[1.24,Math.max(.15,water(f)-.35),2.49]})
 const plinth=model(b=>{b.box(1.09,.49,.69,stone,-3.82,.245,1.17,.024);b.box(1.14,.044,.74,frame,-3.82,.489,1.17,.009)})
 project(plinth,stone);world.g.add(plinth)
 const pump=dewateringPump();world.g.add(pump.g)
 const phone=model(b=>{b.box(.111,.213,.023,dark,0,0,0,.01);b.box(.099,.186,.024,blue,0,0,0,.008);b.cyl(.014,.013,steel,0,.073,.014,[pi/2,0,0])})
 world.held(phone,f=>f>717&&f<750?{bean:'hero',hand:'R',yaw:0,turn:[0,-1.06,.2]}:null)
 const china=pbr('enamel',{color:'#fff4dc'}),rose=coat('#d62e47')
 const cup=model(b=>{
 b.put(new T.LatheGeometry([[0,-.061],[.059,-.061],[.083,-.037],[.096,.063],[.088,.063],[.076,-.033],[.04,-.054],[0,-.054]].map(([x,y])=>new T.Vector2(x,y)),40),china)
 b.put(new T.TorusGeometry(.092,.005,10,44),gold,[0,.063,0],[pi/2,0,0])
 b.put(new T.TorusGeometry(.048,.011,9,32),china,[-.113,.004,0])
 for(let j=0;j<7;j++)for(let i=0;i<5;i++){
 const a=j*2*pi/7,t=i*2*pi/5
 b.put(new T.SphereGeometry(.011,9,7),rose,[.091*Math.sin(a)+.015*Math.cos(t)*Math.cos(a),.005+.015*Math.sin(t),.091*Math.cos(a)-.015*Math.cos(t)*Math.sin(a)])}
 })
 const tea=new T.Mesh(new T.CylinderGeometry(.086,.081,.004,32),pbr('enamel',{color:'#8b3b13'}));cup.add(tea)
 world.held(cup,f=>f<553?null:f<633?{at:[-3.25+1.58*ramp(f,553,633),water(f)+.05,-.29],turn:[0,0,.12*Math.sin(f*.14)]}:{bean:'hero',hand:'L',yaw:0,off:[-.12,.01,0]})
 const pot=model(b=>{
 b.put(new T.SphereGeometry(.137,32,20),blue,[0,0,0],[0,0,0],[1,.82,1])
 b.put(new T.TorusGeometry(.079,.016,12,32),gold,[.144,.01,0])
 b.cyl(.091,.035,ivory,0,.107,0);b.cyl(.026,.04,gold,0,.142,0)
 line(b,blue,.026,[-.1,-.035,0],[-.165,.015,0],[-.204,.087,0],[-.231,.095,0])
 })
 const tilt=(f:number)=>.96*ramp(f,1551,1573)*(1-ramp(f,1597,1610))
 world.held(pot,f=>f<1455?{at:[1.96,base(f)+.89,.1]}:{bean:'Neighbor',hand:'R',yaw:0,off:[.09,.012,.075],turn:[0,.78,tilt(f)]})
 const pour=model(b=>b.cyl(.009,1,pbr('enamel',{color:'#994718'}),0,.5,0))
 world.g.add(pour)
 world.puffs(f=>f>=1570?steam([1.06,5.49,.54],f,{size:.62,a:.21,n:5}):[])
 for(const obj of [fixed,front,house,shutter])project(obj,brick,stone)
 return {update(f:number,n:number,c:T.Camera){
 const level=water(f),rise=base(f),burst=ramp(f,369,392)
 front.position.y=-4.55*ramp(f,386,462)*(1-ramp(f,827,939));front.visible=front.position.y> -4.54
 supports.visible=true
 updateWater(f)
 floating.position.y=rise;shutter.position.set(3.65,-.75-.58*section(f),.124);shutter.scale.y=1-.9999*section(f)
 loose.position.set(2+.95*ramp(f,98,121),.79+.35*ramp(f,75,96)-1.03*ramp(f,103,136),3.09-.43*ramp(f,76,99))
 loose.rotation.z=.4*ramp(f,86,114)
 for(const {g,x,y,j} of bags){const q=burst*Math.max(0,1-Math.abs(x+2)/1.65)
 g.position.set(x+q*Math.sin(x+j)*1.5,y+q*(1.33*Math.sin(burst*pi)-.63),3.09+.023*Math.sin(4*x+j)-q*(1.13+j*.44))
 g.rotation.set(q*j,.093*Math.cos(x*2+j)+q*2,.061*Math.sin(j+x)+q*j)}
 const drag=ramp(f,464,538),lift=ramp(f,563,604)
 couch.position.set(-4.51+1.66*drag-1.35*ramp(f,570,711),.54+1.19*drag+lift*(level-1.81),-.69+1.47*ramp(f,584,729))
 couch.rotation.set(.046*Math.sin(f*.12)*lift,.46*lift,.49*(1-lift)+.05*Math.cos(f*.14)*lift)
 tea.position.y=-.032+.084*ramp(f,1571,1599);tea.visible=f>=1571
 pour.position.set(1.071,5.672,.436);pour.scale.y=.001+.999*ramp(f,1568,1574)*(1-ramp(f,1595,1600));pour.visible=f>1567&&f<1600
 pump.update(f);fx.update(f);world.update(f,n,c);climate(f,root.parent as T.Scene,level)
 if(pour.visible){
 let scene:T.Object3D=root;while(scene.parent)scene=scene.parent
 const prev=scene.onBeforeRender
 scene.onBeforeRender=function(...args){
 prev.apply(this,args)
 const tip=pot.localToWorld(new T.Vector3(-.231,.095,0)),delta=cup.localToWorld(new T.Vector3(0,.035,0)).sub(tip)
 pour.position.copy(tip);pour.scale.y=delta.length()*ramp(f,1568,1574)*(1-ramp(f,1595,1600))
 pour.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());pour.updateMatrixWorld(true)
 }
 }
 }}
}
