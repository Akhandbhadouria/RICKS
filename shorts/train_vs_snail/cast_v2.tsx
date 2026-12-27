import {mountWedding} from "./wedding";
import React from 'react';
import {Composition,registerRoot,AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame,useThree} from '@react-three/fiber';
import * as T from 'three';
import {BeanStage} from '../../kit/character/bean/stage';
import {Performer} from '../../kit/character/bean/moves';
import {perform} from '../../kit/character/bean/style';
import {CAST,B_SMILE,B_NEUTRAL,B_SURPRISED,B_DETERMINED,B_LAUGH,B_SAD,B_SQUINT} from './cast';
import {cow,snail} from './animals';
const W=2080,H=2460;
const roles=['Groom','Best man','Bride','Aunt','Uncle','Bridesmaid','Hillside cow','Racing snail'];
const desc=['Black tuxedo  /  rose','Navy suit  /  gold bow tie','Bridal gown  /  pearl veil','Teal blouse  /  silver bob','Bowler  /  pocket watch','Violet dress  /  braid','Holstein  /  brass bell','Banded shell  /  enlarged'];
const moods=[[B_SMILE,B_DETERMINED,B_SURPRISED],[B_LAUGH,B_SQUINT,B_SURPRISED],[B_LAUGH,B_SAD,B_SURPRISED],[B_NEUTRAL,B_LAUGH,B_SURPRISED],[B_SMILE,B_SURPRISED,B_SQUINT],[B_LAUGH,B_SURPRISED,B_SMILE]];
const x=(i:number)=>40+i%2*1012,y=(i:number)=>169+Math.floor(i/2)*570;
const hands=[
 [[.47,.48,.16],[-.38,.87,.46]],[[.29,.61,.45],[-.53,.56,.17]],[[.23,.57,.45],[-.22,.56,.45]],
 [[.45,.43,.14],[-.47,.45,.13]],[[.37,.55,.36],[-.51,.10,.1]],[[.64,1.15,.26],[-.45,.40,.18]]];
function View(){
 const {gl,scene,camera}=useThree(),cam=camera as T.PerspectiveCamera;
 const {stage,light,models,ground}=React.useMemo(()=>{
 gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.04;
 const light=new T.DirectionalLight('#fff0d3',2.45);light.position.set(4,7,6);
 const rim=new T.DirectionalLight('#ffe6b8',1.35);rim.position.set(-4,6,-4);
 const ground=new T.Mesh(new T.PlaneGeometry(90,60),new T.MeshBasicMaterial({color:'#bac8ca'}));ground.rotation.x=-Math.PI/2;
 const models=[cow(),snail()];
 const shade=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:"varying vec2 p;void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 p;void main(){gl_FragColor=vec4(.08,.06,.04,.48*exp(-18.*dot(p,p)));}"});
 function shadow(group:T.Group,x:number,z:number,w:number,h:number){
 const q=new T.Mesh(new T.PlaneGeometry(w,h),shade);q.rotation.x=-Math.PI*.5;q.position.set(x,-.005,z);group.add(q)
 }
 shadow(models[0],-.13,0,3.8,1.7);
 for(const s of [-1,1]){shadow(models[0],-.888+s*.089,.214*s,.58,.4);shadow(models[0],.593-s*.078,.214*s,.58,.4)}
 shadow(models[1],-.19,0,4.45,.96);
 shadow(models[1],.58,0,2.33,.65);
 scene.add(light,rim,new T.HemisphereLight('#f2f8ff','#938380',1.25),ground,...models);
 const local=new T.Group();mountWedding(local);scene.add(local);return {stage:new BeanStage(scene,gl,local),light,models,ground};
 },[scene,gl]);
 useFrame(()=>{
 gl.autoClear=false;gl.setScissorTest(false);gl.setClearColor(0x102634);gl.clear();
 gl.setScissorTest(true);
 function windowAt(u:number,v:number,w:number,h:number,mid:number,tall:number,tint:string){
 gl.setViewport(u,H-v-h,w,h);gl.setScissor(u,H-v-h,w,h);scene.background=new T.Color(tint);
 cam.aspect=w/h;cam.fov=15;const z=tall/(2*Math.tan(Math.PI/24));cam.position.set(0,mid+.18,z);cam.lookAt(0,mid,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 }
 models.forEach(o=>o.visible=false);
 for(let i=0;i<6;i++)for(let j=0;j<5;j++){
 const face=j>=3, a=face?0:[0,Math.PI/2,Math.PI][j],p=new Performer([0,0],a);
 if(!j){p.look(0,0,0,[.045,-.115,.07,-.05,.05,.1][i]);for(const side of [1,-1] as const)p.hand({side,t0:0,t1:1,local:()=>hands[i][side===1?0:1] as [number,number,number]});}
 const pose=perform(p,14,moods[i][face?j-2:0]);
 ground.visible=!face;
 windowAt(x(i)+[0,285,527,770,770][j],y(i)+86+(j===4?229:0),[282,239,240,218,218][j],face?226:455,face?2.87:1.77,face?1.89:i===2?4.48:4.18,face?'#a1b6bf':'#bac8ca');
 stage.frame(cam,1,[{id:'person'+i,style:CAST[i].style,pose}],{dir:light.position.clone(),aces:false});gl.clear();gl.render(scene,cam);
 }
 stage.group.clear();ground.visible=false;
 for(let i=6;i<8;i++){
 const o=models[i-6];o.visible=true;
 for(let j=0;j<2;j++){
 const angle=j?-.09:-.86; o.rotation.y=angle;o.getObjectByName('head')!.rotation.y=i===6?(j?1.28:.82):(j?0:-.42);
 windowAt(x(i)+j*496,y(i)+86,492,455,i===6?.92:.79,j?3.33:2.94,'#bac8ca');
 cam.position.y+=.95;cam.lookAt(0,i===6?.92:.79,0);cam.updateMatrixWorld();gl.clear();gl.render(scene,cam);
 }o.visible=false;
 }
 gl.setScissorTest(false);
 },1);
 return null;
}
const Sheet=()=> <AbsoluteFill style={{fontFamily:'Arial',color:'#fff5dc'}}>
<ThreeCanvas width={W} height={H} gl={{antialias:true,preserveDrawingBuffer:true}}><View/></ThreeCanvas>
<div style={{position:'absolute',inset:0,pointerEvents:'none'}}>
<div style={{position:'absolute',left:42,top:37,fontFamily:'Georgia',fontWeight:700,fontSize:74}}>The Train That Lost to a Snail</div>
<div style={{position:'absolute',right:54,top:65,fontSize:27,color:'#ffc469',letterSpacing:5,fontWeight:700}}>CAST  /  04</div>
{roles.map((r,i)=><div key={r} style={{position:'absolute',top:y(i),left:x(i),width:988,height:86,display:'flex',alignItems:'center',borderTop:'2px solid #608391',boxSizing:'border-box'}}>
<b style={{fontSize:29,color:'#ffc469',marginRight:22}}>0{i+1}</b><b style={{fontSize:39}}>{r}</b><div style={{marginLeft:'auto',fontSize:25,color:'#c1d8df'}}>{desc[i]}</div></div>)}
</div></AbsoluteFill>;
registerRoot(()=> <Composition id="CastUpdated" component={Sheet} width={W} height={H} durationInFrames={1} fps={30}/>);
