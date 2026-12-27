import * as T from 'three';
type P=[number,number,number];
const V=(...p:P)=>new T.Vector3(...p),Y=V(0,1,0);
export function walker(){
 const root=new T.Group();root.name="Jumper";let seed=8232;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647),tau=2*Math.PI;
 const brown=0x392731,black=0x191620,gold=0x995431,pale=0xf3d8b1;
 const mats=new Map<number,T.MeshStandardMaterial>();
 const mat=(c:number)=>{
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:c===0x08101a?.115:.57,metalness:c===0x08101a?.41:.09}));
 return mats.get(c)!};
 const globe=new T.SphereGeometry(1,52,36);
 function blob(c:number,p:P,d:P){
 const a=new T.Mesh(globe,mat(c));a.position.set(...p);a.scale.set(...d);a.castShadow=a.receiveShadow=true;root.add(a);return a}
 const vertices:number[]=[],normals:number[]=[],colors:number[]=[];
 function hair(p:T.Vector3,n:T.Vector3,len:number,c:number,sweep:T.Vector3){
 const side=V(rand()-.5,rand()-.5,rand()-.5).cross(n).normalize().multiplyScalar(.002+rand()*.003);
 const tip=p.clone().addScaledVector(n,len*(.36+.63*rand())).addScaledVector(sweep,len*(.22+rand()*.65)).addScaledVector(side,rand()*2-1);
 const tone=new T.Color(c).multiplyScalar(.56+rand()*.8);
 for(const q of [p.clone().sub(side),p.clone().add(side),tip]){
 vertices.push(...q.toArray());normals.push(...n.toArray());colors.push(...tone.toArray())}
 }
 function velvet(center:P,r:P,coat:(x:number,y:number,z:number)=>number,len:number,N:number){
 for(let i=0;i<N;i++){
 const a=tau*rand(),y=2*rand()-1,b=Math.sqrt(1-y*y),x=b*Math.cos(a),z=b*Math.sin(a),n=V(x/r[0],y/r[1],z/r[2]).normalize();
 hair(V(center[0]+r[0]*x,center[1]+r[1]*y,center[2]+r[2]*z),n,len,coat(x,y,z),V(x*.32,-.15,-.99))}
 }
 const ab:P=[0,.735,-.61],ra:P=[.47,.44,.705],head:P=[0,.724,.299],rh:P=[.509,.411,.494];
 blob(black,ab,ra);blob(brown,head,rh);
 velvet(ab,ra,(x,y,z)=>y>.32&&((Math.abs(x)<.29&&Math.abs(z-.03)<.19)||((Math.abs(Math.abs(x)-.42)<.125)&&Math.abs(z+.42)<.14))?pale:Math.abs(z-.51)<.08?gold:rand()<.1?0x7c5643:black,.051,53000);
 velvet(head,rh,(x,y,z)=>z>.36&&y<-.015&&y>-.31?pale:y>.62&&z>.36?gold:rand()<.18?0x8e6041:brown,.041,42000);
 function segment(a:T.Vector3,b:T.Vector3,r:number,h:number,c:number,hairs=true){
 const v=b.clone().sub(a),q=new T.Quaternion().setFromUnitVectors(Y,v.clone().normalize());
 const m=new T.Mesh(new T.CylinderGeometry(h,r,v.length(),18),mat(c));m.position.copy(a).lerp(b,.5);m.quaternion.copy(q);m.castShadow=true;root.add(m);
 if(hairs)for(let j=0;j<1100;j++){
 const t=rand(),u=rand()*tau,n=V(Math.cos(u),0,Math.sin(u)).applyQuaternion(q);
 hair(a.clone().lerp(b,t).addScaledVector(n,r+(h-r)*t),n,rand()<.035?.081:.034,t>.83?pale:rand()<.23?gold:c,v.clone().normalize())}
 }
 for(const k of [-1,1]){
 const eye=(x:number,y:number,z:number,r:number)=>{
 const o=blob(0x08101a,[k*x,y,z],[r,r*.99,r*.93]);
 const glint=blob(0xfcfcff,[k*x-r*.26,y+r*.32,z+r*.865],[r*.142,r*.111,r*.044]);glint.material=new T.MeshBasicMaterial({color:0xf3faff});
 o.material.envMapIntensity=1.36;
 };
 eye(.168,.844,.767,.162);eye(.392,.833,.617,.089);eye(.461,.889,.388,.045);eye(.415,.92,.105,.055);
 const fang=blob(0x127c77,[k*.104,.517,.718],[.102,.169,.082]);fang.rotation.z=k*.19;fang.material.metalness=.58;fang.material.roughness=.27;
 const p:P=[k*.235,.535,.809],r:P=[.085,.116,.091];
 segment(V(k*.255,.541,.583),V(...p),.05,.065,brown);blob(pale,p,r);velvet(p,r,()=>rand()<.67?pale:0xa36439,.042,3000);
 for(let j=0;j<4;j++){
 const start=root.children.length,offset=vertices.length;
 const X=(x:number,y:number,z:number)=>V(k*x,y,z);
 const knee=[X(.98,.99,1.02),X(1.19,.938,.491),X(1.14,.953,-.27),X(1.03,1.047,-.882)][j];
 const toe=[X(1.17,.029,1.617),X(1.65,.029,.704),X(1.65,.029,-.455),X(1.29,.029,-1.327)][j];
 const ankle=toe.clone().lerp(knee,.23);ankle.x+=k*.076;
 const path=[X(.287,.6,.438-.205*j),X(.519,.565,.575-.348*j),knee.clone().lerp(ankle,.115),ankle,toe];
 const f=j===0?1.2:1,radii=[.099,.104,.077,.045,.021];
 for(let l=0;l<4;l++){
 let a=path[l],b=path[l+1],r=radii[l]*f,h=radii[l+1]*f;
 blob(l===2?gold:black,a.toArray(),[r,r,r]);
 const band=a.clone().lerp(b,.824);
 segment(a,band,r,.82*h+.18*r,l===2?brown:black);
 segment(band,b,.82*h+.18*r,h,l===1?gold:l===2?pale:black,true);
 }
 blob(black,toe.toArray(),[.038,.029,.045])
 const pivot=new T.Group();pivot.position.copy(path[0]);const limb=new T.Group();limb.position.copy(path[0]).negate();
 limb.add(...root.children.slice(start));pivot.add(limb);root.add(pivot);
 const fur=new T.BufferGeometry();
 for(const [name,arr] of Object.entries({position:vertices,normal:normals,color:colors}))fur.setAttribute(name,new T.Float32BufferAttribute(arr.splice(offset),3));
 limb.add(new T.Mesh(fur,new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide})));
 pivot.name='leg';pivot.userData={k,j}
 }
 }
 const g=new T.BufferGeometry();
 for(const [name,arr] of Object.entries({position:vertices,normal:normals,color:colors}))g.setAttribute(name,new T.Float32BufferAttribute(arr,3));
 root.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide})));
 return root;
}
