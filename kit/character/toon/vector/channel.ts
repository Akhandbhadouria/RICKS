// The channel protagonist uses the Spider Bed vector artwork and the current story's acting.
import type * as T from 'three'
import {buildToon,type ToonPose} from '../build_toon'
import {createComposite} from './composite'
import type {Body,FaceControl,Hand} from './art'

export function channelLead(pose:ToonPose){
 return buildToon(pose,{look:'ric',seed:5,vectorPreview:true,hair:'swoop',outfit:'hoodie',hat:null,glasses:false})
}
export type Performance={face: FaceControl, grips: [Hand,Hand]} & Partial<Pick<Body,'hem'|'curl'|'handAngle'>>
export function channelRenderer(gl:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,
 width:number,height:number,act:(seconds:number)=>Performance){
 const paint=createComposite(gl,scene,camera,width,height,true,act)
 return async (seconds:number,renderWorld:()=>void)=>{
  const hero=scene.getObjectByName('VectorMascot')
  if(hero?.visible)paint.ground()
  else paint.hideGround()
  renderWorld()
  if(hero?.visible)await paint(seconds,true)
 }
}
