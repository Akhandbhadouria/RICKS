import React from 'react'
import {Composition,useCurrentFrame} from 'remotion'
import {ThreeCanvas} from '@remotion/three'
import {useThree} from '@react-three/fiber'
import {draw} from './board'
function Scene({n}:{n:number}){
 const {scene,camera,gl,invalidate}=useThree()
 React.useLayoutEffect(()=>{draw(scene,camera,gl,n);invalidate();return ()=>scene.clear()},[n])
 return null
}
function Board(){const n=Math.floor(useCurrentFrame()/90)
return <ThreeCanvas width={1080} height={1920} shadows gl={{antialias:true}} camera={{fov:45,near:0.01}}><Scene n={n}/></ThreeCanvas>}
export const Root=()=> <Composition id="SpiderBed" component={Board} durationInFrames={1800} fps={30} width={1080} height={1920}/>
