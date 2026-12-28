import * as T from 'three'
import {Builder} from '../../kit/builder'
import {keepClear,surface} from '../../kit/env'
import {pbr} from '../../kit/real/pbr'
import {RealWorld,planOf,real,steam} from '../../kit/real/world'
import {buildDetailedTrafficCar} from '../../kit/real/auto'
import {buildRoadway,buildWorkshopGear} from '../../kit/real/road'
import {auto,commercial,label} from './machines'
import {W,S,car,drive,suv,bus,tow,ramp,exit,blast,load} from './layout'
import ENV from './env.json'
const plan=planOf(ENV)
export function mountSets(root:T.Group){
 const world=new RealWorld(root,{weather:'clear',storm:()=>0,dawn:()=>.16}),g=world.g
 const clear=keepClear([{path:[[-48,0],[50,0]],r:10},{at:[7,-13],r:8}])
 world.place(plan("street"),{at:[0,0,0],x:[-48,50],z:[-32,29],clear})
 world.place(plan("workshop"),{at:[7,.12,-13],w:11,d:8,h:4.2,stage:2})
 g.add(buildRoadway({x0:-54,x1:54,width:15.6}),buildWorkshopGear([7,.14,-13.5]))
 const B=new Builder(),steel=pbr('steel',{wear:.27}),blue=pbr('paint',{color:'#115370',wear:.13}),line=pbr('paint',{color:'#f9edcd',wear:.4})
 for(let x=-50;x<50;x+=5)for(const z of [-2.12,2.12])B.box(2.47,.009,.108,line,x,.024,z,.002)
 for(const x of [1.5,12.5]){B.box(.52,4.44,.54,blue,x,2.27,-9,.035);B.box(.62,.63,.62,steel,x,.39,-9,.02)}
 B.box(11.63,.9,.68,blue,7,4.24,-9,.048)
 B.box(11.75,.15,8.65,steel,7,4.75,-13,.042)
 label(g,'AUTO SERVICE',7,4.24,-8.61,6.2,.75,'#083953','#ffd96b')
 for(let i=0;i<9;i++)B.box(.36,.012,1.86,line,4+i*.75,.029,-6.42,.004)
 g.add(real(B.done()))
 const colors=['#b63926','#fff6dc','#546775','#cf9826','#34839c','#4a475a']
 for(const [i,x] of [-37,-30,-22,-14,-7,16,23,30,37].entries()){
 const q=buildDetailedTrafficCar(colors[i%6]);q.position.set(x,.019,x>0?-4.1:4.5);g.add(q)}
 const lead=auto(),friend=auto(true),coach=commercial(true),truck=commercial(false)
 g.add(lead.g,friend.g,coach.g,truck.g)
 const bottle=new Builder()
 bottle.cyl(.068,.209,pbr('glass',{color:'#7ccfee'}),0,.03,0,[0,0,0],24)
 bottle.cyl(.069,.086,blue,0,.04,0,[0,0,0],24)
 bottle.cyl(.04,.059,pbr('paint',{color:'#ff8110'}),0,.155,0,[0,0,0],20)
 world.held(bottle.done(),f=>f>=exit&&f<load?{bean:'SUV friend',hand:'R',yaw:.3}:null)
 const bill=new T.Group(),paper=new Builder()
 paper.box(.278,.346,.008,pbr('enamel',{color:'#fff4d7'}),0,.123,0,.003)
 for(let i=0;i<6;i++)paper.box(i===4?.128:.216,.006,.006,blue,0,.156-i*.026,.009,.001)
 bill.add(paper.done());label(bill,'TOW BILL',0,.227,.012,.242,.081,'#fff1cd','#8d2317')
 world.held(bill,f=>f>=W(20,'fanning')?{bean:'SUV friend',hand:'R',yaw:.16,turn:[.4*Math.cos(f*.35),0,.41*Math.sin(f*.35)],off:[.045,.012,.024]}:null)
 world.puffs(f=>{
 const a=ramp(f,W(6,'steam')-8,W(6,'steam')+14)*(1-ramp(f,S[9],S[10])),p=ramp(f,blast-4,blast+9)*(1-ramp(f,blast+22,blast+50))
 return a?steam([1.97,1.13,suv(f)+.48],f,{size:3.8+4*p,a:.53*a,n:20,wind:.13}).concat(steam([1.26,1.22,suv(f)+.72],f,{size:2+p*4,n:10,id:961,a:.37*a,wind:.22})):[]
 })
 return {update:(f:number,n:number,c:T.Camera)=>{
 lead.g.position.set(...car(f));lead.g.rotation.y=drive(f)*Math.PI/2;lead.update(f)
 coach.roll(bus(f));truck.roll(tow(f))
 if(f<load)friend.g.position.set(0,.021,suv(f));else friend.g.position.set(tow(f)-1.26,.865,0)
 friend.update(f);world.update(f,n,c)
 }}
}
