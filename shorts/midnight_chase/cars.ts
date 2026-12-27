import * as T from 'three';
import {Builder} from '../../kit/builder';
import {pbr} from '../../kit/real/pbr';
import {realModel} from '../../kit/real/real3d';
import shell from './coach.json';
import type {V3} from './layout';
const PI=Math.PI,front:V3=[PI/2,0,0],side:V3=[0,0,PI/2];
const metal=pbr('blade',{color:'#e4e5e7',rough:.16}),tyre=pbr('rubber',{color:'#151821'}),leather=pbr('cloth',{color:'#22202a'}),black=pbr('enamel',{color:'#0c1017',wear:.05}),alloy=pbr('steel',{color:'#87899c',rough:.25});
const lit=(color:string,power:number)=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:power});
const led=lit('#e1f4ff',3.7),indicator=lit('#ff7e16',2),brake=lit('#ff1205',2.7),red=lit('#af1106',.5);
let reflections:T.DataTexture;
// Local night light probe. Bright rows of windows, street lamps and overhead festoon bulbs.
function cityProbe(){
 if(reflections)return reflections;
 const w=1024,h=512,a=new Uint16Array(w*h*4),half=T.DataUtils.toHalfFloat;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=4*(y*w+x),u=x/w,v=y/h,k=Math.floor(x/49),sky=v>.62+.11*Math.sin(41*k);
  let r=sky?.17:.018,g=sky?.25:.027,b=sky?.48:.057;
  if(v<.46){r=.032;g=.033;b=.048}
  if(!sky&&v>.5&&x%14<7&&y%12<6&&Math.cos(Math.floor(x/14)*7+Math.floor(y/12)*35)>.07){r=2.8;g=1.8;b=.78}
  for(let j=0;j<3;j++){
   const t=v-(.69+j*.067+.044*Math.cos(u*PI*10+.6*j));
   if(Math.abs(t)<.004&&x%11<5){r=8;g=4.3;b=2.3}
  }
  if(v>.52&&v<.8&&x%253<6){r=3;g=5;b=7}
  if(v>.54&&v<.59&&x%173<12){r=13;g=8;b=4}
  if(v>.46&&v<.475&&x%128<21){r=5;g=.08;b=.06}
  a[i]=half(r);a[i+1]=half(g);a[i+2]=half(b);a[i+3]=half(1)
 }
 reflections=new T.DataTexture(a,w,h,T.RGBAFormat,T.HalfFloatType);
 reflections.mapping=T.EquirectangularReflectionMapping;reflections.needsUpdate=true;return reflections
}
function tube(b:Builder,pts:V3[],r:number,m:T.Material,closed=false){
 const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),closed);
 b.put(new T.TubeGeometry(path,pts.length*3,r,6,closed),m)
}
function patch(b:Builder,point:(u:number,v:number)=>V3,m:T.Material,U=20,V=10){
 const pos:number[]=[],index:number[]=[];
 for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
  pos.push(...point(i/U,j/V));const k=j*(U+1)+i;
  if(i*j)index.push(k-U-2,k-U-1,k,k-U-2,k,k-1)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(index);geo.computeVertexNormals();b.put(geo,m)
}
function wheel(hero:boolean){
 const b=new Builder();
 b.put(new T.LatheGeometry([[.218,-.111],[.284,-.124],[.333,-.117],[.353,-.1],[.36,-.08],[.36,.08],[.353,.1],[.333,.117],[.284,.124],[.218,.111],[.218,-.111]].map(([x,y])=>new T.Vector2(x,y)),48),tyre,[0,0,0],side);
 b.cyl(.254,.223,black,0,0,0,side,48);
 b.cyl(.209,.019,alloy,.087,0,0,side,40);
 b.box(.041,.17,.066,red,.108,0,-.161,.018);
 for(const r of [.249,.238,.303,.318])b.put(new T.TorusGeometry(r,r===.249?.009:.004,6,48),r<.26?metal:tyre,[.121,0,0],[0,PI/2,0]);
 for(let j=0;j<5;j++){
  const a=j*PI*.4;
  for(const dir of [-1,1])tube(b,[[.14,.035*Math.cos(a),.035*Math.sin(a)],[.148,.12*Math.cos(a+.07*dir),.12*Math.sin(a+.07*dir)],[.124,.239*Math.cos(a+.22*dir),.239*Math.sin(a+.22*dir)]],.014,metal)
  b.cyl(.011,.012,black,.157,.043*Math.cos(a),.043*Math.sin(a),side,10)
 }
 b.cyl(.063,.04,metal,.139,0,0,side,28);b.cyl(.027,.044,black,.14,0,0,side,20);
 if(hero)for(let i=0;i<62;i++)b.box(.188,.004,.011,black,0,.359*Math.cos(i*PI/31),.359*Math.sin(i*PI/31),0,[i*PI/31,.21,0])
 return b.done()
}
const wheels=new Map<boolean,T.Group>();
export function car(color:string,hero=false,variant=0){
 const model=realModel(shell,{turn:-PI/2}),b=new Builder(),envMap=cityProbe();
 const paint=new T.MeshPhysicalMaterial({color,envMap,envMapIntensity:1.24,metalness:.46,roughness:.25,clearcoat:1,clearcoatRoughness:.078,side:T.DoubleSide});
 const glass=new T.MeshPhysicalMaterial({color:hero?'#b2d7e0':'#122033',envMap,envMapIntensity:hero?.55:.78,metalness:.24,roughness:.095,clearcoat:1,transparent:hero,opacity:hero?.09:1,depthWrite:!hero,side:T.DoubleSide});
 const body=model.children[0].children[0] as T.Mesh;body.material=paint;
 const high=variant===1,back=high?-1.79:-1.32,roof=hero?1.974:high?1.66:1.472;
 const glassPoint=(u:number,v:number):V3=>{const x=2*u-1;return [x*(.866-.103*v),.857+v*(roof-.857)+.036*(1-x*x),.91-(hero?.5:.68)*v-.133*x*x+.018*Math.sin(PI*v)]};
 patch(b,glassPoint,glass);
 const across=(v:number)=>Array.from({length:10},(_,j)=>glassPoint(j/9,v));
 for(const i of [0,1]){
  tube(b,across(i),.034,black);tube(b,across(i).map(([x,y,z])=>[x,y+.018,z+.02]),.018,paint);
  tube(b,[glassPoint(i,0),glassPoint(i,.5),glassPoint(i,1)],.047,paint);
  tube(b,[glassPoint(i,0),glassPoint(i,.5),glassPoint(i,1)].map(([x,y,z])=>[x,y,z+.036]),.013,metal)
 }
 for(const dx of [-.41,.32])tube(b,[[dx+.24,.914,.925],[dx,.92,.936],[dx-.28,.93,.915-.13*dx*dx]],.009,black);
 b.box(1.62,.15,.38,leather,0,.849,.55,.07);b.box(.45,.09,.29,black,-.402,.935,.49,.044);
 b.box(.21,.21,.98,black,0,.66,.04,.061);
 b.box(1.62,.12,2.05,black,0,.328,-.115,.04);
 if(!hero){
  const top=(u:number,v:number):V3=>{const x=2*u-1;return [x*.767,roof+.042*(1-x*x)+.068*Math.sin(v*PI),.23-.133*x*x+v*(back+.51)]};
  patch(b,top,paint);
  patch(b,(u,v)=>{const [x,y,z]=top(u,1);return [x*(1+.09*v),y*(1-v)+v*.962,z-v*(high?.41:.85)]},glass);
  for(const i of [0,1]){
   tube(b,Array.from({length:8},(_,j)=>top(i,j/7)),.033,paint)
   patch(b,(u,v)=>{const [x,y,z]=top(i,u);return [x*(1+.13*v),y*(1-v)+v*.87,z+(1-u)*.68*v-u*v*(high?.41:.85)]},glass);
   const s=i?1:-1;
   tube(b,[[s*.866,.89,.767],[s*.89,.88,-.45],[s*.86,.941,back-.24]],.017,metal);
   tube(b,[[s*.88,.88,-.19],[s*.763,roof+.036,-.24]],.043,black);
   tube(b,[[s*.762,roof,back+.61],[s*.805,(roof+.94)*.5,back+.2],[s*.84,.933,back-.19]],.09,paint);
  }
  tube(b,Array.from({length:8},(_,j)=>top(j/7,1)),.029,paint)
 }else{
  b.box(1.58,.145,.33,black,0,.876,-.929,.07);
  b.box(.265,.087,.05,black,0,1.881,.443,.028);b.cyl(.014,.13,black,0,1.937,.443);
  b.put(new T.TorusGeometry(.218,.026,12,48),leather,[-.4,1.021,.282],[-.46,0,0]);
  for(const a of [0,PI,PI*1.5])tube(b,[[-.4,1.021,.282],[-.4+.193*Math.cos(a),1.021+.179*Math.sin(a),.282-.092*Math.sin(a)]],.027,alloy);
  b.cyl(.077,.055,black,-.4,1.021,.29,[1.1,0,0],32);
 }
 for(const s of [-1,1]){
  // Seats with bolsters and stitched inserts
  b.box(.64,.79,.147,leather,s*.41,.944,-.428,.068,[-.16,0,0]);b.box(.377,.241,.18,leather,s*.41,1.456,-.525,.085);
  for(const d of [-1,1]){
   b.cyl(.014,.165,alloy,s*.41+.112*d,1.337,-.51);
   b.box(.11,.7,.17,leather,s*.41+.268*d,.97,-.344,.05,[-.17,0,0]);
   if(hero)tube(b,[[s*.41+.19*d,.67,-.26],[s*.41+.19*d,1,-.33],[s*.41+.18*d,1.29,-.386]],.006,paint)
  }
  for(const z of [-1.39,1.37]){
   if(!wheels.has(hero))wheels.set(hero,wheel(hero));
   const obj=wheels.get(hero)!.clone();obj.position.set(.842*s,.362,z);obj.rotation.y=s<0?PI:0;model.add(obj);
   b.cyl(.397,1.51,tyre,0,.36,z,side,36);
   const lip:V3[]=[];for(let j=0;j<=24;j++){const a=PI*j/24;lip.push([s*(.973+.016*Math.sin(a)),.36+.405*Math.sin(a),z+.405*Math.cos(a)])}
   tube(b,lip,high?.025:.011,high?tyre:paint)
  }
  tube(b,[[s*.9,.192,-1.04],[s*.96,.19,0],[s*.9,.192,.99]],.049,black);
  tube(b,[[s*.935,.199,-1],[s*.981,.209,0],[s*.935,.199,.98]],.01,alloy);
  tube(b,[[s*.905,.856,.746],[s*.968,.701,.78],[s*.941,.324,.733],[s*.927,.272,.36],[s*.928,.263,-.71],[s*.938,.385,-.811],[s*.977,.716,-.796],[s*.909,.89,-.844]],.007,black);
  b.box(.054,.035,.194,metal,s*.966,.778,-.616,.016);
  tube(b,[[s*.84,.88,.7],[s*.967,.982,.641],[s*1.053,1.019,.623]],.033,black);
  b.ball(.121,paint,s*1.083,1.041,.636,[1.11,.6,.75]);b.ball(.113,black,s*1.083,1.03,.601,[1.11,.63,.605]);
  b.box(.139,.012,.02,led,s*1.109,1.036,.711,.006);
  // Shadow gap around bonnet and a pressed rib leading to the projectors
  tube(b,[[s*.675,.841,.923],[s*.637,.828,1.1],[s*.588,.802,1.35],[s*.54,.778,1.58],[s*.446,.71,1.86],[s*.398,.663,1.977]],.006,black)
  tube(b,[[s*.702,.857,.897],[s*.672,.853,1.13],[s*.622,.83,1.4],[s*.557,.783,1.637],[s*.491,.725,1.834]],.012,paint);
  const lamp=(u:number,v:number):V3=>[s*(.396+.485*u+.018*v),.509+.112*u+.18*v-.042*u*v,2.214-.036*u-.182*u*u-.064*v-.08*u*u*v];
  const smoked=new T.MeshPhysicalMaterial({color:'#0b1928',roughness:.22,envMap,metalness:.42,side:T.DoubleSide});
  patch(b,lamp,smoked,14,4);
  const strip=(v:number,dz:number)=>Array.from({length:11},(_,i):V3=>{const [x,y,z]=lamp(i/10,v);return [x,y,z+dz]});
  tube(b,strip(0,.009),.017,black);tube(b,strip(.96,.009),.014,metal);
  const running=strip(.15,.023);running.unshift([s*.399,.61,2.203]);tube(b,running,.014,led);
  tube(b,strip(.8,.02).slice(7),.012,indicator);
  for(const u of [.255,.545]){const [x,y,z]=lamp(u,.58);b.cyl(.066,.04,metal,x,y,z+.014,front,28);b.cyl(.054,.052,black,x,y,z+.016,front,28);b.ball(.037,led,x,y,z+.047,[1,.94,.65]);b.put(new T.TorusGeometry(.046,.004,6,24),led,[x,y,z+.048])}
  b.box(.31,.159,.087,black,s*.705,.347,2.125,.043,[0,s*.38,0]);
  for(let j=0;j<3;j++)b.box(.232,.013,.024,alloy,s*.705,.303+.043*j,2.175,.006,[0,s*.38,0]);
  b.box(.624,.143,.095,black,s*.531,.687,-2.205,.045,[0,-s*.13,0]);
  for(let j=0;j<2;j++)b.box(.552,.025,.05,brake,s*.547,.66+.059*j,-2.249,.012,[0,-s*.13,0]);
  b.cyl(.079,.176,metal,s*.664,.25,-2.186,front,28);b.cyl(.059,.18,black,s*.664,.25,-2.199,front,28)
 }
 // Recessed intake and bright lip
 const grille=(u:number,v:number):V3=>[(2*u-1)*(.5-.131*v),.217+.31*v,2.225-.035*(2*u-1)**2];
 black.side=T.DoubleSide;patch(b,grille,black);
 for(let j=0;j<7;j++){const v=.08+.132*j;tube(b,[grille(.035,v),grille(.5,v),grille(.965,v)].map(([x,y,z])=>[x,y,z+.008]),.006,alloy)}
 for(const i of [0,1])tube(b,[grille(i,.02),grille(i,.43),grille(i,1)],.012,metal);
 tube(b,[[-.91,.154,1.923],[-.745,.147,2.142],[0,.145,2.256],[.745,.147,2.142],[.91,.154,1.923]],.044,black);
 b.box(.405,.094,.027,metal,0,.326,2.246,.009);b.box(.375,.076,.032,black,0,.326,2.247,.005);
 b.cyl(.049,.024,metal,0,.57,2.188,front,24);b.cyl(.036,.03,black,0,.57,2.191,front,24);
 b.box(1.57,.089,.1,black,0,.279,-2.166,.039);b.box(.37,.12,.036,metal,0,.51,-2.245,.014);
 model.add(b.done());
 // Local ambient occlusion beneath chassis, strongest below wheel contact patches.
 const pad=new T.PlaneGeometry(2.83,5.23,30,46),pos=pad.getAttribute('position'),rgba=[];
 for(let i=0;i<pos.count;i++){
  const x=Math.abs(pos.getX(i)),z=Math.abs(pos.getY(i));
  const d=Math.hypot(Math.max(x-.74,0),Math.max(z-1.78,0));
  const contact=Math.exp(-((x-.84)**2+(z-1.38)**2)*27);
  rgba.push(.006,.007,.012,Math.min(.94,.79*Math.exp(-9*d*d)+.43*contact))
 }
 pad.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
 const occlusion=new T.Mesh(pad,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}));
 occlusion.rotation.x=-PI/2;occlusion.position.y=.031;occlusion.userData.noInk=true;model.add(occlusion);
 if(!hero)model.scale.set(high?1.018:.956,high?1.058:.985,high?1.063:.968);
 return model
}
