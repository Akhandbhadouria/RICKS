import * as T from 'three';
import {Builder} from '../../kit/builder';
import {pbr} from '../../kit/real/pbr';
import type {V3} from './layout';
export const metal=pbr('steel'),rubber=pbr('rubber',{color:'#181b27'}), dark=pbr('paint',{color:'#12203b',wear:.2}),gold=pbr('brass'),glass=pbr('paint',{color:'#143553',wear:0}),white=pbr('paint',{color:'#ecf4fa',wear:.12});
export function light(c:string,v=1){return new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:v})}
const pi=Math.PI,front:V3=[pi/2,0,0],side:V3=[0,0,pi/2];
export const add=<A extends T.Object3D>(g:T.Object3D,o:A,x:number,y:number,z:number)=>{g.add(o);o.position.set(x,y,z);return o};
export function line(b:Builder,a:V3,c:V3,r:number,m:T.Material){
 b.put(new T.TubeGeometry(new T.LineCurve3(new T.Vector3(...a),new T.Vector3(...c)),1,r,10,false),m)
}
// Cross sections of the fuselage and coachwork, measured from the tail.
function hull(b:Builder,m:T.Material,sections:number[][],squareness=1){
 const p:number[]=[],ix:number[]=[];const signed=(v:number)=>Math.sign(v)*Math.pow(Math.abs(v),squareness);
 sections.forEach(([z,w,h,y],i)=>{for(let j=0;j<48;j++){const t=pi*j/24;p.push(w*signed(Math.cos(t)),y+h*signed(Math.sin(t)),z);const a=i*48+j,c=i*48+(j+1)%48;if(i)ix.push(a-48,c-48,c,a-48,c,a)}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();b.put(g,m)
}
export {car} from './cars';
export function aircraft(type:'jet'|'liner'|'tanker'){
 const b=new Builder(),jet=type==='jet',tank=type==='tanker',coat=tank?pbr('paint',{color:'#8496a7'}):white,trim=pbr('paint',{color:tank?'#efad37':jet?'#ec3426':'#007db3'}),rim=light('#74eaff',1);
 hull(b,coat,jet?[[-10,.01,.01,.26],[-9,.7,.67,.15],[-5,1.13,1,0],[0,1.23,1.14,0],[4,1.06,.94,.06],[6,.88,.78,0],[9,.4,.36,-.16],[11,.015,.015,-.34]]:[[-10,.015,.015,.67],[-9,.6,.5,.46],[-6,1.25,1.22,.11],[-4,1.5,1.5,0],[5,1.5,1.5,0],[7,1.4,1.28,-.08],[8,1.08,.92,-.18],[8.73,.5,.46,-.23],[8.91,.01,.01,-.25]]);
 function foil(coords:number[][],height:number,mat:T.Material,vertical=false){
 const shape=new T.Shape(coords.map(([x,y])=>new T.Vector2(x,y)));
 const geo=new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:true,bevelThickness:.045,bevelSize:.04,bevelSegments:3});
 if(vertical)geo.rotateY(-pi/2).translate(height/2,0,0);else geo.rotateX(pi/2).translate(0,height/2-.25,0);b.put(geo,mat)
 }
 foil([[-9,.36],[-9,4.48],[-7.7,4.48],[-3,.63]],.155,trim,true);
 foil([[-9.07,3.34],[-9.07,3.82],[-6.55,3.82],[-5.94,3.34]],.17,white,true);
 const eng=jet?1.51:4.28;
 for(const s of [-1,1]){
 const w=jet?7.6:11;
 foil([[s*.72,jet?5:2.4],[s*w,-4.66],[s*w,-5.6],[s*.72,-5.4]],.18,coat);
 foil([[s*(w-.7),-4.2],[s*w,-4.67],[s*w,-5.62],[s*(w-.7),-5.59]],.19,trim);
 if(!jet)foil([[s*.22,-6.14],[s*4.3,-8.6],[s*4.4,-9.5],[s*.33,-8.7]],.13,coat);
 b.ball(.106,light(s>0?'#ff3925':'#30ff80',3),w*s,-.22,-4.9);
 const x=s*eng,y=jet?-.79:-1.64,z=jet?-4.4:-.4,r=jet?.66:.91;
 b.box(.38,1.27,1.6,metal,x,y+.6,z,.14);
 b.cyl(r,jet?6.5:3,jet?dark:trim,x,y,z,front,40,r*.97);
 const end=z+(jet?3.25:1.5);
 b.cyl(r,.2,metal,x,y,end,front,40);b.cyl(.88*r,.23,rubber,x,y,end,front,40);
 for(let j=0;j<12;j++)b.box(.038,1.62*r,.04,metal,x,y,end+.13,.012,[0,0,j*pi/12]);
 b.cyl(.23*r,.32,metal,x,y,end+.26,front,24,.04);
 b.cyl(r*.8,.4,metal,x,y,z-(jet?3.3:1.56),front,40);
 b.cyl(r*.64,.42,jet?rim:rubber,x,y,z-(jet?3.3:1.56),front,36);
 if(!jet){b.box(.058,.24,10,trim,s*1.49,-.025,0,.02);for(let j=0;j<14;j++)b.box(.09,.36,.29,glass,s*1.445,.41,-4.62+j*.72,.044);
 b.box(1.03,.53,.22,glass,.52*s,.58,7.93,.1,[-.55,s*.42,0]);}
 else{b.box(.12,.185,9,trim,1.18*s,.05,-.96,.05);for(let j=0;j<7;j++)b.box(.045,.06,.24,metal,1.23*s,.23,-2+j*.52,.014)}
 }
 if(jet){b.ball(1,glass,0,.77,4,[.86,1.02,2.2]);for(const z of [3.4,4.35])b.put(new T.TorusGeometry(.86,.045,8,36),metal,[0,.77,z],[0,0,0],[1,1.15,1]);}
 return b.done()
}
