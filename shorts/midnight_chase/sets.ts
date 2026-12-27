import * as T from 'three';
import {Builder} from '../../kit/builder';
import {keepClear,surface} from '../../kit/env';
import {pbr} from '../../kit/real/pbr';
import {RealWorld,real,planOf} from '../../kit/real/world';
import {track,sm} from '../../kit/film/acts';
import ENV from './env.json';
import {Z,orbit,cab,PARTY,drop,bill,reveal,type V3} from './layout';
import {light,add,metal,rubber,gold,dark,white,car,aircraft,line} from './vehicles';
const plan=planOf(ENV),pi=Math.PI,cos=Math.cos,sin=Math.sin;
const glow=light('#ffbf52',1.35),cyan=light('#21d6ff',1.2),pink=light('#fa3069',1.25);
const at=(g:T.Object3D,p:V3)=>add(g,new T.Group(),...p);
function panel(g:T.Object3D,p:V3,w:number,h:number,txt:string,fg='#ffc264',bg='#09152b'){
 const c=document.createElement('canvas');c.width=768;c.height=Math.round(768*h/w);
 const context=c.getContext('2d')!,map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 const screen=add(g,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,emissiveMap:map,emissive:'#ffffff',emissiveIntensity:.85,roughness:.55})),...p);
 const update=(t:string)=>{
 if(screen.name===t)return;screen.name=t;
 const ctx=context;ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle=ctx.strokeStyle=fg;ctx.lineWidth=4;ctx.strokeRect(7,7,c.width-14,c.height-14);
 const lines=t.split('|'),dy=c.height/lines.length;
 ctx.textAlign='center';ctx.textBaseline='middle';lines.forEach((s,i)=>{ctx.font='900 '+Math.min(160,dy*.72)+'px Arial';ctx.fillText(s,384,dy*(.53+i),714)});map.needsUpdate=true
 };update(txt);return {screen,update}
}
function burst(g:T.Group,x:number,y:number,z:number,color:string,delay:number){
 const geo=new T.BufferGeometry(),n=100,arr=new Float32Array(n*6);geo.setAttribute('position',new T.BufferAttribute(arr,3));
 const mesh=add(g,new T.LineSegments(geo,new T.LineBasicMaterial({color,transparent:true,depthWrite:false,toneMapped:false})),x,y,z);mesh.frustumCulled=false;
 return (f:number)=>{const u=((f+delay)%62)/62;mesh.material.opacity=1-u*u;
 for(let i=0;i<n;i++){const a=i*2.4,r=(.65+.35*sin(i*19.3))*5*(1-(1-u)**3);for(let j=0;j<2;j++){const l=r*(j?1:.83);arr.set([cos(a)*l,sin(a)*l-1.9*u*u,l*sin(i)],6*i+3*j)}}geo.attributes.position.needsUpdate=true}
}
function street(g:T.Group,env:RealWorld){
 const b=new Builder(),brick=surface('brick',{grime:.22}),stone=pbr('stone'),red=light('#ff2813',2);
 // Raised, individually worn stone kerbs and the painted lanes.
 for(let j=-11;j<10;j++){
 b.box(.52,.155,1.97,stone,-6.6,.07,j*2,.023);
 for(const x of [1.61,4.55,7.32])b.box(.11,.014,1.15,white,x,.017,j*2,.004)
 }
 for(let i=0;i<22;i++){
 const x=i*3.9-42,h=8+Math.abs(sin(i*37))*15,z=-29-6*cos(i*4);
 b.box(3.78,h,5,i%2?brick:stone,x,h/2,z,.06);b.box(3.9,.28,5.2,metal,x,h,z,.04);
 for(let a=-1;a<=1;a++)for(let j=1;j<h/1.65;j++)b.box(.73,.92,.13,(j*3+a+i)%5<2?glow:dark,x+a*1.05,j*1.6,z+2.55,.045)
 }
 for(const x of [0,-4]){
 b.box(.24,3.6,.26,metal,x,1.8,-2.8,.06);b.box(2.86,1.53,.3,dark,x,3.44,-2.63,.12);b.box(2.72,1.42,.1,gold,x,3.44,-2.46,.04);
 for(const s of [-1,1])b.box(.075,1.19,.08,x?cyan:glow,x+s*1.31,3.44,-2.39);
 }
 const clock=panel(g,[0,3.44,-2.385],2.5,1.28,'JAN 01|12:00 AM');
 const west=panel(g,[-4,3.44,-2.385],2.5,1.28,'DEC 31|11:00 PM','#6cefff');
 panel(g,[-2,4.64,-2.57],2.25,.6,'← WEST','#ffffff','#12694f');
 b.box(6.34,.09,.14,metal,-2,4.28,-2.75);
 for(const x of [-6.1,1.42,7.45]){
 b.cyl(.069,6,metal,x,3,-3.5);b.cyl(.16,.64,dark,x,.32,-3.5);b.cyl(.29,.55,glow,x,5.69,-3.5);b.cyl(.43,.25,dark,x,6.09,-3.5,[0,0,0],16,.06)
 }
 for(let j=0;j<3;j++)for(let i=0;i<42;i++){
 const x=-9+i*.47,y=6.2+j*.8+.013*x*x,z=-4-j*3;
 line(b,[x,y,z],[x+.47,6.2+j*.8+.013*(x+.47)**2,z],.015,rubber);b.ball(.086,[glow,cyan,pink,glow][(i+j)%4],x,y-.08,z)
 }
 const styles = ['#a32e27','#12607b','#bac3cd','#263555','#655762','#eeece1','#25483f'];
 const fleet = styles.map((color,index)=>car(color,false,index%3===0?1:0));
 for(let j=0;j<3;j++)for(let i=-3;i<=2;i++){
 const x=3.1+j*2.82,z=i*5.35+j*.63;
 if(!i&&!j)continue;
 add(g,fleet[(i+7+3*j)%7].clone(),x+.1*sin(i*31+j),0,z+.13*cos(17*i)).rotation.y=.019*sin(7*i+j)
 }
 add(g,car('#f2a029',true),3.1,0,0);
 panel(g,[3.1,.326,2.268],.38,.086,'PT   2407','#eff4fa','#0f1722');
 for(const x of [2.51,3.69]){const lamp=add(g,new T.SpotLight('#f4f4ff',14,4.7,.57,.68,1.5),x,.56,2.206);lamp.target=at(g,[x,.005,3.84])}
 b.box(.55,1.42,.32,dark,1.48,3.1,-3.22,.12);for(let i=0;i<3;i++)b.cyl(.162,.08,i===0?red:rubber,1.48,3.55-i*.44,-3,[pi/2,0,0],32);
 g.add(b.done());env.decal('tyres',{at:[3.1,.026,-2.4],size:2.4,alpha:.5});
 env.lamp([-1.7,3.4,1.55],'#ffd493',{power:1.6,reach:7,size:.16});env.lamp([4,3.5,1.65],'#ffce9a',{power:1.65,size:.03});
 const fires=Array.from({length:9},(_,i)=>burst(g,(i-4)*3.4,6.8+1.5*cos(i*5)+i%3*.82,-6.8-i%3*.7,['#ffb534','#77efff','#ff6596'][i%3],i*23));
 return(f:number)=>{west.update(f<151?'DEC 31|10:59 PM':'DEC 31|11:00 PM');clock.update(f<115?'NEW YEAR|× 24':f<151?'DEC 31|11:59 PM':'JAN 01|12:00 AM');fires.forEach(a=>a(f))}
}
function flight(g:T.Group){
 const liner=add(g,aircraft('liner'),0,100,0),jet=add(g,aircraft('jet'),38,100,0),tanker=add(g,aircraft('tanker'),38,108,0);
 const b=new Builder();
 b.box(1.55,.7,.16,dark,0,1.45,5.71,.08);b.box(1.49,.64,.05,metal,0,1.45,5.82,.025);
 const port=new Builder();port.cyl(.44,.15,dark,0,1.12,-.94,[0,0,0],32);port.cyl(.34,.09,metal,0,1.23,-.94,[0,0,0],32);port.cyl(.23,.08,rubber,0,1.31,-.94,[0,0,0],32);port.put(new T.TorusGeometry(.293,.032,8,32),glow,[0,1.286,-.94],[pi/2,0,0]);jet.add(port.done());const gauge=panel(jet,[0,1.45,5.86],1.41,.57,'FUEL   31%','#ffb233');const housing=add(jet,b.done(),0,0,0);
 const time=panel(liner,[0,.09,8.96],1.69,.61,'11:59 PM','#7eeeff');
 const boom=new Builder();boom.cyl(.11,1,metal,0,0,0);for(let j=-4;j<=4;j++)boom.cyl(.118,.043,j%2?dark:glow,0,j*.09,0);
 const arm=add(g,boom.done(),0,0,0);
 const dock=track([[0,56],[960,39,66],[1019,22,59],[1067,22],[1142,70,75]]);
 const up=new T.Vector3(0,1,0);
 return(f:number)=>{
 const z=Z(f);liner.position.z=z;liner.rotation.z=.15*sin((f-534)/39);liner.position.x=-sm((f-690)/80)*64;
 time.update(f<656?'11:59 PM':'12:01 AM');
 jet.position.z=z;jet.rotation.z=f<864?.23*sin((f-720)/23):0;
 tanker.position.set(38,108,z+dock(f));tanker.visible=arm.visible=f>920&&f<1154;
 const a=new T.Vector3(38,107.5,z+dock(f)-8),end=new T.Vector3(38,101.335,z-.94);
 const d=end.sub(a),len=Math.min(d.length(),4+sm((f-990)/47)*13);
 arm.scale.y=len;arm.position.copy(a).addScaledVector(d.normalize(),len/2);arm.quaternion.setFromUnitVectors(up,d);
 housing.visible=gauge.screen.visible=f>=847&&f<=963;
 
 const raise=sm((f-847)/12)*(1-sm((f-926)/37));housing.position.y=-1.42*(1-raise);gauge.screen.position.y=1.45+housing.position.y;
 gauge.update(f<859?'FUEL   31%':f<1030?'LOW FUEL':'FUEL   98%');
 }
}
function club(g:T.Group,env:RealWorld){
 const b=new Builder(),show=at(g,[0,0,0]),trim=pbr('paint',{color:'#283755'}),floor=surface('marble',{outdoors:false});
 for(let i=-5;i<=5;i++)for(let j=-9;j<10;j++){
 b.box(.535,.055,.534,(i+j)%2?trim:floor,i*.545,.031,j*.545,.009);
 }
 // Cutaway fuselage lip with stringers and paired turbine nacelles
 const shell=new Builder(),front:V3=[pi/2,0,0];
 shell.put(new T.CylinderGeometry(4.94,4.94,13,72,1,true),white,[0,2.26,-.55],front);
 shell.put(new T.RingGeometry(2.88,4.95,96),trim,[0,2.26,5.96]);
 for(const r of [2.9,3.12,4.5,4.89])shell.put(new T.TorusGeometry(r,.083,8,96),r===3.12?cyan:metal,[0,2.26,6.01]);
 for(let i=0;i<64;i++){const a=i*pi/32;
 shell.cyl(.049,.08,white,4.67*cos(a),2.26+4.67*sin(a),6.04,front);
 if(i%2===0)line(shell,[3.3*cos(a),2.26+3.3*sin(a),6.016],[4.4*cos(a),2.26+4.4*sin(a),6.016],.035,metal);
 }
 for(const s of [-1,1]){
 shell.box(12,.38,3.3,white,9.6*s,1.04,-1,.16,[0,s*.31,s*.062]);
 shell.box(.5,2,1.48,metal,6.3*s,.57,1,.13);
 shell.cyl(1.28,4,trim,s*6.3,-.54,1,front,48);
 shell.put(new T.TorusGeometry(1.19,.13,10,48),metal,[6.3*s,-.54,3.05]);shell.cyl(1.1,.13,rubber,6.3*s,-.54,3,front,40);
 for(let i=0;i<13;i++)shell.box(.076,2.05,.04,metal,6.3*s,-.54,3.09,.01,[0,0,i*pi/13]);
 shell.cyl(.32,.42,metal,6.3*s,-.54,3.26,front,32,.12)
 }
 shell.box(.23,4.4,3.52,pbr('paint',{color:'#be2d28'}),0,8.24,-5,.1,[-.35,0,0]);g.add(shell.done());
 // Fuselage ribs, inset oval windows, luggage lockers and two rows of edge lighting.
 for(let j=-4;j<=4;j++){
 const z=j*1.14;
 b.put(new T.TorusGeometry(2.73,.095,8,54,pi),metal,[0,1.28,z]);
 for(const s of [-1,1]){
 b.box(.25,2.15,1.13,trim,s*2.71,1.1,z,.058);
 b.box(.21,1.93,1.13,white,s*2.35,2.9,z,.084,[0,0,s*.4]);
 b.box(.49,.49,1.11,dark,s*2.23,2.66,z,.17);
 b.box(.1,.055,1.06,cyan,s*1.96,2.48,z);
 b.cyl(.37,.09,metal,s*2.56,1.48,z,[0,0,pi/2],36);b.cyl(.323,.115,light('#468cc4',.62),s*2.54,1.48,z,[0,0,pi/2],36);
 b.box(.09,.09,1.12,pink,s*2.52,.26,z);
 }}
 b.box(4.2,.13,10.36,trim,0,3.65,0,.05);
 for(let i=-2;i<=2;i++)b.box(.055,.05,10,i%2?cyan:glow,i*.7,3.56,0);
 b.box(5.3,3.7,.18,dark,0,1.88,-4.21,.065);
 g.add(b.done());
 const clubB=new Builder();
 clubB.box(2.36,1.04,.59,trim,-.66,.58,-1.83,.06);
 for(let i=0;i<12;i++)clubB.box(.139,.06+i%5*.105,.06,[cyan,pink,glow][i%3],-1.69+i*.186,.59,-1.51,.025);
 for(const x of [-1.32,.03]){clubB.cyl(.265,.055,rubber,x,1.12,-1.85,[0,0,0],40);clubB.cyl(.091,.068,pink,x,1.12,-1.85)}
 for(let i=0;i<5;i++)clubB.box(.053,.094,.09,i%2?cyan:glow,-.88+i*.11,1.14,-1.88);
 for(const s of [-1,1]){
 clubB.box(.84,2.34,.6,rubber,1.9*s,1.26,-3.37,.08);
 for(let i=0;i<3;i++){clubB.cyl(.37,.09,metal,1.9*s,.55+.71*i,-3.05,[pi/2,0,0],36);clubB.cyl(.31,.12,dark,1.9*s,.55+.71*i,-3.03,[pi/2,0,0],36);clubB.put(new T.TorusGeometry(.236,.022,8,32),i%2?pink:cyan,[1.9*s,.55+.71*i,-2.95])}
 }
 show.add(clubB.done());const clock=panel(show,[0,2.83,-3.87],2.8,.98,'12:00 AM','#68fff0');
 b.box(5.77,.8,.45,trim,0,-.4,5.53,.04); b.box(6.18,1.53,.4,dark,0,4.41,5.45,.09);g.add(b.done());
 const cover=at(g,[0,0,-1.04]);const shutter=new Builder();for(let i=-10;i<=10;i++)shutter.box(.26,3.58,.15,trim,i*.252,1.82,0,.047);cover.add(shutter.done());panel(cover,[0,2.58,.11],1.88,.49,'FIRST CLASS');
 const lamps=[add(g,new T.PointLight('#18bdfd',8,6),-1.86,2.62,.61),add(g,new T.PointLight('#ff296c',8,6),1.86,2.62,.51)];
 add(g,new T.PointLight('#ffe1b6',6,6),0,2.8,2.04);
 const conf=at(show,[0,0,0]),papers=Array.from({length:175},(_,i)=>add(conf,new T.Mesh(new T.PlaneGeometry(.061,.126),[glow,pink,cyan,white][i%4]),0,0,0));
 const receipt=panel(g,[0,1.02,.47],.75,1.48,'FUEL BILL|––––––––––|JET FUEL|× 24|––––––––––|TOTAL|$$$$$$$$|––––––––––','#1e2731','#ffecc2');
 return (f:number)=>{
 show.visible=PARTY(f);cover.position.y=3.78*sm((f-reveal+9)/13);
 clock.update(f>=1503?'24 / 24':f<1322||f>=drop?'12:00 AM':'00:00:0'+Math.max(1,Math.ceil((drop-f)/18)));
 lamps.forEach((l,i)=>l.intensity=PARTY(f)?7+3*sin(f*.24+i*pi):.6);
 conf.visible=f>=drop;papers.forEach((p,i)=>{const t=((f-drop+i*.47)%79)/79;p.position.set(2.16*sin(i*53)+.18*cos(t*7+i),3.58-3.46*t,-1.25+1.73*sin(i*3.98));p.rotation.set(t*5,i+t*6,t*6+i)});
 const q=sm((f-bill+8)/19);receipt.screen.visible=q>0;receipt.screen.scale.y=q;receipt.screen.position.y=1.17-.74*q-.13*sm((f-1775)/26);receipt.screen.rotation.z=.06*sin(f*.37)
 }
}
export const mountSets=(root:T.Group)=>{
 const env=new RealWorld(root,{weather:'clear',haze:.12,seed:42});
 const clear=keepClear([{path:[[2,-27],[2,23]],r:9.3}]);
 env.place(plan("street"),{at:[0,0,0],x:[-30,32],z:[-39,22],clear});
 env.place(plan("sky"),{at:[25,100,72],x:[-180,180],z:[-200,165],y:[-21,16],size:24,density:.85,clear:keepClear([{path:[[-25,-100],[-25,15]],r:17},{path:[[13,-60],[13,143]],r:18},{at:[85,103],r:22}])});
 env.clouds({at:[28,53,68],x:[-75,86],y:[0,4],z:[-71,116],size:39,density:1.35,deck:true,seed:226,when:f=>sm((f-530)/30)});
 env.place(plan("space"),{at:[0,300,0],planet:{dir:[0,.21,-1],size:15.2},when:orbit});
 const interior=env.place(plan("cabin"),{at:cab,w:6.5,d:10.5,stage:3});
 const main=at(env.g,[0,0,0]),town=at(main,[0,0,0]),fleet=at(main,[0,0,0]),party=at(main,cab);
 const a=street(town,env),b=flight(fleet),c=club(party,env);real(main);town.traverse(o=>{if((o as T.Mesh).geometry?.getAttribute('color')?.itemSize===4 || (o as T.Mesh).material instanceof T.MeshPhysicalMaterial && ((o as T.Mesh).material as T.Material).transparent)o.castShadow=false});
 return {update:(f:number,n:number,cam:T.Camera)=>{env.update(f,n,cam);town.visible=f<550;fleet.visible=f>490&&f<1216;interior.visible=party.visible=f>1130;a(f);b(f);c(f)}}
};
