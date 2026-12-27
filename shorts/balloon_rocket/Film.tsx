import React,{useMemo} from 'react'
import {ThreeCanvas} from '@remotion/three'
import {useThree,useFrame} from '@react-three/fiber'
import {AbsoluteFill,useCurrentFrame} from 'remotion'
import {Captions} from '../../kit/film/Captions'
import {studio} from '../../kit/cinema/studio'
import {BeanStage} from '../../kit/character/bean/stage'
import {WIDTH,HEIGHT,WORDS,camAt,D_SCALE} from './layout'
import {castAt} from './acting'
import {build} from './sets'
import * as T from 'three'
const Inner=({f}:{f:number})=>{
 const {scene,gl,camera,size}=useThree(),cam=camera as T.PerspectiveCamera
 const world=useMemo(()=>{const update=build(scene),cast=new BeanStage(scene,gl),post=studio(gl,scene,cam,size.width,size.height);return {update,cast,post}},[scene,cam,gl,size.width,size.height])
 useFrame(()=>{const c=camAt(f);cam.position.set(...c.pos);cam.lookAt(...c.target);cam.rotateZ(c.roll);cam.updateMatrixWorld();world.update(f,cam);world.cast.frame(cam,D_SCALE,castAt(f),{dir:new T.Vector3(4,7,5).normalize(),aces:true});world.post(c.d)},1)
 return null
}
export const BalloonRocket=({captions=true,list}:{captions?:boolean,audio?:boolean,list?:number[]})=>{const i=useCurrentFrame();return <AbsoluteFill><ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{antialias:true,preserveDrawingBuffer:true}} camera={{fov:50,near:.035,far:280}}><Inner f={list?.[i]??i}/></ThreeCanvas>{captions&&<Captions words={WORDS}/>}</AbsoluteFill>}
export const Frames=({list}:{list:number[]})=><BalloonRocket list={list} captions={false}/>
