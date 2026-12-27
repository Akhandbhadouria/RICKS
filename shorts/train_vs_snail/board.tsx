import React from 'react';
import {AbsoluteFill,Img,staticFile,Composition,registerRoot} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {cow,snail} from './animals';
const Animals=()=>{const cast=React.useMemo(()=>[cow(),cow(),snail(),snail()],[]);
return <ThreeCanvas width={1920} height={440} camera={{position:[0,1.045,20],fov:6.85}} gl={{antialias:true,preserveDrawingBuffer:true}}>
<color attach="background" args={['#7f8ba6']}/><hemisphereLight args={['#fffaff','#fdd7c9',1.5]}/><directionalLight position={[4,6,5]} intensity={2.3}/><directionalLight position={[-2,4,-3]} intensity={2}/>
{cast.map((obj,i)=>{obj.getObjectByName('head')!.rotation.y=i<2?(i===0?.78:.77):(i===2?.56:.84);return <primitive key={i} object={obj} position={[[-3.96,-1.36,1.22,3.78][i],-.87,0]} scale={i<2?.84:.86} rotation={[0,i%2?-.10:-.82,0]}/>})}
</ThreeCanvas>}
const Board=()=> <AbsoluteFill style={{background:'#19283d',fontFamily:'Arial',color:'white'}}>
<div style={{height:112,display:'flex',padding:'0 55px',alignItems:'center',justifyContent:'space-between'}}><b style={{fontSize:51}}>The Train That Lost to a Snail</b><b style={{fontSize:25,letterSpacing:5,color:'#ffce78'}}>CHARACTER SHEET</b></div>
<Img src={staticFile('cast_9.jpg')} style={{width:1920}}/>
<div style={{display:'flex',gap:4,margin:'5px 0'}}>{[0,1,2,3,4,5].map(i=><div key={i} style={{width:320,display:'flex',flexWrap:'wrap',gap:2,background:'#7f8ba6'}}>
{[1,3,2,8].map((v,j)=>{let face=j>1,w=face?213.333:192,h=face?i<4?270:540:540,s=157/w;
return <div key={j} style={{position:'relative',width:157,height:face?176:366,overflow:'hidden'}}><Img src={staticFile('cast_'+((i<4?0:2)+Number(face))+'.jpg')} style={{position:'absolute',width:1920*s,left:-(face?v*w:960*(i%2)+v*w)*s,top:-(face?(i%4)*h+h/2-101:Math.floor(i%4/2)*540+(i<4?42:312))*s}}/></div>})}
</div>)}</div>
<div style={{height:440,position:'relative'}}><Animals/></div>
<div style={{height:90,display:'flex',justifyContent:'space-around',alignItems:'center',fontSize:31,color:'#ffce78'}}><b>7. Hillside cow</b><b>8. Racing snail · enlarged view</b></div>
</AbsoluteFill>;
registerRoot(()=> <Composition id="CastBoard" component={Board} durationInFrames={1} fps={30} width={1920} height={2276}/>);
