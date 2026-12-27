import * as T from 'three'
import {Builder} from '../../kit/builder'
import {keepClear,surface} from '../../kit/env'
import {RealWorld,planOf,real,steam} from '../../kit/real/world'
import {massif,railway} from '../../kit/real/land'
import {pbr} from '../../kit/real/pbr'
import {sign} from '../../kit/film/sign'
import {tankEngine} from './engine'
import {cow,snail} from './animals'
import {weddingWardrobe} from './wedding'
import {ramp,rail,slug,train,bite,grit,dawnAt,stormAt} from './layout'
import {personAt} from './acting'
import ENV from './env.json'
const plan=planOf(ENV),{sin,cos,PI}=Math,Q=PI/2
type V=[number,number,number]
const rnd=(i:number)=>{const a=sin(i*59.2+17)*25476;return a-Math.floor(a)}
const turn=(points:number[][])=>new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),48)
const tube=(points:V[],r:number)=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),32,r,9)
export const mountSets=(root:T.Group)=>{
 const env=new RealWorld(root,{weather:'clear',storm:stormAt,dawn:dawnAt})
 const g=env.g,clear=keepClear([{path:[[-36,0],[40,0]],r:2.7},{at:[-7.7,4.14],r:2.42},{at:[9,-9],r:7.5}])
 env.keep(clear);env.wet=.47
 env.place(plan("meadow"),{at:[0,0,0],x:[-30,32],z:[-30,2.3],clear,density:.68})
 env.place(plan("farm"),{at:[0,0,0],x:[-30,32],z:[2.31,23],clear,density:.68})
 env.place(plan("hall"),{at:[9,3.4,-9],w:8,d:6,h:4.65,stage:3,rug:false})
 const shower=env.air("rain",1.55)
 env.clouds({x:[-110,110],y:[23,37],z:[-128,-40],size:23,density:.6,deck:false})
 g.add(real(massif((x,z)=>-.21+(3.38+.085*sin(3*x+z)*cos(2*z))*ramp(z,-20,-12)*(1-ramp(z,-6,-2.1))*(1-ramp(Math.abs(x-9),3.9,10)),[-2,20],[-21,-2],110,92,surface('grass',{seed:38}))))
 railway(g,{x:[-39,42],z:0,snow:0,y:()=>.12,near:[-13,11]})
 const gold=pbr('brass'),black=pbr('iron'),wood=pbr('timber',{color:'#87432a',wear:.45}),cream=pbr('enamel',{color:'#fff0c7'}),green=pbr('paint',{color:'#105950',wear:.31}),red=pbr('cloth',{color:'#aa263e'}),steel=pbr('steel'),stone=surface('brick',{tint:'#dfba94'}),slate=surface('shingles')
 const B=new Builder()
 B.box(8.25,.74,6.32,stone,9,3,-9)
 B.box(8.35,.15,6.35,cream,9,3.31,-9)
 for(let i=0;i<11;i++)B.box(3.22,.22,.33,stone,9,3.26-.209*i,-5.72+.29*i)
 for(const u of [-1,1]){
 B.box(4.76,.18,6.8,slate,9+u*2.11,8.79,-9,.035,[0,0,-u*.43])
 B.box(.25,4.86,.32,cream,9+u*3.92,5.74,-6)
 for(let i=0;i<4;i++)B.box(1.48,.46,.44,wood,9+u*2.86,3.65,-7.04-.97*i)
 for(let j=0;j<2;j++)B.cyl(.134,3.25,cream,9+u*1.66,5.04,-8.6-j*1.5)
 }
 const arch=new T.TorusGeometry(1.66,.118,12,56,PI);B.put(arch,gold,[9,6.66,-8.6])
 for(let i=0;i<86;i++){
 const a=i/85*PI,x=9+1.66*cos(a),y=6.66+1.66*sin(a)
 B.put(new T.DodecahedronGeometry(.074+.09*rnd(i)),i%3?cream:red,[x,y,-8.47+.08*rnd(i+2)])
 }
 for(let i=0;i<17;i++)B.box(8-i*.46,.114,6.06,stone,9,8.08+.104*i,-9)
 B.box(2.55,2.26,3.23,stone,9,8.33,-7.06)
 for(const u of [-1,1])for(const v of [-1,1])B.cyl(.135,2.22,cream,9+u*1.07,10.49,-6.93+v*1.14)
 for(const h of [9.43,11.59])B.box(2.85,.21,3.16,cream,9,h,-6.93)
 B.cyl(2.15,2.7,slate,9,12.97,-6.93,[0,PI/4,0],4,.04)
 B.box(.11,1.42,.11,gold,9,14.43,-6.93);B.box(.82,.11,.11,gold,9,14.6,-6.93)
 B.cyl(.83,.12,gold,9,8.52,-5.41,[Q,0,0],54);B.cyl(.74,.13,cream,9,8.52,-5.38,[Q,0,0],54)
 for(let i=0;i<12;i++){let a=i*PI/6;B.box(.046,.123,.045,black,9-.62*sin(a),8.52+.62*cos(a),-5.3,.01,[0,0,a])}
 for(const [a,l] of [[PI/3,.58],[PI/36,.423]])B.box(.06,l,.06,black,9-l*sin(a)/2,8.52+l*cos(a)/2,-5.26,.012,[0,0,a])
 const bell=new Builder()
 bell.put(turn([[.05,0],[.3,-.18],[.43,-.34],[.49,-.87],[.58,-1.11],[.76,-1.26],[.74,-1.34],[.65,-1.31],[.35,-.76]]),gold)
 bell.cyl(.04,1.41,black,0,-.74);bell.put(new T.IcosahedronGeometry(.135,2),black,[0,-1.44,0])
 const chime=real(bell.done());chime.position.set(9,11.36,-6.93);g.add(chime)
 B.box(1.85,.235,.365,wood,-1.92,.236,1.51,.016)
 const runner=real(new T.Mesh(new T.BoxGeometry(1.68,.022,2.6),red));runner.position.set(9,3.421,-7.5);g.add(runner)
 B.box(.16,1.84,.12,gold,9,5.95,-11.55);B.box(1.12,.16,.12,gold,9,6.26,-11.55)
 g.add(real(B.done()))
 const trainSet=new T.Group(),engine=tankEngine({color:'#116658',frame:'#b73321',number:'07'})
 trainSet.add(engine);g.add(trainSet);engine.position.y=rail
 const service=new Builder()
 service.box(2.17,.077,.55,wood,-2.27,3.23,-.61)
 for(const x of [-3.12,-1.46])service.box(.084,.88,.18,black,x,2.78,-.68)
 const walk=real(service.done());trainSet.add(walk)
 const C=new Builder()
 C.box(6.52,.32,2.48,black,-9.83,1.22,0);C.box(1,.18,.22,black,-6.32,1,0)
 C.box(6.74,.27,2.94,green,-9.85,3.35,0,.13)
 for(const s of [-1,1]){
 C.box(6.46,.77,.105,green,-9.84,1.709,s*1.29)
 for(const y of [1.45,1.93,2.06,3.17])C.box(6.48,.043,.16,gold,-9.84,y,s*1.29)
 for(let j=0;j<=5;j++){const x=-7.31-j*1.29
 C.box(.119,1.19,.139,wood,x,2.64,s*1.28);C.box(.037,1.19,.174,gold,x,2.64,s*1.28)
 for(let i=0;i<6;i++)C.cyl(.021,.022,gold,x+i*.216,1.524,s*1.356,[Q,0,0],8)
 }
 for(const x of [-7.68,-8.71,-11.2,-12.24]){
 C.cyl(.445,.145,black,x,.728,s*.78,[Q,0,0],36);C.cyl(.267,.16,steel,x,.728,s*.78,[Q,0,0],36)
 C.box(.39,.42,.23,black,x,.831,s*1.03)
 }}
 const glass=pbr('glass');glass.transparent=true;glass.opacity=.19;glass.depthWrite=false
 C.box(1.16,1.1,.012,glass,-7.955,2.63,1.302,.002)
 const badge=sign('WEDDING EXPRESS',2.76,.34,'#651a23','#ffdda1');badge.position.set(-9.86,1.73,1.369);trainSet.add(real(badge))
 C.put(tube([[-1.75,3.39,.24],[-1.75,2.86,1.21],[-1.75,1.93,1.3],[-1.34,1.56,1.31],[-1.12,.85,1.14],[-1.24,.62,.78],[-1.39,.49,.78]],.042),gold)
 C.cyl(.173,.083,black,-1.75,3.664,0);C.put(new T.TorusGeometry(.181,.018,10,44),gold,[-1.75,3.713,0],[Q,0,0])
 trainSet.add(real(C.done()))
 const lever=new Builder();lever.cyl(.022,.57,steel,0,.285,0);lever.put(new T.IcosahedronGeometry(.078,2),wood,[0,.57,0])
 const control=real(lever.done());control.position.set(-4.97,2.07,1.36);trainSet.add(control)
 const holstein=real(cow()),gastropod=real(snail());g.add(holstein,gastropod);holstein.position.set(-7.7,0,4.14);gastropod.scale.setScalar(.082)
 const pot=new Builder()
 pot.put(turn([[.001,-.154],[.127,-.154],[.169,.146],[.174,.159],[.172,.17],[.157,.17],[.12,-.14],[.001,-.14]]),pbr('paint',{color:'#c14725',wear:.48}))
 for(const y of [-.13,.14])pot.put(new T.TorusGeometry(y<0?.132:.17,.009,8,40),gold,[0,y,0],[Q,0,0])
 pot.put(new T.TorusGeometry(.173,.009,8,36,PI),black,[0,.057,0],[1.76,0,0])
 const pail=env.held(pot.done(),f=>{const id=f<445?'hero':'man',p=personAt(id,f)
 return p?.hold?{bean:id==='hero'?'hero':'Best man',hand:'both',yaw:0,turn:[id==='hero'?1.92*(1-ramp(f,45,70)):-.19*ramp(f,2024,2067),0,0],off:[0,id==="hero"?.014:-.055,id==="hero"?.01:.09]}:null})
 const sand=pbr('stone',{color:'#ecae51'}),grains=real(new T.InstancedMesh(new T.IcosahedronGeometry(1),sand,880)),matrix=new T.Matrix4()
 grains.frustumCulled=false;g.add(grains)
 for(const [i,name] of ['Best man','Aunt','Bridesmaid','Uncle'].entries()){
 const napkin=new T.PlaneGeometry(.255,.27,15,12),a=napkin.attributes.position
 for(let j=0;j<a.count;j++)a.setXYZ(j,a.getX(j)-.108,a.getY(j)+.121,.03*sin(a.getX(j)*55)+.02*sin(a.getY(j)*31))
 napkin.computeVertexNormals();const cotton=pbr('cloth',{color:'#fff9e8'});cotton.side=T.DoubleSide
 env.held(new T.Mesh(napkin,cotton),f=>f>675&&f<828||f>1789&&f<1845||i===0&&f>997&&f<1062?{bean:name,hand:'R',yaw:0,off:[0,-.025,.06],turn:[.1,.17,.47*sin(f*.35+i)]}:null)
 }
 const smear=new Builder(),oil=pbr('iron',{color:'#171311',rough:.22})
 for(let i=0;i<240;i++)smear.put(new T.IcosahedronGeometry(1,1),oil,[-1.95+i*.003,.282,.78+.004*sin(i*.14)], [0,rnd(i),0],[.02,.0019,.006+.008*rnd(i)])
 g.add(real(smear.done()))
 const leaf=new Builder(),vein=pbr('timber',{color:'#773c12'})
 for(let i=0;i<3;i++){
 const shape=new T.Shape();shape.moveTo(-.072,0)
 for(let k=1;k<54;k++){let a=k*PI/27,w=1+.08*(k%2)+.15*sin(7*a);shape.lineTo(-.072*cos(a)*w,.034*sin(a)*w)}
 const m=pbr('cloth',{color:['#d38319','#a5320f','#cc5912'][i]});m.side=T.DoubleSide
 leaf.at([i*.067,.002*i,0],[0,i-.76,0],1,()=>{
 leaf.put(new T.ShapeGeometry(shape),m,[0,0,0],[-Q,0,0])
 leaf.box(.176,.001,.0016,vein,-.012,.001)
 for(let k=-2;k<=2;k++)for(const s of [-1,1])leaf.box(.031,.001,.001,vein,k*.018,.001,.011*s,0,[0,s*.92,0])
 })}
 const leaves=real(leaf.done());g.add(leaves)
 const socks=[-1,1].map(s=>{
 const b=new Builder(),knit=pbr('cloth',{color:'#ffc858'});b.put(turn([[.065,0],[.086,.11],[.095,.42],[.11,.47],[.1,.52]]),knit)
 b.put(new T.SphereGeometry(1,28,22),knit,[.107,.069,0],[0,0,0],[.201,.073,.095])
 for(let j=0;j<3;j++)b.cyl(.107,.032,red,0,.38+j*.052)
 b.cyl(.11,.66,black,0,.79);const foot=real(b.done());g.add(foot);return foot})
 env.puffs(f=>steam([train(f)-.86,4.04,0],f,{size:f<425?.55:2.2,n:11,a:f<425?.11:.34,wind:.44}))
 return {update(f:number,night:number,cam:T.Camera){
 const x=train(f)
 runner.visible=f<1240||f>1610;walk.visible=f<447;trainSet.position.x=x;engine.roll(.142*Math.max(0,Math.min(f,bite)-634)+x)
 control.rotation.z=-.58+1.14*ramp(f,581,606);chime.rotation.z=.57*sin((f-421)*.184)*ramp(f,417,443)*(1-ramp(f,469,505))
 holstein.getObjectByName('head')!.rotation.set(.08*sin(f*.079),.31-.2*ramp(f,851,913),.13*sin(f*.05))
 gastropod.position.set(slug(f),.356,1.51);gastropod.getObjectByName('head')!.rotation.z=.13*sin(f*.14)
 const squash=ramp(f,1349,1400)
 leaves.visible=f>1282&&f<1410;leaves.position.set(-1.37-.36*squash,.285+.14*(1-ramp(f,1283,1319)),.78);leaves.scale.set(1,.98-.97*squash,1-.96*squash)
 socks.forEach((o,j)=>{o.visible=f>1466&&f<1518;o.position.set(7.45+2.48*ramp(f,1440,1519)+(j-.5)*.48*cos(.067*f),3.416,-6.9-j*.32)})
 env.update(f,night,cam);shower.visible=f>=205&&f<=246
 const scene=root.parent as T.Scene,prior=scene.onBeforeRender
 scene.onBeforeRender=function(...args){
 prior.apply(this,args)
 const cast=scene.getObjectByName('beans');if(cast)weddingWardrobe(cast,args[0],scene,args[2])
 const pour=f<53,flow=f>=grit&&f<1769
 grains.visible=pour||flow
 if(grains.visible){
 const spout=pour?new T.Vector3(0,.15,.13).applyMatrix4(pail.matrixWorld):new T.Vector3(-1.39+x,.49,.78)
 for(let i=0;i<grains.count;i++){
 const t=(rnd(i)+f*.071)%1,r=(pour?.008:.003)*(.4+.7*rnd(i+4)),w=pour?.042:.016
 const u=flow&&i>357&&i<357+523*ramp(f,1650,1680)?1:t
 matrix.makeScale(r,r*1.22,r);matrix.setPosition(spout.x+w*sin(i*4.7)-(pour?0:.33*u*u*rnd(i+12)),spout.y+((pour?3.71:.287)-spout.y)*u*u+w*.32*rnd(i+9),spout.z*(1-u)+u*(pour?0:.78)+w*cos(i*3.7))
 grains.setMatrixAt(i,matrix)}
 grains.instanceMatrix.needsUpdate=true
 }
 }
 }}
}
