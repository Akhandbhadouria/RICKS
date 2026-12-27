import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {jumper} from './jumper';
import {draw} from './approval-room';
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.toneMapping=T.NeutralToneMapping;
const env=new T.PMREMGenerator(gl).fromScene(new RoomEnvironment()).texture;
const C=document.createElement('canvas');C.width=2400;C.height=1800;
const d=C.getContext('2d')!;d.fillStyle='#101a2b';d.fillRect(0,0,2400,1800);
const label=(str:string,x:number,y:number,size:number,c:string)=>{d.fillStyle=c;d.font='bold '+size+'px Arial';d.fillText(str,x,y)};
label('Spider under the pillow',58,93,70,'#f7eedb');label('SPIDER BED     /     CHARACTER REVIEW     01',1500,83,32,'#dfac6a');
const hero=jumper();
const shots=[
 [0,0,1504,914,1.72,2.27,4.87,40,'01     THREE-QUARTER'],
 [1526,0,768,441,0,1.13,3.38,27,'02     EYES & MOUTHPARTS'],
 [1526,473,768,441,.01,6.92,1.01,36,'03     DORSAL MARKINGS'],
 [0,946,750,602,4.4,1.25,.51,43,'04     SIDE PROFILE'],
 [772,946,750,602,0,0,0,43,'05     ON THE FLOOR'],
 [1544,946,750,602,0,0,0,43,'06     SILK DESCENT']
] as const;
for(const [i,[x,y,W,H,u,v,w,angle,name]] of shots.entries()){
 const s=new T.Scene(),c=new T.PerspectiveCamera(angle,W/H,.008,90);gl.setSize(W,H);
 if(i<4){
 s.environment=env;s.environmentIntensity=.49;s.background=new T.Color('#99afc4');
 const ground=new T.Mesh(new T.PlaneGeometry(80,80),new T.MeshStandardMaterial({color:'#839ab4',roughness:.93}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;s.add(ground,hero);
 const key=new T.DirectionalLight('#fff1db',2.39);key.position.set(-3,5,3);key.castShadow=true;key.shadow.normalBias=.004;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-2.5,right:2.5,top:2.5,bottom:-2.5});
 const rim=new T.DirectionalLight('#ffd49a',3.22);rim.position.set(1,2,-4);s.add(key,rim,new T.HemisphereLight('#d7ebff','#a4a4c7',1.03));
 c.position.set(u,v,w);c.lookAt(0,i===1?.76:i===2?.534:.391,i===1?.65:i===2?.32:.13);
 }else{
 draw(s,c,gl,i===4?0:5);
 const a=s.getObjectByName('Jumper')!;
 if(i===4){a.position.set(.29,.006,2.3);a.rotation.y=.21;c.position.set(.74,.49,3.56);c.lookAt(.29,.11,2.32)}
 else{a.rotation.x=1.02;a.position.y=4.64;c.position.set(.73,4.74,.91);c.lookAt(0,4.47,-.66)}
 }
 gl.render(s,c);d.drawImage(gl.domElement,x+52,y+148);
 d.fillStyle='#101b2bda';d.fillRect(x+52,y+H+90,W,58);label(name,x+75,y+H+130,28,'#f9e4bf');
}
C.toBlob(body=>fetch('/1',{method:'POST',body}),'image/png');
