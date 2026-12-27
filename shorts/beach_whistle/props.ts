import * as T from 'three'
import {V,pi,put,mesh,group,ball,box,rod,cyl,label,paint} from './stage'
export function props(s,sand){
 const cone=group(s)
 cyl(cone,0,-.07,0,.114,.012,.31,0xd5782b)
 for(let i=0;i<8;i++)cyl(cone,0,.075-i*.032,0,.119-i*.01,.114-i*.01,.014,0xf5b45c)
 for(const [y,col] of [[.14,0xc45439],[.267,0xff7798],[.375,0xfff1b2]])ball(cone,0,y,0,.146-y*.066,.118,.135,col)
 ball(cone,.01,.5,0,.042,.047,.043,0xba0c27)
 const bucket=group(s)
 cyl(bucket,0,0,0,.24,.18,.405,0xfd471e);cyl(bucket,0,.209,0,.253,.252,.04,0xffbb11)
 cyl(bucket,0,.231,0,.224,.224,.02,0x22cadf)
 mesh(bucket,new T.TorusGeometry(.238,.014,10,36,pi),0xffcd21,0,.095,0)
 const boat=group(s,0,0,-3)
 for(const j of [-1,1]){
 box(boat,.91*j,.16,0,.55,.54,2.56,0xff5216,.245)
 box(boat,.91*j,.192,0,.566,.093,2.565,0xfff3d8,.042)
 box(boat,j*.407,.545,-.23,.734,.16,.66,0xf6e5be,.08)
 box(boat,j*.407,.834,-.52,.76,.75,.165,0x2f6890,.07).rotation.x=-.21
 for(const k of [-1,1]){
 rod(boat,[.39*j,.5,.5],[.39*j+k*.15,.5+k*.1,.56],.03,0x32465b)
 box(boat,.39*j+k*.15,.55+k*.1,.59,.19,.05,.19,0x15222c)
 }}
 box(boat,0,.27,.04,1.86,.24,1.84,0xffbe27,.105)
 box(boat,0,.407,.99,1.89,.38,.23,0xffbe27,.082)
 label(boat,0,.42,1.11,.89,.225,'SEA DUCK','#ffbf2a','#184264')
 const castle=group(s),towers=[]
 for(let j of [-1,1])for(let k of [-1,1]){
 const a=group(castle,j*.99,0,k*.56);towers.push(a);if(k<0)a.scale.y=1.24
 cyl(a,0,.62,0,.293,.412,1.24,sand);cyl(a,0,1.22,0,.36,.36,.124,sand)
 for(let i=0;i<8;i++){const r=i*pi/4;box(a,.29*Math.sin(r),1.35,.29*Math.cos(r),.14,.19,.112,sand).rotation.y=r}
 box(a,0,.97,.337,.097,.189,.019,0x70412b)
 }
 for(const j of [-1,1]){
 box(castle,j*.61,.31,.62,.56,.62,.25,sand,.05)
 box(castle,j*.97,.45,0,.28,.9,1.04,sand)
 for(let i=0;i<3;i++)box(castle,j*(.4+i*.19),.679,.61,.12,.16,.23,sand)
 }
 // A low sand sill hides the footings inside the gateway.
 box(castle,0,.087,.58,.79,.19,.35,sand,.055)
 box(castle,0,.035,.788,.73,.087,.18,sand,.036)
 box(castle,0,.47,-.52,2,.94,.21,sand)
 const flag=group(castle,-1,1.23,.56);cyl(flag,0,.36,0,.015,.015,.72,0x8e522f)
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([0,.76,0,.42,.628,0,0,.52,0],3));geo.computeVertexNormals()
 mesh(flag,geo,0xff3a27).material.side=T.DoubleSide
 const slip=group(s);box(slip,0,0,0,.456,.203,.007,0xc9d1b3,.002)
 label(slip,0,0,.005,.424,.177,'₹500','#e0e5c9','#1a483a')
 const phone=group(s);box(phone,0,0,0,.189,.365,.026,0x202431,.019);box(phone,-.048,.119,-.019,.077,.085,.012,0x53525b)
 const messages=['Got the ₹500?','Yep, sis!','₹250 is mine.','Get the other','whistle!']
 const map=paint(512,1024,()=>{}),phoneFace=mesh(phone,new T.PlaneGeometry(.172,.336),new T.MeshBasicMaterial({map}),0,0,.014)
 function chat(n){
 const c=map.image.getContext('2d');c.fillStyle='#fff5e1';c.fillRect(0,0,512,1024);c.fillStyle='#116965';c.fillRect(0,0,512,160)
 c.font='bold 51px Arial';c.fillStyle='white';c.fillText('Little Bro',44,108)
 for(let i=0;i<n;i++){
 const j=i===1;c.fillStyle=j?'#fdd698':'#aeebd9';c.beginPath();c.roundRect(j?24:58,189+i*119,422,111,24);c.fill()
 c.fillStyle='#0e2137';c.font='bold 51px Arial';c.fillText(messages[i],j?45:75,261+i*119,388)
 }
 map.needsUpdate=true
 }
 return {cone,bucket,boat,castle,towers,slip,phone,chat}
}
