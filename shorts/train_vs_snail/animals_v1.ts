import * as T from 'three';
type Pt=[number,number,number];
const cream='#fff5df',ink='#241c27',pink='#eb9390',gold='#efa53d',green='#98c64b';
function part(g:T.Group,geo:T.BufferGeometry,c:string,x=0,y=0,z=0){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.66}));m.castShadow=true;m.position.set(x,y,z);g.add(m);return m;
}
function oval(g:T.Group,c:string,x:number,y:number,z:number,a:number,b:number,d:number){
 const m=part(g,new T.SphereGeometry(1,a>1&&c===cream?320:40,a>1&&c===cream?200:28),c,x,y,z);m.scale.set(a,b,d);return m;
}
function cord(g:T.Group,c:string,r:number,...p:Pt[]){
 return part(g,new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v))),Math.max(20,p.length*2),r,10,false),c)
}
function eye(g:T.Group,x:number,y:number,z:number,r:number){
 oval(g,cream,x,y,z,r,r*1.13,r);
 oval(g,ink,x+r*.12,y,z+r*.74,r*.68,r*.79,r*.42);
 oval(g,'#ffffff',x-r*.09,y+r*.32,z+r*1.12,r*.19,r*.19,r*.08);
}
export function cow(){
 const g=new T.Group(),head=new T.Group();g.add(head);head.position.set(.84,1.36,.22);head.name='head';
 const body=oval(g,cream,-.15,1.03,0,1.07,.60,.48);
 const a=body.geometry.attributes.position,colors=[];
 for(let i=0;i<a.count;i++){
 let x=a.getX(i),y=a.getY(i),q=x+.08*Math.sin(9*y)+.04*Math.sin(12*x+2*y);
 colors.push(...new T.Color(q<-.47||Math.hypot(q-.23,y-.65)<.56||Math.hypot(q-.09,y+.64)<.27?ink:cream).toArray())
 }
 body.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));body.material.vertexColors=true;body.material.color.set('white');
 for(const s of [-1,1]){
 for(const x of [-.86,.48]){
 const u=x+s*.078,z=s*.28;
 oval(g,x<0?ink:cream,u,.67,z,.19,.38,.16);
 cord(g,cream,.085,[u,.62,z],[u-.05,.38,z],[u+.02,.12,z]);
 oval(g,ink,u+.03,.093,z,.133,.095,.11);
 }
 oval(head,ink,.47*s,.24,0,.264,.12,.108).rotation.z=s*.3;
 oval(head,pink,.51*s,.254,.071,.161,.07,.048).rotation.z=s*.3;
 cord(head,'#ebce91',.06,[s*.19,.32,0],[s*.32,.46,0],[s*.34,.57,0]);
 oval(head,'#ebce91',s*.34,.57,0,.06,.067,.06);
 }
 oval(head,cream,0,0,0,.44,.49,.38);
 oval(head,ink,-.161,.14,.246,.235,.294,.135);
 for(const s of [-1,1])eye(head,.168*s,.081,.36,.117);
 oval(head,pink,0,-.193,.359,.372,.212,.23);
 for(const s of [-1,1])oval(head,'#6c3c46',s*.147,-.159,.567,.041,.051,.023);
 cord(head,ink,.012,[-.10,-.29,.558],[0,-.29,.564],[.10,-.29,.558]);
 oval(g,'#ba3022',.81,.95,.23,.329,.106,.36);
 const bell=part(g,new T.LatheGeometry([[.012,.10],[.073,.082],[.088,.03],[.109,-.067],[.14,-.083],[.14,-.1],[.117,-.1],[.05,.05]].map(([r,y])=>new T.Vector2(r,y)),48),gold,.815,.776,.542);
 bell.material.metalness=.58;bell.material.roughness=.31;
 oval(g,'#77451e',.815,.681,.542,.038,.049,.038);
 for(let i=-2;i<=2;i++)oval(head,cream,i*.04,.406,.233,.048,.107-.01*Math.abs(i),.041).rotation.z=-.36+.12*i;
 cord(g,ink,.026,[-1,1.37,0],[-1.36,1.07,0],[-1.47,.58,0]);
 oval(g,ink,-1.47,.52,0,.064,.169,.062);
 return g
}
export function snail(){
 const g=new T.Group();
 oval(g,'#f4d574',0,.109,0,1.34,.11,.36);
 oval(g,green,.04,.21,0,1.24,.18,.36);
 cord(g,green,.23,[.56,.25,0],[.86,.42,0],[.98,.78,0]);
 const head=new T.Group();g.add(head);head.position.set(.97,.77,0);head.name='head';
 oval(head,green,0,0,0,.346,.31,.316);
 for(const s of [-1,1]){
 cord(head,green,.065,[s*.115,.15,0],[s*.19,.437,0],[s*.235,.63,0]);
 eye(head,s*.235,.63,0,.163);
 oval(head,'#ee9966',s*.218,-.051,.242,.059,.033,.019);
 }
 cord(head,ink,.017,[-.124,-.045,.299],[-.054,-.105,.294],[.051,-.11,.293],[.127,-.063,.295]);
 const shell=part(g,new T.SphereGeometry(1,240,142),'white',-.26,.86,0);
 shell.scale.set(.84,.823,.516);shell.material.roughness=.36;
 const verts=shell.geometry.attributes.position, tint=[];
 for(let i=0;i<verts.count;i++){
  const x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i),r=Math.hypot(x,y),ang=Math.atan2(y,x);
  const phase=15.1*r-ang+.14*Math.sin(ang*3),band=Math.pow(.5+.5*Math.cos(phase),6),ridge=Math.cos(ang*76-11*r)*r;
  const k=1+.042*band*r+.003*ridge;
  verts.setXYZ(i,x*k,y*k,z*k);
  tint.push(...new T.Color('#953e1c').lerp(new T.Color('#ef9a39'),.4+.25*Math.sin(phase)+.12*ridge).lerp(new T.Color('#ffd97d'),band*.84).toArray());
 }
 shell.geometry.setAttribute('color',new T.Float32BufferAttribute(tint,3));shell.geometry.computeVertexNormals();shell.material.vertexColors=true;
 for(const s of [-1,1]){
 cord(head,green,.023,[s*.19,-.061,.234],[s*.28,-.029,.38],[s*.35,.027,.406]);
 oval(head,'#688530',s*.35,.027,.406,.034,.034,.034);
 for(let i=0;i<6;i++)oval(g,'#bbe961',-.86+i*.27,.21,s*.33,.045,.04,.027)
 }
 return g
}
