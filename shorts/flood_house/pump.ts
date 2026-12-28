import * as T from 'three'
import {Builder} from '../../kit/builder'
import {real} from '../../kit/real/world'
import {pbr,lampGlow} from '../../kit/real/pbr'
import {ramp,type V3} from './layout'

export function dewateringPump(){
 const b=new Builder(),iron=pbr('iron',{wear:.33}),steel=pbr('steel',{rough:.24,wear:.28}),brass=pbr('brass',{wear:.25}),rubber=pbr('rubber'),motor=pbr('paint',{color:'#174359',wear:.35}),shell=pbr('paint',{color:'#d09132',wear:.32}),red=pbr('enamel',{color:'#a1220e'})
 const pi=Math.PI,X:V3=[0,0,pi/2],Z:V3=[pi/2,0,0]
 function pipe(m:T.Material,r:number,...points:V3[]){b.put(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),44,r,14,false),m)}
 for(const s of [-1,1]){
  b.box(.99,.048,.064,iron,0,.044,s*.24,.011)
  pipe(iron,.021,[s*.462,.05,.24],[s*.462,.62,.24],[s*.462,.78,.18],[s*.462,.78,-.18],[s*.462,.62,-.24],[s*.462,.05,-.24])
  if(s<0)b.cyl(.022,.926,steel,0,.77,s*.195,X)
  if(s<0)b.cyl(.029,.28,rubber,0,.77,s*.195,X)
  for(const x of [-.35,.28]){
   b.cyl(.04,.045,rubber,x,.022,s*.24);b.cyl(.016,.018,steel,x,.077,s*.24,[0,0,0],6)
   b.box(.096,.066,.51,iron,x,.103,0,.009)
  }
 }
 // Horizontal centrifugal pump with axial suction, radial delivery and finned induction motor.
 b.cyl(.158,.45,motor,.118,.34,0,X,48)
 for(let j=0;j<26;j++){
  const a=j*pi/13;b.box(.354,.047,.009,motor,.115,.34+.166*Math.cos(a),.166*Math.sin(a),.003,[a,0,0])
 }
 for(const x of [-.095,.329,.399])b.cyl(.174,.021,iron,x,.34,0,X,40)
 b.cyl(.166,.074,steel,.365,.34,0,X,40)
 for(let i=0;i<7;i++)b.cyl(.17,.006,iron,.34+i*.009,.34,0,X,36)
 b.cyl(.215,.199,shell,-.22,.34,0,X,48)
 for(const x of [-.314,-.137]){
  b.cyl(.226,.022,iron,x,.34,0,X,48)
  for(let j=0;j<12;j++){const a=j*pi/6;b.cyl(.016,.043,steel,x,.34+.207*Math.sin(a),.207*Math.cos(a),X,6)}
 }
 b.box(.265,.074,.242,motor,.12,.528,0,.009)
 b.box(.285,.018,.25,steel,.12,.567,0,.006)
 b.box(.144,.068,.008,steel,.12,.528,.123,.003)
 for(let i=0;i<5;i++)b.box(.094,.005,.01,iron,.114,.508+.009*i,.126,.001)
 for(const x of [-.23,.19])b.box(.139,.1,.29,motor,x,.163,0,.012)
 pipe(steel,.068,[-.3,.34,0],[-.407,.34,0],[-.41,.34,.23],[-.41,.31,.38])
 pipe(rubber,.064,[-.41,.31,.38],[-.5,.13,.57],[-.76,-.18,.71],[-.87,-.46,1.18])
 pipe(steel,.055,[-.246,.5,.068],[-.246,.645,.068],[-.246,.651,.241],[-.246,.64,.39])
 pipe(rubber,.056,[-.246,.64,.39],[-.288,.58,.57],[-.43,.008,1.04],[-.72,-.12,1.66],[-.83,.68,2.01],[-.83,.54,2.48])
 for(let i=0;i<6;i++){
  b.cyl(.074,.021,i%2?brass:steel,-.41,.327,.239+i*.027,Z)
  b.cyl(.065,.021,i%2?brass:steel,-.246,.65,.248+i*.027,Z)
 }
 pipe(iron,.013,[.22,.545,-.1],[.36,.49,-.21],[.47,.14,.29],[.67,.018,.27],[1.35,-.18,-.4])
 b.box(.132,.118,.139,motor,.26,.482,.113,.009)
 b.cyl(.066,.043,iron,.263,.551,.127)
 const g=real(b.done()),button=new T.Mesh(new T.CylinderGeometry(.054,.049,.041,32),red)
 button.position.set(.263,.59,.127);g.add(button)
 const led=new T.Mesh(new T.CylinderGeometry(.017,.017,.011),lampGlow('#99ff71',4))
 led.position.set(.064,.583,.051);g.add(led)
 const fan=new Builder()
 for(let j=0;j<8;j++)fan.at([0,0,0],[j*pi/4,0,0],1,()=>fan.box(.009,.108,.034,iron,0,.076,0,.004))
 const rotor=real(fan.done());rotor.position.set(.417,.34,0);g.add(rotor)
 const cage=new Builder()
 for(let j=1;j<=7;j++)cage.put(new T.TorusGeometry(j*.021,.003,6,40),steel,[.427,.34,0],[0,pi/2,0])
 g.add(real(cage.done()))
 return {g,update(f:number){
  const run=ramp(f,409,416)*(1-ramp(f,440,450))
  rotor.rotation.x=1.35*(Math.min(441,Math.max(410,f))-410)+5*ramp(f,441,450)
  g.position.set(-3.82,.51+.003*run*Math.sin(2.6*f),1.17)
  button.position.y=.59-.016*ramp(f,410,416)*(1-ramp(f,420,426));led.visible=f>=410&&f<441
 }}
}
