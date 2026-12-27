import * as T from 'three';
type V=[number,number,number];
type Row=[number,number,number,number,number?];
type Coat=(x:number,y:number,z:number,u:number,v:number)=>T.Color;
const {sin,cos,PI,abs,pow,exp,max,min}=Math,tau=2*PI,cl=(a:number)=>min(1,max(0,a)),sq=(a:number)=>a*a;
const color=(h:string)=>new T.Color(h);
const noise=(x:number,y:number,z:number)=>.5*sin(7*x+3*cos(7*y)+z)+.26*cos(13*y+sin(15*z)+x)+.15*sin(33*x+19*y+2*sin(27*z))+.07*cos(53*x+45*z+sin(y*65));
function rng(seed:number){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function mesh(g:T.Group,geo:T.BufferGeometry,c:string,r=.77){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:r}));m.castShadow=m.receiveShadow=true;g.add(m);return m;
}
function oval(g:T.Group,c:string,x:number,y:number,z:number,a:number,b:number,d:number,r=.7){
 const m=mesh(g,new T.SphereGeometry(1,32,22),c,r);m.position.set(x,y,z);m.scale.set(a,b,d);return m
}
function line(g:T.Group,c:string,r:number,...p:V[]){
 return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v))),24,r,8,false),c)
}
// Profiles and helices share a periodic cross section. All detail is seeded.
function skin(g:T.Group,N:number,M:number,point:(u:number,v:number)=>V,coatAt:Coat,r=.82,fur=0){
 const pos:number[]=[],idx:number[]=[],col:number[]=[],random=rng(761);
 for(let i=0;i<=N;i++)for(let j=0;j<M;j++){
  const u=i/N,v=j/M,p=point(u,v),k=i*M+j,l=i*M+(j+1)%M;
  pos.push(...p);col.push(...coatAt(...p,u,v).multiplyScalar(.87+.25*random()).toArray());
  if(i<N)idx.push(k,l,k+M,l,l+M,k+M);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();
 const m=mesh(g,geo,'white',r);m.material.side=T.DoubleSide;m.material.vertexColors=true;
 if(fur){
 const ends:number[]=[],tints:number[]=[];
 for(let i=0;i<fur;i++){
 const u=random(),v=random(),p=point(u,v),t=coatAt(...p,u,v).multiplyScalar(.6+random()*.78).toArray();
 const length=.006+random()*.014;ends.push(...p,p[0]-length*.45,p[1]-length,p[2]+Math.sign(p[2])*length*.29);tints.push(...t,...t)
 }
 const hair=new T.BufferGeometry();hair.setAttribute('position',new T.Float32BufferAttribute(ends,3));hair.setAttribute('color',new T.Float32BufferAttribute(tints,3));g.add(new T.LineSegments(hair,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.23,depthWrite:false})));
 }
 return m
}
const flat=(h:string):Coat=>()=>color(h);
function profile(g:T.Group,axis:'x'|'y'|'z',rows:Row[],c:Coat,n=80,m=56,r=.8,fur=0){
 const a=new T.CatmullRomCurve3(rows.map(([x,y,,,z])=>new T.Vector3(x,y,z||0)),false,'catmullrom',.43);
 const b=new T.CatmullRomCurve3(rows.map(([,,x,y])=>new T.Vector3(x,y,0)),false,'catmullrom',.36);
 let last=-1,p=new T.Vector3(),s=p;
 return skin(g,n,m,(u,v)=>{
 if(last!==u){p=a.getPoint(u);s=b.getPoint(u);last=u}
 const A=max(.0001,s.x)*cos(tau*v),B=max(.0001,s.y)*sin(tau*v);
 return axis==='x'?[p.x,p.y+A,p.z+B]:axis==='y'?[p.x+A,p.y,p.z-B]:[p.x+A,p.y+B,p.z];
 },c,r,fur)
}
const white='#fff6e4',black='#241e1c';
export function cow(){
 const g=new T.Group(),head=new T.Group();head.name='head';head.position.set(1.01,1.46,.035);g.add(head);
 const coat:Coat=(x,y,z)=>{
 const d=noise(x*1.42,y*1.56,z)*.12+.018*noise(x*6,y*7,z*4);
 const k=Math.min(Math.hypot((x+.78)*.84,y-1.35)-.42,Math.hypot(x-.14,(y-1.42)*1.05)-.34,Math.hypot(x-.49,y-.99)-.2,Math.hypot(x+.29,y-.76)-.125);
 return color(white).lerp(color(black),cl(.5-(k+d)*105)).multiplyScalar(.71+.32*cl((y-.54)*1.4)+.06*noise(y*4,x*6,z))
 };
 profile(g,'x',[[-1.17,1.19,.012,.02],[-1.11,1.12,.245,.205],[-.97,1.08,.389,.31],[-.78,1.061,.442,.34],[-.49,1.01,.45,.368],[-.16,.984,.46,.392],[.19,1.01,.451,.354],[.46,1.054,.443,.309],[.63,1.093,.404,.286],[.76,1.18,.3,.236],[.83,1.24,.08,.071]],coat,245,144,.94,38000);
 profile(g,'x',[[.42,1.19,.255,.206],[.59,1.169,.365,.263],[.76,1.226,.298,.212],[.95,1.339,.228,.181],[1.08,1.406,.156,.136]],(x,y,z)=>color(y<1.1+noise(x,y,z)*.1?white:black),90,76,.93,9000);
 for(const side of [-1,1]){
 for(const back of [true,false]){
 const x=(back?-.866:.545)+side*(back?.089:-.078),z=side*.214;
 const leg:Row[]=back?[[0,1.35,.11,.07],[.007,1.09,.208,.116],[.01,.905,.191,.124],[.058,.759,.155,.12],[.026,.656,.117,.089],[-.077,.481,.067,.061],[-.09,.42,.055,.049],[-.066,.213,.039,.038],[-.059,.154,.049,.043],[-.04,.077,.037,.043]]:[[0,1.32,.10,.07],[-.03,1.08,.16,.104],[-.01,.84,.146,.101],[-.069,.73,.106,.086],[-.007,.531,.063,.055],[.007,.45,.058,.053],[.003,.25,.039,.039],[.002,.158,.046,.042],[.024,.079,.04,.041]];
 profile(g,'y',leg.map(([u,y,a,b])=>[u+x,y,a,b,z] as Row),(u,y,w)=>color(y<.61+.118*noise(u*2,y,w*2)?'#e2d4bd':back?black:'#302824'),90,52,.9);
 const h=x+(back?-.04:.024);
 for(const toe of [-1,1])profile(g,'y',[[h,.11,.042,.033,z+toe*.019],[h+.01,.076,.061,.034,z+toe*.026],[h+.024,.016,.084,.035,z+toe*.034],[h+.02,.004,.08,.033,z+toe*.034]],flat('#43362f'),20,22);
 }
 oval(g,'#c98f79',-.688,.499,.094*side,.022,.07,.02);
 oval(g,'#c98f79',-.54,.507,.095*side,.021,.06,.021)
 }
 oval(g,'#e9bba7',-.649,.612,0,.265,.146,.2);
 line(g,'#3d322c',.022,[-1,1.43,0],[-1.182,1.328,0],[-1.195,.88,.04],[-1.261,.484,.115]);
 profile(g,'y',[[-1.26,.543,.018,.017,.11],[-1.29,.39,.055,.045,.14],[-1.344,.22,.004,.006,.17]],flat(black),32,22,.96,1200);
 const blaze:Coat=(x,y,z)=>color(abs(x)+.016*noise(x*3,y*4,z*3)<.044+.039*cos(11*y)+.055*cl(y*4)?white:black);
 profile(head,'y',[[0,.244,.01,.01,0],[0,.212,.132,.107,.004],[0,.129,.193,.158,.001],[0,.018,.205,.17,.026],[0,-.117,.191,.155,.061],[0,-.225,.151,.135,.149],[0,-.324,.131,.138,.213],[0,-.399,.117,.097,.241],[0,-.42,.025,.04,.24]],blaze,137,118,.91,12500);
 for(const s of [-1,1]){
 const ear=new T.Group();head.add(ear);ear.position.set(.145*s,.091,0);ear.rotation.z=s*.2;
 profile(ear,'x',[[0,0,.024,.023],[s*.099,.011,.054,.037],[s*.187,.029,.077,.035],[s*.261,.047,.061,.025],[s*.327,.086,.001,.002]],(x,y,z,u,v)=>color(z>.015&&u>.3&&u<.85?'#945952':black),49,30,.94);
 profile(head,'y',[[.096*s,.149,.055,.051,-.026],[.145*s,.226,.041,.04,-.047],[.192*s,.276,.027,.025,-.048],[.219*s,.36,.001,.001,-.019]],(x,y,z,u)=>color('#e2c79b').lerp(color('#493328'),pow(u,3)),34,24);
 const eye=oval(head,'#5c361f',s*.161,.006,.133,.042,.033,.029,.19);eye.rotation.y=.72*s;
 oval(head,'#0e0a09',s*.172,.009,.146,.032,.024,.021,.12);
 oval(head,'#fff7ea',s*.173,.021,.164,.007,.006,.004);
 line(head,'#211a16',.011,[s*.124,.024,.156],[s*.164,.048,.135],[s*.197,.026,.092]);
 }
 profile(head,'y',[[0,-.254,.10,.072,.237],[0,-.32,.159,.125,.284],[0,-.374,.166,.128,.294],[0,-.409,.128,.106,.296],[0,-.43,.069,.053,.289]],(x,y,z)=>color('#d89282').lerp(color('#603e37'),cl(.46+noise(x*6,y*4,z*5)*.69-y-abs(x)*5)),68,68,.46);
 for(const s of [-1,1])oval(head,'#251919',s*.094,-.338,.398,.036,.02,.014,.59).rotation.z=s*.4;
 line(head,'#392622',.006,[-.122,-.381,.37],[0,-.402,.407],[.122,-.381,.37]);
 const collar=mesh(g,new T.TorusGeometry(.246,.026,12,54),'#77351e');collar.position.set(.87,1.31,0);collar.rotation.y=PI/2;collar.rotation.x=.12;collar.rotation.z=-.48;
 const bell=mesh(g,new T.LatheGeometry([[.02,.08],[.062,.056],[.07,.01],[.092,-.076],[.108,-.096],[.092,-.1],[.05,.04]].map(([r,y])=>new T.Vector2(r,y)),40),'#b07c38',.4);
 bell.material.metalness=.46;bell.position.set(.93,1.002,.113);
 oval(g,'#54402b',.93,.904,.113,.033,.034,.033);
 return g
}
export function snail(){
 const g=new T.Group(),head=new T.Group();g.add(head);head.name='head';head.position.set(1.043,.503,0);
 const tissue:Coat=(x,y,z,u,v)=>{
 const a=sin(105*x+noise(x*6,y*8,z*7)*3)*cos(114*y+23*z+2*noise(y*8,x*5,z*10));
 return color('#443629').lerp(color('#bc9b65'),cl(.45+.35*noise(x*3,y*2,z*4)+.22*a+.16*sin(101*y))).multiplyScalar(1-.32*cl(y*3))
 };
 const base:Row[]=[[-1.62,.032,.002,.003],[-1.36,.059,.043,.096],[-.79,.086,.077,.213],[-.33,.099,.094,.277],[.38,.115,.103,.277],[.854,.117,.106,.195],[1.062,.105,.097,.138],[1.246,.032,.001,.001]];
 profile(g,'x',base,(x,y,z)=>color('#edd69d').lerp(color('#846046'),.2+sin(110*x)*.08+.55*cl(y*8)),285,48,.45);
 const foot=profile(g,'x',[[-1.57,.039,.01,.001],[-1.203,.123,.062,.128],[-.77,.218,.119,.2],[-.43,.287,.212,.254],[.25,.313,.226,.276],[.52,.266,.176,.244],[.73,.302,.209,.197],[.863,.343,.225,.173],[1.02,.411,.231,.145],[1.11,.47,.152,.104]],tissue,360,120,.33);
 const bump=foot.geometry.attributes.position;
 for(let i=0;i<bump.count;i++){
 const x=bump.getX(i),y=bump.getY(i),z=bump.getZ(i),k=.006*sin(112*x+noise(x*4,y*4,z*6)*3)*cos(105*y+20*z);
 bump.setXYZ(i,x,y+k*.3,z+k*Math.sign(z))
 }
 foot.geometry.computeVertexNormals();
 const random=rng(214);const cells=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({roughness:.43}),1200),dummy=new T.Object3D();
 for(let i=0;i<1200;i++){
 const j=Math.floor(random()*bump.count),p=new T.Vector3().fromBufferAttribute(bump,j);
 dummy.position.copy(p);dummy.scale.set(.007+.009*random(),.006+.007*random(),.006);dummy.rotation.z=random();dummy.updateMatrix();cells.setMatrixAt(i,dummy.matrix);
 cells.setColorAt(i,tissue(p.x,p.y,p.z,0,0).multiplyScalar(.92+random()*.62))
 }g.add(cells);
 profile(head,'x',[[-.122,-.066,.118,.114],[.016,0,.145,.153],[.142,-.002,.111,.12],[.195,-.031,.059,.085],[.192,-.044,.015,.009]],tissue,76,62,.42);
 for(const s of [-1,1]){
 const d=s===1?.96:1.14;
 profile(head,'y',[[.045,.04,.053,.05,.063*s],[.089,.123,.038,.039,.109*s],[.184,.238*d,.029,.024,.152*s],[.311,.363*d,.019,.019,.203*s],[.393,.437*d,.024,.023,.229*s],[.417,.455*d,.032,.031,.236*s],[.442,.473*d,.003,.004,.24*s]],tissue,55,24,.4);
 oval(head,'#17120d',.43,.464*d,.249*s,.017,.016,.015,.16);
 profile(head,'x',[[.12,-.02,.034,.026,s*.064],[.209,-.025,.017,.017,.125*s],[.333,-.06,.009,.009,.195*s],[.346,-.059,.012,.012,.21*s]],tissue,40,14,.49)
 }
 // Increasing whorl radius and axial offset leave a distinct suture between turns.
 const shell=skin(g,560,162,(u,v)=>{
 const t=(1-u)*tau*4.6-.62,R=.615*exp(-.144*(t+.62)),b=tau*v;
 const rad=R*(1+cos(b)*.78)*(1+.005*cos(91*t+sin(b)*6)+.002*sin(174*t));
 return [-.235+rad*cos(t),.839+rad*sin(t),.501-R*1.02+sin(b)*R*1.03]
 },(x,y,z,u,v)=>{
 const t=(1-u)*tau*4.6-.62,b=tau*v,f=sin(t*87+sin(b)*4)+.45*cos(t*191+b)+sin(t*31+cos(b)*4);
 const stripe=sin(12*b+1.2*sin(4*b)+.203*f+.34*sin(t*5));
 const tone=.58+.24*noise(x*2,y*2,z)+.17*f;
 const c=color('#673014').lerp(color('#f0bc70'),cl(tone)).lerp(color('#351d13'),cl((stripe-.24)*2)*.84);
 return c.lerp(color('#ffedc9'),cl((u-.995)*240)).multiplyScalar(.51+.47*cl(y)+.13*sin(b));
 },.39);
 shell.rotation.x=.06;
 return g
}
