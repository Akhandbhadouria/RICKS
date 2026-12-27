// Local costume layer. Keep the kit Lead's head, hair, bones, poses and face material.
import * as T from 'three';
import {Bean} from '../../kit/character/bean/actor';
import type {Move} from '../../kit/character/bean/moves';
import {who} from './cast';
const tau=2*Math.PI,{sin,cos}=Math;
type P=[number,number,number];
const ivory='#fff9f0',pearl='#fffdf2',gold='#d7a064',silk='#fffaff';
function bead(g:T.Group,c:string,p:P,w:number,h=w,d=w){
 const b=new T.Mesh(new T.SphereGeometry(1,14,10),new T.MeshStandardMaterial({color:c,roughness:.48}));
 b.scale.set(w,h,d);b.position.set(...p);g.add(b);return b
}
function piping(g:T.Group,points:P[],r:number,c:string){
 const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
 const m=new T.Mesh(new T.TubeGeometry(path,points.length*2,r,6,false),new T.MeshBasicMaterial({color:c}));g.add(m)
}
function panel(g:T.Group,fn:(u:number,t:number)=>P,c:string,veil=false){
 const a:number[]=[],ii:number[]=[],col:number[]=[];
 const n=128,m=36;
 for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
 const k=i*(n+1)+j,u=j/n,v=i/m;
 a.push(...fn(u,v));
 const f=veil?.91+.07*sin(41*u):.96-.13*Math.pow(.5+.5*cos(14*tau*u),4);
 col.push(f*f,f*f,f);
 if(j<n&&i<m)ii.push(k,k+1,k+n+1,k+n+1,k+1,k+n+2)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(ii);geo.computeVertexNormals();
 const obj=new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,color:c,vertexColors:true,transparent:veil,opacity:veil?.48:1,depthWrite:!veil,roughness:.88}));
 if(c===ivory){obj.material.emissive.set("#f5f3ff");obj.material.emissiveIntensity=.31;}obj.castShadow=!veil;obj.receiveShadow=true;g.add(obj);
}
function flower(g:T.Group,p:P,r:number,c:string){
 const rosette=new T.Group();rosette.position.set(...p);g.add(rosette);
 for(let i=0;i<7;i++){const t=tau*i/7;bead(rosette,c,[r*.56*cos(t),r*.56*sin(t),0],r*.51,r*.38,r*.32).rotation.z=t}
 bead(rosette,gold,[0,0,r*.26],r*.34);
}
function dress(){
 const skirt=new T.Group(),veil=new T.Group(),bodice=new T.Group();
 const skirtAt=(u:number,t:number):P=>{
 const a=tau*u,train=(1-cos(a))*.5;
 const r=.384+.492*Math.pow(t,1.22)+.027*sin(Math.PI*t)+(.009+.043*t)*cos(14*a);
 return [r*sin(a),.348-1.652*t+.021*t*t*cos(28*a),r*.885*cos(a)-.37*t*t*t*train]
 };
 panel(skirt,skirtAt,ivory);
 const seq=(n:number,fn:(u:number)=>P)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 for(const t of [1,.968,.936])piping(skirt,seq(220,u=>skirtAt(u,t)),t===1?.012:.008,t===1?'#5d4651':'#e6bd93');
 for(let i=0;i<56;i++){const u=i/56;flower(skirt,skirtAt(u,.9+.013*cos(tau*u*28)),.028,'#fffefa')}
 panel(skirt,(u,t)=>{const a=u*tau;return [.386*sin(a),.29+t*.082,.344*cos(a)]},'#e6b596');
 for(let i=0;i<46;i++){const a=i*tau/46;bead(skirt,pearl,[.389*sin(a),.333,.349*cos(a)],.018)}
 flower(skirt,[.21,.338,.306],.074,'#ffabc0');
 for(let i=0;i<15;i++){const t=(i-7)/7;bead(bodice,pearl,[.292*t,.769+.145*t*t,.319-.13*t*t],.024)}
 const lace=(u:number,t:number):P=>{
 const a=(u-.5)*2.55,span=.29+.37*Math.sin(Math.min(1,t*4)*Math.PI/2)+.18*t;
 return [span*sin(a),.471-2.61*t+.26*t*Math.pow(Math.abs(2*u-1),2)+.025*t*cos(u*tau*12),-.12-span*.81*cos(a)-.25*t*t+.037*sin(u*tau*9)]
 };
 panel(veil,lace,silk,true);
 for(const u of [0,1])piping(veil,seq(42,t=>lace(u,t)),.012,pearl);
 piping(veil,seq(130,u=>lace(u,1)),.017,pearl);
 for(let i=0;i<=24;i++)flower(veil,lace(i/24,1),.026,pearl);
 for(let i=-6;i<=6;i++){const a=i*.12;bead(veil,pearl,[.548*sin(a),.547*cos(a),.16],.032)}
 for(const i of [-1,0,1])flower(veil,[.105*i,.535+.032*(1-Math.abs(i)),.21],i?.057:.077,i?ivory:'#ffd5c7');
 return {skirt,veil,bodice}
}
function formal(){
 const b=who('hero').style.bean;
 const suit=new Bean({...b,main:undefined,headless:true,name:'Tuxedo',body:'#20212c',clothes:'#fffdf8',look:{...b.look!,top:'suit',accent:'#101018',extras:['bowtie'],bottomColor:'#181922',sleeveColor:'#20212c',shoes:'#100f16',strands:false}});
 const lapel=new T.Group();
 for(const side of [-1,1]){
 const v=bead(lapel,'#13121c',[side*.083,.887,.311],.083,.063,.034);v.rotation.z=side*.18;
 }
 bead(lapel,'#262738',[0,.887,.338],.044,.048,.026);
 for(const y of [.586,.684,.765])bead(lapel,'#1b1922',[0,y,.333],.013);
 bead(lapel,'#28543d',[.229,.675,.279],.026,.07,.016).rotation.z=-.6;
 flower(lapel,[.22,.732,.281],.063,'#cf2346');
 return {suit,lapel}
}
const suits=new WeakMap<T.Object3D,ReturnType<typeof formal>>(),dresses=new WeakMap<T.Object3D,ReturnType<typeof dress>>();
const seen=new WeakMap<T.Object3D,Move>();
export function weddingWardrobe(group:T.Object3D,gl:T.WebGLRenderer,scene:T.Scene,cam:T.Camera){
 for(const root of group.children){
 const data=root.userData,m=data.move as Move;
 if(!m||seen.get(root)===m)continue;
 seen.set(root,m);
 function pin(obj:T.Group,head=false,level=false){
 if(!obj.parent)root.add(obj);
 obj.position.fromArray(head?data.head:data.hips);
 obj.rotation.set(level?0:m.lean,m.turn,level?0:m.bank,'YZX');obj.updateMatrixWorld(true)
 }
 if(root.name==='bean_hero'){
 const base=root.children.find(c=>c.name==='bean_hero');
 if(!base)continue;
 let w=suits.get(root);if(!w){w=formal();suits.set(root,w);root.add(w.suit.root)}
 base.visible=false;
 const eye=root.worldToLocal(cam.getWorldPosition(new T.Vector3())).toArray() as P;
 const source=(base.children[0] as T.Mesh<T.BufferGeometry,T.ShaderMaterial>).material.uniforms;
 w.suit.air=[source.dawn.value,source.storm.value];
 w.suit.set(m,{mood:'neutral'},eye);w.suit.light(gl,scene,source.light.value,!!source.tone.value);w.suit.root.updateMatrixWorld(true);pin(w.lapel);
 }else if(root.name==='bean_Bride'){
 let w=dresses.get(root);if(!w){w=dress();dresses.set(root,w)}
 pin(w.skirt,false,true);pin(w.bodice);pin(w.veil,true,true);
 w.skirt.scale.y=(data.hips[1]-Math.min(...m.feet.map(f=>f.p[1]))+.062)/1.325;
 w.skirt.updateMatrixWorld(true);
 }
 }
}
// The film stage builds the actor meshes after the world update and before the scene render.
export function mountWedding(root:T.Group){
 root.addEventListener('added',()=>{
 const scene=root.parent as T.Scene;if(!scene?.isScene)return;
 const prior=scene.onBeforeRender;
 scene.onBeforeRender=function(...args){
 prior.apply(this,args);
 const cast=root.children.find(o=>o.name==='beans');if(cast)weddingWardrobe(cast,args[0],scene,args[2])
 };
 });
}
